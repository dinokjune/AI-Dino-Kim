import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

import report  # noqa: E402

SAMPLE = ROOT / "examples" / "performance_sample.csv"


class ReportTest(unittest.TestCase):
    def setUp(self):
        self.rows = {r["video_id"]: r for r in report.load(SAMPLE)}

    def test_blank_commission_is_unsettled_not_zero(self):
        info = report.analyze(self.rows["V003"])
        self.assertFalse(info["settled"])
        self.assertIsNone(info["per_1k_views"])

    def test_zero_views_does_not_divide_by_zero(self):
        info = report.analyze(self.rows["V004"])
        self.assertIsNone(info["per_1k_views"])
        self.assertIsNone(info["bottleneck"])

    def test_bottleneck_is_relative_to_median(self):
        rows = list(self.rows.values())
        medians = report.stage_medians(rows)
        info = report.analyze(self.rows["V002"], medians)
        self.assertEqual(info["bottleneck"], "클릭률")  # 20/90 이 중앙값(약 1.07 대비)보다 크게 낮음
        self.assertIsNone(report.analyze(self.rows["V001"])["bottleneck"])  # 중앙값 없으면 판단 안 함

    def test_funnel_rates(self):
        rates = report.analyze(self.rows["V001"])["rates"]
        self.assertAlmostEqual(rates["클릭률"], 140 / 390)
        self.assertAlmostEqual(rates["구매전환"], 9 / 140)

    def test_per_1k_views(self):
        self.assertAlmostEqual(report.analyze(self.rows["V001"])["per_1k_views"], 5400 / 52000 * 1000)

    def test_best_video_ignores_unsettled(self):
        out = report.render(list(self.rows.values()))
        self.assertIn("재탕 1순위", out)
        self.assertIn("V001", out.split("재탕 1순위")[1].splitlines()[0])
        self.assertIn("정산 대기(순위에서 제외): V003", out)
        self.assertIn("확정 수수료 합계: 6,000원", out)

    def test_template_header_matches_sample(self):
        template = (ROOT / "performance_template.csv").read_text(encoding="utf-8").strip()
        sample_header = SAMPLE.read_text(encoding="utf-8").splitlines()[0]
        self.assertEqual(template, sample_header)


if __name__ == "__main__":
    unittest.main()
