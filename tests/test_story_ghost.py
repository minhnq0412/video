import json
import tempfile
import unittest
from pathlib import Path

from bookvid.facts import prompt as facts_prompt
from bookvid.reads import prompt as reads_prompt
from bookvid.stories import cli, prompt, schema, sfx, voice


def _ghost_sample_payload():
    return {
        "title": "Con Hẻm Đêm",
        "source": "Truyện ma tự sáng tác",
        "craft": {"hook": "question", "spine": "unanswered", "tone": "eerie", "ending": "twist", "motif": "tiếng gõ cửa", "question": "Ai gõ cửa lúc nửa đêm?"},
        "characters": [
            {"name": "Tôi", "gender": "male", "age": "young", "look": "young man in dark jacket"},
            {"name": "Bà tôi", "gender": "female", "age": "old", "look": "elderly woman in brown ba ba"},
            {"name": "Chú Bảo Vệ", "gender": "male", "age": "adult", "look": "night guard in uniform"},
        ],
        "places": [
            {"id": "hem-dem", "look": "a quiet village lane at midnight", "light": "cold silver moonlight"},
        ],
        "chapters": [
            {
                "title": "Tiếng Gõ Cửa",
                "beats": [
                    {
                        "speaker": "narrator",
                        "line": "Đêm khuya gió rít qua rặng tre đầu ngõ.",
                        "place": "hem-dem",
                        "mood": "night",
                        "sfx": "wind-howl",
                        "cast": [{"who": "Tôi", "pose": "nervous", "at": "left"}],
                    },
                    {
                        "speaker": "narrator",
                        "line": "Tôi bước chậm lại.",
                        "place": "hem-dem",
                        "mood": "dread",
                        "pause": True,
                        "cast": [{"who": "Tôi", "pose": "nervous", "at": "left"}],
                    },
                    {
                        "speaker": "Chú Bảo Vệ",
                        "line": "Nãy có ai đứng ở đầu hẻm thế!",
                        "place": "hem-dem",
                        "mood": "shock",
                        "camera": "punch",
                        "effect": "flash",
                        "cast": [{"who": "Chú Bảo Vệ", "pose": "scared", "at": "center"}],
                    },
                    {
                        "speaker": "narrator",
                        "line": "Ngoài ngõ tối đen như mực.",
                        "place": "hem-dem",
                        "mood": "night",
                        "cast": [{"who": "Tôi", "pose": "standing", "at": "left"}],
                    },
                    {
                        "speaker": "narrator",
                        "line": "Cả xóm im phăng phắc.",
                        "place": "hem-dem",
                        "mood": "night",
                        "cast": [{"who": "Tôi", "pose": "standing", "at": "left"}],
                    },
                    {
                        "speaker": "Bà tôi",
                        "line": "Cháu đừng mở cửa lúc nửa đêm.",
                        "place": "hem-dem",
                        "mood": "dread",
                        "emotion": "whisper",
                        "pause": True,
                        "hit": "đừng mở cửa",
                        "cast": [{"who": "Tôi", "pose": "listening", "at": "left"}, {"who": "Bà tôi", "pose": "pointing", "at": "right"}],
                    },
                    {
                        "speaker": "Tôi",
                        "line": "Cháu không thấy ai cả.",
                        "place": "hem-dem",
                        "mood": "dread",
                        "sfx": "none",
                        "cast": [{"who": "Tôi", "pose": "scared", "at": "left"}],
                    },
                    {
                        "speaker": "narrator",
                        "line": "Ngoài kia sương muối xuống dày đặc.",
                        "place": "hem-dem",
                        "mood": "night",
                        "cast": [{"who": "Tôi", "pose": "nervous", "at": "left"}],
                    },
                    {
                        "speaker": "narrator",
                        "line": "Cả con đường vắng ngắt.",
                        "place": "hem-dem",
                        "mood": "night",
                        "cast": [{"who": "Tôi", "pose": "nervous", "at": "left"}],
                    },
                    {
                        "speaker": "narrator",
                        "line": "Có thứ gì đó đang đứng sau lưng tôi.",
                        "place": "hem-dem",
                        "mood": "dread",
                        "emotion": "dramatic",
                        "pause": True,
                        "hit": "sau lưng tôi",
                        "cast": [{"who": "Tôi", "pose": "scared", "at": "left"}],
                    },
                ],
            }
        ],
    }


class StoryGhostTests(unittest.TestCase):
    def test_config_only_enables_sfx_and_thien_tam_duc_for_ghost(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            for kind in ("folk", "literature", "history", "ghost"):
                d = root / kind
                d.mkdir()
                (d / "story.toml").write_text(f'title = "T"\nkind = "{kind}"\n', encoding="utf-8")
                cfg = cli.load_cfg(d)
                self.assertTrue(cfg["voice"]["single_voice"])
                if kind == "ghost":
                    self.assertEqual(cfg["voice"]["preset"], "Thiền Tâm Đức")
                    self.assertTrue(cfg["sfx"]["enabled"])
                    self.assertFalse(cfg["music"]["short_enabled"])
                    self.assertTrue(sfx.is_ghost_sfx_enabled(cfg))
                else:
                    self.assertEqual(cfg["voice"]["preset"], "Hải Đăng")
                    self.assertFalse(cfg.get("sfx", {}).get("enabled", False))
                    self.assertFalse(sfx.is_ghost_sfx_enabled(cfg))
                    self.assertFalse(sfx.is_ghost_sfx_enabled(cfg, track="us"))

    def test_single_voice_uses_thien_tam_duc_and_preserves_toi_cast(self):
        with tempfile.TemporaryDirectory() as tmp:
            d = Path(tmp) / "ghost-case"
            d.mkdir()
            (d / "story.toml").write_text('title = "T"\nkind = "ghost"\n', encoding="utf-8")
            cfg = cli.load_cfg(d)
            raw_txt = json.dumps(_ghost_sample_payload(), ensure_ascii=False)
            script = cli.parse_and_check(d, raw_txt)
            # Single-voice mode collapses all speakers to narrator (Thiền Tâm Đức), while declared "Tôi" keeps its cast identity
            self.assertEqual([b.speaker for b in script.long_beats()], ["narrator"] * 10)
            self.assertEqual(script.long_beats()[6].cast[0].who, "Tôi")

            cast = voice.voices(cfg, script)
            self.assertEqual(cast["narrator"]["preset"], "Thiền Tâm Đức")
            self.assertEqual(cast["Tôi"]["preset"], "Thiền Tâm Đức")

            # Folk story still uses Hải Đăng
            df = Path(tmp) / "folk-case"
            df.mkdir()
            (df / "story.toml").write_text('title = "T"\nkind = "folk"\n', encoding="utf-8")
            folk_cfg = cli.load_cfg(df)
            folk_script = cli.parse_and_check(df, raw_txt)
            self.assertEqual([b.speaker for b in folk_script.long_beats()], ["narrator"] * 10)
            self.assertEqual(voice.voices(folk_cfg, folk_script)["narrator"]["preset"], "Hải Đăng")

    def test_sfx_staging_runs_only_for_ghost(self):
        with tempfile.TemporaryDirectory() as tmp:
            d = Path(tmp) / "ghost-sfx"
            (d / "public").mkdir(parents=True)
            (d / "story.toml").write_text('title = "T"\nkind = "ghost"\n', encoding="utf-8")
            cfg = cli.load_cfg(d)
            script = schema.StoryScript.from_dict(_ghost_sample_payload())
            beats = script.long_beats()
            tl = {
                "duration": 30.0,
                "beats": [
                    {"id": beats[0].id, "start": 0.3, "end": 2.0, "visual_end": 2.3, "clip": ""},
                    {"id": beats[1].id, "start": 2.5, "end": 4.0, "visual_end": 4.3, "clip": ""},
                    {"id": beats[2].id, "start": 5.0, "end": 7.5, "visual_end": 7.8, "clip": ""},
                    {"id": beats[3].id, "start": 8.0, "end": 10.0, "visual_end": 10.3, "clip": ""},
                    {"id": beats[4].id, "start": 10.5, "end": 13.0, "visual_end": 13.3, "clip": ""},
                    {"id": beats[5].id, "start": 14.0, "end": 17.0, "visual_end": 17.5, "clip": ""},
                    {"id": beats[6].id, "start": 18.0, "end": 20.0, "visual_end": 20.3, "clip": ""},
                    {"id": beats[7].id, "start": 20.5, "end": 22.0, "visual_end": 22.3, "clip": ""},
                    {"id": beats[8].id, "start": 22.5, "end": 24.0, "visual_end": 24.3, "clip": ""},
                    {"id": beats[9].id, "start": 25.0, "end": 28.5, "visual_end": 30.0, "clip": ""},
                ],
                "chapters": [{"title": "C1", "card": 0.0, "start": 0.3, "end": 28.5}],
            }
            alignment = {
                beats[5].id: {"words": [{"text": "đừng", "start": 0.5, "end": 0.7}, {"text": "mở", "start": 0.7, "end": 0.9}, {"text": "cửa", "start": 0.9, "end": 1.2}]},
                beats[9].id: {"words": [{"text": "sau", "start": 1.0, "end": 1.2}, {"text": "lưng", "start": 1.2, "end": 1.4}, {"text": "tôi", "start": 1.4, "end": 1.7}]},
            }
            out = sfx.prepare_story_sfx(d, cfg, script, "long", tl, alignment, beats)
            self.assertIsNotNone(out["sfx"])
            self.assertIn("wind-howl", out["sfx"])
            self.assertIn("jumpscare", out["sfx"])
            self.assertIn("door-creak", out["sfx"])
            self.assertIn("eerie-swell", out["sfx"])
            self.assertEqual(out["beatSfx"][beats[0].id][0], "wind-howl")
            self.assertNotIn(beats[1].id, out["beatSfx"])  # throttled so SFX never spams back-to-back
            self.assertEqual(out["beatSfx"][beats[2].id][0], "jumpscare")
            self.assertEqual(out["beatSfx"][beats[5].id], ("door-creak", 14.5))
            self.assertNotIn(beats[6].id, out["beatSfx"])  # explicit sfx="none"
            self.assertEqual(out["beatSfx"][beats[9].id], ("eerie-swell", 26.0))
            self.assertTrue((d / "public" / "sfx" / "wind-howl.wav").exists())
            self.assertTrue((d / "public" / "sfx" / "ambient-long.mp3").exists())

            # Non-ghost kind gets nothing
            (d / "story.toml").write_text('title = "T"\nkind = "folk"\n', encoding="utf-8")
            folk_cfg = cli.load_cfg(d)
            folk_out = sfx.prepare_story_sfx(d, folk_cfg, script, "long", tl, alignment, beats)
            self.assertIsNone(folk_out["sfx"])
            self.assertIsNone(folk_out["sfxAmbient"])
            self.assertEqual(folk_out["beatSfx"], {})

    def test_prompts_isolate_ghost_changes_and_preserve_reads_facts(self):
        ghost_p = prompt.build_prompt(
            title="Test Ma", author="", kind="ghost", notes="", min_m=0, max_m=0, wpm=235, short_min=90, short_max=135,
        )
        self.assertIn("Thiền Tâm Đức", ghost_p)
        self.assertIn("MỘT GIỌNG KỂ NGÔI THỨ BA", ghost_p)
        self.assertIn("Minh", ghost_p)
        self.assertIn("door-creak", ghost_p)
        self.assertIn("jumpscare", ghost_p)

        folk_p = prompt.build_prompt(
            title="Tấm Cám", author="", kind="folk", notes="", min_m=0, max_m=0, wpm=235, short_min=90, short_max=135,
        )
        self.assertIn("MỘT GIỌNG KỂ", folk_p)
        self.assertNotIn("door-creak", folk_p)
        self.assertNotIn("Thiền Tâm Đức", folk_p)

        # Ensure downstream prompt builders still work cleanly
        rp = reads_prompt.build_prompt(title="Sách", author="A", kind="novel", notes="", min_m=7, max_m=10, wpm=235, short_min=40, short_max=60)
        self.assertIn("BẠN LÀ AI", rp)
        fp = facts_prompt.build_prompt(title="Fact", notes="", min_m=4, max_m=10, wpm=235)
        self.assertIn("MỘT GIỌNG KỂ", fp)

    def test_short_min_duration_validation_removed(self):
        payload = _ghost_sample_payload()
        payload["short"] = {
            "title": "Short ngắn",
            "beats": [
                {"speaker": "narrator", "line": "Một câu mở đầu ngắn gọn chừng mười chữ thôi.", "place": "hem-dem"},
            ],
        }
        script = schema.StoryScript.from_dict(payload)
        cfg = cli.load_cfg(None)
        self.assertIsNone(prompt.check_length(script, cfg))


if __name__ == "__main__":
    unittest.main()
