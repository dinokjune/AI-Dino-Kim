# DINOK 캐릭터 토킹 클립 — 생성 프롬프트

립싱크 클립용. 참고 이미지는 캐릭터 시트에서 잘라 `public/draft/dinok/`에 둔다(커밋하지 않음).

- `ref-face.png` — 얼굴 클로즈업 (모자 로고, 선글라스, 미소)
- `ref-front.png` — 정면 전신
- `ref-left45.png` — 좌측 45°

설정: 9:16, 8초, 720p, 음성 포함(on-camera 립싱크), 카메라 고정.

> Vertical 9:16 talking-head video of the illustrated character from the reference images: a friendly Korean man in his 30s wearing a royal-blue baseball cap with the white "DINOK" logo and a red swoosh, black wayfarer sunglasses, and a red short-sleeve polo shirt. Keep the same clean, soft illustrated style as the references. Medium close-up from the chest up, centered, eye level, locked-off camera, plain bright studio background in soft white and light blue. He looks into the camera and speaks Korean in a warm, upbeat male voice at a natural pace, with clear lip sync matched to every syllable:
> "안녕하세요, 디노킴입니다. 오늘은 AI로 릴스 만드는 법, 같이 해볼게요!"
> On "안녕하세요" he smiles and gives a small wave with his right hand; on "같이 해볼게요" he gives a confident thumbs-up. The sunglasses stay on the whole time. No on-screen text, no captions, no extra logos, no background music.

생성 후: `autocut.py` → `transcribe.py`로 단어 타이밍을 뽑아 `scene.json`을 만들고 그래픽을 얹는다.
