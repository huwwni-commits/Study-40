/* 미리쏙 판매용 잠금 — 과정마다 1~FREE_DAYS일차는 무료, 그다음 날부터는 과정을 열어야 해요.
   ▸ 기본값은 꺼짐: 공개 웹 주소(지금 홈 화면에 추가해 쓰는 앱)에서는 아무것도 잠그지 않아요.
   ▸ 판매용 앱(구글 플레이)에서만 켜져요: 앱 시작 주소에 ?store=1 을 붙이면 그 창(탭)에서만 켜지고,
     같은 기기의 다른 창이나 홈 화면 웹 앱에는 번지지 않아요(sessionStorage). ?store=0 이면 꺼져요.
     빌드에서 직접 켜려면 이 파일보다 먼저 window.MIRI_STORE = true 를 넣어도 돼요.
   ▸ 실제 결제는 아직 연결하지 않았어요. buy()가 나중에 구글 플레이 인앱 결제로 바뀔 자리이고,
     결제가 확인되면 open(과정)을 불러 그 과정을 열어요. 과정마다 가격·상품 ID는 COURSES에서 정해요.
   ▸ 새 과정(예: 2학년 1학기 국어)을 붙일 때: 앱 <head>나 본문 스크립트 앞에
     <script src="../miri/lock.js"></script> 를 넣고, 하루를 여는 함수 맨 앞에
     if (window.MiriLock && MiriLock.stop('과정ID', 날짜번호0부터)) return;  을 넣으면 끝이에요. */
(function () {
  'use strict';

  var FREE_DAYS = 3; // 과정마다 무료로 열어 두는 날 수 (이 숫자 하나만 바꾸면 돼요)

  // 과정 목록: id → 화면 이름, 구글 플레이 상품 ID, 가격(정하면 '4,900원'처럼 적기, null이면 '준비 중')
  var COURSES = {
    'kor-5-1':   { title: '5학년 1학기 국어 40일',  productId: 'course_kor_5_1',  price: null },
    'math-5-1':  { title: '5학년 1학기 수학 40일',  productId: 'course_math_5_1', price: null },
    'sci-5-1':   { title: '5학년 1학기 과학 40일',  productId: 'course_sci_5_1',  price: null },
    'soc-5-1':   { title: '5학년 1학기 사회 40일',  productId: 'course_soc_5_1',  price: null },
    'eng-voc-5': { title: '초4~5 영단어 40일',      productId: 'course_eng_voc_5', price: null }
  };

  var K_MODE = 'miri_store_mode';  // sessionStorage: 판매용 모드(이 창에서만)
  var K_OPEN = 'miri_course_open_'; // localStorage: 열린 과정

  function sGet(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function sSet(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  function sDel(k) { try { sessionStorage.removeItem(k); } catch (e) {} }
  function lGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  try {
    var q = new URLSearchParams(location.search).get('store');
    if (q === '1') sSet(K_MODE, '1');
    if (q === '0') sDel(K_MODE);
  } catch (e) {}

  var api = {
    FREE_DAYS: FREE_DAYS,
    COURSES: COURSES,
    /** 판매용 모드인가요? (공개 웹에서는 false) */
    on: function () { return window.MIRI_STORE === true || sGet(K_MODE) === '1'; },
    /** 이 과정을 열었나요? */
    isOpen: function (c) { return lGet(K_OPEN + c) === '1'; },
    /** day: 0부터 센 날짜 번호. 잠긴 날이면 true */
    locked: function (c, day) { return api.on() && day >= FREE_DAYS && !api.isOpen(c); },
    /** 잠긴 날이면 잠금 안내를 띄우고 true를 돌려줘요. 호출한 쪽은 그대로 return 하면 돼요. */
    stop: function (c, day) { if (!api.locked(c, day)) return false; sheet(c, day); return true; },
    /** 모든 날을 한 번에 보여 주는 화면(전체 보기)용 */
    stopAll: function (c) { if (!api.on() || api.isOpen(c)) return false; sheet(c, null); return true; },
    /** 결제가 확인된 뒤에만 불러요 */
    open: function (c) { lSet(K_OPEN + c, '1'); },
    /** 나중에 구글 플레이 결제(Digital Goods API + Payment Request)를 붙일 자리. 지금은 항상 '준비 중' */
    buy: function (c) { return Promise.reject(new Error('billing-not-ready')); }
  };

  function el(tag, css, text) { var e = document.createElement(tag); if (css) e.style.cssText = css; if (text != null) e.textContent = text; return e; }

  function sheet(c, day) {
    var info = COURSES[c] || { title: '이 과정', price: null };
    var old = document.getElementById('miriLock'); if (old) old.remove();
    var wrap = el('div', 'position:fixed;inset:0;z-index:9999;background:rgba(20,16,10,.55);display:flex;align-items:flex-end;justify-content:center;padding:16px');
    wrap.id = 'miriLock';
    var box = el('div', 'width:100%;max-width:440px;background:#fffaf0;color:#22180f;border-radius:24px;padding:24px 20px calc(20px + env(safe-area-inset-bottom));text-align:center;font:16px/1.55 Pretendard,system-ui,sans-serif;box-shadow:0 -6px 30px rgba(0,0,0,.25)');
    box.appendChild(el('div', 'font-size:44px;line-height:1', '🔒'));
    box.appendChild(el('h2', 'margin:10px 0 6px;font:400 24px/1.25 Jua,Pretendard,sans-serif',
      day == null ? '과정을 열면 모두 볼 수 있어요' : (day + 1) + '일째부터는 과정을 열어야 해요'));
    box.appendChild(el('p', 'margin:0 0 6px;color:#5d4f42',
      '1~' + FREE_DAYS + '일째는 무료로 해 볼 수 있어요. ' + info.title + ' 과정을 열면 남은 날을 모두 풀 수 있어요.'));
    box.appendChild(el('p', 'margin:0 0 16px;font-weight:700', '가격: ' + (info.price || '준비 중')));
    var msg = el('p', 'margin:0 0 12px;color:#a0441c;font-size:14px;min-height:1em', '');
    var buy = el('button', 'display:block;width:100%;border:0;border-radius:16px;padding:14px;font:700 17px Pretendard,system-ui,sans-serif;background:#1b5e3e;color:#fff;margin-bottom:8px', '과정 열기');
    var close = el('button', 'display:block;width:100%;border:0;border-radius:16px;padding:12px;font:600 15px Pretendard,system-ui,sans-serif;background:transparent;color:#5d4f42', '닫기');
    buy.onclick = function () {
      buy.disabled = true;
      api.buy(c).then(function () { api.open(c); wrap.remove(); location.reload(); })
        .catch(function () { buy.disabled = false; msg.textContent = '결제는 앱 출시 때 열려요.'; });
    };
    close.onclick = function () { wrap.remove(); };
    wrap.onclick = function (e) { if (e.target === wrap) wrap.remove(); };
    box.appendChild(msg); box.appendChild(buy); box.appendChild(close);
    wrap.appendChild(box);
    document.body.appendChild(wrap);
  }

  window.MiriLock = api;
})();
