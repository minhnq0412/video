"""`python -m bookvid read …` — a whole book in one animated video (story engine, classic puppets). Data: reads/<slug>/.

    python -m bookvid read new nha-gia-kim --title "Nhà giả kim" --author "Paulo Coelho" --kind novel
    python -m bookvid read prompt nha-gia-kim          # → prompt.txt (clipboard) → any AI
    python -m bookvid read import nha-gia-kim [answer.txt] [--make]
    python -m bookvid read make nha-gia-kim            # voice (+Whisper check) → align → art → props → music → render
    python -m bookvid read images nha-gia-kim --only b012
    python -m bookvid read preview nha-gia-kim
"""

from __future__ import annotations

import argparse

from ..stories import cli as scli

KINDS = {"novel": "Tiểu thuyết / truyện", "ideas": "Sách tư tưởng / sống đẹp"}


def _in_env(fn):
    def run(a: argparse.Namespace) -> None:
        with scli.use_env("read"):
            fn(a)
    return run


def register(sub: argparse._SubParsersAction) -> None:
    p = sub.add_parser("read", help="sách: kể trọn một cuốn sách trong ~16 phút (con rối classic, video dài + short)",
                       description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)  # fmt: skip
    cs = p.add_subparsers(dest="read_cmd", required=True)
    s = cs.add_parser("new", help="tạo reads/<slug>")
    s.add_argument("slug")
    s.add_argument("--title", required=True)
    s.add_argument("--author", default="")
    s.add_argument("--kind", choices=list(KINDS), default="novel", help="novel = có cốt truyện · ideas = sách tư tưởng / kỹ năng")
    s.add_argument("--pov", default="")
    s.set_defaults(fn=_in_env(scli.cmd_new))
    s = cs.add_parser("prompt", help="tạo prompt.txt để dán vào AI")
    s.add_argument("slug")
    s.set_defaults(fn=_in_env(scli.cmd_prompt))
    s = cs.add_parser("import", help="nhập câu trả lời của AI → read.json")
    s.add_argument("slug")
    s.add_argument("file", nargs="?", default="")
    s.add_argument("--make", action="store_true", help="nhập xong làm video luôn")
    s.set_defaults(fn=_in_env(scli.cmd_import))
    from . import dub

    s = cs.add_parser("dub", help="prompt dịch kịch bản sang kênh khác (vd --to us) — dùng lại toàn bộ hình")
    s.add_argument("slug")
    s.add_argument("--to", default="us")
    s.set_defaults(fn=dub.cmd_dub)
    s = cs.add_parser("dub-import", help="nhập bản dịch → markets/<to>/stories/<slug> (đọc giọng + render lại, không vẽ lại)")
    s.add_argument("slug")
    s.add_argument("file", nargs="?", default="")
    s.add_argument("--to", default="us")
    s.add_argument("--make", action="store_true", help="nhập xong làm video luôn")
    s.set_defaults(fn=dub.cmd_dub_import)
    s = cs.add_parser("thumb", help="vẽ lại ảnh bìa từ lần make gần nhất")
    s.add_argument("slug")
    s.set_defaults(fn=_in_env(scli.cmd_thumb))
    for name, fn, h in (("make", scli.cmd_make, "voice → align → hình → nhạc → render (video dài + short)"),
                        ("images", scli.cmd_images, "vẽ nền + nhân vật"),
                        ("preview", scli.cmd_preview, "mở Remotion Studio")):  # fmt: skip
        s = cs.add_parser(name, help=h)
        s.add_argument("slug")
        s.add_argument("--only", nargs="*", default=[], help="id câu cần vẽ lại hình (vd b012 s03)")
        if name == "make":
            s.add_argument("--which", choices=["all", "long", "short"], default="all", help="chỉ làm video dài / short (thử nhanh)")
        s.set_defaults(fn=_in_env(fn))
