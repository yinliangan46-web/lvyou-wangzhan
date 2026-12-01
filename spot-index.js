/* 景点与美食总索引：把全站城市里的景点、吃食汇成一个可搜的列表 */
(function () {
  'use strict';

  var LM = window.CITY_LANDMARKS || {};
  var FD = window.CITY_FOODS || {};
  var BANK = window.CITY_POI_BANK || {};
  var CO = window.CITY_SPOT_COORDS || {};
  var HO = window.CITY_HOTSPOT_COORDS || {};
  var CITYC = window.ALL_CITY_COORDS || {};
  var PROV = window.PROVINCES_ALL || [];

  var provOf = {};
  PROV.forEach(function (p) {
    (p.cities || []).forEach(function (c) { provOf[c.name] = p.name; });
  });

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function hav(a, b) {
    if (!a || !b) return null;
    var R = 6371, rad = Math.PI / 180;
    var dLat = (b[1] - a[1]) * rad, dLon = (b[0] - a[0]) * rad;
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  /* ---------- 汇总 ---------- */
  var seen = {};
  var items = [];

  function add(city, name, type) {
    name = String(name || '').trim();
    city = String(city || '').trim();
    if (!name || !city) return;
    var k = type + '|' + city + '|' + name;
    if (seen[k]) return;
    seen[k] = 1;

    var p = CO[city + '·' + name] || HO[city + '·' + name] || null;
    var img = (typeof window.mylPOIImg === 'function') ? window.mylPOIImg(name, type, city) : '';
    /* 只有 images/poi/<hash>.jpg 才是这个点位自己的实拍；
       images/cities/* 与 images/poi/chengdu.jpg 这类城市图不能算作该点的图 */
    var hasImg = /^images\/poi\/[0-9a-f]{8,}\.jpg$/.test(String(img));
    var d = (p && CITYC[city]) ? hav(CITYC[city], p) : null;

    items.push({
      n: name, c: city, p: provOf[city] || '', t: type,
      img: hasImg ? img : '', p2: p, d: d,
      s: (name + ' ' + city + ' ' + (provOf[city] || '')).toLowerCase()
    });
  }

  Object.keys(LM).forEach(function (c) { (LM[c] || []).forEach(function (n) { add(c, n, 'spot'); }); });
  Object.keys(BANK).forEach(function (c) { (BANK[c] || []).forEach(function (n) { add(c, n, 'spot'); }); });
  Object.keys(FD).forEach(function (c) { (FD[c] || []).forEach(function (n) { add(c, n, 'food'); }); });

  items.sort(function (a, b) {
    if (!!a.img !== !!b.img) return a.img ? -1 : 1;
    if (!!a.p2 !== !!b.p2) return a.p2 ? -1 : 1;
    return a.n.localeCompare(b.n, 'zh');
  });

  var nSpot = items.filter(function (i) { return i.t === 'spot'; }).length;
  var nFood = items.length - nSpot;
  var nImg = items.filter(function (i) { return i.img; }).length;
  var cities = {};
  items.forEach(function (i) { cities[i.c] = 1; });
  var nCity = Object.keys(cities).length;

  document.getElementById('siN-all').textContent = items.length;
  document.getElementById('siN-spot').textContent = nSpot;
  document.getElementById('siN-food').textContent = nFood;
  document.getElementById('siStat').textContent =
    '共 ' + items.length + ' 个点位，覆盖 ' + nCity + ' 座城市 · 其中 ' + nImg +
    ' 个已配站内实拍（' + Math.round(nImg / items.length * 100) + '%），其余在等图；' +
    '滑到底继续加载。';

  /* ---------- 渲染 ---------- */
  var grid = document.getElementById('siGrid');
  var more = document.getElementById('siMore');
  var input = document.getElementById('siQ');
  var box = document.querySelector('.si-search');
  var tab = 'all';
  var q = '';
  var list = [];
  var shown = 0;
  var STEP = 48;

  function cardHTML(it) {
    var href = 'spot-detail.html?type=' + it.t + '&name=' + encodeURIComponent(it.n) +
      '&city=' + encodeURIComponent(it.c) + '&back=' + encodeURIComponent('spot-index.html');
    var meta = [];
    if (it.d != null) {
      meta.push('<span>距市中心 <b>' + (it.d < 1 ? Math.round(it.d * 1000) + ' m' : it.d.toFixed(1) + ' km') + '</b></span>');
    } else if (it.p2) {
      meta.push('<span>坐标 ' + it.p2[1].toFixed(2) + '°N ' + it.p2[0].toFixed(2) + '°E</span>');
    } else {
      meta.push('<span>' + (it.t === 'food' ? '待补坐标' : '待补坐标') + '</span>');
    }
    if (!it.img) meta.push('<span class="is-miss">待补实拍</span>');

    return '<a class="si-card" href="' + href + '">' +
      '<div class="si-thumb">' +
        (it.img ? '<img loading="lazy" decoding="async" src="' + esc(it.img) + '" alt="' + esc(it.n) + '">' : '<div class="si-noimg">站内暂无实拍</div>') +
        '<span class="si-kind' + (it.t === 'food' ? ' is-food' : '') + '">' + (it.t === 'food' ? '吃' : '看') + '</span>' +
      '</div>' +
      '<div class="si-body">' +
        '<div class="si-city">' + esc(it.c) + (it.p ? '<span>' + esc(it.p) + '</span>' : '') + '</div>' +
        '<div class="si-name">' + esc(it.n) + '</div>' +
        '<div class="si-meta">' + meta.join('') + '</div>' +
      '</div></a>';
  }

  function apply() {
    var arr = items;
    if (tab !== 'all') arr = arr.filter(function (i) { return i.t === tab; });
    if (q) {
      var terms = q.toLowerCase().split(/\s+/).filter(Boolean);
      arr = arr.filter(function (i) { return terms.every(function (t) { return i.s.indexOf(t) >= 0; }); });
    }
    list = arr;
    shown = 0;
    grid.innerHTML = '';
    more.innerHTML = '';
    if (!list.length) {
      grid.innerHTML = '<p class="si-empty">没搜到。换个说法试试——城市名、省份名，或者点位名里的两个字。</p>';
      return;
    }
    push();
  }

  function push() {
    var next = list.slice(shown, shown + STEP);
    shown += next.length;
    grid.insertAdjacentHTML('beforeend', next.map(cardHTML).join(''));
    more.innerHTML = shown < list.length
      ? '<button type="button" id="siMoreBtn">继续加载 · 还剩 ' + (list.length - shown) + ' 个</button>'
      : '<p>到这里就是全部 ' + list.length + ' 个了。</p>';
    if (shown < list.length) {
      var btn = document.getElementById('siMoreBtn');
      btn.addEventListener('click', push);
    }
  }

  document.getElementById('siTabs').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-t]');
    if (!b) return;
    [].forEach.call(this.children, function (x) { x.classList.remove('is-on'); });
    b.classList.add('is-on');
    tab = b.getAttribute('data-t');
    apply();
  });

  var timer = null;
  input.addEventListener('input', function () {
    q = this.value.trim();
    box.classList.toggle('has', !!q);
    clearTimeout(timer);
    timer = setTimeout(apply, 120);
  });
  document.getElementById('siClear').addEventListener('click', function () {
    input.value = ''; q = ''; box.classList.remove('has'); apply(); input.focus();
  });

  /* ---------- 按省翻 ---------- */
  (function provBlock() {
    var box = document.getElementById('siProv');
    if (!box) return;
    var byCity = {};
    items.forEach(function (i) { (byCity[i.c] = byCity[i.c] || []).push(i); });

    box.innerHTML = '<div class="si-prov-head"><h2>按省翻</h2>' +
      '<p>' + PROV.length + ' 个省级单位 · 点开看城市，点城市直接筛</p></div>' +
      PROV.map(function (p, i) {
        var cs = (p.cities || []).filter(function (c) { return byCity[c.name]; });
        var n = cs.reduce(function (a, c) { return a + byCity[c.name].length; }, 0);
        if (!cs.length) return '';
        return '<div class="si-pbox' + (i < 1 ? ' open' : '') + '">' +
          '<button class="si-pbtn" type="button"><span>' + esc(p.name) + '</span>' +
          '<em>' + cs.length + ' 城 · ' + n + ' 个点位</em><i class="fas fa-chevron-down"></i></button>' +
          '<div class="si-pbody">' + cs.map(function (c) {
            return '<button class="si-chip" type="button" data-city="' + esc(c.name) + '">' +
              esc(c.name) + '<b>' + byCity[c.name].length + '</b></button>';
          }).join('') + '</div></div>';
      }).join('');

    box.addEventListener('click', function (e) {
      var b = e.target.closest('.si-pbtn');
      if (b) {
        b.parentNode.classList.toggle('open');
        return;
      }
      var chip = e.target.closest('.si-chip');
      if (!chip) return;
      input.value = chip.getAttribute('data-city');
      q = input.value;
      box.classList.add('has');
      tab = 'all';
      [].forEach.call(document.querySelectorAll('#siTabs button'), function (x, i) {
        x.classList.toggle('is-on', i === 0);
      });
      apply();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  })();

  window.addEventListener('scroll', function () {
    document.getElementById('siNav').classList.toggle('solid', window.scrollY > 40);
  }, { passive: true });

  apply();
})();
