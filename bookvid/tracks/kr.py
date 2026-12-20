"""KR track: original animated story narration (썰 / 사연) with a satisfying ending (사이다), told in Korean by one voice."""

from .prompt import FIX_PROMPT, build, check_length, parse_answer, thin_chapters  # noqa: F401

STYLE = {
    "audience": "a Korean audience (adults 20–50) who watch 사연 / 썰 animation channels",
    "language": "Korean",
    "unit": "words",
    "outfit_hint": "Modern Korea: suit, shirt, polo, hoodie, sweater, dress, tshirt; students in school uniforms.",
    "style": """
GENRE (kind "drama"): an ORIGINAL everyday conflict story (사연) with a satisfying, refreshing ending (사이다 결말).
- Settings Korean viewers live in: the company (갑질 팀장, 공을 가로채는 동기), family (시댁, 명절, 결혼 준비), relationships
  (전 남친, 바람), neighbours (층간소음), school. Concrete Korean daily-life details (카톡, 회식, 아파트 단지, 편의점, 추석).
- The protagonist is patient and fair; the antagonist is entitled and sure they will win. Pressure builds in 2–3 steps, then the
  protagonist turns it around with evidence, preparation or the truth, legally and calmly; the antagonist loses face. No violence,
  no revenge crimes, no real companies or people.
- It must be original: do not copy an existing video, webtoon or drama.

THE VOICE (one narrator: the protagonist tells their own story in the first person, 반말 storytelling style like 썰 channels)
- Natural spoken Korean: "~했음", "~거든", "~더라고" rhythm mixed with full sentences; inner thoughts ("아니 이게 말이 돼?").
- Others' words reported inside the narration ("~라고 하더라", "~래"); quoted lines stay short.
- Structure: cold open on the worst moment → how it started → escalation → the turn → the 사이다 moment in detail → aftermath
  → a question to the viewers ("여러분이라면 어떻게 했을 것 같아?").
- Numbers as spoken. No English words unless Koreans really use them.
""",
}


def build_prompt(**kw) -> str:
    return build(STYLE, **kw)
