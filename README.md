# 미리쏙 — 초등 선행 학습 웹 앱

다음 학기를 미리 쏙! 매일 하나씩 풀어 보는 학습 시리즈를 휴대폰 홈 화면에서 앱처럼 설치해 쓸 수 있게 올려 둔 웹 앱입니다.

| 앱 | 주소 |
| --- | --- |
| 랜딩 페이지 | https://huwwni-commits.github.io/Study-40/ |
| 🔬 40일 과학 탐구 | https://huwwni-commits.github.io/Study-40/science-40/ |
| 🧭 40일 사회 탐험 | https://huwwni-commits.github.io/Study-40/social-40/ |
| 📖 40일 국어 탐험 (초등 국어 5-1) | https://huwwni-commits.github.io/Study-40/korean-40/ |
| 🧮 하루 열 문제 (초등 수학 5-1) | https://huwwni-commits.github.io/Study-40/math-40/ |
| 🏺 미리쏙 역사 탐험 (한국사 웹툰 1~12화 · 구석기~근현대사) | https://huwwni-commits.github.io/Study-40/history-6/ |
| 📚 책 탐험대 (샘플) | https://huwwni-commits.github.io/Study-40/reading-sample/ |

## 폴더 구조

- `index.html` — 미리쏙 첫 화면 (앱 바로가기, 홈 화면 추가 안내, `manifest.webmanifest`·`icon-192.png`·`icon-512.png`·`apple-touch-icon.png`)
- `miri/lock.js` — 판매용 잠금(과정마다 1~3일째 무료, 그 뒤는 과정 열기). 기본은 꺼짐이라 공개 웹에서는 아무것도 잠기지 않고, 판매용 앱이 시작 주소에 `?store=1`을 붙일 때만 켜져요.
- `miri/icon-1024.png`(원본 크기), `miri/icon-named-512.png`(미리쏙 글자 넣은 버전). 구글 플레이 아이콘은 `icon-512.png`를 그대로 쓰면 돼요.
- `science-40/` — 40일 과학 탐구 PWA (`manifest.webmanifest`, `sw.js`, 아이콘 포함)
- `social-40/` — 40일 사회 탐험 PWA (`manifest.webmanifest`, `sw.js`, 아이콘 포함)
- `korean-40/` — 40일 국어 탐험 PWA (40일 사회 탐험과 같은 틀, `data.js`에 40일 지문·고르기 4문제·짧게 쓰기 3문제, `assets/`, `manifest.webmanifest`, `sw.js`)
- `math-40/` — 하루 열 문제 PWA (`manifest.webmanifest`, `sw.js`, 아이콘 포함)
- `history-6/` — 🏺 미리쏙 역사 탐험 PWA (한국사 웹툰·퀴즈·유물 카드, `manifest.webmanifest`, `sw.js`, 아이콘 포함)
- `reading-sample/` — 📚 책 탐험대 (샘플) 정적 웹 앱 (`index.html`, `data.js`, `assets/`, 원본은 `mini-apps/reading-sample/`)

## 홈 화면에 추가

- Android Chrome: 앱을 연 뒤 ⋮ 메뉴 → 앱 설치(또는 홈 화면에 추가)
- iPhone Safari: 공유 → 홈 화면에 추가

## 업데이트할 때

- 원본은 워크스페이스의 `mini-apps/science-40/`, `mini-apps/40일-사회-탐험/`, `mini-apps/math-40/`, `mini-apps/history-6/` 입니다.
- 각 앱 `index.html`의 `<head>`에는 PWA용 메타태그(manifest, 아이콘, theme-color)와 아래쪽 service worker 등록 스크립트가 들어 있습니다. 원본 HTML을 다시 복사해 덮어쓸 때는 이 부분을 다시 넣어 주세요.
- 내용을 바꾼 뒤에는 각 앱의 `sw.js` 맨 위 `CACHE` 이름의 버전을 올려 주세요 (예: `science40-v3` → `science40-v4`).
