/* 详情页 · 事实带：让每个页面有自己的一组真实数字，而不是同一套文案 */
(function () {
  'use strict';

  var q = new URLSearchParams(location.search);
  var NAME = (q.get('name') || '').trim();
  var CITY = (q.get('city') || '').trim();
  var TYPE = q.get('type') === 'food' ? 'food' : 'spot';
  var COORDS = window.CITY_SPOT_COORDS || {};
  var PROV = window.PROVINCES_ALL || [];
  var meta = document.getElementById('sdMeta');
  if (!NAME || !meta) return;

  function hm(a, b) {
    var R = 6371, rad = Math.PI / 180;
    var dLat = (b[1] - a[1]) * rad, dLon = (b[0] - a[0]) * rad;
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  var self = null, key = '', cityOf = CITY;
  var ks = Object.keys(COORDS);
  for (var i = 0; i < ks.length; i++) {
    var sp = ks[i].indexOf('·');
    var c = sp > 0 ? ks[i].slice(0, sp) : '';
    var n = sp > 0 ? ks[i].slice(sp + 1) : ks[i];
    if (n === NAME && (!CITY || c === CITY)) { self = COORDS[ks[i]]; key = ks[i]; cityOf = c; break; }
  }

  var same = 0, nearest = null, nearestD = Infinity;
  if (key) {
    var ck = key.split('·')[0];
    ks.forEach(function (k) {
      if (k === key || k.indexOf(ck + '·') !== 0) return;
      same++;
      var p = COORDS[k];
      if (!p) return;
      var d = hm(self, p);
      if (d < nearestD) { nearestD = d; nearest = k.slice(ck.length + 1); }
    });
  }

  var provName = '';
  PROV.forEach(function (p) {
    (p.cities || []).forEach(function (c2) { if (c2.name === cityOf) provName = p.name; });
  });

  var facts = [];
  facts.push({ v: cityOf || '—', k: '所在城市', s: provName || '' });
  if (self) facts.push({ v: same + 1, k: '同城已收录点位', s: same ? '含本页' : '仅本页有坐标' });
  if (nearest) facts.push({ v: (nearestD < 1 ? Math.round(nearestD * 1000) + 'm' : nearestD.toFixed(1) + 'km'), k: '最近一个点', s: nearest });
  if (self) facts.push({ v: self[1].toFixed(2) + '°N', k: '纬度', s: self[0].toFixed(2) + '°E' });

  var css = ''
    + '.sdf{display:flex;gap:0;flex-wrap:wrap;margin:18px 0 0;border-top:1px solid rgba(255,255,255,.14)}'
    + '.sdf-i{flex:1 1 120px;min-width:104px;padding:12px 14px 0 0}'
    + '.sdf-i b{display:block;font-size:clamp(17px,2.4vw,22px);font-weight:600;color:#fff;line-height:1.25;'
    + 'white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.sdf-i span{display:block;font-size:10.5px;color:rgba(255,255,255,.5);letter-spacing:.04em;margin-top:2px}'
    + '.sdf-i em{display:block;font-style:normal;font-size:10.5px;color:rgba(201,160,99,.85);margin-top:1px;'
    + 'white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '@media(max-width:600px){.sdf-i{flex:1 1 46%;padding:10px 10px 0 0}}';

  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  var el = document.createElement('div');
  el.className = 'sdf';
  el.innerHTML = facts.map(function (f) {
    return '<div class="sdf-i"><b>' + String(f.v) + '</b><span>' + f.k + '</span>' +
      (f.s ? '<em>' + String(f.s) + '</em>' : '') + '</div>';
  }).join('');

  meta.parentNode.insertBefore(el, meta.nextSibling);
})();
