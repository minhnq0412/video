import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from bookvid.web import export_api


class MarkPostedTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.item = Path(self.temp.name) / "sample"
        for folder in ("out", "cache", "work", "public"):
            (self.item / folder).mkdir(parents=True, exist_ok=True)
            (self.item / folder / "data.bin").write_bytes(b"generated")
        (self.item / "out" / "video.mp4").write_bytes(b"video")
        (self.item / "notes.md").write_text("notes", encoding="utf-8")
        (self.item / "script.json").write_text("{}", encoding="utf-8")

    def tearDown(self):
        self.temp.cleanup()

    def mark_posted(self, *, is_busy=False):
        with (
            patch.object(export_api, "item_dir", return_value=self.item),
            patch.object(export_api, "busy", return_value=is_busy),
            patch.object(export_api, "item_title", return_value="Sample"),
        ):
            return export_api.mark_posted_one("story", "sample", lambda _: None)

    def test_marks_posted_and_removes_generated_files_without_copying(self):
        with patch.object(export_api.shutil, "copyfile") as copyfile:
            result = self.mark_posted()

        self.assertEqual(result["action"], "posted")
        self.assertTrue(all(not (self.item / name).exists() for name in export_api.LEFTOVERS))
        self.assertEqual((self.item / "notes.md").read_text(encoding="utf-8"), "notes")
        self.assertEqual((self.item / "script.json").read_text(encoding="utf-8"), "{}")
        self.assertEqual(json.loads((self.item / export_api.MARKER).read_text())["action"], "posted")
        copyfile.assert_not_called()

    def test_requires_a_finished_video_before_deleting_anything(self):
        (self.item / "out" / "video.mp4").unlink()

        with self.assertRaisesRegex(RuntimeError, "chưa có video"):
            self.mark_posted()

        self.assertTrue((self.item / "work" / "data.bin").exists())
        self.assertFalse((self.item / export_api.MARKER).exists())

    def test_refuses_to_clean_an_item_that_is_still_running(self):
        with self.assertRaisesRegex(RuntimeError, "đang được sản xuất"):
            self.mark_posted(is_busy=True)

        self.assertTrue((self.item / "out" / "video.mp4").exists())
        self.assertTrue((self.item / "work" / "data.bin").exists())

    def test_posted_endpoint_starts_without_a_destination(self):
        body = export_api.PostedBody(items=[export_api.Item(kind="story", slug="sample")])
        with (
            patch.object(export_api, "item_dir", return_value=self.item),
            patch.object(export_api, "_start_items") as start,
        ):
            result = export_api.start_mark_posted(body)

        self.assertEqual(result, {"ok": True})
        start.assert_called_once_with(body.items, None, "posted")
