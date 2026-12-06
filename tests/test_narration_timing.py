import unittest

import numpy as np

from open_storyline.nodes.core_nodes.generate_script import (
    _estimate_script_budget,
    _number_mentioned,
    _script_feedback,
)
from open_storyline.nodes.core_nodes.group_clips import _make_single_group_fallback
from open_storyline.nodes.core_nodes.render_video import _contrasting_stroke
from open_storyline.utils.speech_align import align_units, snap_boundaries

SR = 16000


def _speech(*parts):
    """Build test audio from (kind, seconds) parts: 'v' is a tone, 's' is silence."""
    chunks = []
    for kind, seconds in parts:
        n = int(SR * seconds)
        if kind == "v":
            chunks.append(0.5 * np.sin(2 * np.pi * 220 * np.arange(n) / SR))
        else:
            chunks.append(np.zeros(n))
    return np.concatenate(chunks).astype(np.float32)


class ScriptRulesTest(unittest.TestCase):
    def test_budget_units(self):
        self.assertEqual(_estimate_script_budget(10, "zh")["unit"], "chars")
        en = _estimate_script_budget(10, "en")
        self.assertEqual((en["unit"], en["min_chars"], en["max_chars"]), ("words", 18, 23))

    def test_numbers_in_digits_or_words(self):
        self.assertTrue(_number_mentioned("3", "with three ceramides"))
        self.assertTrue(_number_mentioned("3.5", "3.5% niacinamide"))
        self.assertFalse(_number_mentioned("5", "3.5% niacinamide"))
        self.assertTrue(_number_mentioned("50", "50毫升"))

    def test_feedback_flags_missing_facts_and_length(self):
        budgets = {"g1": {"unit": "words", "min_chars": 8, "max_chars": 10}}
        feedback = _script_feedback(
            ["g1"],
            {"g1": " ".join(["word"] * 20) + " 50 ml jar."},
            budgets,
            ["50 ml jar", "3 ceramides"],
            is_chinese=False,
        )
        self.assertTrue(any("3 ceramides" in f for f in feedback))
        self.assertFalse(any("50 ml jar" in f for f in feedback))
        self.assertTrue(any("too long" in f for f in feedback))

    def test_feedback_passes_good_script(self):
        budgets = {"g1": {"unit": "words", "min_chars": 8, "max_chars": 14}}
        text = "The 50 ml jar holds three ceramides, and it is gentle enough for daily use."
        self.assertEqual(_script_feedback(["g1"], {"g1": text}, budgets, ["50 ml jar", "3 ceramides"], False), [])


class GroupingTest(unittest.TestCase):
    def test_default_groups_are_pairs(self):
        groups = _make_single_group_fallback(["a", "b", "c", "d"])
        self.assertEqual([g["clip_ids"] for g in groups], [["a", "b"], ["c", "d"]])
        self.assertEqual([g["group_id"] for g in groups], ["group_0001", "group_0002"])

    def test_odd_clip_joins_last_group(self):
        groups = _make_single_group_fallback(["a", "b", "c"])
        self.assertEqual([g["clip_ids"] for g in groups], [["a", "b", "c"]])
        self.assertEqual(len(_make_single_group_fallback(["a"])), 1)


class CaptionContrastTest(unittest.TestCase):
    def test_black_on_black_gets_white_outline(self):
        self.assertEqual(_contrasting_stroke((0, 0, 0, 255), (0, 0, 0, 255)), (255, 255, 255, 255))

    def test_default_white_with_black_is_kept(self):
        self.assertEqual(_contrasting_stroke((255, 255, 255, 255), (0, 0, 0, 255)), (0, 0, 0, 255))


class SpeechAlignTest(unittest.TestCase):
    def test_boundaries_snap_to_pauses(self):
        # Three units of equal length on paper, but the speech is 1s, 2s, 1s with pauses between.
        audio = _speech(("s", 0.2), ("v", 1.0), ("s", 0.3), ("v", 2.0), ("s", 0.3), ("v", 1.0), ("s", 0.2))
        timings = align_units(audio, SR, ["one two three", "four five six", "seven eight nine"])
        self.assertEqual(len(timings), 3)
        self.assertAlmostEqual(timings[0][0], 200, delta=40)
        self.assertAlmostEqual(timings[0][1], 1350, delta=60)   # middle of the first pause
        self.assertAlmostEqual(timings[1][1], 3650, delta=60)   # middle of the second pause
        self.assertAlmostEqual(timings[2][1], 4800, delta=40)

    def test_no_pauses_falls_back_to_text_length(self):
        audio = _speech(("v", 3.0))
        timings = align_units(audio, SR, ["一二", "三四五六"])
        self.assertAlmostEqual(timings[0][1], 1000, delta=40)

    def test_snap_keeps_order_and_skips_far_candidates(self):
        self.assertEqual(snap_boundaries([1.0, 2.0], [1.1, 5.0], tolerance=0.5), [1.1, 2.0])
