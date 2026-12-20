"""`python -m bookvid fact …` — fact / Vietnamese comedic storytelling (Văn Vở style, classic puppets). Data: facts/<slug>/."""

from __future__ import annotations

import argparse

from ..stories import cli as scli

ROOT = scli.ROOT
FACTS = ROOT / "facts"
KINDS = {"fact": "Fact / Kiến thức hài", "nostalgia": "Tuổi thơ / Hoài niệm", "review": "Bình luận kiểu Văn Vở"}


def _with_fact_env(fn):
    def run(a: argparse.Namespace) -> None:
        scli.STORIES = FACTS
        scli.LIB = FACTS / "_sprites"
        scli.BASE_TOML = "facts.toml"
        scli.ITEM_TOML = "fact.toml"
        scli.ITEM_JSON = "fact.json"
        scli.PROMPT_MOD = "bookvid.facts.prompt"
        scli.KINDS = KINDS
        fn(a)
    return run


def register(sub: argparse._SubParsersAction) -> None:
    p = sub.add_parser("fact", help="fact / hoài niệm / tấu hài kiểu Văn Vở (rối classic, dài + short)",
                       description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    cs = p.add_subparsers(dest="fact_cmd", required=True)
    s = cs.add_parser("new", help="tạo facts/<slug>")
    s.add_argument("slug")
    s.add_argument("--title", required=True)
    s.add_argument("--author", default="")
    s.add_argument("--kind", choices=list(KINDS), default="fact")
    s.add_argument("--pov", default="", help="nhân vật chính kể chuyện (mặc định dùng giọng Hải Đăng)")
    s.set_defaults(fn=_with_fact_env(scli.cmd_new))

    s = cs.add_parser("prompt", help="tạo prompt.txt kiểu Văn Vở để dán vào AI")
    s.add_argument("slug")
    s.set_defaults(fn=_with_fact_env(scli.cmd_prompt))

    s = cs.add_parser("import", help="nhập câu trả lời của AI → fact.json")
    s.add_argument("slug")
    s.add_argument("file", nargs="?", default="")
    s.add_argument("--make", action="store_true", help="nhập xong làm video luôn")
    s.set_defaults(fn=_with_fact_env(scli.cmd_import))

    s = cs.add_parser("thumb", help="vẽ lại ảnh bìa (YouTube + TikTok) từ lần make gần nhất")
    s.add_argument("slug")
    s.set_defaults(fn=_with_fact_env(scli.cmd_thumb))

    for name, fn, h in (("make", scli.cmd_make, "voice → align → hình → render (video dài + short)"),
                        ("images", scli.cmd_images, "vẽ nền + nhân vật"),
                        ("preview", scli.cmd_preview, "mở Remotion Studio")):
        s = cs.add_parser(name, help=h)
        s.add_argument("slug")
        s.add_argument("--only", nargs="*", default=[], help="id câu cần vẽ lại hình (vd b012 s03)")
        s.set_defaults(fn=_with_fact_env(fn))
