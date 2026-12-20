"""Prompt shared by the foreign-market tracks: technical contract in English (every chatbot follows it well), the genre and
voice from the track module, and every spoken word written natively in the track's language."""

from __future__ import annotations

import json

from ..stories.prompt import KIT_SHELF, check_length, clean_notes, parse_answer, staging_rules, thin_chapters  # noqa: F401
from ..stories.schema import ACTIONS, CAMERAS, EFFECTS, EMOTIONS, MOODS, POSES, CAST_SLOTS

FIX_PROMPT = """The script you just sent has an error: {error}
Fix exactly this error and send the WHOLE script again (every chapter and the short) in a single ```json``` block, no explanations."""

THUMB_KINDS = {
    "split": "two characters face each other, a warm side against a red side (good vs evil)",
    "spotlight": "one character lit by a coloured light in a dark scene, the story title stacked beside them (secrets, betrayal, curses)",
    "poster": "two characters in a bright scene under a sunburst (adventure, love, treasure)",
    "wanted": "an old paper file: the villain's portrait pinned, a red stamp, a handwritten story title (crime, punishment, confession)",
    "bigface": "the main character's face, huge, on comic rays in the accent colour (raw emotion: shock, terror, rage)",
    "breaking": "a TV news frame: the scene, a BREAKING lower third carrying the story title, the character beside it (disasters, crimes, twists)",
    "circle": "a flat halftone poster in the accent colour, the character in a round portrait, the story title below (one strange character)",
    "comic": "a comic-book page: inked panels, halftone, the story title in a yellow explosion, the quote in a speech balloon (comedy, quarrels)",
    "callout": "loud flat accent colour, the scene as a tilted photo, a red circle + arrow on the other character, the story title on slabs (a missed detail, a secret)",
    "chalkboard": "a classroom chalkboard: chalk handwriting, doodled underline, the channel host pointing at it (lessons, explanations, fun facts)",
    "cinema": "a film poster: letterbox, cinematic grade, the character lit, an elegant spaced serif title (epic, tragic, fate)",
    "peek": "one flat accent colour, the story title giant across the frame, a character peeking up from the corner (a curious question, an unbelievable detail)",
    "newspaper": "a newspaper front page: masthead, serif headline, halftone photo, the quote as a pull quote (scandals, crimes, shocking news)",
}

EXAMPLE = {
    "title": "<YouTube title in the channel language: strong curiosity, the hook in the first 45 characters>",
    "source": "<the myth / tale / 'original story'>",
    "description": "<YouTube description, 2–3 sentences>",
    "hashtags": ["<hashtag>", "<hashtag>"],
    "craft": {"hook": "<…>", "spine": "<…>", "tone": "<…>", "ending": "<…>", "motif": "<the concrete motif>",
              "question": "<ONE overarching mystery or question carried through the entire video>"},
    "thumb": {"layout": "<one of the thumbnail kinds>", "accent": "#RRGGBB", "top": "<story name, very short>",
              "big": "<the ONE secondary hook, 2–4 words>", "quote": "<short shocking line, only shown by 'wanted'>",
              "place": "<id of the best-looking place>", "hero": {"who": "<main character>", "pose": "<strong emotion pose>", "label": "<name>"},
              "villain": {"who": "<antagonist / eerie figure>", "pose": "scheming|smug|furious|scared…", "label": "<label on the stamp>"}},
    "characters": [
        {"name": "<name in the channel language, used verbatim in focus and cast.who>", "gender": "female", "age": "young",
         "look": "<fixed appearance in English>",
         "kit": {"build": "woman", "hair": {"style": "long", "color": "#2A201A"},
                 "face": "long", "nose": "button", "eyes": "normal", "browStyle": "thin",
                 "top": {"kind": "dress", "main": "#4A6B82", "under": "#DCE6EE", "trim": "#2F4858"},
                 "bottom": {"kind": "none", "color": "#4A6B82"}, "feet": "shoes"}},
    ],
    "art": {"world": "<English: era, country, architecture / nature of THIS story>", "mood": "<English: the feel of the pictures>",
            "colors": "<English: this story's own colour script>"},
    "places": [{"id": "office-floor", "look": "<English: the place only, no people>", "light": "<English: time of day / weather>",
                "colors": "<English: 2-4 dominant colours of this place>"}],
    "chapters": [
        {"title": "<1–4 words>",
         "beats": [
             {"speaker": "narrator", "line": "<spoken line>", "emotion": "normal", "pause": False, "shot": "wide", "place": "office-floor",
              "mood": "warm", "focus": "<character>", "cast": [{"who": "<character>", "pose": "sad", "at": "left", "action": "idle"}],
              "camera": "zoom-in", "effect": "none", "hit": ""},
             {"speaker": "narrator", "line": "<someone walks in; the first person stays where they were>", "shot": "medium", "place": "office-floor",
              "focus": "<character 2>", "cast": [{"who": "<character>", "pose": "worried", "at": "left"},
                                                {"who": "<character 2>", "pose": "smug", "at": "right", "action": "enter-right"}]},
             {"speaker": "narrator", "line": "<the punchline>", "pause": True, "emotion": "dramatic", "shot": "medium", "place": "office-floor",
              "focus": "<character>", "cast": [{"who": "<character>", "pose": "shocked", "at": "left"}, {"who": "<character 2>", "pose": "smug", "at": "right"}],
              "camera": "punch", "hit": "<phrase inside the line>"},
         ]}
    ],
    "short": {"title": "<short title>", "description": "<1–2 sentence caption>", "hashtags": ["<hashtag>"],
              "beats": ["<same beat structure — a complete mini story ending on a twist or a question; never 'watch the full video'>"]},
}

POV_RULES = """
NARRATOR POV IS "{pov}" (replaces the channel host)
- "{pov}" is the ONLY voice of the whole video: speaks in first person ("I"), telling the whole story. EVERY beat has "speaker": "{pov}"
  (declare "{pov}" in "characters" like any character, using the exact same name). No other character has their own voice turn.
- Keep the storytelling voice below (conversational, reported speech, sensory detail), only changing who holds the mic.
- For scenes where "{pov}" was not present, tell it as what they learned later or heard from someone else.
"""

NARRATOR_VOICE_ONLY = """- EVERY beat has "speaker": "narrator". There is only one voice; characters never speak with their own voice.
- Characters' words go into the narration as reported speech, or the narrator quotes a short line inside the sentence.
- When a beat is about what a character does or says, set "focus" to that character's name (exactly as in "characters"):
  that character moves on screen while the narrator speaks. General comments: "focus" empty.
- The narrator is ONLY a voice: never put "narrator" in any cast, never use the place "narrator-room"."""

NARRATOR_HOST_ROOM = """- EVERY beat has "speaker": "narrator" (or "{pov}" if NARRATOR POV above is set). Only one voice tells the whole story;
  other characters' words go into the narration as reported speech or a short quoted line inside the narrator's sentence.
- When a beat is about what a character does or says, set "focus" to that character's name (exactly as in "characters"):
  that character moves on screen while the narrator speaks. General comments: "focus" empty.
- Built-in place "narrator-room" (the host's study): the host ("who": "narrator") may appear on screen ONLY in "narrator-room"
  for brief intro context, key turning-point commentary, or the closing question (~5–15% of beats). Never put "narrator"
  inside story places; during the story itself, the narrator is voice-only."""

TEMPLATE = """WHO YOU ARE
You are the scriptwriter of a faceless animated storytelling YouTube channel for {audience}.
Write EVERY spoken word (each "line"), the titles, the description, the hashtags, chapter titles and the short in {language}:
natural, native, spoken {language} — never a translation. Names and places are written the way {language} speakers write them.

{style}
{pov_rules}
ONE VOICE (mandatory)
{narrator_rules}

RETENTION (viewers stay for an unanswered question and for feelings, not for jokes)
- The first 20 seconds drop the viewer into a conflict or eerie mystery that raises a question they must see answered. No slow intro, no greeting.
- "craft.question" (mandatory): ONE overarching question carried through the entire video; each chapter answers a piece of it.
- One motif runs through the video (see craft), touched in every chapter and closed in the last line.
- Every chapter ends on a line that pulls into the next one. Every 5–7 beats something changes: a reveal, a turn, a sharp line.
- Concrete details you can see and hear instead of vague summaries. Never write "Part 1" / "Chapter 2" in the narration.
- End: the consequence, a quiet moment, the motif closed, one question for the viewer. No "like and subscribe".

{craft_rules}
CHANNEL SAFETY (advertiser-friendly, mandatory for the long video and the short)
- No swearing, no sexual content, no graphic violence or gore: deaths, fights and punishments are told briefly, never in detail.
- No real living people, celebrities, politics, religion bashing, or stereotypes about nationalities, regions or genders.
- Never glorify or teach crime, cheating, bullying or self-harm; wrongdoing is always seen as wrong.
- Titles create curiosity but never lie about the content.
- No sovereignty symbols in pictures or place looks: national flags, coats of arms, maps, borders, leaders' portraits, slogans.
  A flagpole or bunting is a plain flag of no country.

PACE AND LENGTH
{length_rule}
- Chapter titles: 1–4 words. Each beat = one or two short sentences = one picture. Pictures change often, places do not (see STAGING).

PICTURES (backgrounds: flat drawn scenes; characters: ready-made vector puppets composited on top)
- "characters": EVERY character who appears (max 14 total, max 8 named people; minor one-off figures can be named by role like "The Watchman").
  name (in {language}), gender ∈ male/female, age ∈ child/young/adult/old, look = fixed appearance in English.
  * SAME PERSON at another age/role (e.g. young vs old, alive vs apparition): declare separately with "same_as": "<main name>"
    so the face stays recognisable, and optional "tag" (1–4 words for the name plate, e.g. "20 years earlier", "night guard").
  * CROWDS: a group of people is one character with "crowd": true (look = one typical member); leaders are declared separately, never crowd.
  * MEN never use female hair or dresses (long, long_wavy, bob, hime, braid, bun_f, updo, dress…): they look female on the puppet.
- "kit" — EVERY character MUST have a kit (vector puppet, never AI-drawn):
  * ANIMALS: {{"animal": "<species>", "color": "#main", "accent": "#second"}} with species ∈ ["phoenix", "bird", "rooster", "fish", "tiger", "bear", "fox", "dog", "cat", "horse", "buffalo", "pig", "goat", "deer", "elephant", "turtle", "frog", "crab", "dragon", "rabbit", "monkey", "mouse"].
  * PEOPLE (ghosts, spirits and monsters in human form too): build ∈ {builds}; hair = {{"style": one of {hairs}, "color": "#hex"}};
    beard (optional) = {{"style": one of {beards}, "color": "#hex"}}; head (hat, optional) ∈ {heads}; headColor = "#hex";
    top = {{"kind": one of {tops}, "main": "#main", "under": "#inner", "trim": "#trim"}}; bottom = {{"kind": one of {bottoms}, "color": "#hex"}}
    ("none" with robe / dress); feet ∈ {feet}; cape (optional) = "#hex"; glasses (optional) ∈ round, square. {outfit_hint}
    FACE & TONE (give every character their own): face ∈ {faces}; nose ∈ {noses}; eyes ∈ {eyes}; browStyle ∈ {brows};
    marks (optional list) ⊂ {marks}; skin (optional "#hex", e.g. pale/ashen "#DCE4EA" for ghosts); eyeColor (optional "#hex");
    neck (optional) ∈ {necks} + neckColor; bag (optional) ∈ {bags} + bagColor.
    Every character its own palette, easy to tell apart. VARY the wardrobe: not every character in the same kind of top; change
    hair, hats, beards, glasses, capes by role; do not reuse the character palettes of earlier stories.
- "art": the ART DIRECTION of THIS story (English), chosen for this story, never one template for every video:
  {{"world": era + country + typical architecture / nature, "mood": the feel of the pictures (bright, gloomy, eerie…),
  "colors": the story's colour script}}. E.g. a Tokyo office revenge drama: glass, fluorescent light, cool grey-blue with one
  warm accent; a Greek myth: white marble, olive hills, Aegean blue, gold. Sad stories darker, comic ones brighter.
  Two stories never share a colour script.
- "places": 5–12 settings: short id (a-z, -) + look in English: the place and its objects only, ABSOLUTELY no people,
  + "light" (time of day / weather / light of this scene) + "colors" (2–4 dominant colours of THIS place, within the story's script).
  Never start with "straight-on view" or any stock framing. Each look gives what is SPECIFIC to that place: materials and
  2–4 objects true to the era and country. Two places of one story never look alike (other place, other time, other colours).
- The action happens in the RIGHT place: a rescue on a ship's mast needs a ship deck / harbour place, not a prison yard.
  A change of place = a new place; never bring another place's set pieces along.
- Furniture already in a look (table, bed, shelves, wall…) is NOT declared again as "props" unless someone sits / lies /
  climbs / hides on it ("on"). Set pieces nobody uses are dropped when the video is built.

STAGING — CONTINUOUS (the pictures must flow like one film, never reset after each line)
- A SCENE = consecutive beats with the same "place". Keep the place until the story really moves elsewhere or later in time.
- In a scene, the "cast" of EVERY beat lists EVERYONE present (max 4 people + 1 crowd), not only who is talked about,
  and each person keeps the same "at" for the whole scene.
- Someone arriving: action "enter-left"/"enter-right" on that beat. Someone leaving: "exit-left"/"exit-right", then gone from later casts.
- The focus character changes "pose" with what they do; the others listen, watch, react.
- "shot": wide = establishing, start of each scene · medium = everyone in the scene · closeup = ONLY when one person is alone.
  About 55% medium, 25% wide, 20% closeup. Never "insert" or "quote".
- "mood" (background tint when place is empty): {moods}.
- "cast": who = a character name; pose ∈ {poses}; at ∈ {slots}; action ∈ {actions}; pose_after (optional) = pose at the "hit".
  Pose and action must match the action told (walking/running/sneaking, climbing, carrying, eating, falling + "fall"…).
- "emotion" of the voice: {emotions}. "pause": true before a punchline or a turning point (2–4 per chapter).
- "camera" ∈ {cameras} ("punch" = a hard zoom on the focus character at the "hit", max 1/4 of beats). "effect" ∈ {effects}.
- "hit" = a phrase copied EXACTLY from the "line"; pose_after / punch / effect fire when it is spoken (empty = start of the line).

{staging}
THUMBNAIL (field "thumb": decides whether people click)
- "layout": one of: {thumb_kinds}. {recent_layouts}Pick what fits this story and differs from the recent ones.
- The story / book name from "source" or "title" is the largest text on the cover. "top": a concise version of that name.
  "big": the ONE secondary hook, 2–4 words in {language}, sharp and true; it must not overpower or repeat the title.
- "hero" / "villain": who (a character with a kit), pose = a STRONG emotion, label = short name. "place": the best-looking place id.

SHORT (YouTube Shorts / TikTok)
- Field "short": its OWN script, {short_min}–{short_max} seconds (≈ {short_min_words}–{short_max_words} {unit}), vertical, same characters and places,
  same staging rules. The first line must hold the viewer in 2 seconds.
- OPENING LEAD-IN (long video AND short, user 2026-12-15): the very first beat is a short storyteller's lead-in that sets the time,
  age and situation, the way a person tells a true story ("The summer I was nine, on a scorching June afternoon…", "Back then our
  village had no electricity…") — then straight into the strange / tense moment (the hook). It still shows someone doing something.
- SHORT FIRST 1–2 SECONDS (TikTok keeps or loses the viewer there): the lead-in is told OVER the story's most dramatic picture
  (the fire burning, the chase, the fall, the scream) with people acting and a punch-in camera — never a still scene, one
  person standing / walking about, or the camera circling a character.
- The short tells the WHOLE story in brief, start to real ending: opening, the knot, escalation, climax, outcome and the final
  punchline — each stage in 1–3 beats, keeping only its main point and its best detail / line / gag. Cut detail, never a stage;
  never stop on a cliffhanger (user 2026-12-15: a Short that stopped mid-story felt cut off).
- NEVER mention a long/full video, the channel, part 2, next episode, a link, subscribe, follow, "comment to find out" — not in the
  lines, the short title or the description. The pull comes from the content alone.

ANSWER FORMAT (mandatory)
- Reply with ONE ```json ... ``` block in exactly this structure, no explanations. Write ALL chapters in full, no "...".

```json
{example}
```
──────────────────────────────
STORY: {title}
{author_line}
MY NOTES (may be empty — then use your own knowledge / invent an original story that follows the rules):
<notes>
{notes}
</notes>
"""


def length_rule(target_m: float, wpm: int, unit: str) -> str:
    lo, hi = int(target_m * wpm * 0.9), int(target_m * wpm * 1.2)
    parts = "5–8 chapters,\n  each chapter 2–4 scenes" if target_m <= 10 else "7–10 chapters,\n  each chapter 3–5 scenes"
    return (f"- Long video: TARGET {lo}–{hi} {unit} of narration (≈ {int(target_m)}–{int(target_m * 1.2)} minutes), {parts}.\n"
            f"  Length comes from depth — build every moment into a scene (who stands where, what they see,\n"
            f"  hear, fear) — never from padding or repetition. Count your {unit} per chapter before answering.")


def build(style: dict, *, title: str, author: str, kind: str, notes: str, min_m: float, max_m: float, wpm: int,
          short_min: float, short_max: float, pov: str = "", recent_layouts: list[str] | None = None,
          recent_crafts: list[dict] | None = None, target_m: float = 12) -> str:  # fmt: skip
    from ..stories.prompt import CRAFT_MENU, CRAFT_RULES

    unit = style["unit"]
    recent = [x for x in (recent_layouts or []) if x in THUMB_KINDS]
    craft = CRAFT_RULES.format(
        hooks="; ".join(f'"{k}"' for k in CRAFT_MENU["hook"]), spines="; ".join(f'"{k}"' for k in CRAFT_MENU["spine"]),
        tones="; ".join(f'"{k}"' for k in CRAFT_MENU["tone"]), endings="; ".join(f'"{k}"' for k in CRAFT_MENU["ending"]),
        recent=("  Recent videos (newest first) — do not repeat the last hook+spine, never the same full combo:\n"
                + "".join(f"   · {c.get('title', '')}: hook={c.get('hook')}, spine={c.get('spine')}, tone={c.get('tone')}, ending={c.get('ending')}"
                          + (f", colors=\"{c['colors']}\" (the new art.colors must differ)" if c.get("colors") else "") + "\n"
                          for c in recent_crafts or []) if recent_crafts else ""))
    craft = (craft.replace("CÔNG THỨC KỂ (mục \"craft\" — mỗi video một tổ hợp riêng, để kênh không bao giờ lặp lại chính mình)",
                           "STORYTELLING RECIPE (field \"craft\" — a different combination for every video)")
             .replace("- Chọn và ghi vào", "- Choose and write into").replace("<mô-típ cụ thể của truyện này>", "<this story's concrete motif>")
             .replace("- Chọn tổ hợp HỢP TRUYỆN NÀY NHẤT. Câu mở đầu, mô-típ, câu hỏi cho khán giả và câu kết phải mới hoàn toàn, không na ná video nào trước.",
                      "- Pick the combination that fits THIS story best; opening line, motif and ending must be new."))
    return TEMPLATE.format(
        audience=style["audience"], language=style["language"], style=style["style"].strip(), craft_rules=craft,
        pov_rules=POV_RULES.format(pov=pov.strip()) if pov.strip() else "",
        narrator_rules=(NARRATOR_HOST_ROOM.format(pov=pov.strip() or "narrator")
                        if style.get("narrator_room") else NARRATOR_VOICE_ONLY),
        length_rule=length_rule(target_m, wpm, unit), unit=unit, outfit_hint=style.get("outfit_hint", ""),
        **{k: ", ".join(v) for k, v in KIT_SHELF.items()},
        moods=", ".join(MOODS), poses=", ".join(POSES), slots=", ".join(CAST_SLOTS), actions=", ".join(ACTIONS),
        emotions=", ".join(EMOTIONS), cameras=", ".join(CAMERAS), effects=", ".join(EFFECTS),
        thumb_kinds="; ".join(f'"{k}" = {v}' for k, v in THUMB_KINDS.items()),
        staging=staging_rules(),
        recent_layouts=(f"Recent stories used: {', '.join(recent)} — not the same as the last one. " if recent else ""),
        short_min=int(short_min), short_max=int(short_max), short_min_words=int(short_min / 60 * wpm), short_max_words=int(short_max / 60 * wpm),
        example=json.dumps(EXAMPLE, ensure_ascii=False, indent=1),
        title=title.strip(), author_line=f"AUTHOR / SOURCE: {author.strip()}" if author.strip() else "",
        notes=clean_notes(notes) or "(empty)",
    )
