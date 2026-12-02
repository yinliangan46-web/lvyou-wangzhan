/* 全站地图总览 atlas v2 —— 真底图 + 四层点位叠加 */
(function () {
  'use strict';

  var CITIES = window.ALL_CITY_COORDS || {};
  var FOOD = window.CITY_HOTSPOT_COORDS || {};
  var PARKS = window.NPARKS || [];
  var ABROAD = window.WORLD_SPOTS || [];
  var SPOT = window.CITY_SPOT_COORDS || {};

  var map = window.L && L.map('atMap', {
    zoomControl: true,
    worldCopyJump: true,
    minZoom: 2,
    maxZoom: 18,
    preferCanvas: true
  });

  if (!map) {
    document.getElementById('atMap').innerHTML =
      '<p style="padding:40px;color:#8b918d">底图库没加载出来，换个网络再刷新。</p>';
    return;
  }

  /* 高德瓦片：国内快、中文地名齐全；GCJ-02 与点位 WGS-84 有细微偏移，页面上已注明 */
  L.tileLayer('https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}', {
    subdomains: ['1', '2', '3', '4'],
    maxZoom: 18,
    attribution: '底图 © 高德地图'
  }).addTo(map);

  map.setView([34.5, 106.5], 4);

  var GROUPS = {
    city: L.layerGroup(),
    spot: L.layerGroup(),
    food: L.layerGroup(),
    park: L.layerGroup(),
    abroad: L.layerGroup()
  };
  var layers = { city: true, spot: true, food: true, park: true, abroad: true };

  /* ---- WGS-84 → GCJ-02：高德底图是国测局坐标系，点位不转换会整体偏几百米 ---- */
  var PI = Math.PI, A = 6378245.0, EE = 0.00669342162296594323;
  function outChina(lat, lon) { return !(lon > 73.66 && lon < 135.05 && lat > 3.86 && lat < 53.55); }
  /* 港澳台用 WGS-84，不进偏移 */
  function isHMT(lat, lon) {
    return (lat > 21.8 && lat < 25.4 && lon > 119.3 && lon < 122.2) || (lat > 21.9 && lat < 22.6 && lon > 113.5 && lon < 114.5);
  }
  function tLat(x, y) {
    var r = -100 + 2 * x + 3 * y + 0.2 * y * y + 0.1 * x * y + 0.2 * Math.sqrt(Math.abs(x));
    r += (20 * Math.sin(6 * x * PI) + 20 * Math.sin(2 * x * PI)) * 2 / 3;
    r += (20 * Math.sin(y * PI) + 40 * Math.sin(y / 3 * PI)) * 2 / 3;
    r += (160 * Math.sin(y / 12 * PI) + 320 * Math.sin(y * PI / 30)) * 2 / 3;
    return r;
  }
  function tLon(x, y) {
    var r = 300 + x + 2 * y + 0.1 * x * x + 0.1 * x * y + 0.1 * Math.sqrt(Math.abs(x));
    r += (20 * Math.sin(6 * x * PI) + 20 * Math.sin(2 * x * PI)) * 2 / 3;
    r += (20 * Math.sin(x * PI) + 40 * Math.sin(x / 3 * PI)) * 2 / 3;
    r += (150 * Math.sin(x / 12 * PI) + 300 * Math.sin(x / 30 * PI)) * 2 / 3;
    return r;
  }
  function toGCJ(lat, lon) {
    if (outChina(lat, lon) || isHMT(lat, lon)) return [lat, lon];
    var dLat = tLat(lon - 105, lat - 35), dLon = tLon(lon - 105, lat - 35);
    var rad = lat / 180 * PI, m = Math.sin(rad); m = 1 - EE * m * m;
    var s = Math.sqrt(m);
    dLat = (dLat * 180) / ((A * (1 - EE)) / (m * s) * PI);
    dLon = (dLon * 180) / (A / s * Math.cos(rad) * PI);
    return [lat + dLat, lon + dLon];
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function popup(o) {
    var lat = o.lat.toFixed(3), lon = o.lon.toFixed(3);
    var link = '';
    if (o.kind === 'park') link = '<a href="npark-guide.html?id=' + encodeURIComponent(o.id) + '">进公园读本 →</a>';
    else if (o.kind === 'city') link = '<a href="city-guide.html?name=' + encodeURIComponent(o.name) + '">进城市读本 →</a>';
    else if (o.kind === 'abroad' && o.k) link = '<a href="city-guide.html?key=' + encodeURIComponent(o.k) + '&name=' + encodeURIComponent(o.name) + '">进城市读本 →</a>';
    else if (o.kind === 'spot') link = '<a href="spot-detail.html?type=spot&name=' + encodeURIComponent(o.name) +
      '&city=' + encodeURIComponent(o.city || '') + '&back=' + encodeURIComponent('atlas.html') + '">进景点档案 →</a>';
    else if (o.kind === 'food') link = '<a href="spot-detail.html?type=food&name=' + encodeURIComponent(o.name) +
      '&city=' + encodeURIComponent(o.city || '') + '&back=' + encodeURIComponent('atlas.html') + '">进点位档案 →</a>';
    var sub = o.kind === 'abroad' ? (o.country + ' · 市中心') : (o.city || '');
    var amap = 'https://uri.amap.com/marker?position=' + o.lon.toFixed(5) + ',' + o.lat.toFixed(5) +
      '&name=' + encodeURIComponent(o.name);
    return '<div class="at-pop"><b>' + esc(o.name) + '</b>' +
      (sub ? '<span>' + esc(sub) + '</span>' : '') +
      '<em>' + lat + ', ' + lon + '</em>' + link +
      '<a href="' + amap + '" target="_blank" rel="noopener">在地图 App 里核对 →</a></div>';
  }

  var all = [];

  function put(kind, o, style) {
    var p = toGCJ(o.lat, o.lon);
    o.mlat = p[0]; o.mlon = p[1];
    var m = L.circleMarker(p, style);
    m.bindPopup(popup(o), { closeButton: true, maxWidth: 240 });
    m.addTo(GROUPS[kind]);
    all.push(o);
    return m;
  }

  /* 城市 */
  Object.keys(CITIES).forEach(function (name) {
    var c = CITIES[name];
    if (!c || c.length < 2) return;
    put('city', { kind: 'city', name: name, lat: c[1], lon: c[0], city: name },
      { radius: 5, color: '#2b5b74', weight: 1.2, fillColor: '#6094b2', fillOpacity: .85 });
  });

  /* 景点（站内已核验坐标的 640 个） */
  Object.keys(SPOT).forEach(function (key) {
    var c = SPOT[key];
    if (!c || c.length < 2) return;
    var i = key.indexOf('·');
    var cname = i > 0 ? key.slice(0, i) : '';
    var pname = i > 0 ? key.slice(i + 1) : key;
    put('spot', { kind: 'spot', name: pname, city: cname, lat: c[1], lon: c[0] },
      { radius: 6.5, color: '#8f3b25', weight: 1.2, fillColor: '#c2543a', fillOpacity: .8 });
  });

  /* 夜食 */
  Object.keys(FOOD).forEach(function (key) {
    var c = FOOD[key];
    if (!c || c.length < 2) return;
    var i = key.indexOf('·');
    var cname = i > 0 ? key.slice(0, i) : '';
    var pname = i > 0 ? key.slice(i + 1) : key;
    put('food', { kind: 'food', name: pname, city: cname, lat: c[1], lon: c[0] },
      { radius: 4, color: '#a9761f', weight: 1, fillColor: '#d79a34', fillOpacity: .62 });
  });

  /* 公园 */
  PARKS.forEach(function (p) {
    if (!p.coords) return;
    put('park', { kind: 'park', name: p.name, id: p.id, lat: p.coords[1], lon: p.coords[0] },
      { radius: 8, color: '#2c6450', weight: 1.5, fillColor: '#3c8c6c', fillOpacity: .95 });
  });

  /* 境外 */
  ABROAD.forEach(function (s) {
    put('abroad', { kind: 'abroad', name: s.n, country: s.c, k: s.k || '', lat: s.lat, lon: s.lon },
      { radius: 4, color: '#6f4a70', weight: 1, fillColor: '#8d5f8f', fillOpacity: .9 });
  });

  Object.keys(GROUPS).forEach(function (k) { if (layers[k]) GROUPS[k].addTo(map); });

  document.getElementById('atTotal').textContent = all.length;
  document.getElementById('cntCity').textContent = GROUPS.city.getLayers().length;
  document.getElementById('cntSpot').textContent = GROUPS.spot.getLayers().length;
  document.getElementById('cntFood').textContent = GROUPS.food.getLayers().length;
  document.getElementById('cntPark').textContent = GROUPS.park.getLayers().length;
  document.getElementById('cntAbroad').textContent = GROUPS.abroad.getLayers().length;

  /* 图层开关 */
  document.getElementById('atLayers').addEventListener('change', function (e) {
    var k = e.target.getAttribute('data-layer');
    if (!k || !GROUPS[k]) return;
    layers[k] = e.target.checked;
    if (layers[k]) GROUPS[k].addTo(map);
    else map.removeLayer(GROUPS[k]);
  });

  /* 中国 / 世界 */
  var VIEWS = { china: { c: [34.5, 106.5], z: 4 }, world: { c: [22, 60], z: 2 } };
  document.getElementById('atSwitch').addEventListener('click', function (e) {
    var b = e.target.closest('.at-sbtn');
    if (!b) return;
    [].slice.call(this.querySelectorAll('.at-sbtn')).forEach(function (x) { x.classList.toggle('on', x === b); });
    var v = VIEWS[b.getAttribute('data-view')] || VIEWS.china;
    map.setView(v.c, v.z);
  });

  /* 搜索定位 */
  var q = document.getElementById('atQ');
  q.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter') return;
    var s = (q.value || '').trim();
    if (!s) return;
    var hit = null;
    for (var i = 0; i < all.length; i++) {
      var o = all[i];
      if (o.name === s || (o.name && o.name.indexOf(s) >= 0) || (o.city && o.city.indexOf(s) >= 0)) { hit = o; break; }
    }
    if (!hit) return;
    var hp = toGCJ(hit.lat, hit.lon);
    map.setView(hp, 12);
    L.popup().setLatLng(hp).setContent(popup(hit)).openOn(map);
  });

  setTimeout(function () { map.invalidateSize(); }, 400);
  window.addEventListener('resize', function () { map.invalidateSize(); });
})();
