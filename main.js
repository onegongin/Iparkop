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

// 아파트 타입 칩 → 기존 사이트 타입 페이지를 팝업으로 (자바스크립트가 안 되면 새 창으로 열림)
(function () {
  var pop = document.getElementById('planPop');
  var frame = document.getElementById('planFrame');
  var title = document.getElementById('planTitle');
  var openLink = document.getElementById('planOpen');
  function close() { pop.hidden = true; frame.src = 'about:blank'; document.body.style.overflow = ''; }
  document.querySelectorAll('[data-plan]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      title.textContent = a.dataset.plan + ' 타입 평면 안내';
      openLink.href = a.href;
      frame.src = a.href;
      pop.hidden = false;
      document.body.style.overflow = 'hidden';
    });
  });
  pop.addEventListener('click', function (e) {
    if (e.target === pop || e.target.closest('[data-plan-close]')) close();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pop.hidden) close(); });
  // 주소 끝에 ?plan=84A 처럼 붙이면 그 타입 팝업이 바로 열림
  var m = location.search.match(/[?&]plan=([^&]+)/);
  if (m) {
    var want = decodeURIComponent(m[1]).toUpperCase();
    var hit = [].filter.call(document.querySelectorAll('[data-plan]'), function (a) { return a.dataset.plan.split(' ')[0].toUpperCase() === want; })[0];
    if (hit) hit.click();
  }
})();

// 이미지 크게 보기 (단지 갤러리 · 입지도). 좌우 버튼 · 방향키 · 모바일 밀기로 넘김
(function () {
  var lb = document.getElementById('lb');
  var img = document.getElementById('lbImg');
  var cap = document.getElementById('lbCap');
  var count = document.getElementById('lbCount');
  var list = [], idx = 0;

  function itemsOf(el) {
    var fig = el.closest('figure, li');
    var b = fig && fig.querySelector('figcaption b, li > div > b');
    var sp = fig && fig.querySelector('figcaption span, li > div > span');
    var sub = sp ? sp.textContent : '';
    if (el.hasAttribute('data-ai')) sub += (sub ? ' · ' : '') + 'AI 생성 이미지 · 실제와 다를 수 있음';
    return { src: el.currentSrc || el.src, alt: el.alt, title: b ? b.textContent : el.alt, sub: sub };
  }
  function show(i) {
    idx = (i + list.length) % list.length;
    var it = list[idx];
    img.src = it.src; img.alt = it.alt;
    cap.innerHTML = '';
    var b = document.createElement('b'); b.textContent = it.title; cap.appendChild(b);
    if (it.sub) { var s = document.createElement('span'); s.textContent = it.sub; cap.appendChild(s); }
    count.textContent = (idx + 1) + ' / ' + list.length;
  }
  function openItems(items, i) {
    list = items;
    lb.classList.toggle('single', list.length < 2);
    show(i);
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  window.openLightbox = openItems;
  function open(group, i) {
    list = group.map(itemsOf);
    lb.classList.toggle('single', list.length < 2);
    show(i);
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function close() { lb.hidden = true; img.src = ''; document.body.style.overflow = ''; }

  [document.querySelectorAll('.g-card img'), document.querySelectorAll('.loc-map img'), document.querySelectorAll('.sp-garden img')].forEach(function (nl) {
    var group = [].slice.call(nl);
    group.forEach(function (el, i) { el.addEventListener('click', function () { open(group, i); }); });
  });

  lb.addEventListener('click', function (e) {
    var nav = e.target.closest('[data-lb]');
    if (nav) { show(idx + +nav.dataset.lb); return; }
    if (e.target === lb || e.target.closest('[data-lb-close]') || e.target.classList.contains('lb-fig')) close();
  });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft' && list.length > 1) show(idx - 1);
    if (e.key === 'ArrowRight' && list.length > 1) show(idx + 1);
  });
  var x0 = null;
  lb.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (x0 === null || list.length < 2) return;
    var dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
  });

  // 확인용: 주소 끝에 ?zoom=2 → 갤러리 2번째 이미지 크게 보기
  var mz = location.search.match(/[?&]lzoom=(\d+)/);
  if (mz) { var lz = document.querySelectorAll('.loc-map img, .loc-list img'); if (lz[mz[1] - 1]) setTimeout(function () { lz[mz[1] - 1].click(); }, 50); }
  var m = location.search.match(/[?&]zoom=(\d+)/);
  if (m) { var g = document.querySelectorAll('.g-card img'); if (g[m[1] - 1]) g[m[1] - 1].click(); }
})();

// ───────── 단지배치: 확대 · 축소 · 끌어서 이동 · 전체화면 · 동 누르면 유니트 배치 ─────────
(function () {
  var D = window.SP_DONGS || {};
  var view = document.getElementById('spView');
  if (!view) return;
  var stage = document.getElementById('spStage');
  var pct = document.getElementById('spPct');
  var viewer = document.getElementById('spViewer');
  var z = 1, x = 0, y = 0, MIN = 1, MAX = 4;

  // 동 누르는 영역
  Object.keys(D).forEach(function (k) {
    var d = D[k], b = document.createElement('button');
    b.type = 'button'; b.className = 'sp-hot b' + d.blk; b.dataset.dong = k;
    b.setAttribute('aria-label', k + '동 유니트 배치 보기');
    b.style.cssText = 'left:' + d.box[0] + '%;top:' + d.box[1] + '%;width:' + d.box[2] + '%;height:' + d.box[3] + '%';
    var OT = { '102': '79㎡', '204': '69㎡' };
    if (OT[k]) b.classList.add('ot');
    b.innerHTML = (OT[k] ? '<span class="ot-pin">오피스텔 ' + OT[k] + '</span>' : '') +
      '<em>' + k + '동 · ' + d.hh + (OT[k] ? '실' : '세대') + '<b>눌러서 유니트 배치 보기</b></em>';
    stage.appendChild(b);
  });

  function clamp() {
    var W = view.clientWidth, H = view.clientHeight;
    x = Math.min(0, Math.max(W - W * z, x));
    y = Math.min(0, Math.max(H - H * z, y));
  }
  function apply() {
    clamp();
    stage.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + z + ')';
    view.classList.toggle('free', z <= MIN + 0.001);
    pct.textContent = Math.round(z * 100) + '%';
  }
  function zoomAt(nz, cx, cy) {
    nz = Math.min(MAX, Math.max(MIN, nz));
    x = cx - (cx - x) * nz / z; y = cy - (cy - y) * nz / z; z = nz; apply();
  }
  function fit() { z = 1; x = 0; y = 0; apply(); setBlk(null); }

  viewer.querySelectorAll('[data-zoom]').forEach(function (b) {
    b.addEventListener('click', function () {
      zoomAt(z + 0.5 * +b.dataset.zoom, view.clientWidth / 2, view.clientHeight / 2);
    });
  });
  viewer.querySelector('[data-fit]').addEventListener('click', fit);
  if (!viewer.requestFullscreen && !viewer.webkitRequestFullscreen) viewer.querySelector('[data-full]').hidden = true;
  viewer.querySelector('[data-full]').addEventListener('click', function () {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (viewer.requestFullscreen) viewer.requestFullscreen();
    else if (viewer.webkitRequestFullscreen) viewer.webkitRequestFullscreen();
  });
  document.addEventListener('fullscreenchange', function () { setTimeout(apply, 50); });
  window.addEventListener('resize', apply);

  // 1단지 · 2단지 버튼: 그 단지로 확대
  var blkBtns = document.querySelectorAll('[data-blk]');
  function setBlk(n) {
    blkBtns.forEach(function (b) { b.classList.toggle('on', +b.dataset.blk === n); });
    stage.querySelectorAll('.sp-hot').forEach(function (h) { h.classList.toggle('dim', n !== null && !h.classList.contains('b' + n)); });
  }
  blkBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      var n = +b.dataset.blk;
      if (b.classList.contains('on')) { fit(); return; }
      var l = 100, t = 100, r = 0, btm = 0;
      Object.keys(D).forEach(function (k) {
        var d = D[k]; if (d.blk !== n) return;
        l = Math.min(l, d.box[0]); t = Math.min(t, d.box[1]);
        r = Math.max(r, d.box[0] + d.box[2]); btm = Math.max(btm, d.box[1] + d.box[3]);
      });
      var W = view.clientWidth, H = view.clientHeight;
      var nz = Math.min(MAX, 0.85 / Math.max((r - l) / 100, (btm - t) / 100));
      z = nz; x = W / 2 - ((l + r) / 200) * W * z; y = H / 2 - ((t + btm) / 200) * H * z;
      apply(); setBlk(n);
    });
  });

  // 끌어서 이동 (확대했을 때) · 두 손가락 확대
  var drag = null, moved = false, pts = {}, pinch = null;
  view.addEventListener('pointerdown', function (e) {
    pts[e.pointerId] = { x: e.clientX, y: e.clientY };
    var ids = Object.keys(pts);
    if (ids.length === 2) {
      var a = pts[ids[0]], c = pts[ids[1]];
      pinch = { d: Math.hypot(a.x - c.x, a.y - c.y), z: z };
      drag = null; return;
    }
    if (e.pointerType === 'touch' && z <= MIN + 0.001) { drag = null; moved = false; return; }
    drag = { sx: e.clientX, sy: e.clientY, x: x, y: y }; moved = false;
  });
  view.addEventListener('pointermove', function (e) {
    if (!pts[e.pointerId]) return;
    pts[e.pointerId] = { x: e.clientX, y: e.clientY };
    var ids = Object.keys(pts);
    if (pinch && ids.length === 2) {
      var a = pts[ids[0]], c = pts[ids[1]], r = view.getBoundingClientRect();
      zoomAt(pinch.z * Math.hypot(a.x - c.x, a.y - c.y) / pinch.d, (a.x + c.x) / 2 - r.left, (a.y + c.y) / 2 - r.top);
      moved = true; return;
    }
    if (!drag) return;
    var dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
    if (!moved && Math.abs(dx) + Math.abs(dy) < 6) return;
    if (!moved) { moved = true; view.classList.add('dragging'); try { view.setPointerCapture(e.pointerId); } catch (er) {} }
    x = drag.x + dx; y = drag.y + dy; apply();
  });
  function up(e) {
    delete pts[e.pointerId];
    if (Object.keys(pts).length < 2) pinch = null;
    drag = null; view.classList.remove('dragging');
  }
  // 마우스 스크롤로 확대 · 축소 (100%에서 아래로 굴리면 페이지가 그대로 내려감)
  view.addEventListener('wheel', function (e) {
    var dir = e.deltaY < 0 ? 1 : -1;
    if (dir < 0 && z <= MIN) return;
    e.preventDefault();
    var r = view.getBoundingClientRect();
    zoomAt(z * (dir > 0 ? 1.15 : 1 / 1.15), e.clientX - r.left, e.clientY - r.top);
    if (z <= MIN + 0.001) setBlk(null);
  }, { passive: false });
  view.addEventListener('pointerup', up);
  view.addEventListener('pointercancel', up);
  view.addEventListener('click', function (e) {
    if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; return; }
    var h = e.target.closest('.sp-hot'); if (h) openDong(h.dataset.dong);
  }, true);
  apply();

  // 동 팝업
  var pop = document.getElementById('dongPop');
  var title = document.getElementById('dongTitle');
  var units = document.getElementById('dongUnits');
  var uimg = document.getElementById('dongImg');
  var lines = document.getElementById('dongLines');
  var plan = document.getElementById('dongPlan');
  var planLabel = document.getElementById('dongPlanLabel');
  var ho = document.getElementById('dongHo');
  var cur = null;

  function pick(i) {
    var sp = cur.spots[i];
    plan.src = sp.plan; plan.alt = cur.k + '동 ' + sp.line + '호 라인 ' + sp.type + ' 타입 평면';
    planLabel.textContent = sp.line + '호 라인 · ' + sp.type + ' 타입 평면';
    units.querySelectorAll('.dong-spot').forEach(function (s, j) { s.classList.toggle('on', j === i); });
    lines.querySelectorAll('button').forEach(function (s, j) { s.classList.toggle('on', j === i); });
  }
  function openDong(k) {
    var d = D[k]; if (!d) return;
    cur = d; cur.k = k;
    title.textContent = ({ '102': '오피스텔 ', '204': '오피스텔 ' }[k] || '') + k + '동 · ' + d.hh + ({ '102': '실', '204': '실' }[k] || '세대') + ' · ' + d.fl;
    uimg.src = 'images/sp/units/' + k + '.jpg'; uimg.alt = k + '동 기준층 유니트 배치';
    ho.src = 'images/sp/dongho/' + k + '.jpg'; ho.alt = k + '동 동 · 호 배치표';
    units.querySelectorAll('.dong-spot').forEach(function (s) { s.remove(); });
    lines.innerHTML = '';
    d.spots.forEach(function (sp, i) {
      var s = document.createElement('button');
      s.type = 'button'; s.className = 'dong-spot';
      s.style.cssText = 'left:' + sp.box[0] + '%;top:' + sp.box[1] + '%;width:' + sp.box[2] + '%;height:' + sp.box[3] + '%';
      s.setAttribute('aria-label', sp.line + '호 라인 ' + sp.type);
      s.addEventListener('click', function () { pick(i); });
      units.appendChild(s);
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = sp.line + '호 · ' + sp.type;
      b.addEventListener('click', function () { pick(i); });
      lines.appendChild(b);
    });
    pick(0);
    pop.hidden = false; document.body.style.overflow = 'hidden';
  }
  function closeDong() { pop.hidden = true; document.body.style.overflow = ''; }
  document.querySelectorAll('.sp-dong').forEach(function (b) {
    b.addEventListener('click', function () { openDong(b.dataset.dong); });
  });
  pop.addEventListener('click', function (e) {
    if (e.target === pop || e.target.closest('[data-dong-close]')) closeDong();
  });
  plan.addEventListener('click', function () { window.open(plan.src, '_blank', 'noopener'); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pop.hidden) closeDong(); });

  // 확인용: ?dong=101 → 그 동 팝업, ?blk=1 → 1단지 확대
  var m = location.search.match(/[?&]dong=(\d+)/); if (m) openDong(m[1]);
  var mb = location.search.match(/[?&]blk=(\d)/); if (mb) { var bb = document.querySelector('[data-blk="' + mb[1] + '"]'); if (bb) setTimeout(function () { bb.click(); }, 300); }
})();

// 입지 카드: 유스퀘어는 야경 사진 크게, 신세계몰 · 교통은 입지환경 팝업
(function () {
  var pop = document.getElementById('locPop');
  if (!pop) return;
  var DATA = {
    mall: {
      img: 'images/loc_mall_big.jpg', cap: '2030 오픈 예정 신세계몰 조감도', ic: '🛒',
      h: '한걸음에 누리는 <i>풍부한 중심생활</i>',
      li: ['집 앞에서 바로 만나는 이마트, 신세계백화점의 풍성한 쇼핑문화',
           '<b>신세계몰(2030년 오픈 예정)</b>, CGV를 걸어서 누리는 가깝고 편리한 컬처 라이프',
           '광주시청, 서구청, 화정1동 주민센터 등 행정인프라 이용 가능']
    },
    traffic: {
      img: 'images/loc_traffic_big.jpg', cap: '광천권역 교통대책', sub: '도시철도 상무광천선 · BRT 개통 예정', ic: '🚇',
      h: '광주 어디로든 <i>막힘없는 쾌속교통망</i>',
      li: ['<b>도시철도 상무광천선, BRT 개통 예정</b>',
           '도보 2분 거리에 위치한 광주유스퀘어의 편리한 교통망 이용',
           '광주 지하철 1호선 화정역이 도보 약 5분 거리에 위치',
           '광주 전역을 빠르게 잇는 죽봉 · 무진대로, 서광주IC로의 접근 용이']
    }
  };
  var img = document.getElementById('locPopImg'), cap = document.getElementById('locPopCap');
  var ic = document.getElementById('locPopIc'), h = document.getElementById('locPopH'), ul = document.getElementById('locPopUl');
  function openLoc(k) {
    var d = DATA[k];
    img.src = d.img; img.alt = d.cap;
    cap.innerHTML = d.cap + (d.sub ? '<span>' + d.sub + '</span>' : '');
    ic.textContent = d.ic; h.innerHTML = d.h;
    ul.innerHTML = d.li.map(function (t) { return '<li>' + t + '</li>'; }).join('');
    pop.hidden = false; document.body.style.overflow = 'hidden';
  }
  function close() { pop.hidden = true; document.body.style.overflow = ''; }
  pop.addEventListener('click', function (e) { if (e.target === pop || e.target.closest('[data-loc-close]')) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pop.hidden) close(); });
  img.addEventListener('click', function () { window.openLightbox([{ src: img.src, alt: img.alt, title: img.alt, sub: '' }], 0); });

  document.querySelectorAll('.loc-list [data-loc], .loc-list [data-full]').forEach(function (el) {
    el.style.cursor = 'pointer';
    el.addEventListener('click', function () {
      if (el.dataset.full) {
        window.openLightbox([{ src: el.dataset.full, alt: '유스퀘어 · 신세계 · 이마트 야경 항공뷰', title: '유스퀘어 · 신세계 · 이마트', sub: '단지 바로 앞 쇼핑 · 문화 · 교통 거점 · AI 생성 이미지 · 실제와 다를 수 있음' }], 0);
      } else openLoc(el.dataset.loc);
    });
  });
  var m = location.search.match(/[?&]loc=(\w+)/); if (m && DATA[m[1]]) openLoc(m[1]);
})();
