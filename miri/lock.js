/* 미리쏙 과정 잠금 — 앱 전체에서 처음 5일만 무료 체험, 그다음부터는 과정을 열어야 해요
   (2026-12-31 정훈님 결정: 어느 과정이든 합쳐서 5일을 하면 그다음부터 유료, 과정당 4,500원.
    한국사 탐험(history-6)·영단어 초등100(vocab-80)도 같은 체험 5일에 들어가고 각각 4,500원).
   ▸ 무료 체험은 각 과정의 1~5일차 안에서만, 모든 과정을 합쳐 서로 다른 날 5개까지예요.
     한 번 체험한 날은 계속 다시 볼 수 있어요. 기록은 이 기기(같은 주소의 localStorage)에만 남아서,
     앱 데이터를 지우거나 다시 설치하면 체험이 처음부터 다시 생겨요(서버·로그인이 생기면 막을 수 있어요).
   ▸ PAID_MODE를 false로 바꾸면 잠금·결제 버튼·가격 문구가 모두 꺼지고 모든 과정이 무료가 돼요(2026-12-30 무료 출시 때 쓴 방식).
   ▸ 유료 모드에서는 공개 웹(브라우저로 여는 미리쏙)과 판매용 앱(구글 플레이 TWA) 모두 잠가요.
     · 판매용 앱: 앱 시작 주소에 ?store=1 을 붙여 열어요. 그 창(탭)에서만 '앱 모드'가 켜지고(sessionStorage),
       잠금 화면에서 구글 플레이 결제로 과정을 사요. ?store=0 같은 해제 파라미터는 무시해요.
       빌드에서 직접 켜려면 이 파일보다 먼저 window.MIRI_STORE = true 를 넣어도 돼요.
     · 공개 웹: 웹에서는 플레이 결제가 안 되니, 잠금 화면에서 구글 플레이 앱 안내로 보내요.
   ▸ 가격은 과정 단건 4,500원, 무료 체험은 앱 전체에서 5일이에요.
   ▸ 실제 결제: 판매용 앱(TWA) 안에서 Digital Goods API + Payment Request API로
     구글 플레이 일회성 상품(과정마다 하나, 4,500원)을 사요. 구독이 아니에요.
     앱을 열 때 listPurchases()로 이미 산 과정을 찾아 다시 열어 줘요(구매 복원).
     주의: 구매 승인(acknowledge)은 원래 서버(Play Developer API)에서 해야 하고,
     3일 안에 승인하지 않으면 구글이 환불·취소해요. 서버가 생기기 전까지는
     클라이언트에 acknowledge 메서드가 있을 때만 호출해요(구형 API).
   ▸ 구매 버튼을 누르면 부모 확인용 계산 문제를 먼저 풀어야 결제 단계로 넘어가요.
   ▸ 새 과정을 붙일 때: 앱에 <script src="../miri/lock.js"></script> 를 넣고,
     하루를 여는 함수 맨 앞에 if (window.MiriLock && MiriLock.stop('과정ID', 날짜번호0부터)) return; */
(function () {
  'use strict';

  var PAID_MODE = true; // 유료(5일 무료 뒤 과정당 4,500원). false로 바꾸면 잠금·결제·가격 표시를 모두 꺼요.
  var FREE_DAYS = 5; // 유료 모드에서 앱 전체 무료 체험 날 수(각 과정 1~5일차 안에서, 모든 과정 합쳐서)
  var PRICE = '4,500원'; // 과정 단건 가격

  // 과정 목록 54개(선행 52 + 한국사·영단어 2): 1·2학년 국어·수학·통합, 3~6학년 국어·수학·사회·과학·영어, 각 1·2학기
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
    'eng-6-2': { title: '6학년 2학기 영어 40일', productId: 'course_eng_6_2', price: '4,500원' },
    // 같은 주소의 다른 앱 두 개도 미리쏙 과정으로 팔아요(2026-12-31). 날짜 번호 = 한국사 화(0부터), 영단어 Day(0부터)
    'history-6': { title: '한국사 탐험 12화', productId: 'course_history_6', price: '4,500원' },
    'vocab-80': { title: '영단어 초등100 50일', productId: 'course_vocab_80', price: '4,500원' }
  };

  var K_MODE = 'miri_store_mode';  // sessionStorage: 판매용 모드(이 창에서만)
  var K_OPEN = 'miri_course_open_'; // localStorage: 열린 과정
  // 테스터 코드(2026-12-31 정훈님 결정): 비공개 테스트 동안 코드를 넣으면 모든 과정(54개)이 열려요.
  // 코드는 이 해시로만 확인해요(코드 원문은 파일에 없음). 정식 출시 때는 TESTER_ON을 false로 바꾸면
  // 이미 코드를 넣은 기기도 다시 잠겨요. 코드를 바꾸려면 testerHash('새코드') 값으로 TESTER_HASH를 바꿔요.
  var TESTER_ON = true;
  var TESTER_HASH = 'wr9ae';
  var K_TESTER = 'miri_course_open__tester'; // miri_course_open_ 로 시작해서 백업 코드에 들어가지 않아요
  var K_TRIAL = 'miri_trial_used';  // localStorage: 무료 체험으로 쓴 날 목록 ["과정ID:날짜번호", ...]

  function sGet(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function sSet(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  function lGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function testerHash(s) { var x = 5381; for (var i = 0; i < s.length; i++) x = ((x * 33) ^ s.charCodeAt(i)) >>> 0; return x.toString(36); }
  function isTester() { return TESTER_ON && lGet(K_TESTER) === '1'; }
  function trialList() { try { var a = JSON.parse(lGet(K_TRIAL) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function trialHas(c, day) { return trialList().indexOf(c + ':' + day) >= 0; }
  function trialAdd(c, day) { var a = trialList(); var k = c + ':' + day; if (a.indexOf(k) < 0) { a.push(k); lSet(K_TRIAL, JSON.stringify(a)); } }

  try {
    var q = new URLSearchParams(location.search).get('store');
    if (q === '1') sSet(K_MODE, '1');
    // ?store=0 등 해제 파라미터는 무시해요(판매 모드 우회 방지).
  } catch (e) {}

  var api = {
    PAID_MODE: PAID_MODE,
    FREE_DAYS: FREE_DAYS,
    PRICE: PRICE,
    COURSES: COURSES,
    /** 잠금이 켜져 있나요? 공개 웹과 판매용 앱 모두 켜져요(PAID_MODE=false면 꺼져요). */
    on: function () { return PAID_MODE; },
    /** 판매용 앱(구글 플레이) 안인가요? 결제·구매 복원은 여기서만 해요. */
    app: function () { return PAID_MODE && (window.MIRI_STORE === true || sGet(K_MODE) === '1'); },
    /** 이 과정을 열었나요? */
    isOpen: function (c) { return isTester() || lGet(K_OPEN + c) === '1'; },
    /** 테스터 코드를 확인해요. 맞으면 모든 과정을 열고 true */
    tester: function (code) {
      var s = String(code || '').replace(/\s+/g, '').toUpperCase();
      if (!TESTER_ON || !s || testerHash(s) !== TESTER_HASH) return false;
      lSet(K_TESTER, '1'); return true;
    },
    /** 무료 체험으로 쓴 날 수(모든 과정 합쳐서) */
    trialUsed: function () { return trialList().length; },
    /** day: 0부터 센 날짜 번호. 잠긴 날이면 true.
        열린 과정·이미 체험한 날은 열려 있고, 1~5일차는 체험이 남아 있을 때만 열려요. */
    locked: function (c, day) {
      if (!api.on() || api.isOpen(c) || trialHas(c, day)) return false;
      return day >= FREE_DAYS || trialList().length >= FREE_DAYS;
    },
    /** 날을 열 때 불러요. 잠긴 날이면 잠금 안내를 띄우고 true를 돌려줘요(호출한 쪽은 그대로 return).
        열 수 있으면 그날을 무료 체험 하루로 기록해요. */
    stop: function (c, day) {
      if (api.locked(c, day)) { sheet(c, day); return true; }
      if (api.on() && !api.isOpen(c)) trialAdd(c, day);
      return false;
    },
    /** 기록하지 않고 잠금만 확인해요(처음 화면을 그릴 때). 잠겼으면 안내를 띄우고 true */
    guard: function (c, day) { if (!api.locked(c, day)) return false; sheet(c, day); return true; },
    /** 모든 날을 한 번에 보여 주는 화면(전체 보기)용 */
    stopAll: function (c) { if (!api.on() || api.isOpen(c)) return false; sheet(c, null); return true; },
    /** 결제가 확인된 뒤에만 불러요 */
    open: function (c) { lSet(K_OPEN + c, '1'); },
    /** 이미 산 과정들을 플레이에서 찾아 다시 열어 줘요(판매용 앱에서만) */
    restorePurchases: function () { return restorePurchases(); },
    /** 구글 플레이 일회성 상품으로 과정을 사요. 성공하면 true */
    buy: function (c) {
      if (!PAID_MODE) return Promise.reject(new Error('지금은 무료로 이용할 수 있어요.'));
      var info = COURSES[c];
      if (!info || !info.productId) return Promise.reject(new Error('이 과정의 상품 정보를 찾지 못했어요.'));
      return billingService().then(function (service) {
        return service.getDetails([info.productId]).then(function (details) {
          if (!details || !details.length) {
            throw new Error('플레이에 이 과정 상품이 아직 등록되지 않았어요. 잠시 뒤 다시 해 보세요.');
          }
          var request = new PaymentRequest(
            [{ supportedMethods: BILLING, data: { sku: info.productId } }],
            { total: { label: info.title, amount: { currency: 'KRW', value: '4500' } } }
          );
          return request.show().then(function (response) {
            var token = response.details && response.details.purchaseToken;
            // 구형 Digital Goods API에만 있는 클라이언트 승인. 없으면 서버 승인이 필요해요.
            var ack = (token && typeof service.acknowledge === 'function')
              ? service.acknowledge(token, 'onetime').catch(function () {})
              : Promise.resolve();
            return ack.then(function () { return response.complete('success'); }).then(function () { return true; });
          });
        });
      });
    }
  };

  var BILLING = 'https://play.google.com/billing';
  // 공개 웹 잠금 화면에서 보내는 구글 플레이 상세 주소. 출시 전에는 아직 열리지 않을 수 있어요.
  var PLAY_URL = 'https://play.google.com/store/apps/details?id=com.ssokssoklab.mirissok';
  var servicePromise = null;
  function billingService() {
    if (!('getDigitalGoodsService' in window)) {
      return Promise.reject(new Error('이 화면에서는 플레이 결제를 쓸 수 없어요. 구글 플레이에서 받은 미리쏙 앱으로 열어 주세요.'));
    }
    if (!servicePromise) servicePromise = window.getDigitalGoodsService(BILLING);
    return servicePromise;
  }

  function restorePurchases() {
    if (!api.app()) return Promise.resolve([]);
    return billingService()
      .then(function (service) { return service.listPurchases(); })
      .then(function (purchases) {
        var newly = [];
        (purchases || []).forEach(function (purchase) {
          Object.keys(COURSES).forEach(function (course) {
            if (COURSES[course].productId === purchase.itemId && !api.isOpen(course)) {
              api.open(course);
              newly.push(course);
            }
          });
        });
        return newly;
      })
      .catch(function () { return []; });
  }

  function el(tag, css, text) { var e = document.createElement(tag); if (css) e.style.cssText = css; if (text != null) e.textContent = text; return e; }

  function sheet(c, day) {
    if (!PAID_MODE) return; // 무료 출시에서는 잠금·결제 화면을 띄우지 않아요.
    var info = COURSES[c] || { title: '이 과정', price: PRICE };
    var old = document.getElementById('miriLock'); if (old) old.remove();
    var wrap = el('div', 'position:fixed;inset:0;z-index:9999;background:rgba(20,16,10,.55);display:flex;align-items:flex-end;justify-content:center;padding:16px');
    wrap.id = 'miriLock';
    var box = el('div', 'width:100%;max-width:440px;background:#fffaf0;color:#22180f;border-radius:24px;padding:24px 20px calc(20px + env(safe-area-inset-bottom));text-align:center;font:16px/1.55 Pretendard,system-ui,sans-serif;box-shadow:0 -6px 30px rgba(0,0,0,.25)');
    box.appendChild(el('div', 'font-size:44px;line-height:1', '🔒'));
    box.appendChild(el('h2', 'margin:10px 0 6px;font:400 24px/1.25 Jua,Pretendard,sans-serif',
      day == null ? '과정을 열면 모두 볼 수 있어요'
        : (trialList().length >= FREE_DAYS ? '무료 체험 ' + FREE_DAYS + '일을 모두 썼어요' : (day + 1) + '일째부터는 과정을 열어야 해요')));
    box.appendChild(el('p', 'margin:0 0 6px;color:#5d4f42',
      '미리쏙은 모든 과정을 합쳐 처음 ' + FREE_DAYS + '일을 무료로 체험할 수 있어요(지금 ' + Math.min(trialList().length, FREE_DAYS) + '일 사용). ' +
      info.title + ' 과정을 열면 모든 날을 풀 수 있어요.'));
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
        .catch(function (e) {
          buy.disabled = false;
          msg.textContent = (e && e.name === 'AbortError')
            ? '결제가 취소됐어요. 이미 체험한 날은 언제든 다시 볼 수 있어요.'
            : ((e && e.message) || '결제를 마치지 못했어요. 잠시 뒤 다시 해 보세요.');
        });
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
    if (!api.app()) {
      // 공개 웹: 결제 대신 구글 플레이 앱 안내
      msg.style.color = '#5d4f42';
      msg.textContent = '웹에서는 결제할 수 없어요. 구글 플레이에서 미리쏙 앱을 받아 과정을 열어 주세요.';
      buy.textContent = '구글 플레이에서 미리쏙 받기';
      buy.onclick = function () { window.open(PLAY_URL, '_blank', 'noopener'); };
    }
    close.onclick = function () { wrap.remove(); };
    wrap.onclick = function (e) { if (e.target === wrap) wrap.remove(); };
    box.appendChild(msg); box.appendChild(gate); box.appendChild(buy); box.appendChild(close);
    if (TESTER_ON) {
      var tbtn = el('button', 'display:block;margin:2px auto 0;border:0;background:transparent;color:#9a8b7a;font:500 13px Pretendard,system-ui,sans-serif;text-decoration:underline', '테스터 코드 입력');
      tbtn.onclick = function () {
        var code = window.prompt('테스터 코드를 넣어 주세요');
        if (code == null) return;
        if (api.tester(code)) { msg.style.color = '#1b5e3e'; msg.textContent = '테스터 코드가 맞아요. 모든 과정이 열렸어요.'; setTimeout(function () { location.reload(); }, 800); }
        else { msg.style.color = '#a0441c'; msg.textContent = '코드가 맞지 않아요. 다시 확인해 주세요.'; }
      };
      box.appendChild(tbtn);
    }
    wrap.appendChild(box);
    document.body.appendChild(wrap);
  }

  window.MiriLock = api;

  // 판매용 앱으로 열었으면 이미 산 과정을 찾아 열어 줘요. 새로 열린 과정이 있으면
  // 잠금 표시를 새로고침해요(한 창에서 한 번만).
  if (api.app()) {
    restorePurchases().then(function (newly) {
      if (newly.length && sGet('miri_restore_reloaded') !== '1') {
        sSet('miri_restore_reloaded', '1');
        location.reload();
      }
    });
  }
})();
