"""Web API for the foreign-market tracks (markets/<track>/stories/<slug>/): Mỹ, Nhật, Hàn. Each track is its own route
(/api/tracks/<track>/…, page #/<track>) and reuses the story handlers under that track's environment, like facts do."""

from __future__ import annotations

import json
from contextlib import contextmanager

from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse, JSONResponse

from ..stories import cli as scli
from ..tracks import TRACKS
from . import stories_api as sapi

TRACK_STEPS = {f"track-{tk}-{step}": f"{t['label']}: {label}" for tk, t in TRACKS.items()
               for step, label in (("make", "làm video"), ("thumb", "vẽ lại ảnh bìa"), ("images", "vẽ lại hình"))}

router = APIRouter()


@contextmanager
def _env(tk: str):
    if tk not in TRACKS:
        raise HTTPException(404, "không có tuyến này")
    with scli.use_env(tk):
        yield


def _urls(tk: str, obj):
    if isinstance(obj, dict):
        return {k: _urls(tk, v) for k, v in obj.items()}
    if isinstance(obj, list):
        return [_urls(tk, v) for v in obj]
    if isinstance(obj, str):
        return (obj.replace("/storymedia/", f"/trackmedia/{tk}/").replace("/storysprites/", f"/tracksprites/{tk}/")
                .replace("/api/stories/", f"/api/tracks/{tk}/"))
    return obj


@router.get("/api/tracks")
def list_tracks():
    return {tk: {"label": t["label"], "lang": t["lang"], "kinds": t["kinds"]} for tk, t in TRACKS.items()}


@router.get("/api/tracks/{tk}")
def list_items(tk: str):
    with _env(tk):
        return _urls(tk, sapi.list_stories())


@router.post("/api/tracks/{tk}")
def create_item(tk: str, body: sapi.NewStory):
    with _env(tk):
        if body.kind not in TRACKS[tk]["kinds"]:
            body = body.model_copy(update={"kind": next(iter(TRACKS[tk]["kinds"]))})
        return sapi.create_story(body)


@router.get("/api/tracks/{tk}/{slug}")
def get_item(tk: str, slug: str):
    with _env(tk):
        return _urls(tk, sapi.get_story(slug))


@router.delete("/api/tracks/{tk}/{slug}")
def delete_item(tk: str, slug: str):
    with _env(tk):
        return sapi.archive_story(slug)


@router.put("/api/tracks/{tk}/{slug}/info")
def save_info(tk: str, slug: str, body: sapi.Info):
    with _env(tk):
        return sapi.save_info(slug, body)


@router.put("/api/tracks/{tk}/{slug}/notes")
def save_notes(tk: str, slug: str, body: sapi.Text):
    with _env(tk):
        return sapi.save_notes(slug, body)


@router.post("/api/tracks/{tk}/{slug}/prompt")
def make_prompt(tk: str, slug: str):
    with _env(tk):
        return sapi.make_prompt(slug)


def _start(tk: str, slug: str, step: str, extra: list[str] | None = None):
    sub = {"make": ["make", slug], "thumb": ["thumb", slug], "images": ["images", slug, "--only", *(extra or [])]}[step]
    return sapi._start(slug, f"track-{tk}-{step}", ["--track", tk, "story", *sub])


@router.post("/api/tracks/{tk}/{slug}/import")
def import_script(tk: str, slug: str, body: sapi.Import):
    with _env(tk):
        r = sapi.import_answer(slug, body.model_copy(update={"auto": False}))  # never start the Vietnamese "story make"
        res = json.loads(r.body)
        if body.auto and res.get("ok"):
            try:
                res["job"] = _start(tk, slug, "make").public()
            except HTTPException as e:
                res["busy"] = e.detail
        return JSONResponse(_urls(tk, res), status_code=r.status_code)


@router.put("/api/tracks/{tk}/{slug}/script")
def save_script(tk: str, slug: str, body: dict):
    with _env(tk):
        return sapi.save_script(slug, body)


@router.get("/api/tracks/{tk}/{slug}/audio/{bid}")
def audio_clip(tk: str, slug: str, bid: str):
    with _env(tk):
        return sapi.beat_audio(slug, bid)


@router.post("/api/tracks/{tk}/{slug}/run")
def run(tk: str, slug: str, body: sapi.Run):
    with _env(tk):
        sapi.story_path(slug)
        if body.step not in ("make", "thumb", "images"):
            raise HTTPException(400, "bước không hợp lệ")
        return _start(tk, slug, body.step, body.only).public()


@router.post("/api/tracks/{tk}/{slug}/reveal")
def reveal(tk: str, slug: str):
    with _env(tk):
        return sapi.reveal(slug)


@router.get("/tracksprites/{tk}/{key}.png")
def sprite_file(tk: str, key: str) -> FileResponse:
    with _env(tk):
        return sapi.sprite_file(key)


@router.get("/trackmedia/{tk}/{slug}/{path:path}")
def media(tk: str, slug: str, path: str) -> FileResponse:
    with _env(tk):
        return sapi.media(slug, path)
