/* 미리쏙 등장 아이 — 남자 지호, 여자 다은이가 하루씩 번갈아 나와요.
   1일째 지호 · 2일째 다은 · 3일째 지호 … (날짜 번호는 0부터: 짝수 = 지호, 홀수 = 다은)
   웹툰이 들어오면 날짜 항목에 kid: '지호' / '다은'을 적어 웹툰에 나온 아이에 맞춰요(그게 우선).
   ▸ applyAll(DATA): 앱이 데이터를 쓰기 전에 한 번 불러요. 다은이 날의 글(지문·문제·해설·웹툰)에서
     '지호'를 '다은'으로 바꾸고(조사도 맞춰요: 지호가→다은이가, 지호야→다은아), 웹툰 대사 앞 '지:'를 '다:'로 바꿔요.
   ▸ GIRL_ART: 다은이 그림(assets/ch/face_daeun.png 등)을 넣은 뒤 true로 바꾸면 그림이 바뀌어요.
     false인 동안 다은이 말풍선은 👧 얼굴로, 장면 그림은 지금 그림 그대로 보여요. */
(function () {
  'use strict';
  var GIRL_ART = false;
  var girlDays = null; // applyAll 뒤에 정해진 다은이 날

  // 기본은 하루씩 번갈아(짝수 날 다은). 날짜 항목에 kid: '다은' 또는 kid: '지호'를 적으면 그날 웹툰에 맞춰 그 아이로 정해져요.
  function isGirl(day, d) { if (d && d.kid === '다은') return true; if (d && d.kid === '지호') return false; return day % 2 === 1; }
  function swap(s) {
    return s
      .replace(/지호야/g, '다은아')
      .replace(/지호입니다/g, '다은입니다')
      .replace(/지호예요/g, '다은이에요')
      .replace(/지호(?=[가-힣])/g, '다은이')
      .replace(/지호/g, '다은');
  }
  function deep(v) {
    if (typeof v === 'string') {
      var t = v.indexOf('지:') === 0 ? '다:' + v.slice(2) : v;
      return t.indexOf('지호') >= 0 ? swap(t) : t;
    }
    if (Array.isArray(v)) { for (var i = 0; i < v.length; i++) v[i] = deep(v[i]); return v; }
    if (v && typeof v === 'object') { for (var k in v) if (Object.prototype.hasOwnProperty.call(v, k)) v[k] = deep(v[k]); return v; }
    return v;
  }
  window.MiriKids = {
    GIRL_ART: GIRL_ART,
    isGirl: function (day) { return girlDays ? !!girlDays[day] : day % 2 === 1; },
    swap: swap,
    /** 날짜 배열(0번째 = 1일째)의 다은이 날만 바꿔요 */
    applyAll: function (days) { girlDays = {}; for (var i = 0; i < days.length; i++) if (isGirl(i, days[i])) { girlDays[i] = 1; days[i] = deep(days[i]); } return days; },
    /** 웹툰 대사가 아이 대사인가요? '지:' 지호, '다:' 다은 */
    kid: function (s) { return !s ? '' : s.indexOf('지:') === 0 ? 'boy' : s.indexOf('다:') === 0 ? 'girl' : ''; },
    /** 말풍선 얼굴: 다은이 그림이 아직 없으면 👧 */
    face: function (who, boySrc, girlSrc) {
      if (who === 'girl' && !GIRL_ART) return '<span class="av" aria-hidden="true" style="display:inline-grid;place-items:center;background:#ffe3ec;font-size:16px;line-height:1">👧</span>';
      return '<img class="av" src="' + (who === 'girl' ? girlSrc : boySrc) + '" alt="">';
    },
    /** 장면 그림: 다은이 날이고 그림이 있으면 다은이 그림 */
    pic: function (day, boySrc, girlSrc) { return window.MiriKids.isGirl(day) && GIRL_ART ? girlSrc : boySrc; }
  };
})();
