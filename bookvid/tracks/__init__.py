"""Foreign-market channels, each its own track with its own topics, data, config, prompt, image library and web page.

    us  Mỹ   — ghost stories, urban legends and eerie mysteries, in English (long 16:9 + Short)
    jp  Nhật — original animated drama stories with a comeuppance (スカッと), in Japanese
    kr  Hàn  — original animated drama stories with a satisfying ending (사이다 썰), in Korean

They run on the story engine (bookvid/stories) under their own environment (stories.cli.use_env(<track>)), like facts do.
Data: markets/<track>/stories/<slug>/, config: markets/<track>/stories.toml (a complete file, not an overlay).
"""

TRACKS: dict[str, dict] = {
    "us": {"label": "Mỹ · Chuyện ma", "lang": "en", "count": "words",
           "kinds": {"ghost": "Chuyện ma / Kinh dị",
                     "legend": "Truyền thuyết đô thị / Địa điểm ma ám",
                     "true": "Chuyện rùng rợn có thật / Bí ẩn"}},
    "jp": {"label": "Nhật · Truyện mâu thuẫn", "lang": "ja", "count": "chars",
           "kinds": {"drama": "Truyện hả dạ (スカッと)"}},
    "kr": {"label": "Hàn · Truyện mâu thuẫn", "lang": "ko", "count": "words",
           "kinds": {"drama": "Truyện kể 사이다 썰"}},
}
