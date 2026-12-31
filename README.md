# 미리쏙 — 초등 선행 학습 웹 앱

다음 학기를 미리 쏙! 매일 하나씩 풀어 보는 학습 시리즈를 휴대폰 홈 화면에서 앱처럼 설치해 쓸 수 있게 올려 둔 웹 앱입니다.

| 앱 | 주소 |
| --- | --- |
| 랜딩 페이지 | https://huwwni-commits.github.io/Study-40/ |
| ✏️ 1학년 40일 선행 (1·2학기 국어·수학·통합) | https://huwwni-commits.github.io/Study-40/grade1-40/ |
| ✏️ 2학년 40일 선행 (1·2학기 국어·수학·통합) | https://huwwni-commits.github.io/Study-40/grade2-40/ |
| ✏️ 3학년 40일 선행 (1·2학기 국어·수학·사회·과학·영어) | https://huwwni-commits.github.io/Study-40/grade3-40/ |
| ✏️ 4학년 40일 선행 (1·2학기 국어·수학·사회·과학·영어) | https://huwwni-commits.github.io/Study-40/grade4-40/ |
| ✏️ 5학년 40일 선행 (1·2학기 국어·수학·사회·과학·영어) | https://huwwni-commits.github.io/Study-40/grade5-40/ |
| ✏️ 6학년 40일 선행 (1·2학기 국어·수학·사회·과학·영어) | https://huwwni-commits.github.io/Study-40/grade6-40/ |

## 폴더 구조

- `index.html` — 미리쏙 첫 화면 (앱 바로가기, 홈 화면 추가 안내, `manifest.webmanifest`·`icon-192.png`·`icon-512.png`·`apple-touch-icon.png`)
- `miri/lock.js` — 과정 잠금·결제 코드. 지금은 `PAID_MODE=true`로 앱 전체 무료 체험 5일(어느 과정이든 1~5일차 중 합쳐서 5일, 한국사 `../history-6/`·영단어 `../vocab-80/` 포함, 기록 키 `miri_trial_used`), 그다음부터 학년 이용권(한 학년 4,500원, 1·2학기 전과목 + 한국사·영단어, 상품 grade_1~grade_6 6개, 한 번 결제). 공개 웹·판매용 앱 모두 잠기고, 결제는 `?store=1` 판매용 앱에서만 돼요. 비공개 테스트 동안은 잠금 화면 아래 "테스터 코드 입력"에 코드를 넣으면 모든 과정이 열려요(`TESTER_ON`, 코드는 해시로만 저장, 정식 출시 때 `TESTER_ON=false`). `PAID_MODE`를 `false`로 바꾸면 잠금·결제·가격 표시가 모두 꺼지고 모든 과정이 무료가 돼요.
- `miri/icon-1024.png`(원본 크기), `miri/icon-named-512.png`(미리쏙 글자 넣은 버전). 구글 플레이 아이콘은 `icon-512.png`를 그대로 쓰면 돼요.
- `grade1-40/` — 1학년 40일 선행 PWA (2학년과 같은 틀, 예비 초1용 짧은 글·한글 익히기, 6과정 240일·1,200문제)
- `grade2-40/` — 2학년 40일 선행 PWA (1·2학기 × 국어·수학·통합교과 각 40일, `data.js`에 6과정 240일·1,200문제, 판매용 잠금은 `../miri/lock.js`가 있으면 과정 ID `kor-2-1` 등으로 동작)
- `grade3-40/` — 3학년 40일 선행 PWA (2학년과 같은 틀, 5과목 × 2학기 = 10과정 400일·2,000문제, 보기 4개)
- `grade4-40/` — 4학년 40일 선행 PWA (3학년과 같은 틀, 10과정 400일·2,000문제)
- `grade5-40/` — 5학년 40일 선행 PWA (같은 틀, 10과정 400일·2,000문제)
- `grade6-40/` — 6학년 40일 선행 PWA (같은 틀, 10과정 400일·2,000문제)
- 학년 앱은 워크스페이스 밖의 빌드 스크립트(build_grade.py)로 data.js·index.html을 만들었어요. 손으로 고친 index.html(예: 5학년 웹툰)은 다시 빌드할 때 덮어쓰지 않게 조심하세요.

## 홈 화면에 추가

- Android Chrome: 앱을 연 뒤 ⋮ 메뉴 → 앱 설치(또는 홈 화면에 추가)
- iPhone Safari: 공유 → 홈 화면에 추가

## 업데이트할 때

- 각 앱 `index.html`의 `<head>`에는 PWA용 메타태그(manifest, 아이콘, theme-color)와 아래쪽 service worker 등록 스크립트가 들어 있습니다. 원본 HTML을 다시 복사해 덮어쓸 때는 이 부분을 다시 넣어 주세요.
- 내용을 바꾼 뒤에는 각 앱의 `sw.js` 맨 위 `CACHE` 이름의 버전을 올려 주세요 (예: `science40-v3` → `science40-v4`).
