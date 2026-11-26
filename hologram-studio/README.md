# Hologram Studio (Remotion)

AI 캐릭터 영상 위에 반투명 네온 HUD 그래픽을 얹는 세로 숏폼용 Remotion 프로젝트입니다.
기본 규격은 **1080×1920, 30fps**이고, 효과마다 컴포지션을 따로 등록해 Studio에서 하나씩 확인할 수 있습니다.

이 폴더는 블로그(pnpm 워크스페이스)와 분리된 독립 npm 프로젝트입니다. 루트의 `pnpm install`과 서로 영향을 주지 않습니다.

## 시작하기

```bash
cd hologram-studio
npm install
npm run studio          # http://localhost:3000 에서 미리보기
```

렌더링:

```bash
npx remotion render NeonSign out/neon.mp4      # 효과 하나
npx remotion render Showcase out/showcase.mp4  # 8개 효과 이어보기 (42초)
npx remotion still StatCards out/stat.png --frame=150
```

## 컴포지션 (1편 효과 8개)

| 컴포지션 | 효과 | 주요 입력값 |
|---|---|---|
| `KeywordCaption` | 키워드 강조 자막: 흰 글씨+검정 테두리, 강조 단어만 하늘색, 릴스 버튼 위 | `lines[{text,start,duration,highlight[]}]` |
| `NeonSign` | 네온 사인 켜지기: 깜빡이다 켜지고 미세하게 떨림, 핑크/하늘색, 빛 번짐 3겹 | `top`, `bottom`, `start` |
| `HandwrittenLabel` | 손글씨 역할 라벨: 좌상단 기울어진 손글씨, 밑줄이 왼→오른쪽으로 그려짐 | `label`, `start`, `duration` |
| `HoloCodePanel` | 코드 타이핑 홀로그램 패널: 우상단 반투명 창, 커서, `build passing` 상태 | `code`, `title`, `status` |
| `HoloSiteCarousel` | 웹사이트 홀로그램 슬라이드: 비스듬한 창이 떠서 사이트를 스와이프, 스캔라인 | `sites[{name,url,media?}]`, `perSite` |
| `StatCards` | 지표 카드 날아오기: 포물선으로 하나씩 자리, 숫자 카운트업, 옆에 라인 차트 | `cards[{label,value}]`, `chart[]` |
| `TagChips` | 칩 팝인 + 상승 입자: 알약 칩이 톡톡, 반짝이 입자는 얼굴 위를 피함 | `tags[]`, `particles` |
| `ParticleLogo` | 입자 로고 피날레: 입자가 소용돌이치며 모여 로고가 되고 선명한 글자가 켜짐 | `logo`, `gather` |
| `Showcase` | 위 효과를 이어 붙인 42초 데모 | |

모든 컴포지션은 공통으로 `background`(배경), `showGuides`(얼굴·안전 영역 가이드) 입력값을 받습니다.
Studio 오른쪽 Props 패널에서 값을 바꾸면 바로 반영됩니다.

## 배경 영상 넣기

`public/` 폴더에 캐릭터 영상이나 이미지를 넣고 `background`에 파일 이름을 적습니다.

```bash
npx remotion render TagChips out/tags.mp4 --props='{"background":"dino.mp4"}'
```

비워 두면 자리표시 실루엣이 깔립니다. `HoloSiteCarousel`의 `sites[].media`도 같은 방식으로
Playwright 녹화(mp4)나 스크린샷(png)을 받으며, 비우면 목업 화면을 그립니다.

## 구조

```
src/
├── index.ts               # registerRoot
├── Root.tsx               # 컴포지션 등록과 효과별 기본 입력값
├── theme.ts               # 규격, 네온 팔레트, 글로 3겹, 안전 영역, 얼굴 영역, 폰트
├── components/HoloStage.tsx  # 미리보기 배경, 스캔라인, 가이드
└── effects/               # 효과 컴포넌트 8개 (다른 컴포지션에서 그대로 재사용 가능)
```

`theme.ts`의 `FACE`는 캐릭터 얼굴 위치입니다. 실제 캐릭터 영상에 맞춰 이 값만 바꾸면
얼굴을 피하도록 배치된 효과(코드 패널, 지표 카드, 상승 입자)가 함께 따라옵니다.

폰트는 `@remotion/google-fonts`(Noto Sans KR, Nanum Pen Script, JetBrains Mono)로 불러오므로 렌더할 때 인터넷 연결이 필요합니다.
