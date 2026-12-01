/* 城市页 · 空间位置：这座城在省里偏哪一角，周边还挨着谁 */
(function () {
  'use strict';

  var q = new URLSearchParams(location.search);
  var NAME = (q.get('name') || '').trim();
  var COORDS = window.ALL_CITY_COORDS || {};
  var PROV = window.PROVINCES_ALL || [];
  if (!NAME || !COORDS[NAME] || !PROV.length) return;

  var target = document.getElementById('cgOverview');
  if (!target) return;

  var self = COORDS[NAME];

  function hm(a, b) {
    var R = 6371, rad = Math.PI / 180;
    var dLat = (b[1] - a[1]) * rad, dLon = (b[0] - a[0]) * rad;
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // 找所属省
  var prov = null;
  PROV.forEach(function (p) {
    (p.cities || []).forEach(function (c) { if (c.name === NAME) prov = p; });
  });
  if (!prov) return;

  var sisters = (prov.cities || []).filter(function (c) { return c.name !== NAME && COORDS[c.name]; });
  if (sisters.length < 2) return;

  var lons = [], lats = [];
  sisters.concat([{ name: NAME }]).forEach(function (c) {
    var p = COORDS[c.name];
    if (!p) return;
    lons.push(p[0]); lats.push(p[1]);
  });
  var w = Math.min.apply(null, lons), e = Math.max.apply(null, lons);
  var s = Math.min.apply(null, lats), n = Math.max.apply(null, lats);
  function third(v, lo, hi) {
    var r = (v - lo) / Math.max(hi - lo, 0.0001);
    return r < 0.34 ? 0 : (r > 0.66 ? 2 : 1);
  }
  var posX = ['偏西', '居中', '偏东'][third(self[0], w, e)];
  var posY = ['偏南', '居中', '偏北'][third(self[1], s, n)];

  var near = sisters.map(function (c) {
    return { name: c.name, d: hm(self, COORDS[c.name]) };
  }).sort(function (a, b) { return a.d - b.d; }).slice(0, 4);

  var css = ''
    + '.crl{margin:0 0 22px;padding:16px 18px;border:1px solid rgba(0,0,0,.07);border-radius:14px;background:#fff}'
    + '.crl-h{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin-bottom:10px}'
    + '.crl-h b{font-size:14px}'
    + '.crl-h span{font-size:11.5px;color:#8b918d}'
    + '.crl-pos{font-size:12.5px;line-height:1.9;color:#3c4a43;margin:0 0 10px}'
    + '.crl-pos em{font-style:normal;color:#2c6450;font-weight:600}'
    + '.crl-near{display:flex;flex-wrap:wrap;gap:7px}'
    + '.crl-a{display:inline-flex;align-items:center;gap:6px;font-size:12px;text-decoration:none;color:#2f3d37;'
    + 'background:#f4f7f4;border-radius:999px;padding:5px 12px;transition:.18s}'
    + '.crl-a:hover{background:#e6efe9;color:#1d5442}'
    + '.crl-a b{font-weight:600;font-size:11px;color:#8b918d;font-variant-numeric:tabular-nums}'
    + '.crl-note{margin:10px 0 0;font-size:10.5px;color:#a4aaa6;line-height:1.7}';

  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  var box = document.createElement('div');
  box.className = 'crl';
  box.innerHTML =
    '<div class="crl-h"><b>' + esc(NAME) + '在' + esc(prov.name) + '的哪一角</b><span>按经纬度四至算，不是行政分区</span></div>' +
    '<p class="crl-pos">' + esc(prov.name) + '的 ' + (prov.cities || []).length + ' 座城里，' + esc(NAME) +
      '的位置<em>' + posX + '、' + posY + '</em>。最近的几座：</p>' +
    '<div class="crl-near">' + near.map(function (c) {
      return '<a class="crl-a" href="city-guide.html?name=' + encodeURIComponent(c.name) + '">' + esc(c.name) +
        '<b>' + (c.d < 10 ? c.d.toFixed(1) : Math.round(c.d)) + ' km</b></a>';
    }).join('') + '</div>' +
    '<p class="crl-note">直线距离，不含实际道路；<em>偏东/偏西</em>是相对本省其它城市说的，跨省边界可能更近。</p>';

  target.parentNode.insertBefore(box, target);
})();
