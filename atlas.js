/* 全站地图总览 atlas v1 —— 只画点，不画线 */
(function () {
  'use strict';

  var CITIES = window.ALL_CITY_COORDS || {};
  var FOOD = window.CITY_HOTSPOT_COORDS || {};
  var PARKS = window.NPARKS || [];

  var BOX = {
    china: { lon0: 72, lon1: 136, lat0: 16, lat1: 55 },
    world: { lon0: -180, lon1: 180, lat0: -58, lat1: 78 }
  };

  var view = 'china';
  var layers = { city: true, food: true, park: true };
  var measuring = false;      // 测距模式
  var mpts = [];              // 已点的两个点
  var z = 1, ox = 0, oy = 0;

  // 注意：canvas 必须在绑定事件之前取到，否则整段脚本会在 addEventListener 处中断
  var canvas = document.getElementById('atCanvas');
  var ctx = canvas ? canvas.getContext('2d') : null;
  var W = 0, H = 0, DPR = 1;
  var points = [];       // 当前视图的可点集合
  var hover = null;

  function crm(v) { return Math.max(0, Math.min(255, v)); }

  /* ---------- 数据装配 ---------- */
  function build() {
    var city = [], food = [], park = [];
    Object.keys(CITIES).forEach(function (name) {
      var c = CITIES[name];
      if (!c || c.length < 2) return;
      city.push({ lon: c[0], lat: c[1], kind: 'city', name: name, city: name });
    });
    Object.keys(FOOD).forEach(function (key) {
      var c = FOOD[key];
      if (!c || c.length < 2) return;
      var i = key.indexOf('·');
      var cname = i > 0 ? key.slice(0, i) : '';
      var pname = i > 0 ? key.slice(i + 1) : key;
      food.push({ lon: c[0], lat: c[1], kind: 'food', name: pname, city: cname });
    });
    PARKS.forEach(function (p) {
      if (!p.coords) return;
      park.push({ lon: p.coords[0], lat: p.coords[1], kind: 'park', name: p.name, id: p.id });
    });
    return { city: city, food: food, park: park };
  }

  var ALL = build();

  /* ---------- 布局 ---------- */
  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    var box = canvas.parentNode.getBoundingClientRect();
    W = box.width; H = box.height;
    canvas.width = W * DPR; canvas.height = H * DPR;
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    draw();
  }

  function project(lon, lat) {
    var b = BOX[view];
    var x = (lon - b.lon0) / (b.lon1 - b.lon0) * W;
    var y = (b.lat1 - lat) / (b.lat1 - b.lat0) * H;
    x = (x - W / 2) * z + W / 2 + ox;
    y = (y - H / 2) * z + H / 2 + oy;
    return { x: x, y: y };
  }

  function inBox(lon, lat) {
    var b = BOX[view];
    return lon >= b.lon0 && lon <= b.lon1 && lat >= b.lat0 && lat <= b.lat1;
  }

  /* ---------- 绘制 ---------- */
  function draw() {
    ctx.clearRect(0, 0, W, H);

    // 底：细网格
    var b = BOX[view];
    ctx.strokeStyle = 'rgba(255,255,255,.05)';
    ctx.lineWidth = 1;
    var step = view === 'china' ? 5 : 20;
    for (var lon = Math.ceil(b.lon0 / step) * step; lon <= b.lon1; lon += step) {
      var p1 = project(lon, b.lat0), p2 = project(lon, b.lat1);
      ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
    }
    for (var lat = Math.ceil(b.lat0 / step) * step; lat <= b.lat1; lat += step) {
      var q1 = project(b.lon0, lat), q2 = project(b.lon1, lat);
      ctx.beginPath(); ctx.moveTo(q1.x, q1.y); ctx.lineTo(q2.x, q2.y); ctx.stroke();
    }

    points = [];
    // 城市
    if (layers.city && view === 'china') {
      ALL.city.forEach(function (p) {
        if (!inBox(p.lon, p.lat)) return;
        var s = project(p.lon, p.lat);
        if (s.x < -50 || s.x > W + 50 || s.y < -50 || s.y > H + 50) return;
        ctx.fillStyle = 'rgba(96,148,178,.8)';
        ctx.beginPath(); ctx.arc(s.x, s.y, 2.1, 0, 6.2832); ctx.fill();
        points.push({ x: s.x, y: s.y, p: p });
      });
    }
    // 夜食点位
    if (layers.food && view === 'china') {
      ALL.food.forEach(function (p) {
        if (!inBox(p.lon, p.lat)) return;
        var s = project(p.lon, p.lat);
        if (s.x < -50 || s.x > W + 50 || s.y < -50 || s.y > H + 50) return;
        ctx.fillStyle = 'rgba(215,154,52,.5)';
        ctx.beginPath(); ctx.arc(s.x, s.y, 1.6, 0, 6.2832); ctx.fill();
        points.push({ x: s.x, y: s.y, p: p });
      });
    }
    // 公园（星点 + 常驻标签）
    if (layers.park) {
      ALL.park.forEach(function (p) {
        var s = project(p.lon, p.lat);
        if (s.x < -60 || s.x > W + 60 || s.y < -40 || s.y > H + 40) return;
        ctx.fillStyle = 'rgba(60,140,108,.95)';
        ctx.beginPath(); ctx.arc(s.x, s.y, 4.4, 0, 6.2832); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.5)';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(s.x, s.y, 6.4, 0, 6.2832); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.86)';
        ctx.font = '11px -apple-system, "PingFang SC", sans-serif';
        ctx.fillText(p.name.replace(/国家公园$/, ''), s.x + 9, s.y + 4);
        points.push({ x: s.x, y: s.y, p: p });
      });
    }

    if (measuring) drawMeasure();

    // hover 高亮
    if (hover) {
      ctx.strokeStyle = 'rgba(201,160,99,.9)';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(hover.x, hover.y, 8, 0, 6.2832); ctx.stroke();
    }
  }

  /* ---------- 命中 ---------- */
  function pick(mx, my) {
    var best = null, dist = z > 2.5 ? 9 : 13;
    for (var i = 0; i < points.length; i++) {
      var d = Math.hypot(points[i].x - mx, points[i].y - my);
      if (d < dist) { dist = d; best = points[i]; }
    }
    return best;
  }

  function go(pt) {
    if (!pt) return;
    var p = pt.p;
    if (p.kind === 'park') {
      location.href = 'npark-guide.html?id=' + encodeURIComponent(p.id);
    } else if (p.kind === 'city') {
      location.href = 'city-guide.html?name=' + encodeURIComponent(p.name);
    } else {
      location.href = 'spot-detail.html?type=spot&name=' + encodeURIComponent(p.name) +
        '&city=' + encodeURIComponent(p.city || '') + '&back=' + encodeURIComponent('atlas.html');
    }
  }

  /* ---------- 事件 ---------- */
  var dragging = false, moved = 0, lx = 0, ly = 0;

  canvas.addEventListener('pointerdown', function (e) {
    dragging = true; moved = 0; lx = e.offsetX; ly = e.offsetY;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', function (e) {
    if (dragging) {
      var dx = e.offsetX - lx, dy = e.offsetY - ly;
      moved += Math.abs(dx) + Math.abs(dy);
      ox += dx; oy += dy; lx = e.offsetX; ly = e.offsetY;
      draw();
      return;
    }
    var pt = pick(e.offsetX, e.offsetY);
    hover = pt;
    var tip = document.getElementById('atTip');
    if (pt) {
      tip.hidden = false;
      tip.textContent = pt.p.name + (pt.p.city && pt.p.kind === 'food' ? ' · ' + pt.p.city : '');
      tip.style.left = e.offsetX + 'px';
      tip.style.top = e.offsetY + 'px';
      canvas.style.cursor = 'pointer';
    } else {
      tip.hidden = true;
      canvas.style.cursor = 'grab';
    }
    draw();
  });
  canvas.addEventListener('pointerup', function (e) {
    dragging = false;
    if (moved >= 6) return;
    var pt = pick(e.offsetX, e.offsetY);
    if (measuring) {
      if (!pt) return;
      if (mpts.length >= 2) mpts = [];
      mpts.push(pt.p);
      measurePanel();
      draw();
      return;
    }
    go(pt);
  });
  canvas.addEventListener('pointerleave', function () {
    dragging = false; hover = null; document.getElementById('atTip').hidden = true; draw();
  });
  canvas.addEventListener('wheel', function (e) {
    e.preventDefault();
    var k = e.deltaY > 0 ? 0.88 : 1.14;
    var nz = Math.max(1, Math.min(8, z * k));
    var r = 1 - nz / z;
    // 以光标为锚点：锚点下的地理坐标保持不动
    ox = ox + (e.offsetX - W / 2 - ox) * r;
    oy = oy + (e.offsetY - H / 2 - oy) * r;
    z = nz;
    draw();
  }, { passive: false });

  window.addEventListener('resize', resize);
  // 布局稳定后再画一次，避免首帧拿到 0 宽
  window.addEventListener('load', function () { if (canvas) resize(); });
  setTimeout(function () { if (canvas) resize(); }, 260);

  /* ---------- 测距 ---------- */
  function distKm(a, b) {
    var R = 6371, rad = Math.PI / 180;
    var dLat = (b.lat - a.lat) * rad, dLon = (b.lon - a.lon) * rad;
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  function drawMeasure() {
    if (mpts.length < 2) return;
    var p1 = project(mpts[0].lon, mpts[0].lat);
    var p2 = project(mpts[1].lon, mpts[1].lat);
    ctx.strokeStyle = 'rgba(201,160,99,.92)';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([5, 5]);
    ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
    ctx.setLineDash([]);
    [p1, p2].forEach(function (p) {
      ctx.strokeStyle = 'rgba(201,160,99,.95)';
      ctx.beginPath(); ctx.arc(p.x, p.y, 5, 0, 6.2832); ctx.stroke();
    });
  }

  function measurePanel() {
    var box = document.getElementById('atMeasure');
    if (!box) return;
    if (!measuring) { box.hidden = true; return; }
    box.hidden = false;
    if (mpts.length === 0) { box.innerHTML = '<b>测距</b><span>点第一个点</span>'; return; }
    if (mpts.length === 1) { box.innerHTML = '<b>' + esc2(mpts[0].name) + '</b><span>再点第二个点</span>'; return; }
    var km = distKm(mpts[0], mpts[1]);
    var hrs = km / 72;
    box.innerHTML = '<b>' + num2(km) + ' km</b>' +
      '<span>' + esc2(mpts[0].name) + ' → ' + esc2(mpts[1].name) + '</span>' +
      '<em>直线距离；驾车按 72 km/h 粗估约 ' + (hrs < 1 ? Math.round(hrs * 60) + ' 分钟' : hrs.toFixed(1) + ' 小时') + '，不含山路与绕行</em>';
  }

  function esc2(v) { return String(v == null ? '' : v).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function num2(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  /* ---------- 控件 ---------- */
  document.getElementById('atSwitch').addEventListener('click', function (e) {
    var b = e.target.closest('.at-sbtn');
    if (!b) return;
    view = b.getAttribute('data-view');
    [].forEach.call(this.querySelectorAll('.at-sbtn'), function (x) { x.classList.toggle('on', x === b); });
    z = 1; ox = 0; oy = 0; hover = null;
    draw();
  });

  document.getElementById('atLayers').addEventListener('change', function (e) {
    var inp = e.target.closest('input[data-layer]');
    if (!inp) return;
    layers[inp.getAttribute('data-layer')] = inp.checked;
    inp.closest('.at-lg').classList.toggle('on', inp.checked);
    draw();
  });

  document.getElementById('atQ').addEventListener('keydown', function (e) {
    if (e.key !== 'Enter') return;
    var v = this.value.trim();
    if (!v) return;
    var hit = ALL.city.filter(function (c) { return c.name === v; })[0] ||
      ALL.food.filter(function (c) { return c.name.indexOf(v) >= 0; })[0] ||
      ALL.park.filter(function (c) { return c.name.indexOf(v) >= 0; })[0];
    if (!hit) { this.value = v + '（没找到）'; return; }
    if (hit.kind === 'park' && view !== 'world') {
      view = 'world';
      [].forEach.call(document.querySelectorAll('.at-sbtn'), function (x) {
        x.classList.toggle('on', x.getAttribute('data-view') === 'world');
      });
    }
    z = 3; ox = 0; oy = 0;
    var b = BOX[view];
    var px = (hit.lon - b.lon0) / (b.lon1 - b.lon0) * W;
    var py = (b.lat1 - hit.lat) / (b.lat1 - b.lat0) * H;
    ox = -(px - W / 2) * z;
    oy = -(py - H / 2) * z;
    var s = project(hit.lon, hit.lat);
    hover = { x: s.x, y: s.y, p: hit };
    draw();
  });

  var tools = document.querySelector('.at-tools-inner');
  if (tools) {
    var mbtn = document.createElement('button');
    mbtn.type = 'button';
    mbtn.className = 'at-sbtn at-mbtn';
    mbtn.textContent = '测距';
    tools.insertBefore(mbtn, tools.querySelector('.at-search'));
    var mpanel = document.createElement('div');
    mpanel.id = 'atMeasure';
    mpanel.className = 'at-measure';
    mpanel.hidden = true;
    document.querySelector('.at-canvas-wrap').appendChild(mpanel);
    mbtn.addEventListener('click', function () {
      measuring = !measuring;
      mpts = [];
      mbtn.classList.toggle('is-on', measuring);
      measurePanel(); draw();
    });
  }

  /* ---------- 计数 ---------- */
  document.getElementById('cntCity').textContent = ALL.city.length;
  document.getElementById('cntFood').textContent = ALL.food.length;
  document.getElementById('cntPark').textContent = ALL.park.length;
  document.getElementById('atTotal').textContent = ALL.city.length + ALL.food.length + ALL.park.length;

  if (!canvas || !ctx) return;
  resize();
})();
