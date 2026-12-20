"""Story videos: folk tales / literary works retold in a comedic animated-storytelling style.

One story → a long YouTube video (16:9, ~10–15 min, chapters) + one Short (9:16, ~45–70 s).
Narrator + character dialogue with one voice per character, shot sizes (wide / medium / close-up /
insert), mood backgrounds drawn in code, chapter title cards.

Fully separate from books and clips: own data dir (stories/<slug>/), own config (stories.toml),
own Remotion compositions ("StoryLong", "StoryShort"). It only *reuses* shared building blocks
(VieNeu, Whisper alignment worker, Z-Image worker, cut-out worker, audio helpers, music library).
"""


class StoryError(RuntimeError):
    pass
