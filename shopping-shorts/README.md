# 쇼핑 쇼츠 대본 모듈 (② 대본 생성 + 컴플라이언스 검사)

영상 한 편이 `상품 정보 → 대본 → 검사 → 링크 → DM`으로 이어지는 파이프라인 중 **② 단계**입니다.
표준 라이브러리만 사용하므로 설치할 것이 없습니다 (Python 3.9+).

## 흐름

```
product.json ──build_prompt.py──▶ 프롬프트 ──(Claude에 붙여넣기)──▶ 서사 후보 5개 + 최종 대본
                                                                          │
                                  check_script.py ◀── script.txt ◀────────┘
                                       │
                          error 있음 → 수정 후 재검사 / 없음 → 다음 단계(링크·DM)
```

## 사용법

1. `product.example.json`을 복사해 상품 정보를 채웁니다.
   - 확인된 것만 `confirmed_points`, `price`, `demo_scenes`에 넣고, 확인 못 한 것은 `unconfirmed`에 둡니다.
   - `unconfirmed`에 둔 내용은 대본에 사실처럼 쓸 수 없고, 검사기도 그 내용을 근거로 인정하지 않습니다.
2. 프롬프트를 만듭니다.
   ```
   python3 build_prompt.py my_product.json --keyword 마스크 > prompt.txt
   ```
3. `prompt.txt`를 Claude에 붙여넣고, 나온 최종 대본을 `script.txt`로 저장합니다.
4. 검사합니다.
   ```
   python3 check_script.py script.txt --product my_product.json
   ```
   error가 있으면 종료 코드 1을 반환합니다 (자동화 단계에서 게이트로 사용).

## 검사 규칙

| 규칙 | 등급 | 내용 |
|---|---|---|
| medical-claim | error | 치료·염증·혈당·노화 방지·항산화 등 의약품·건강 효능 표현 |
| absolute-claim | error | `1위`·`최저가`·`100%`·`무조건` 등 (확인된 정보에 있으면 허용) |
| unlabeled-persona | error | 가족·친구·직업인이 나오는데 `[기획 설정]` 표기가 없음 |
| unverified-self-use | error | `직접 써봤다`류 체험 주장 (`verified_use: true`일 때만 허용) |
| missing-disclosure | error | `affiliate: true`인데 제휴 수수료 대가성 문구가 없음 |
| unverified-number | warn | 확인된 정보·계산식에 없는 수치 (`2만 원`↔`20,000원` 환산 지원) |
| superlative / urgency | warn | 최상급·과장, 품절·한정 등 긴급성 표현 |

주의: 이 검사기는 자주 걸리는 표현을 잡는 1차 필터입니다. 표시·광고 법규 검토를 대신하지 않으므로, 의심되는 문구는 공식 기준을 확인하세요.

## 테스트

```
python3 -m unittest discover -s tests -v
```

`examples/script_ok.txt`는 통과 예시, `examples/script_bad.txt`는 모든 error 규칙에 걸리는 예시입니다.
