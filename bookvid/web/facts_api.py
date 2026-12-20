"""Web API for fact videos (facts/<slug>/). Reuses stories_api handlers under the fact environment."""

from __future__ import annotations

import json
from contextlib import contextmanager
from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse, JSONResponse

from ..stories import cli as scli
from ..facts import cli as fcli
from . import stories_api as sapi

FACT_STEPS = {
    "fact-make": "Đang tạo video fact",
    "fact-thumb": "Đang vẽ lại ảnh bìa fact",
    "fact-images": "Đang vẽ hình minh hoạ fact",
}

router = APIRouter()


@contextmanager
def _fact_env():
    with scli.use_env("fact"):
        yield


def _rewrite_urls(obj):
    if isinstance(obj, dict):
        return {k: _rewrite_urls(v) for k, v in obj.items()}
    if isinstance(obj, list):
        return [_rewrite_urls(v) for v in obj]
    if isinstance(obj, str):
        return (obj.replace("/storymedia/", "/factmedia/")
                .replace("/storysprites/", "/factsprites/")
                .replace("/api/stories/", "/api/facts/"))
    return obj


@router.get("/api/facts")
def list_facts():
    with _fact_env():
        return _rewrite_urls(sapi.list_stories())


@router.post("/api/facts")
def create_fact(body: sapi.NewStory):
    with _fact_env():
        return sapi.create_story(body)


@router.get("/api/facts/{slug}")
def get_fact(slug: str):
    with _fact_env():
        return _rewrite_urls(sapi.get_story(slug))


@router.delete("/api/facts/{slug}")
def delete_fact(slug: str):
    with _fact_env():
        return sapi.archive_story(slug)


@router.put("/api/facts/{slug}/info")
def save_info(slug: str, body: sapi.Info):
    with _fact_env():
        return sapi.save_info(slug, body)


@router.put("/api/facts/{slug}/notes")
def save_notes(slug: str, body: sapi.Text):
    with _fact_env():
        return sapi.save_notes(slug, body)


@router.post("/api/facts/{slug}/prompt")
def make_prompt(slug: str):
    with _fact_env():
        return sapi.make_prompt(slug)


@router.post("/api/facts/{slug}/import")
def import_script(slug: str, body: sapi.Import):
    with _fact_env():
        r = sapi.import_answer(slug, body.model_copy(update={"auto": False}))  # never start "story make" here
        res = json.loads(r.body)
        if body.auto and res.get("ok"):
            try:
                res["job"] = sapi._start(slug, "fact-make", ["fact", "make", slug]).public()
            except HTTPException as e:
                res["busy"] = e.detail
        return JSONResponse(_rewrite_urls(res), status_code=r.status_code)


@router.put("/api/facts/{slug}/script")
def save_script(slug: str, body: dict):
    with _fact_env():
        return sapi.save_script(slug, body)


@router.get("/api/facts/{slug}/audio/{bid}")
def audio_clip(slug: str, bid: str):
    with _fact_env():
        return sapi.beat_audio(slug, bid)


@router.post("/api/facts/{slug}/run")
def run(slug: str, body: sapi.Run):
    with _fact_env():
        sapi.story_path(slug)
        if body.step == "make":
            return sapi._start(slug, "fact-make", ["fact", "make", slug]).public()
        if body.step == "thumb":
            return sapi._start(slug, "fact-thumb", ["fact", "thumb", slug]).public()
        if body.step == "images":
            return sapi._start(slug, "fact-images", ["fact", "images", slug, "--only", *body.only]).public()
        raise HTTPException(400, "bước không hợp lệ")


@router.post("/api/facts/{slug}/reveal")
def reveal(slug: str):
    with _fact_env():
        return sapi.reveal(slug)


@router.get("/factsprites/{key}.png")
def sprite_file(key: str) -> FileResponse:
    with _fact_env():
        return sapi.sprite_file(key)


@router.get("/factmedia/{slug}/{path:path}")
def media(slug: str, path: str) -> FileResponse:
    with _fact_env():
        return sapi.media(slug, path)
