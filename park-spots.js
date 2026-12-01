/* 看点图鉴 park-spots v1 */
(function () {
  'use strict';

  var SPOTS = window.NPARK_SPOTS || [];
  var PARKS = window.NPARKS || [];

  var REGIONS = [
    {
      key: 'china', name: '中国', icon: 'fa-mountain-sun',
      parks: ['sanjiangyuan', 'giant-panda', 'tiger-leopard', 'hainan-rainforest', 'wuyishan']
    },
    {
      key: 'asia', name: '亚洲 · 日本', icon: 'fa-torii-gate',
      parks: ['fuji-hakone-izu']
    },
    {
      key: 'namerica', name: '北美洲', icon: 'fa-tree',
      parks: ['yellowstone', 'yosemite', 'grand-canyon', 'banff', 'jasper']
    },
    {
      key: 'samerica', name: '南美洲', icon: 'fa-snowflake',
      parks: ['perito-moreno', 'torres-del-paine']
    },
    {
      key: 'africa', name: '非洲', icon: 'fa-paw',
      parks: ['kruger', 'serengeti']
    },
    {
      key: 'oceania', name: '大洋洲', icon: 'fa-sun',
      parks: ['uluru', 'blue-mountains', 'tongariro']
    },
    {
      key: 'europe', name: '欧洲 · 冰岛', icon: 'fa-fire',
      parks: ['vatnajokull']
    }
  ];

  var parkById = {};
  PARKS.forEach(function (p) { parkById[p.id] = p; });

  var regionOf = {};
  REGIONS.forEach(function (r) { r.parks.forEach(function (id) { regionOf[id] = r.key; }); });

  var view = 'region';
  var region = 'all';
  var q = '';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function match(s) {
    if (!q) return true;
    var hay = [s.name, s.parkName, (s.tags || []).join(' '), s.summary || ''].join(' ').toLowerCase();
    return hay.indexOf(q) >= 0;
  }

  function visible() {
    return SPOTS.filter(function (s) {
      if (!match(s)) return false;
      if (view === 'region' && region !== 'all') return regionOf[s.park] === region;
      return true;
    });
  }

  var CARD_N = 0;
  function card(s) {
    var img = 'images/parks/spots/' + encodeURIComponent(s.id) + '.jpg';
    var fb = 'images/parks/' + encodeURIComponent(s.park) + '.jpg';
    var eager = (++CARD_N <= 8) ? ' loading="eager" fetchpriority="high"' : ' loading="lazy"';
    return '<a class="ps-card" href="npark-spot.html?id=' + encodeURIComponent(s.id) + '">' +
      '<div class="ps-thumb"><img' + eager + ' decoding="async" src="' + img + '" alt="' + esc(s.name) + '" ' +
        'onerror="this.onerror=null;this.src=\'' + fb + '\'">' +
        '<span class="ps-idx">' + String(s.idx + 1).padStart(2, '0') + '</span></div>' +
      '<div class="ps-body">' +
        '<div class="ps-park">' + esc(s.parkName) + '</div>' +
        '<div class="ps-name">' + esc(s.name) + '</div>' +
        '<div class="ps-sum">' + esc(s.summary || '') + '</div>' +
        '<div class="ps-tags">' + (s.tags || []).map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div>' +
      '</div></a>';
  }

  function head(name, sub, count, icon) {
    return '<div class="ps-ghead"><h2><i class="fas ' + icon + '"></i>' + esc(name) + '</h2>' +
      (sub ? '<div class="ps-gsub">' + esc(sub) + '</div>' : '') +
      '<div class="ps-gcount">' + count + ' 个看点</div></div>';
  }

  function render() {
    CARD_N = 0;
    var list = visible();
    var html = '';

    if (view === 'region') {
      var groups = REGIONS.map(function (r) {
        return { r: r, items: list.filter(function (s) { return regionOf[s.park] === r.key; }) };
      }).filter(function (g) { return g.items.length; });

      groups.forEach(function (g) {
        var parks = g.r.parks.filter(function (id) {
          return g.items.some(function (s) { return s.park === id; });
        }).map(function (id) { return parkById[id] ? parkById[id].name : id; });
        html += '<section class="ps-group">' +
          head(g.r.name, parks.join(' · '), g.items.length, g.r.icon) +
          '<div class="ps-grid">' + g.items.map(card).join('') + '</div></section>';
      });
    } else {
      var byPark = {};
      list.forEach(function (s) { (byPark[s.park] = byPark[s.park] || []).push(s); });
      Object.keys(byPark).forEach(function (pid) {
        var p = parkById[pid];
        var items = byPark[pid].sort(function (a, b) { return a.idx - b.idx; });
        var sub = p ? [p.bestSeason, p.days].filter(Boolean).join(' · ') : '';
        html += '<section class="ps-group">' +
          head(p ? p.name : items[0].parkName, sub, items.length, 'fa-location-dot') +
          '<div class="ps-grid">' + items.map(card).join('') + '</div></section>';
      });
    }

    document.getElementById('psBody').innerHTML = html;
    document.getElementById('psEmpty').hidden = list.length > 0;
  }

  function renderChips() {
    var box = document.getElementById('psChips');
    if (view === 'park') { box.innerHTML = ''; return; }
    var items = [{ key: 'all', name: '全部', n: SPOTS.length }];
    REGIONS.forEach(function (r) {
      items.push({ key: r.key, name: r.name, n: SPOTS.filter(function (s) { return regionOf[s.park] === r.key; }).length });
    });
    box.innerHTML = items.map(function (it) {
      return '<button class="ps-chip' + (region === it.key ? ' on' : '') + '" data-region="' + it.key + '">' +
        it.name + '<em>' + it.n + '</em></button>';
    }).join('');
  }

  function fillStats() {
    var parks = {};
    SPOTS.forEach(function (s) { parks[s.park] = 1; });
    var tags = {};
    SPOTS.forEach(function (s) { (s.tags || []).forEach(function (t) { tags[t] = 1; }); });
    var data = [
      [SPOTS.length, '看点实拍'],
      [Object.keys(parks).length, '座公园'],
      [REGIONS.length, '个大区'],
      [Object.keys(tags).length, '个观察标签']
    ];
    document.getElementById('psStats').innerHTML = data.map(function (d) {
      return '<div class="ps-stat"><b>' + d[0] + '</b><span>' + d[1] + '</span></div>';
    }).join('');
  }

  /* 交互 */
  var timer = null;
  document.getElementById('psQ').addEventListener('input', function (e) {
    var v = e.target.value.trim().toLowerCase();
    clearTimeout(timer);
    timer = setTimeout(function () { q = v; render(); }, 220);
  });

  document.getElementById('psView').addEventListener('click', function (e) {
    var b = e.target.closest('.ps-vbtn');
    if (!b) return;
    view = b.getAttribute('data-view');
    [].forEach.call(this.querySelectorAll('.ps-vbtn'), function (x) {
      var on = x === b;
      x.classList.toggle('on', on);
      x.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    renderChips(); render();
  });

  document.getElementById('psChips').addEventListener('click', function (e) {
    var b = e.target.closest('.ps-chip');
    if (!b) return;
    region = b.getAttribute('data-region');
    renderChips(); render();
  });

  document.getElementById('psRand').addEventListener('click', function () {
    var list = visible().length ? visible() : SPOTS;
    var s = list[Math.floor(Math.random() * list.length)];
    location.href = 'npark-spot.html?id=' + encodeURIComponent(s.id);
  });

  window.addEventListener('scroll', function () {
    document.getElementById('psNav').classList.toggle('solid', window.scrollY > 40);
  }, { passive: true });

  fillStats();
  renderChips();
  render();
})();
