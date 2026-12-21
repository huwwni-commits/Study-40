# 40일 탐구 — 학습 웹 앱

초등 아들(지호)이 매일 하나씩 풀어 보는 40일 학습 시리즈를 휴대폰 홈 화면에서 앱처럼 설치해 쓸 수 있게 올려 둔 웹 앱입니다.

| 앱 | 주소 |
| --- | --- |
| 랜딩 페이지 | https://huwwni-commits.github.io/Study-40/ |
| 🔬 40일 과학 탐구 | https://huwwni-commits.github.io/Study-40/science-40/ |
| 🧭 40일 사회 탐험 | https://huwwni-commits.github.io/Study-40/social-40/ |

## 폴더 구조

- `index.html` — 랜딩 페이지 (과학 탐구 / 사회 탐험 바로가기, 홈 화면 추가 안내)
- `science-40/` — 40일 과학 탐구 PWA (`manifest.webmanifest`, `sw.js`, 아이콘 포함)
- `social-40/` — 40일 사회 탐험 PWA (`manifest.webmanifest`, `sw.js`, 아이콘 포함)

## 홈 화면에 추가

- Android Chrome: 앱을 연 뒤 ⋮ 메뉴 → 앱 설치(또는 홈 화면에 추가)
- iPhone Safari: 공유 → 홈 화면에 추가

## 업데이트할 때

- 원본은 워크스페이스의 `mini-apps/science-40/`, `mini-apps/40일-사회-탐험/` 입니다. PWA용 `<head>` 메타태그와 `manifest.webmanifest`·`sw.js`·아이콘은 이 저장소 쪽에만 있습니다.
- 내용을 바꾼 뒤에는 각 앱의 `sw.js` 맨 위 `CACHE` 이름의 버전을 올려 주세요 (예: `science40-v1` → `science40-v2`).
