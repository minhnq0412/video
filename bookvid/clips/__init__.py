"""Short vertical clips (9:16, ~45–75 s): a stick-figure hero in coloured scenes, word-by-word captions,
character motion from cut-out layers.

Fully separate from the book-review pipeline: own data dir (clips/<slug>/), own config (clips.toml),
own Remotion composition ("Clip"). It only *reuses* shared building blocks read-only
(VieNeu voice, Whisper alignment worker, Z-Image worker, audio helpers, music library).
"""


class ClipError(RuntimeError):
    pass
