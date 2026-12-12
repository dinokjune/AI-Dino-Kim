#!/usr/bin/env python3
"""쇼핑 쇼츠 대본 컴플라이언스 검사기 (표준 라이브러리만 사용).

사용법:
    python3 check_script.py script.txt --product product.json [--json]

종료 코드: error가 하나라도 있으면 1, 없으면 0.
이 검사기는 자주 걸리는 표현을 잡는 1차 필터일 뿐, 법률 검토를 대신하지 않는다.
"""
import argparse
import json
import re
import sys
from dataclasses import asdict, dataclass
from pathlib import Path

ERROR, WARN = "error", "warn"


@dataclass
class Finding:
    line: int
    severity: str
    rule: str
    excerpt: str
    hint: str


# (rule, severity, regex, hint, 확인된 정보에 있으면 허용할지)
PATTERN_RULES = [
    (
        "medical-claim",
        ERROR,
        r"치료|완치|아토피|염증|혈당|혈압|혈관|노화\s*방지|항암|면역력|기력\s*회복|보약|"
        r"주름\s*개선|탈모|다이어트\s*효과|살\s*빠|디톡스|소화제|항산화",
        "의약품·건강 효능 표현. 사용감·맛·식감 수준으로 바꾸세요.",
        False,
    ),
    (
        "absolute-claim",
        ERROR,
        r"\d+\s*위|최저가|100\s*%|보장|무조건|절대|확실히",
        "근거 없는 순위·단정. 확인된 출처가 있을 때만 쓰세요.",
        True,
    ),
    (
        "superlative",
        WARN,
        r"최고|제일|가장|역대급|인생\s*\S+|완벽|반칙|미쳤|기절",
        "최상급·과장 표현. 구체적 사실로 바꾸세요.",
        True,
    ),
    (
        "urgency",
        WARN,
        r"품절|한정|마감|곧\s*끝|서두르|놓치면|얼마\s*안\s*남",
        "긴급성 표현은 재고·기간 근거가 있을 때만 쓰세요.",
        True,
    ),
]

RELATION_WORDS = (
    r"엄마|아빠|어머니|아버지|친구|찐친|언니|오빠|누나|남편|아내|시어머니|시아버지|"
    r"선배|후배|할머니|할아버지|이모|삼촌|옆집|지인|가이드|사장님|기사님|"
    r"의사|약사|전문가|인테리어\s*하는|청소업체"
)
SELF_USE = r"직접\s*(?:써|먹|발라|사용|체험)|써봤|먹어봤|발라봤|써보니|사용해\s*봤"
LABEL = r"기획\s*설정|가상\s*설정|연출|재연|창작"
DISCLOSURE = r"수수료|대가|광고|제휴"

NUM_UNIT = re.compile(
    r"(\d[\d,]*(?:\.\d+)?)\s*(만\s*원|만\s*개|원|%|ml|mL|kg|g|매|시간|브릭스|배|종|개|일|년|박스)"
)
NUM_ONLY = re.compile(r"\d[\d,]*(?:\.\d+)?")


def confirmed_text(product):
    """'unconfirmed'를 제외한, 대본에서 사실로 써도 되는 텍스트."""
    parts = [
        product.get("name", ""),
        product.get("platform", ""),
        product.get("target", ""),
        *(str(v) for v in (product.get("price") or {}).values() if v),
        *product.get("confirmed_points", []),
        *product.get("demo_scenes", []),
        *product.get("derived_numbers", []),
    ]
    return " ".join(str(p) for p in parts if p)


def numbers_in(text):
    return {m.replace(",", "") for m in NUM_ONLY.findall(text)}


def check(script, product):
    findings = []
    known = confirmed_text(product)
    known_numbers = numbers_in(known)
    lines = script.splitlines()

    for no, line in enumerate(lines, 1):
        if not line.strip():
            continue

        for rule, severity, pattern, hint, allow_if_confirmed in PATTERN_RULES:
            for m in re.finditer(pattern, line):
                if allow_if_confirmed and m.group(0) in known:
                    continue
                findings.append(Finding(no, severity, rule, m.group(0), hint))

        for m in NUM_UNIT.finditer(line):
            number, unit = m.group(1).replace(",", ""), re.sub(r"\s", "", m.group(2))
            candidates = {number}
            if unit.startswith("만"):
                candidates.add(str(int(float(number) * 10000)))
            if not candidates & known_numbers:
                findings.append(
                    Finding(
                        no,
                        WARN,
                        "unverified-number",
                        m.group(0),
                        "확인된 정보에 없는 수치. 상품 JSON에 근거를 넣거나 [  ]로 비우세요.",
                    )
                )

    labeled = re.search(LABEL, script) is not None
    if not labeled and not product.get("persona_confirmed"):
        for no, line in enumerate(lines, 1):
            m = re.search(RELATION_WORDS, line)
            if m:
                findings.append(
                    Finding(
                        no,
                        ERROR,
                        "unlabeled-persona",
                        m.group(0),
                        "제3자 서사가 실제 경험처럼 읽힙니다. '[기획 설정: …]' 표기를 넣으세요.",
                    )
                )

    if not product.get("verified_use"):
        for no, line in enumerate(lines, 1):
            m = re.search(SELF_USE, line)
            if m:
                findings.append(
                    Finding(
                        no,
                        ERROR,
                        "unverified-self-use",
                        m.group(0),
                        "직접 사용 경험이 확인되지 않았습니다. 체험 주장을 빼세요.",
                    )
                )

    if product.get("affiliate") and not re.search(DISCLOSURE, script):
        findings.append(
            Finding(
                0,
                ERROR,
                "missing-disclosure",
                "(없음)",
                "제휴 수수료 대가성 문구가 없습니다.",
            )
        )

    return sorted(findings, key=lambda f: (f.line, f.rule))


def render(findings):
    if not findings:
        return "OK: 발견된 문제 없음\n"
    out = []
    for f in findings:
        where = f"L{f.line}" if f.line else "전체"
        out.append(f"[{f.severity.upper():5}] {where:>4} {f.rule}: '{f.excerpt}' - {f.hint}")
    errors = sum(f.severity == ERROR for f in findings)
    out.append(f"\n요약: error {errors}건, warn {len(findings) - errors}건")
    return "\n".join(out) + "\n"


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("script", help="검사할 대본 텍스트 파일")
    parser.add_argument("--product", required=True, help="상품 정보 JSON")
    parser.add_argument("--json", action="store_true", help="JSON으로 출력")
    args = parser.parse_args(argv)

    script = Path(args.script).read_text(encoding="utf-8")
    product = json.loads(Path(args.product).read_text(encoding="utf-8"))
    findings = check(script, product)

    if args.json:
        json.dump([asdict(f) for f in findings], sys.stdout, ensure_ascii=False, indent=2)
        sys.stdout.write("\n")
    else:
        sys.stdout.write(render(findings))
    return 1 if any(f.severity == ERROR for f in findings) else 0


if __name__ == "__main__":
    raise SystemExit(main())
