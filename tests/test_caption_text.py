import unittest
from pathlib import Path

from PIL import ImageFont

from open_storyline.nodes.core_nodes.generate_script import _split_by_comma
from open_storyline.nodes.core_nodes.render_video import PillowSubtitleRenderer

FONT = Path(__file__).resolve().parents[1] / "resource/fonts/SourceHanSansSC/SourceHanSansSC-Normal.otf"


class CaptionSplitTest(unittest.TestCase):
    def test_english_numbers_stay_together(self):
        self.assertEqual(
            _split_by_comma("Each tube holds 3.5 ml, enough for 1,000 uses. Try v2.0 today!"),
            ["Each tube holds 3.5 ml", "enough for 1,000 uses", "Try v2.0 today"],
        )

    def test_chinese_punctuation_still_splits(self):
        self.assertEqual(_split_by_comma("保湿24小时，含3.5%烟酰胺。立即试用！"), ["保湿24小时", "含3.5%烟酰胺", "立即试用"])


@unittest.skipUnless(FONT.exists(), "caption font not downloaded")
class CaptionWrapTest(unittest.TestCase):
    def setUp(self):
        self.font = ImageFont.truetype(str(FONT), 40)
        self.wrap = PillowSubtitleRenderer._wrap_text_by_width

    def width(self, text):
        return self.font.getlength(text)

    def test_english_wraps_between_words(self):
        text = "Hydrating face cream with ceramides for sensitive skin"
        lines = self.wrap(text, self.font, int(self.width("Hydrating face cream")) + 1).split("\n")
        self.assertGreater(len(lines), 1)
        self.assertEqual(" ".join(lines), text)

    def test_chinese_wraps_between_characters(self):
        text = "这款面霜含有神经酰胺适合敏感肌"
        lines = self.wrap(text, self.font, int(self.width("这款面霜含有")) + 1).split("\n")
        self.assertEqual(lines[0], "这款面霜含有")
        self.assertEqual("".join(lines), text)

    def test_mixed_text_and_overlong_word(self):
        max_w = int(self.width("Supercalifra")) + 1
        lines = self.wrap("用 Supercalifragilistic 面霜", self.font, max_w).split("\n")
        self.assertTrue(all(self.width(line) <= max_w for line in lines))
        self.assertEqual("".join(lines).replace(" ", ""), "用Supercalifragilistic面霜")


if __name__ == "__main__":
    unittest.main()
