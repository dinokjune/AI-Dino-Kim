#!/usr/bin/env python3
"""영상별 성과 CSV -> 퍼널 리포트 (표준 라이브러리만 사용).

사용법:
    python3 report.py performance.csv

퍼널: 조회 -> 키워드 댓글 -> DM 발송 -> 링크 클릭 -> 주문 -> 수수료
빈 칸은 '아직 모름'(예: 쿠팡 수수료는 정산 후 확정)으로 취급하고 0과 구분한다.
"""
import argparse
import csv
import sys
from pathlib import Path

STAGES = [
    ("views", "keyword_comments", "댓글율"),
    ("keyword_comments", "dms_sent", "DM율"),
    ("dms_sent", "link_clicks", "클릭률"),
    ("link_clicks", "orders", "구매전환"),
]
BOTTLENECK_BELOW = 0.8  # 중앙값의 80% 미만인 단계만 병목으로 표시
NUMERIC = [
    "views", "keyword_comments", "dms_sent", "link_clicks", "orders", "commission_krw",
]


def num(value):
    value = (value or "").strip().replace(",", "")
    return float(value) if value else None


def ratio(numerator, denominator):
    if numerator is None or denominator is None or denominator == 0:
        return None
    return numerator / denominator


def load(path):
    with open(path, encoding="utf-8", newline="") as fh:
        rows = []
        for raw in csv.DictReader(fh):
            row = dict(raw)
            for key in NUMERIC:
                row[key] = num(raw.get(key))
            rows.append(row)
    return rows


def median(values):
    values = sorted(values)
    if not values:
        return None
    mid = len(values) // 2
    return values[mid] if len(values) % 2 else (values[mid - 1] + values[mid]) / 2


def stage_medians(rows):
    medians = {}
    for a, b, label in STAGES:
        rates = [ratio(r[b], r[a]) for r in rows]
        medians[label] = median([x for x in rates if x is not None])
    return medians


def analyze(row, medians=None):
    rates = {label: ratio(row[b], row[a]) for a, b, label in STAGES}
    # 병목: 전체 영상의 단계별 중앙값 대비 가장 낮고 80% 미만인 단계. 영상이 2개 미만이면 판단하지 않는다.
    relative = {
        label: rates[label] / medians[label]
        for label in rates
        if medians and rates[label] is not None and medians.get(label)
    }
    worst = min(relative, key=relative.get) if relative else None
    bottleneck = worst if worst and relative[worst] < BOTTLENECK_BELOW else None
    commission = row["commission_krw"]
    per_1k = ratio(commission, row["views"])
    return {
        "rates": rates,
        "bottleneck": bottleneck,
        "per_1k_views": per_1k * 1000 if per_1k is not None else None,
        "settled": commission is not None,
    }


def pct(value):
    return "-" if value is None else f"{value * 100:.1f}%"


def won(value):
    return "정산대기" if value is None else f"{value:,.0f}원"


def render(rows):
    lines = []
    header = f"{'영상':<6}{'상품':<12}{'조회':>9}" + "".join(f"{l:>8}" for _, _, l in STAGES)
    header += f"{'수수료':>10}{'조회1천당':>11}  병목"
    lines.append(header)
    lines.append("-" * len(header.encode("euc-kr", "ignore")))
    analyzed = []
    medians = stage_medians(rows) if len(rows) >= 2 else None
    for row in rows:
        info = analyze(row, medians)
        analyzed.append((row, info))
        views = "-" if row["views"] is None else f"{row['views']:,.0f}"
        per_1k = "-" if info["per_1k_views"] is None else f"{info['per_1k_views']:,.0f}원"
        lines.append(
            f"{row['video_id']:<6}{row['product'][:10]:<12}{views:>9}"
            + "".join(f"{pct(info['rates'][l]):>8}" for _, _, l in STAGES)
            + f"{won(row['commission_krw']):>10}{per_1k:>11}  {info['bottleneck'] or '-'}"
        )

    settled = [(r, i) for r, i in analyzed if i["settled"] and r["views"]]
    lines.append("")
    if settled:
        best = max(settled, key=lambda x: x[1]["per_1k_views"] or 0)
        lines.append(
            f"재탕 1순위(조회 1천당 수수료 최고): {best[0]['video_id']} {best[0]['product']}"
            f" - {best[1]['per_1k_views']:,.0f}원"
        )
    pending = [r["video_id"] for r, i in analyzed if not i["settled"]]
    if pending:
        lines.append(f"정산 대기(순위에서 제외): {', '.join(pending)}")
    total = sum(r["commission_krw"] or 0 for r, _ in analyzed)
    lines.append(f"확정 수수료 합계: {total:,.0f}원")
    return "\n".join(lines) + "\n"


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("csv", help="성과 CSV 경로")
    args = parser.parse_args(argv)
    sys.stdout.write(render(load(Path(args.csv))))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
