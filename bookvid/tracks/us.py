"""US track: English ghost stories, urban legends, and eerie mysteries, told in American English by one voice."""

from .prompt import FIX_PROMPT, build, check_length, parse_answer, thin_chapters  # noqa: F401

KIND_RULES = {
    "ghost": """GENRE (kind "ghost" = supernatural ghost story / haunting)
- Tell a gripping, atmospheric ghost story — either an original tale or a faithful retelling of a classic haunting.
- Ground the haunting in an ordinary, believable place (an old apartment, a quiet highway diner, a mountain cabin, a night-shift ward)
  before the wrongness creeps in. The contrast between mundane life and the uncanny is what makes it stick.
- Let dread build in steps: one small odd detail → a pattern nobody can explain away → a direct encounter → the reveal of what was
  always there → a chilling consequence or lingering detail at the end.""",
    "legend": """GENRE (kind "legend" = urban legend / cursed object / haunted place folklore)
- Root the story in local lore, a specific haunted road, building, ritual, or cursed object, and show what happens when someone
  ignores the warning or goes looking for proof.
- Separate what people say ("they say if you stop at mile marker twelve…") from what happens to the protagonist scene by scene.""",
    "true": """GENRE (kind "true" = true-style eerie encounter / unexplained mystery)
- Tell it like a documented late-night mystery or first-hand encounter anchored in concrete, realistic details (timestamps, weather,
  everyday jobs, police or witness notes — without inventing fake real-person names or real victims).
- Never force a neat Hollywood monster explanation if the power of the story is what stayed unexplained.""",
}

BASE_STYLE = {
    "audience": "an American audience (adults and teens) who love late-night ghost stories, eerie mysteries, urban legends and campfire horror",
    "language": "American English",
    "unit": "words",
    "narrator_room": True,
    "outfit_hint": (
        "Dress living characters for the story's real era and setting (modern: hoodie, shirt, suit, jacket, uniform; rural: flannel, overalls; "
        "period: dress, robe, cloak). For ghosts, spirits and eerie apparitions (still using a vector puppet kit — never AI-drawn), "
        "use pale/ashen \"skin\" (\"#DCE4EA\" or \"#CFD8DC\"), dark or glowing \"eyeColor\" (\"#1A1A20\", \"#88E5FF\", \"#D9443A\"), "
        "\"marks\": [\"bags\"] or [\"scar\"], muted/shadowy colours, \"hood\" / \"veil\" / \"cape\", or \"long_wavy\" / \"white_long\" hair."
    ),
}

BODY_STYLE = """
{kind_rule}

THE STORYTELLER'S VOICE (like MrBallen / Bedtime Stories / late-night campfire storytelling — eerie, calm, impossible to click away from)
- Conversational, vivid American English: short sentences when fear hits, longer atmospheric ones when setting the room.
- Anchor every scene in concrete sensory details you can see and hear: a humming refrigerator, wet boot prints on hardwood,
  a porch light flickering at 2:14 a.m., a latch clicking from the inside. Avoid vague adjectives like "very scary" or "terrifying".
- QUIET BEATS: right before or after a chilling reveal, put ONE sharp sentence in its own beat with "pause": true,
  emotion "whisper" or "dramatic", mood "dread" or "night", camera "static" or slow "zoom-in". 2–4 per chapter.
- Use "narrator-room" sparingly (opening hook context if helpful, key turning-point reflection, closing question — ~5–15% of beats;
  max 1 beat in the Short). Inside story scenes, keep the narrator off-screen and voice-only.
- "craft.tone": prefer "eerie", "suspense", or "tragic" (never comedic/slapstick).
- Channel safety: eerie atmosphere and psychological dread only — NO graphic gore, torture, sexual violence, self-harm or real victims.
- Structure: cold open on the most unsettling moment (no greeting first) → brief setup of the place and who is there →
  escalating strange signs → the confrontation / reveal → the aftermath and one lingering question for the viewer.
"""


def build_prompt(**kw) -> str:
    kind = kw.get("kind") or "ghost"
    rule = KIND_RULES.get(kind, KIND_RULES["ghost"])
    style = {**BASE_STYLE, "style": BODY_STYLE.format(kind_rule=rule)}
    return build(style, **kw)
