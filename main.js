// 시안 캡처용: 주소 끝에 ?capture 를 붙이면 팝업 · 하단 고정 바를 숨김
var CAPTURE = /[?&]capture/.test(location.search);
if (CAPTURE) document.documentElement.classList.add('capture');

// 첫 방문 팝업 ('오늘 하루 보지 않기'는 이 기기에서 24시간 숨김)
(function () {
  if (CAPTURE) return;
  var pop = document.getElementById('popup');
  var KEY = 'ipark_popup_hide_until';
  var until = 0;
  try { until = +localStorage.getItem(KEY) || 0; } catch (e) {}
  if (Date.now() > until) setTimeout(function () { pop.hidden = false; }, 600);

  pop.addEventListener('click', function (e) {
    var t = e.target.closest('[data-close]');
    if (e.target === pop || t) {
      if (t && t.dataset.close === 'day') {
        try { localStorage.setItem(KEY, Date.now() + 864e5); } catch (err) {}
      }
      pop.hidden = true;
    }
  });
  pop.querySelector('[data-reg]').addEventListener('click', function () { pop.hidden = true; });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') pop.hidden = true; });
})();

// 갤러리 좌우 버튼
(function () {
  var sc = document.getElementById('scroller');
  document.querySelectorAll('[data-scroll]').forEach(function (b) {
    b.addEventListener('click', function () {
      sc.scrollBy({ left: sc.clientWidth * 0.9 * +b.dataset.scroll, behavior: 'smooth' });
    });
  });
})();
