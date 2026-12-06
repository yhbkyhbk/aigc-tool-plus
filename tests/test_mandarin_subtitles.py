import json
import unittest
from unittest.mock import AsyncMock

from langchain_core.messages import AIMessage

from open_storyline.mandarin_edit import replace_caption_text, translate_captions


class MandarinSubtitleTest(unittest.IsolatedAsyncioTestCase):
    async def test_translation_and_review_preserve_timing(self):
        original = [(150, 750, "大家好"), (1150, 3475, "今天展示面霜")]
        model = AsyncMock()
        model.ainvoke.return_value = AIMessage(content=json.dumps({
            "2": "Today I’m showing a face cream.",
            "1": "Hello, everyone.",
        }))

        translated = await translate_captions(original, model)
        self.assertEqual(translated, [
            (150, 750, "Hello, everyone."),
            (1150, 3475, "Today I’m showing a face cream."),
        ])
        reviewed = replace_caption_text(translated, ["Hello.", "Here’s a sample face cream."])
        self.assertEqual([cue[:2] for cue in reviewed], [cue[:2] for cue in original])
        self.assertEqual(reviewed[1][2], "Here’s a sample face cream.")

    async def test_missing_translation_is_reported(self):
        model = AsyncMock()
        model.ainvoke.return_value = AIMessage(content='{"1":"Hello."}')
        with self.assertRaisesRegex(ValueError, "omitted"):
            await translate_captions([(0, 1000, "你好"), (1000, 2000, "再见")], model)
