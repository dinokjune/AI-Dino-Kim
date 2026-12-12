#!/usr/bin/env python3
"""상품 정보 JSON -> 쇼핑 쇼츠 대본 작성 프롬프트.

사용법:
    python3 build_prompt.py product.json [--keyword 마스크] > prompt.txt

출력된 프롬프트를 Claude에 붙여넣으면 서사 후보 5개 표 + 최종 대본이 나온다.
확인되지 않은 정보는 대본에 쓰지 못하도록 별도 블록으로 분리한다.
"""
import argparse
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
EMPTY = "(없음 - 쓰지 말 것)"


def bullets(items):
    items = [str(i).strip() for i in (items or []) if str(i).strip()]
    return "\n".join(f"- {i}" for i in items) if items else EMPTY


def price_text(price):
    if not price:
        return EMPTY
    labels = {"sale": "판매가", "discount": "할인율", "list": "정가"}
    parts = [f"{labels.get(k, k)} {v}" for k, v in price.items() if v]
    unknown = [labels.get(k, k) for k, v in price.items() if not v]
    text = ", ".join(parts) if parts else EMPTY
    if unknown:
        text += f" (미확인: {', '.join(unknown)} -> [  ]로 비울 것)"
    return text


def build(product, keyword, template_path=HERE / "prompt_template.md"):
    template = Path(template_path).read_text(encoding="utf-8")
    persona = product.get("persona_context") or "없음 (체험담·실사용 주장 금지)"
    values = {
        "name": product.get("name") or "[상품명 미입력]",
        "platform": product.get("platform") or "미입력",
        "price": price_text(product.get("price")),
        "confirmed_points": bullets(
            list(product.get("confirmed_points") or [])
            + list(product.get("derived_numbers") or [])
        ),
        "target": product.get("target") or "미입력",
        "demo_scenes": bullets(product.get("demo_scenes")),
        "persona_context": persona,
        "unconfirmed": bullets(product.get("unconfirmed")),
        "keyword": keyword,
    }
    for key, value in values.items():
        template = template.replace("{{" + key + "}}", value)
    return template


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("product", help="상품 정보 JSON 경로")
    parser.add_argument("--keyword", default="링크", help="댓글 트리거 키워드")
    args = parser.parse_args(argv)
    product = json.loads(Path(args.product).read_text(encoding="utf-8"))
    sys.stdout.write(build(product, args.keyword))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
