"""Web API for book videos (reads/<slug>/) — a whole book on the story engine. Reuses stories_api handlers under the read environment."""

from __future__ import annotations

import json
from contextlib import contextmanager
from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse, JSONResponse

from ..stories import cli as scli
from . import stories_api as sapi

READ_STEPS = {
    "read-make": "Đang tạo video sách",
    "read-thumb": "Đang vẽ lại ảnh bìa sách",
    "read-images": "Đang vẽ hình minh hoạ sách",
}

router = APIRouter()


@contextmanager
def _read_env():
    with scli.use_env("read"):
        yield


def _rewrite_urls(obj):
    if isinstance(obj, dict):
        return {k: _rewrite_urls(v) for k, v in obj.items()}
    if isinstance(obj, list):
        return [_rewrite_urls(v) for v in obj]
    if isinstance(obj, str):
        return (obj.replace("/storymedia/", "/readmedia/")
                .replace("/storysprites/", "/readsprites/")
                .replace("/api/stories/", "/api/reads/"))
    return obj


@router.get("/api/reads")
def list_reads():
    with _read_env():
        return _rewrite_urls(sapi.list_stories())


@router.post("/api/reads")
def create_read(body: sapi.NewStory):
    with _read_env():
        return sapi.create_story(body)


@router.get("/api/reads/{slug}")
def get_read(slug: str):
    with _read_env():
        return _rewrite_urls(sapi.get_story(slug))


@router.delete("/api/reads/{slug}")
def delete_read(slug: str):
    with _read_env():
        return sapi.archive_story(slug)


@router.put("/api/reads/{slug}/info")
def save_info(slug: str, body: sapi.Info):
    with _read_env():
        return sapi.save_info(slug, body)


@router.put("/api/reads/{slug}/notes")
def save_notes(slug: str, body: sapi.Text):
    with _read_env():
        return sapi.save_notes(slug, body)


@router.post("/api/reads/{slug}/prompt")
def make_prompt(slug: str):
    with _read_env():
        return sapi.make_prompt(slug)


@router.post("/api/reads/{slug}/import")
def import_script(slug: str, body: sapi.Import):
    with _read_env():
        r = sapi.import_answer(slug, body.model_copy(update={"auto": False}))  # never start "story make" here
        res = json.loads(r.body)
        if body.auto and res.get("ok"):
            try:
                res["job"] = sapi._start(slug, "read-make", ["read", "make", slug]).public()
            except HTTPException as e:
                res["busy"] = e.detail
        return JSONResponse(_rewrite_urls(res), status_code=r.status_code)


@router.put("/api/reads/{slug}/script")
def save_script(slug: str, body: dict):
    with _read_env():
        return sapi.save_script(slug, body)


@router.get("/api/reads/{slug}/audio/{bid}")
def audio_clip(slug: str, bid: str):
    with _read_env():
        return sapi.beat_audio(slug, bid)


@router.post("/api/reads/{slug}/run")
def run(slug: str, body: sapi.Run):
    with _read_env():
        sapi.story_path(slug)
        if body.step == "make":
            return sapi._start(slug, "read-make", ["read", "make", slug]).public()
        if body.step == "thumb":
            return sapi._start(slug, "read-thumb", ["read", "thumb", slug]).public()
        if body.step == "images":
            return sapi._start(slug, "read-images", ["read", "images", slug, "--only", *body.only]).public()
        raise HTTPException(400, "bước không hợp lệ")


@router.post("/api/reads/{slug}/reveal")
def reveal(slug: str):
    with _read_env():
        return sapi.reveal(slug)


@router.get("/readsprites/{key}.png")
def sprite_file(key: str) -> FileResponse:
    with _read_env():
        return sapi.sprite_file(key)


@router.get("/readmedia/{slug}/{path:path}")
def media(slug: str, path: str) -> FileResponse:
    with _read_env():
        return sapi.media(slug, path)
