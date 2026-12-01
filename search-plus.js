/* 首页跨库检索：一次搜全站（城市 / 公园 / 看点 / 夜食点位 / 环线） */
(function () {
  'use strict';

  var input = document.getElementById('searchInput');
  var box = document.getElementById('globalSearch');
  if (!input || !box) return;

  var INDEX = [];
  var built = false;
  var active = -1;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function build() {
    if (built) return;
    built = true;

    var city = window.ALL_CITY_COORDS || {};
    Object.keys(city).forEach(function (n) {
      INDEX.push({
        t: '城市', w: 3, name: n, sub: '城市旅行百科 · 景点/美食/交通',
        url: 'city-guide.html?name=' + encodeURIComponent(n)
      });
    });

    (window.NPARKS || []).forEach(function (p) {
      INDEX.push({
        t: '国家公园', w: 3, name: p.name, sub: (p.country || '') + ' · ' + (p.bestSeason || ''),
        url: 'npark-guide.html?id=' + encodeURIComponent(p.id)
      });
    });

    (window.NPARK_SPOTS || []).forEach(function (s) {
      INDEX.push({
        t: '看点', w: 2, name: s.name, sub: (s.parkName || '') + (s.tags && s.tags.length ? ' · ' + s.tags[0] : ''),
        url: 'npark-spot.html?id=' + encodeURIComponent(s.id)
      });
    });

    var food = window.CITY_HOTSPOT_COORDS || {};
    Object.keys(food).forEach(function (key) {
      var i = key.indexOf('·');
      var cname = i > 0 ? key.slice(0, i) : '';
      var pname = i > 0 ? key.slice(i + 1) : key;
      INDEX.push({
        t: '夜食', w: 1, name: pname, sub: cname ? cname + ' · 夜食点位' : '夜食点位',
        url: 'spot-detail.html?type=spot&name=' + encodeURIComponent(pname) +
          '&city=' + encodeURIComponent(cname) + '&back=' + encodeURIComponent('index.html')
      });
    });

    (window.LOOP_ROUTES || []).forEach(function (l) {
      if (!l || !l.name) return;
      INDEX.push({
        t: '环线', w: 2, name: l.name, sub: (l.days || l.duration || '') + ' 天 · 环线',
        url: 'loop-guide.html?id=' + encodeURIComponent(l.id || '')
      });
    });
  }

  function render(list, kw) {
    var old = document.getElementById('sxpPanel');
    if (old) old.remove();
    if (!kw) return;

    var panel = document.createElement('div');
    panel.id = 'sxpPanel';
    panel.className = 'sxp-panel';

    if (!list.length) {
      panel.innerHTML = '<p class="sxp-empty">站内没搜到「' + esc(kw) + '」。可以试试省级旅游地，或者让 AI 定制直接排。' +
        '</p><p class="sxp-tip">试试：喀什、婺源、雨崩、黄石、翡翠湖</p>';
    } else {
      var counts = {};
      list.forEach(function (x) { counts[x.t] = (counts[x.t] || 0) + 1; });
      panel.innerHTML =
        '<div class="sxp-head">' + Object.keys(counts).map(function (k) {
          return '<span>' + k + ' <b>' + counts[k] + '</b></span>';
        }).join('') + '</div>' +
        list.map(function (x, i) {
          return '<a class="sxp-item" data-i="' + i + '" href="' + x.url + '">' +
            '<span class="sxp-t sxp-t' + x.w + '">' + esc(x.t) + '</span>' +
            '<span class="sxp-txt"><b>' + esc(x.name) + '</b><em>' + esc(x.sub) + '</em></span>' +
            '<i class="fas fa-arrow-right"></i></a>';
        }).join('');
    }
    box.appendChild(panel);
    active = -1;

    panel.addEventListener('mousemove', function (e) {
      var a = e.target.closest('.sxp-item');
      if (!a) return;
      [].forEach.call(panel.querySelectorAll('.sxp-item'), function (x) { x.classList.toggle('on', x === a); });
      active = a ? parseInt(a.getAttribute('data-i'), 10) : -1;
    });
  }

  var CUR = [];

  function query() {
    build();
    var kw = input.value.trim();
    if (!kw) { render([], ''); CUR = []; return; }
    var low = kw.toLowerCase();
    var hits = [];
    for (var i = 0; i < INDEX.length; i++) {
      var x = INDEX[i];
      var n = x.name.toLowerCase();
      var idx = n.indexOf(low);
      if (idx < 0) continue;
      var score = x.w * 10 + (idx === 0 ? 6 : (n === low ? 10 : 0)) - (x.name.length - kw.length) * 0.1;
      if (/夜食/.test(x.t)) score -= 4; // 同一权重下夜食点位让位给城市/公园
      hits.push({ x: x, s: score });
    }
    hits.sort(function (a, b) { return b.s - a.s; });
    CUR = hits.slice(0, 12).map(function (h) { return h.x; });
    render(CUR, kw);
  }

  var timer = null;
  input.addEventListener('input', function () {
    clearTimeout(timer);
    timer = setTimeout(query, 120);
  });
  input.addEventListener('focus', function () { if (input.value.trim()) query(); });

  // 捕获阶段拦截回车/上下键，优先走跨库结果
  input.addEventListener('keydown', function (e) {
    var panel = document.getElementById('sxpPanel');
    var items = panel ? panel.querySelectorAll('.sxp-item') : [];
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (!items.length) return;
      e.preventDefault();
      active = e.key === 'ArrowDown'
        ? Math.min(active + 1, items.length - 1)
        : Math.max(active - 1, 0);
      [].forEach.call(items, function (x, i) { x.classList.toggle('on', i === active); });
      return;
    }
    if (e.key === 'Enter') {
      if (active >= 0 && items[active]) {
        e.preventDefault();
        e.stopImmediatePropagation();
        location.href = items[active].getAttribute('href');
      } else if (items.length) {
        e.preventDefault();
        e.stopImmediatePropagation();
        location.href = items[0].getAttribute('href');
      }
    }
    if (e.key === 'Escape') { render([], ''); }
  }, true);

  document.addEventListener('click', function (e) {
    if (!box.contains(e.target)) {
      var p = document.getElementById('sxpPanel');
      if (p) p.remove();
    }
  });
})();
