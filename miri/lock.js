/* 미리쏙 판매용 잠금 — 과정마다 1~FREE_DAYS일차는 무료, 그다음 날부터는 과정을 열어야 해요.
   ▸ 기본값은 꺼짐: 공개 웹 주소에서는 아무것도 잠그지 않아요(공개 웹 무료 정책).
   ▸ 판매용 앱(구글 플레이 TWA)에서만 켜져요: 앱 시작 주소에 ?store=1 을 붙이면 그 창(탭)에서만 켜지고,
     같은 기기의 다른 창이나 홈 화면 웹 앱에는 번지지 않아요(sessionStorage).
     ?store=0 같은 해제 파라미터는 무시해요 — 판매 모드는 창을 닫기 전에는 끌 수 없어요.
     빌드에서 직접 켜려면 이 파일보다 먼저 window.MIRI_STORE = true 를 넣어도 돼요.
   ▸ 가격은 과정 단건 4,500원, 무료는 5일차까지예요.
   ▸ 실제 결제(Play Billing)는 아직 연결하지 않았어요. 비공개 테스트 때 연결할 예정이고,
     buy()가 그 자리예요. 결제가 확인되면 open(과정)을 불러 그 과정을 열어요.
   ▸ 구매 버튼을 누르면 부모 확인용 계산 문제를 먼저 풀어야 결제 단계로 넘어가요.
   ▸ 새 과정을 붙일 때: 앱에 <script src="../miri/lock.js"></script> 를 넣고,
     하루를 여는 함수 맨 앞에 if (window.MiriLock && MiriLock.stop('과정ID', 날짜번호0부터)) return; */
(function () {
  'use strict';

  var FREE_DAYS = 5; // 과정마다 무료로 열어 두는 날 수
  var PRICE = '4,500원'; // 과정 단건 가격

  // 과정 목록 52개: 1·2학년 국어·수학·통합, 3~6학년 국어·수학·사회·과학·영어, 각 1·2학기
  var COURSES = {
    'kor-1-1': { title: '1학년 1학기 국어 40일', productId: 'course_kor_1_1', price: '4,500원' },
    'math-1-1': { title: '1학년 1학기 수학 40일', productId: 'course_math_1_1', price: '4,500원' },
    'int-1-1': { title: '1학년 1학기 통합 40일', productId: 'course_int_1_1', price: '4,500원' },
    'kor-1-2': { title: '1학년 2학기 국어 40일', productId: 'course_kor_1_2', price: '4,500원' },
    'math-1-2': { title: '1학년 2학기 수학 40일', productId: 'course_math_1_2', price: '4,500원' },
    'int-1-2': { title: '1학년 2학기 통합 40일', productId: 'course_int_1_2', price: '4,500원' },
    'kor-2-1': { title: '2학년 1학기 국어 40일', productId: 'course_kor_2_1', price: '4,500원' },
    'math-2-1': { title: '2학년 1학기 수학 40일', productId: 'course_math_2_1', price: '4,500원' },
    'int-2-1': { title: '2학년 1학기 통합 40일', productId: 'course_int_2_1', price: '4,500원' },
    'kor-2-2': { title: '2학년 2학기 국어 40일', productId: 'course_kor_2_2', price: '4,500원' },
    'math-2-2': { title: '2학년 2학기 수학 40일', productId: 'course_math_2_2', price: '4,500원' },
    'int-2-2': { title: '2학년 2학기 통합 40일', productId: 'course_int_2_2', price: '4,500원' },
    'kor-3-1': { title: '3학년 1학기 국어 40일', productId: 'course_kor_3_1', price: '4,500원' },
    'math-3-1': { title: '3학년 1학기 수학 40일', productId: 'course_math_3_1', price: '4,500원' },
    'soc-3-1': { title: '3학년 1학기 사회 40일', productId: 'course_soc_3_1', price: '4,500원' },
    'sci-3-1': { title: '3학년 1학기 과학 40일', productId: 'course_sci_3_1', price: '4,500원' },
    'eng-3-1': { title: '3학년 1학기 영어 40일', productId: 'course_eng_3_1', price: '4,500원' },
    'kor-3-2': { title: '3학년 2학기 국어 40일', productId: 'course_kor_3_2', price: '4,500원' },
    'math-3-2': { title: '3학년 2학기 수학 40일', productId: 'course_math_3_2', price: '4,500원' },
    'soc-3-2': { title: '3학년 2학기 사회 40일', productId: 'course_soc_3_2', price: '4,500원' },
    'sci-3-2': { title: '3학년 2학기 과학 40일', productId: 'course_sci_3_2', price: '4,500원' },
    'eng-3-2': { title: '3학년 2학기 영어 40일', productId: 'course_eng_3_2', price: '4,500원' },
    'kor-4-1': { title: '4학년 1학기 국어 40일', productId: 'course_kor_4_1', price: '4,500원' },
    'math-4-1': { title: '4학년 1학기 수학 40일', productId: 'course_math_4_1', price: '4,500원' },
    'soc-4-1': { title: '4학년 1학기 사회 40일', productId: 'course_soc_4_1', price: '4,500원' },
    'sci-4-1': { title: '4학년 1학기 과학 40일', productId: 'course_sci_4_1', price: '4,500원' },
    'eng-4-1': { title: '4학년 1학기 영어 40일', productId: 'course_eng_4_1', price: '4,500원' },
    'kor-4-2': { title: '4학년 2학기 국어 40일', productId: 'course_kor_4_2', price: '4,500원' },
    'math-4-2': { title: '4학년 2학기 수학 40일', productId: 'course_math_4_2', price: '4,500원' },
    'soc-4-2': { title: '4학년 2학기 사회 40일', productId: 'course_soc_4_2', price: '4,500원' },
    'sci-4-2': { title: '4학년 2학기 과학 40일', productId: 'course_sci_4_2', price: '4,500원' },
    'eng-4-2': { title: '4학년 2학기 영어 40일', productId: 'course_eng_4_2', price: '4,500원' },
    'kor-5-1': { title: '5학년 1학기 국어 40일', productId: 'course_kor_5_1', price: '4,500원' },
    'math-5-1': { title: '5학년 1학기 수학 40일', productId: 'course_math_5_1', price: '4,500원' },
    'soc-5-1': { title: '5학년 1학기 사회 40일', productId: 'course_soc_5_1', price: '4,500원' },
    'sci-5-1': { title: '5학년 1학기 과학 40일', productId: 'course_sci_5_1', price: '4,500원' },
    'eng-5-1': { title: '5학년 1학기 영어 40일', productId: 'course_eng_5_1', price: '4,500원' },
    'kor-5-2': { title: '5학년 2학기 국어 40일', productId: 'course_kor_5_2', price: '4,500원' },
    'math-5-2': { title: '5학년 2학기 수학 40일', productId: 'course_math_5_2', price: '4,500원' },
    'soc-5-2': { title: '5학년 2학기 사회 40일', productId: 'course_soc_5_2', price: '4,500원' },
    'sci-5-2': { title: '5학년 2학기 과학 40일', productId: 'course_sci_5_2', price: '4,500원' },
    'eng-5-2': { title: '5학년 2학기 영어 40일', productId: 'course_eng_5_2', price: '4,500원' },
    'kor-6-1': { title: '6학년 1학기 국어 40일', productId: 'course_kor_6_1', price: '4,500원' },
    'math-6-1': { title: '6학년 1학기 수학 40일', productId: 'course_math_6_1', price: '4,500원' },
    'soc-6-1': { title: '6학년 1학기 사회 40일', productId: 'course_soc_6_1', price: '4,500원' },
    'sci-6-1': { title: '6학년 1학기 과학 40일', productId: 'course_sci_6_1', price: '4,500원' },
    'eng-6-1': { title: '6학년 1학기 영어 40일', productId: 'course_eng_6_1', price: '4,500원' },
    'kor-6-2': { title: '6학년 2학기 국어 40일', productId: 'course_kor_6_2', price: '4,500원' },
    'math-6-2': { title: '6학년 2학기 수학 40일', productId: 'course_math_6_2', price: '4,500원' },
    'soc-6-2': { title: '6학년 2학기 사회 40일', productId: 'course_soc_6_2', price: '4,500원' },
    'sci-6-2': { title: '6학년 2학기 과학 40일', productId: 'course_sci_6_2', price: '4,500원' },
    'eng-6-2': { title: '6학년 2학기 영어 40일', productId: 'course_eng_6_2', price: '4,500원' }
  };

  var K_MODE = 'miri_store_mode';  // sessionStorage: 판매용 모드(이 창에서만)
  var K_OPEN = 'miri_course_open_'; // localStorage: 열린 과정

  function sGet(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function sSet(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  function lGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  try {
    var q = new URLSearchParams(location.search).get('store');
    if (q === '1') sSet(K_MODE, '1');
    // ?store=0 등 해제 파라미터는 무시해요(판매 모드 우회 방지).
  } catch (e) {}

  var api = {
    FREE_DAYS: FREE_DAYS,
    PRICE: PRICE,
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
    /** 비공개 테스트 때 구글 플레이 결제(Play Billing)를 붙일 자리. 지금은 아직 열리지 않았어요. */
    buy: function (c) { return Promise.reject(new Error('billing-not-ready')); }
  };

  function el(tag, css, text) { var e = document.createElement(tag); if (css) e.style.cssText = css; if (text != null) e.textContent = text; return e; }

  function sheet(c, day) {
    var info = COURSES[c] || { title: '이 과정', price: PRICE };
    var old = document.getElementById('miriLock'); if (old) old.remove();
    var wrap = el('div', 'position:fixed;inset:0;z-index:9999;background:rgba(20,16,10,.55);display:flex;align-items:flex-end;justify-content:center;padding:16px');
    wrap.id = 'miriLock';
    var box = el('div', 'width:100%;max-width:440px;background:#fffaf0;color:#22180f;border-radius:24px;padding:24px 20px calc(20px + env(safe-area-inset-bottom));text-align:center;font:16px/1.55 Pretendard,system-ui,sans-serif;box-shadow:0 -6px 30px rgba(0,0,0,.25)');
    box.appendChild(el('div', 'font-size:44px;line-height:1', '🔒'));
    box.appendChild(el('h2', 'margin:10px 0 6px;font:400 24px/1.25 Jua,Pretendard,sans-serif',
      day == null ? '과정을 열면 모두 볼 수 있어요' : (day + 1) + '일째부터는 과정을 열어야 해요'));
    box.appendChild(el('p', 'margin:0 0 6px;color:#5d4f42',
      '1~' + FREE_DAYS + '일째는 무료로 해 볼 수 있어요. ' + info.title + ' 과정을 열면 남은 날을 모두 풀 수 있어요.'));
    box.appendChild(el('p', 'margin:0 0 16px;font-weight:700', '가격: ' + (info.price || PRICE)));
    var msg = el('p', 'margin:0 0 12px;color:#a0441c;font-size:14px;min-height:1em', '');
    msg.id = 'miriLockMsg';
    var buy = el('button', 'display:block;width:100%;border:0;border-radius:16px;padding:14px;font:700 17px Pretendard,system-ui,sans-serif;background:#1b5e3e;color:#fff;margin-bottom:8px', '과정 열기');
    buy.id = 'miriLockBuy';
    var close = el('button', 'display:block;width:100%;border:0;border-radius:16px;padding:12px;font:600 15px Pretendard,system-ui,sans-serif;background:transparent;color:#5d4f42', '닫기');
    var gate = el('div', 'display:none;margin:0 0 12px;padding:14px;border:1px solid #e3d5bd;border-radius:16px;background:#fff');
    gate.id = 'miriParentGate';
    var gateQ = el('p', 'margin:0 0 10px;font-weight:700', '');
    gateQ.id = 'miriGateQ';
    var gateIn = el('input', 'width:120px;padding:10px;border:1px solid #cbbfa5;border-radius:10px;font:700 17px Pretendard,system-ui,sans-serif;text-align:center');
    gateIn.id = 'miriGateInput';
    gateIn.type = 'number'; gateIn.inputMode = 'numeric';
    gateIn.setAttribute('aria-label', '부모 확인 계산 답');
    var gateBtn = el('button', 'margin-left:8px;border:0;border-radius:10px;padding:11px 16px;font:700 15px Pretendard,system-ui,sans-serif;background:#1b5e3e;color:#fff', '확인');
    gateBtn.id = 'miriGateBtn';
    gate.appendChild(el('p', 'margin:0 0 4px;color:#5d4f42;font-size:14px', '부모님 확인이에요. 계산 문제를 풀면 결제 단계로 넘어가요.'));
    gate.appendChild(gateQ); gate.appendChild(gateIn); gate.appendChild(gateBtn);
    var answer = 0;
    function newQuestion() {
      var a = 23 + Math.floor(Math.random() * 67); // 두 자리
      var b = 3 + Math.floor(Math.random() * 7);   // 한 자리
      answer = a * b;
      gateQ.textContent = a + ' × ' + b + ' = ?';
      gateIn.value = '';
    }
    function proceedBuy() {
      buy.disabled = true;
      api.buy(c).then(function () { api.open(c); wrap.remove(); location.reload(); })
        .catch(function () { buy.disabled = false; msg.textContent = '결제는 비공개 테스트 때 열려요. 지금은 1~' + FREE_DAYS + '일째를 무료로 해 볼 수 있어요.'; });
    }
    buy.onclick = function () {
      gate.style.display = 'block';
      buy.style.display = 'none';
      msg.textContent = '';
      newQuestion();
      gateIn.focus();
    };
    gateBtn.onclick = function () {
      if (parseInt(gateIn.value, 10) === answer) {
        gate.style.display = 'none';
        buy.style.display = 'block';
        proceedBuy();
      } else {
        msg.textContent = '답이 달라요. 다시 풀어 보세요.';
        newQuestion();
        gateIn.focus();
      }
    };
    gateIn.addEventListener('keydown', function (e) { if (e.key === 'Enter') gateBtn.click(); });
    close.onclick = function () { wrap.remove(); };
    wrap.onclick = function (e) { if (e.target === wrap) wrap.remove(); };
    box.appendChild(msg); box.appendChild(gate); box.appendChild(buy); box.appendChild(close);
    wrap.appendChild(box);
    document.body.appendChild(wrap);
  }

  window.MiriLock = api;
})();
