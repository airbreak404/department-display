from pathlib import Path
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts/news-scraper"))
from news import excerpt

FILLER = " He studied aerospace engineering and worked three internships along the way." * 4


class ExcerptTest(unittest.TestCase):
    def test_month_abbreviation_does_not_end_a_sentence(self):
        value = "Several thousand feet up. Graduating Saturday, Dec. 19, he has a job offer in hand." + FILLER
        result = excerpt(value, limit=100)
        self.assertEqual(result, "Several thousand feet up. Graduating Saturday, Dec. 19, he has a job offer in hand.")

    def test_time_abbreviation_does_not_end_a_sentence(self):
        value = "Doors open at 8 a.m. to the public. Presentations follow." + FILLER
        self.assertEqual(excerpt(value, limit=40), "Doors open at 8 a.m. to the public.")

    def test_abbreviation_before_a_new_sentence_still_ends(self):
        value = "The event ends at 5 p.m. Parking is free." + FILLER
        self.assertEqual(excerpt(value, limit=30), "The event ends at 5 p.m.")


if __name__ == "__main__":
    unittest.main()
