/* 详情页 · 空间关系：这里离别的点多远，怎么串成半天 */
(function () {
  'use strict';

  var main = document.getElementById('sdMain');
  var COORDS = window.CITY_SPOT_COORDS || {};
  if (!main || !COORDS) return;

  var q = new URLSearchParams(location.search);
  var NAME = (q.get('name') || '').trim();
  var CITY = (q.get('city') || '').trim();
  var TYPE = q.get('type') === 'food' ? 'food' : 'spot';
  if (!NAME) return;

  function hm(a, b) {
    var R = 6371, rad = Math.PI / 180;
    var dLat = (b[1] - a[1]) * rad, dLon = (b[0] - a[0]) * rad;
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  function bearing(a, b) {
    var rad = Math.PI / 180;
    var dLon = (b[0] - a[0]) * rad;
    var y = Math.sin(dLon) * Math.cos(b[1] * rad);
    var x = Math.cos(a[1] * rad) * Math.sin(b[1] * rad) - Math.sin(a[1] * rad) * Math.cos(b[1] * rad) * Math.cos(dLon);
    var deg = (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
    var dirs = ['正北', '东北', '正东', '东南', '正南', '西南', '正西', '西北'];
    return dirs[Math.round(deg / 45) % 8];
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // 找到当前点的坐标
  var self = null;
  var selfKey = '';
  var keys = Object.keys(COORDS);
  for (var i = 0; i < keys.length; i++) {
    var sp = keys[i].indexOf('·');
    var c = sp > 0 ? keys[i].slice(0, sp) : '';
    var n = sp > 0 ? keys[i].slice(sp + 1) : keys[i];
    if (CITY && c === CITY && n === NAME) { self = COORDS[keys[i]]; selfKey = keys[i]; break; }
  }
  if (!self && CITY) {
    for (var j = 0; j < keys.length; j++) {
      var s2 = keys[j].indexOf('·');
      var c2 = s2 > 0 ? keys[j].slice(0, s2) : '';
      var n2 = s2 > 0 ? keys[j].slice(s2 + 1) : keys[j];
      if (c2 === CITY && n2.indexOf(NAME) >= 0) { self = COORDS[keys[j]]; selfKey = keys[j]; break; }
    }
  }
  if (!self) return;

  var cityKey = selfKey.split('·')[0];
  var peers = [];
  keys.forEach(function (k) {
    if (k === selfKey) return;
    if (k.indexOf(cityKey + '·') !== 0) return;
    var p = COORDS[k];
    if (!p) return;
    var d = hm(self, p);
    if (d > 40) return;
    peers.push({ name: k.slice(cityKey.length + 1), d: d, dir: bearing(self, p), c: p });
  });
  peers.sort(function (a, b) { return a.d - b.d; });
  if (!peers.length) return;

  var near = peers.slice(0, 6);

  // 贪心串一条三点线路（从本点出发，走最近未访）
  var route = [self], rest = near.slice(0, 4), total = 0;
  for (var s = 0; s < 2 && rest.length; s++) {
    var cur = route[route.length - 1];
    var bi = 0, bd = Infinity;
    rest.forEach(function (r, idx) { var dd = hm(cur, r.c); if (dd < bd) { bd = dd; bi = idx; } });
    total += bd;
    route.push(rest[bi].c);
    rest.splice(bi, 1);
  }
  var routeNames = [NAME].concat(near.slice(0, 2).map(function (p) { return p.name; }));

  var css = ''
    + '.snb{margin:0 0 20px;padding:16px 18px;border:1px solid rgba(0,0,0,.07);border-radius:14px;background:#fff}'
    + '.snb-h{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin-bottom:12px}'
    + '.snb-h b{font-size:14px}'
    + '.snb-h span{font-size:11.5px;color:#8b918d}'
    + '.snb-list{display:grid;gap:6px}'
    + '.snb-row{display:grid;grid-template-columns:1fr auto auto;gap:10px;align-items:center;padding:7px 0;border-bottom:1px dashed rgba(0,0,0,.07)}'
    + '.snb-n{font-size:13px;color:#1b2a24;text-decoration:none}'
    + '.snb-n:hover{color:#2c6450}'
    + '.snb-d{font-size:11.5px;color:#8b918d;font-variant-numeric:tabular-nums}'
    + '.snb-dir{font-size:10.5px;color:#a89a7c;background:#faf6ee;border-radius:999px;padding:2px 8px}'
    + '.snb-route{margin-top:12px;padding:11px 13px;background:#f4f8f5;border-radius:10px}'
    + '.snb-route b{display:block;font-size:11px;letter-spacing:.16em;color:#2c6450;margin-bottom:5px}'
    + '.snb-route p{margin:0;font-size:12px;line-height:1.8;color:#3c4a43}'
    + '.snb-route em{font-style:normal;color:#8b918d}'
    + '.snb-note{margin:10px 0 0;font-size:10.5px;color:#a4aaa6;line-height:1.7}';

  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  var walkMin = Math.round(total / 4 * 60);
  var carMin = Math.round(total / 22 * 60);

  var el = document.createElement('div');
  el.className = 'snb';
  el.innerHTML =
    '<div class="snb-h"><b>从这里出发，' + (near[0].d < 1 ? Math.round(near[0].d * 1000) + ' 米' : near[0].d.toFixed(1) + ' 公里') + '内还有这些</b>' +
      '<span>同城 ' + (peers.length + 1) + ' 个点位按直线距离排</span></div>' +
    '<div class="snb-list">' + near.slice(0, 6).map(function (p) {
      var href = 'spot-detail.html?type=' + TYPE + '&name=' + encodeURIComponent(p.name) +
        '&city=' + encodeURIComponent(cityKey) + '&back=' + encodeURIComponent(location.pathname + location.search);
      return '<div class="snb-row">' +
        '<a class="snb-n" href="' + href + '">' + esc(p.name) + '</a>' +
        '<span class="snb-dir">' + p.dir + '</span>' +
        '<span class="snb-d">' + (p.d < 1 ? Math.round(p.d * 1000) + ' m' : p.d.toFixed(1) + ' km') + '</span></div>';
    }).join('') + '</div>' +
    '<div class="snb-route"><b>串成半天的话</b>' +
      '<p>' + esc(routeNames.join(' → ')) + '<br><em>直线合计 ' + total.toFixed(1) + ' km · 步行约 ' + walkMin +
      ' 分钟 · 打车约 ' + carMin + ' 分钟</em></p></div>' +
    '<p class="snb-note">距离是经纬度直线算的，不含绕路、上下坡和排队；串线只按"每次去最近的一个"排，不是最优路线。</p>';

  var done = false;
  function mount() {
    if (done || !main.children.length) return;
    done = true;
    main.insertBefore(el, main.firstChild);
  }

  var obs = new MutationObserver(mount);
  obs.observe(main, { childList: true });
  mount();
})();
