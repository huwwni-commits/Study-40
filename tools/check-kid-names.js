/* 미리쏙 이름 검사 — 날짜별 주인공 이름이 본문·문제와 맞는지 전수 확인해요.
 *
 * 실행: node tools/check-kid-names.js   (저장소 루트에서)
 * 어긋난 날이 있으면 목록을 찍고 종료 코드 1, 없으면 0건이라고 찍고 0으로 끝나요.
 *
 * 기준 (2027-01-02 정훈님 결정, AI 작업 게시판 70행):
 *   - 웹툰이 있는 날: 그날 웹툰 주인공(말풍선 화자 표기)이 기준이에요.
 *   - 웹툰이 없는 날: 홀수 일차 지호, 짝수 일차 나은이 기준이에요.
 *   - 5학년 1학기 국어는 말풍선에 화자 표기가 없어서, toon.js의 swap 목록
 *     (웹툰 주인공이 홀짝과 반대인 날)에 있는 날은 반대 이름이 기준이에요.
 *     그 밖의 5학년 웹툰도 화자 표기가 없어 홀짝 기준으로 봐요(그림 자체는 검사 못 해요).
 *
 * 어긋남으로 세는 경우:
 *   A. 본문(제목·지문·설명·핵심·팁)에 반대 이름만 있고 주인공 이름이 없는 날
 *   B. 본문에 이름이 없고, 문제·해설 예시에 반대 이름만 있는 날
 * 두 아이가 함께 나오는 날(본문에 두 이름, 영어 대화 등)과, 보기 속 오답 이름은
 * 주인공 어긋남이 아니라고 보고 세지 않아요. 그래서 보기(선택지)는 검사에서 빼요.
 *
 * 앱과 같은 순서로 data.js → toon.js를 읽어요(5학년 swap 같은 런타임 이름 바꾸기도 반영돼요).
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const NAMES = ['지호', '나은'];

function strings(v, out) {
  out = out || [];
  if (typeof v === 'string') out.push(v);
  else if (Array.isArray(v)) v.forEach((x) => strings(x, out));
  else if (v && typeof v === 'object') Object.values(v).forEach((x) => strings(x, out));
  return out;
}
function count(s, name) { return s.split(name).length - 1; }

let days = 0;
let toonDays = 0;
const bad = [];

for (let g = 1; g <= 6; g++) {
  const window = {};
  const ctx = { window, console };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, `grade${g}-40`, 'data.js'), 'utf8'), ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, `grade${g}-40`, 'toon.js'), 'utf8'), ctx);
  const G = window.MIRI_GRADE;
  const T = window[`G${g}TOON`];

  for (const sem of Object.keys(G.sems)) {
    for (const c of G.sems[sem].subjects) {
      c.days.forEach((d, i) => {
        const day = i + 1;
        days++;
        const W = T && T.get ? T.get(sem, c.id, day) : null;
        if (W) toonDays++;
        const speakers = {};
        if (W) {
          for (const cut of W.cuts) {
            for (const b of cut.b) if (b[5]) speakers[b[5]] = (speakers[b[5]] || 0) + 1;
          }
        }
        const cand = NAMES.filter((n) => speakers[n]);
        let hero;
        if (cand.length === 1) hero = cand[0];
        else if (cand.length > 1) hero = speakers['지호'] >= speakers['나은'] ? '지호' : '나은';
        else if (g === 5 && sem === '1' && c.id === 'kor' && T.swap && T.swap.includes(day)) {
          hero = day % 2 ? '나은' : '지호';
        } else hero = day % 2 ? '지호' : '나은';
        const other = hero === '지호' ? '나은' : '지호';

        const body = strings({ t: d.t, p: d.p, why: d.why, pts: d.pts, tip: d.tip }).join('\n');
        const quiz = d.q.map((x) => x[0]).concat(d.q.map((x) => x[2])).join('\n');
        const bp = count(body, hero), bo = count(body, other);
        const qp = count(quiz, hero), qo = count(quiz, other);

        let kind = null;
        if (bo && !bp) kind = 'A 본문 주인공이 반대 이름';
        else if (!bp && !bo && qo && !qp) kind = 'B 문제·해설 예시만 반대 이름';
        if (kind) {
          bad.push(`${g}학년 ${sem}학기 ${c.name} Day ${day} — ${kind} (기준 ${hero}, 본문 ${hero} ${bp}·${other} ${bo}, 문제·해설 ${hero} ${qp}·${other} ${qo}${W ? ', 웹툰 있음' : ''}) ${d.t}`);
        }
      });
    }
  }
}

console.log(`검사한 날 ${days}일 (웹툰 있는 날 ${toonDays}일)`);
if (bad.length) {
  console.log(`어긋난 날 ${bad.length}건`);
  bad.forEach((line) => console.log(' - ' + line));
  process.exit(1);
}
console.log('어긋난 날 0건');
