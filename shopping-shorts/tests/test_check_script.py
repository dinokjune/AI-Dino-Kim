import json
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

import build_prompt  # noqa: E402
import check_script  # noqa: E402

PRODUCT = json.loads((ROOT / "product.example.json").read_text(encoding="utf-8"))


def rules(script, product=PRODUCT):
    return {f.rule for f in check_script.check(script, product)}


class CheckScriptTest(unittest.TestCase):
    def test_clean_script_has_no_errors(self):
        script = (ROOT / "examples" / "script_ok.txt").read_text(encoding="utf-8")
        errors = [f for f in check_script.check(script, PRODUCT) if f.severity == "error"]
        self.assertEqual(errors, [])

    def test_bad_script_hits_every_error_rule(self):
        script = (ROOT / "examples" / "script_bad.txt").read_text(encoding="utf-8")
        self.assertTrue(
            {
                "medical-claim",
                "absolute-claim",
                "unlabeled-persona",
                "unverified-self-use",
                "missing-disclosure",
                "unverified-number",
            }
            <= rules(script)
        )

    def test_persona_ok_when_labeled(self):
        script = "[기획 설정: 가상 설정] 친구가 알려줬어요. 수수료를 받을 수 있습니다."
        self.assertNotIn("unlabeled-persona", rules(script))

    def test_self_use_allowed_when_verified(self):
        product = dict(PRODUCT, verified_use=True)
        script = "직접 써봤어요. 수수료를 받을 수 있습니다."
        self.assertNotIn("unverified-self-use", rules(script, product))

    def test_number_from_derived_calculation_is_known(self):
        self.assertNotIn("unverified-number", rules("장당 2,000원이에요. 수수료 표시."))

    def test_unconfirmed_rank_claim_is_error_even_though_listed_as_unconfirmed(self):
        self.assertIn("absolute-claim", rules("15년 연속 1위 제품이에요. 수수료 표시."))

    def test_man_won_conversion(self):
        self.assertNotIn("unverified-number", rules("2만 원이에요. 수수료 표시."))

    def test_no_disclosure_needed_when_not_affiliate(self):
        product = dict(PRODUCT, affiliate=False)
        self.assertNotIn("missing-disclosure", rules("평범한 대본", product))

    def test_exit_code(self):
        ok = ROOT / "examples" / "script_ok.txt"
        bad = ROOT / "examples" / "script_bad.txt"
        product = str(ROOT / "product.example.json")
        self.assertEqual(check_script.main([str(ok), "--product", product]), 0)
        self.assertEqual(check_script.main([str(bad), "--product", product]), 1)


class BuildPromptTest(unittest.TestCase):
    def test_all_placeholders_filled_and_unconfirmed_separated(self):
        prompt = build_prompt.build(PRODUCT, "마스크")
        self.assertNotIn("{{", prompt)
        self.assertIn("메디힐 에센셜 마스크팩", prompt)
        self.assertIn("미확인: 정가", prompt)
        unconfirmed_block = prompt.split("[확인되지 않은 정보")[1].split("다음 기준으로")[0]
        self.assertIn("15년 연속 1위", unconfirmed_block)
        confirmed_block = prompt.split("확인된 기능·판매 포인트:")[1].split("타깃 고객")[0]
        self.assertNotIn("15년 연속 1위", confirmed_block)
        self.assertIn("키워드는 마스크를 써라", prompt)

    def test_missing_fields_do_not_crash(self):
        prompt = build_prompt.build({"name": "테스트 상품"}, "링크")
        self.assertNotIn("{{", prompt)
        self.assertIn("쓰지 말 것", prompt)


if __name__ == "__main__":
    unittest.main()
