import unittest

from bookvid.stories import cli, prompt, schema, vectorbg


class StoryNightTests(unittest.TestCase):
    def test_ghost_story_places_resolve_night_and_indoor(self):
        # Indoor Vietnamese house with floor/bed/altar/oil lamp must be mode="in" and night=True
        nha = vectorbg.compose(
            "a small Vietnamese house with a clay floor, a wooden bed, an ancestral altar with a single oil lamp, and a betel tray on a low table",
            "test:nha",
            light="a single oil lamp, dim and flickering, deep shadows in the corners",
            kind="ghost",
        )
        self.assertEqual(nha["mode"], "in")
        self.assertTrue(nha["night"])

        # Outdoor moonlit well
        gieng = vectorbg.compose(
            "an old stone well with a wooden bucket and rope, surrounded by a mossy brick platform, a large banyan tree overhead, and a small shrine",
            "test:gieng",
            light="moonlight filtering through the banyan leaves, silver and green",
            kind="ghost",
        )
        self.assertEqual(gieng["mode"], "out")
        self.assertTrue(gieng["night"])

        # Outdoor lane with flickering streetlamp
        hem = vectorbg.compose(
            "a narrow dirt lane behind a village well, lined with low tile-roofed houses on both sides, bamboo hedges, a single flickering streetlamp at the far end",
            "test:hem",
            light="full moon night, silver light and deep shadows, one failing streetlamp",
            kind="ghost",
        )
        self.assertEqual(hem["mode"], "out")
        self.assertTrue(hem["night"])
        self.assertIn("lamp-post-old", [p["kind"] for p in hem["pieces"]])

    def test_ghost_story_supports_explicit_daytime_and_night_default(self):
        day_market = vectorbg.compose(
            "a busy village market with bamboo stalls",
            "test:day",
            light="bright morning sunlight",
            kind="ghost",
        )
        self.assertFalse(day_market["night"])

        unnamed_ghost = vectorbg.compose(
            "an old empty courtyard with a banyan tree",
            "test:default",
            kind="ghost",
        )
        self.assertTrue(unnamed_ghost["night"])

        folk_day = vectorbg.compose(
            "an old empty courtyard with a banyan tree",
            "test:folk",
            kind="folk",
        )
        self.assertFalse(folk_day["night"])

    def test_add_vector_sets_passes_light_and_kind(self):
        script = schema.StoryScript.from_dict({
            "title": "Truyện ma test",
            "source": "Tự sáng tác",
            "characters": [{"name": "An", "gender": "male", "age": "young", "look": "young man"}],
            "places": [
                {"id": "day-yard", "look": "a village courtyard", "light": "bright afternoon sunlight"},
                {"id": "night-lane", "look": "a quiet dirt lane", "light": "cold moonlight at midnight"},
            ],
            "chapters": [{
                "title": "Chương 1",
                "beats": [
                    {"id": "b001", "speaker": "narrator", "line": "Ban ngày trời nắng.", "place": "day-yard", "mood": "calm", "cast": [{"who": "An", "pose": "standing", "at": "center"}]},
                    {"id": "b002", "speaker": "narrator", "line": "Đêm khuya lạnh lẽo.", "place": "night-lane", "mood": "night", "cast": [{"who": "An", "pose": "scared", "at": "center"}]},
                ],
            }],
        })
        beats = script.long_beats()
        out_beats = [{"page": False, "mood": b.mood} for b in beats]
        cli.add_vector_sets({"kind": "ghost"}, script, beats, out_beats, d=None)
        self.assertFalse(out_beats[0]["bgSet"]["night"])
        self.assertTrue(out_beats[1]["bgSet"]["night"])

    def test_vocab_and_prompt_include_night_kit_items(self):
        self.assertIn("oil-lamp", schema.ITEMS)
        self.assertIn("flashlight", schema.ITEMS)
        self.assertIn("oil-lamp", schema.PROPS)
        p = prompt.build_prompt(
            title="Test", author="", kind="ghost", notes="", min_m=0, max_m=0, wpm=235, short_min=90, short_max=135,
        )
        self.assertIn("BAN ĐÊM VÀ BAN NGÀY", p)


if __name__ == "__main__":
    unittest.main()
