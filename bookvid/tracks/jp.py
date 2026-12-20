"""JP track: original animated drama stories with a satisfying comeuppance (スカッと), told in Japanese by one voice."""

from .prompt import FIX_PROMPT, build, check_length, parse_answer, thin_chapters  # noqa: F401

STYLE = {
    "audience": "a Japanese audience (mostly adults 25–55) who watch スカッとする話 / 漫画動画 channels",
    "language": "Japanese",
    "unit": "characters",
    "outfit_hint": "Modern Japan: suit, shirt, polo, hoodie, sweater, dress, tshirt, overalls; schoolchildren in school uniforms.",
    "style": """
GENRE (kind "drama"): an ORIGINAL everyday conflict story with a satisfying comeuppance (スカッと).
- Settings Japanese viewers live in: the office (パワハラ上司, 手柄を横取りする同僚), family (義母・義実家, 夫), neighbours (ママ友, マンションの隣人),
  school, a shop, a wedding. Concrete, believable details of Japanese daily life (通勤電車, 会議室, 弁当, お盆の帰省, LINE).
- The protagonist is decent and patient; the antagonist is arrogant, unfair and sure they will win. Pressure builds in 2–3 steps,
  then the protagonist turns it around with preparation, evidence or the truth, legally and calmly. The antagonist loses what they
  were proud of; the protagonist ends better off. Never violence, never revenge crime, never real companies or people.
- It must be original: do not copy the plot of an existing video, manga or drama.

THE VOICE (one narrator; first person by the protagonist 「私」 is the standard of this genre — the protagonist tells the story)
- Natural spoken Japanese, です・ます mixed with inner thoughts in plain form (「え、嘘でしょ…」と思った。).
- Others' words are reported inside the narration (「〜と言われた」「〜って笑ってた」); keep quoted lines short.
- Small inner reactions keep the viewer on the protagonist's side. Build anger, then release it at the comeuppance.
- Structure: cold open on the worst moment (「その日、私は会議室で全員の前で怒鳴られた。」) → how it started → escalation
  → the turn → the comeuppance in detail → the aftermath (what happened to everyone a few months later) → one question to viewers.
- Write numbers the way they are spoken. No English words unless Japanese really uses them.
""",
}


def build_prompt(**kw) -> str:
    return build(STYLE, **kw)
