/* 行程规划工作台 · 三栏联动：时间轴 / 地图 / 日程 */
(function () {
  'use strict';

  var DB = 'myl-planner-board', STORE = 'trips';
  var AVATAR_COLORS = ['#2b5b74', '#2c6450', '#b8802a', '#8d5f8f'];
  var TAG_CLASS = { '景点': 't-attraction', '酒店': 't-hotel', '餐厅': 't-food', '咖啡馆': 't-food' };

  var SEED = {
    id: 'trip-boston',
    title: '波士顿 · 从海港到哈佛',
    destination: '波士顿, 美国',
    start: '2026-12-18',
    end: '2026-12-21',
    members: ['你', 'Mia', 'Leo', 'Alex'],
    days: [
      {
        date: '12月18日',
        items: [
          { id: 'd1-1', time: '09:30', title: '自由之路 & 波士顿公园', place: 'Boston Common', lat: 42.3555, lon: -71.0650, tag: '景点' },
          { id: 'd1-2', time: '12:00', title: '昆西市场龙虾卷午餐', place: 'Quincy Market', lat: 42.3619, lon: -71.0517, tag: '餐厅' },
          { id: 'd1-3', time: '14:15', title: '新英格兰水族馆', place: 'New England Aquarium', lat: 42.3600, lon: -71.0490, tag: '景点' },
          { id: 'd1-4', time: '18:30', title: 'Neptune Oyster 海鲜晚餐', place: 'North End', lat: 42.3667, lon: -71.0466, tag: '餐厅' },
          { id: 'd1-5', time: '当晚', title: '纽伯里波士顿酒店', place: 'The Newbury Boston', lat: 42.3536, lon: -71.0777, tag: '酒店' }
        ]
      },
      {
        date: '12月19日',
        items: [
          { id: 'd2-1', time: '09:00', title: '波士顿美术馆 MFA', place: 'Avenue of the Arts', lat: 42.3396, lon: -71.0936, tag: '景点' },
          { id: 'd2-2', time: '12:30', title: '剑桥镇午餐', place: 'Harvard Square 周边', lat: 42.3736, lon: -71.1167, tag: '餐厅' },
          { id: 'd2-3', time: '15:00', title: '哈佛广场 Harvard Yard', place: 'Cambridge', lat: 42.3736, lon: -71.1167, tag: '景点' }
        ]
      },
      {
        date: '12月20日',
        items: [
          { id: 'd3-1', time: '10:00', title: '北区自由之路收尾', place: 'North End', lat: 42.3661, lon: -71.0529, tag: '景点' },
          { id: 'd3-2', time: '13:00', title: '港口午餐', place: 'Seaport Blvd', lat: 42.3590, lon: -71.0460, tag: '餐厅' }
        ]
      }
    ]
  };

  var trip = null;
  var currentDay = 0;
  var filterTag = 'all';
  var query = '';
  var map = null, markerLayer = null, lineLayer = null;

  /* ---------- IndexedDB ---------- */
  function idb() {
    return new Promise(function (res, rej) {
      var r = indexedDB.open(DB, 1);
      r.onupgradeneeded = function () { r.result.createObjectStore(STORE, { keyPath: 'id' }); };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
  }
  function idbAll() {
    return idb().then(function (db) {
      return new Promise(function (res, rej) {
        var q = db.transaction(STORE).objectStore(STORE).getAll();
        q.onsuccess = function () { res(q.result || []); };
        q.onerror = function () { rej(q.error); };
      });
    });
  }
  function idbPut(t) {
    return idb().then(function (db) {
      return new Promise(function (res, rej) {
        var tx = db.transaction(STORE, 'readwrite');
        tx.objectStore(STORE).put(t);
        tx.oncomplete = res;
        tx.onerror = function () { rej(tx.error); };
      });
    });
  }

  /* ---------- 工具 ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function match(it) {
    if (filterTag !== 'all' && it.tag !== filterTag) return false;
    if (query) {
      var hay = (it.title + ' ' + it.place).toLowerCase();
      if (hay.indexOf(query) === -1) return false;
    }
    return true;
  }
  function filteredItems(dayIdx) { return trip.days[dayIdx].items.filter(match); }

  /* ---------- 地图 ---------- */
  function initMap() {
    map = L.map('pbMap', { zoomControl: true, attributionControl: false, minZoom: 3 });
    L.tileLayer('https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}', {
      subdomains: ['1', '2', '3', '4'], maxZoom: 18
    }).addTo(map);
    markerLayer = L.layerGroup().addTo(map);
    lineLayer = L.layerGroup().addTo(map);
  }

  function tagColor(tag) {
    return tag === '酒店' ? '#2b5b74' : tag === '餐厅' ? '#b8802a' : tag === '咖啡馆' ? '#b8802a' : '#2c6450';
  }

  function drawMap() {
    if (!map) return;
    markerLayer.clearLayers();
    lineLayer.clearLayers();
    var all = [];
    trip.days.forEach(function (day, di) {
      var pts = day.items.filter(match).map(function (it) {
        var ll = [it.lat, it.lon];
        all.push(ll);
        L.circleMarker(ll, { radius: 9, color: '#fff', weight: 2, fillColor: tagColor(it.tag), fillOpacity: .95 })
          .bindPopup('<strong>' + esc(it.title) + '</strong><br><em>' + esc(it.place) + '</em>')
          .addTo(markerLayer);
        return ll;
      });
      if (pts.length > 1) L.polyline(pts, { color: '#8d5f8f', weight: 3, opacity: .75, dashArray: '6 4' }).addTo(lineLayer);
    });
    if (all.length) map.fitBounds(L.latLngBounds(all).pad(0.25));
  }

  function panTo(it) { if (map && it.lat != null) map.panTo([it.lat, it.lon], { zoom: 14, animate: true }); }

  /* ---------- 渲染 ---------- */
  function renderMembers() {
    var el = document.getElementById('pbMembers');
    el.innerHTML = trip.members.map(function (m, i) {
      var c = AVATAR_COLORS[i % AVATAR_COLORS.length];
      return '<span class="pb-avatar" style="background:' + c + '">' + esc(m.slice(0, 1).toUpperCase()) + '</span>';
    }).join('');
  }

  function renderDaySwitch() {
    var el = document.getElementById('pbDaySwitch');
    el.innerHTML = trip.days.map(function (d, i) {
      return '<button class="' + (i === currentDay ? 'on' : '') + '" data-day="' + i + '">第' + (i + 1) + '天 · ' + esc(d.date) + '</button>';
    }).join('');
  }

  function itemCard(it) {
    var tc = TAG_CLASS[it.tag] || '';
    return '<div class="pb-item" data-id="' + esc(it.id) + '">' +
      '<div class="pb-time">' + esc(it.time) + '</div>' +
      '<div class="pb-title">' + esc(it.title) + '</div>' +
      '<div class="pb-place">' + esc(it.place) + '</div>' +
      '<div class="pb-tags"><span class="pb-tag ' + tc + '">' + esc(it.tag) + '</span></div>' +
    '</div>';
  }

  function renderTimeline() {
    var el = document.getElementById('pbTimeline');
    var items = filteredItems(currentDay);
    el.innerHTML = items.length ? items.map(itemCard).join('') : '<p class="pb-empty">当天没有匹配的安排。</p>';
    bindItemClick(el);
  }

  function renderAgenda() {
    var el = document.getElementById('pbAgenda');
    el.innerHTML = trip.days.map(function (day, di) {
      var items = day.items.filter(match);
      if (!items.length) return '';
      return '<div class="pb-day-group"><h3>第' + (di + 1) + '天 · ' + esc(day.date) + '</h3>' + items.map(itemCard).join('') + '</div>';
    }).join('') || '<p class="pb-empty">没有匹配的安排。</p>';
    bindItemClick(el);
  }

  function bindItemClick(scope) {
    scope.querySelectorAll('.pb-item').forEach(function (card) {
      card.style.cursor = 'pointer';
      card.onclick = function () {
        var id = card.getAttribute('data-id');
        var hit = null;
        trip.days.forEach(function (d) { d.items.forEach(function (it) { if (it.id === id) hit = it; }); });
        if (hit) panTo(hit);
      };
    });
  }

  function renderAll() {
    renderMembers();
    renderDaySwitch();
    renderTimeline();
    renderAgenda();
    drawMap();
  }

  /* ---------- 事件 ---------- */
  function bindEvents() {
    document.getElementById('pbDaySwitch').onclick = function (e) {
      var b = e.target.closest('button[data-day]'); if (!b) return;
      currentDay = Number(b.getAttribute('data-day'));
      renderDaySwitch(); renderTimeline();
      var first = filteredItems(currentDay)[0]; if (first) panTo(first);
    };

    document.getElementById('pbFilters').onclick = function (e) {
      var b = e.target.closest('button[data-tag]'); if (!b) return;
      filterTag = b.getAttribute('data-tag');
      this.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); });
      renderTimeline(); renderAgenda(); drawMap();
    };

    document.getElementById('pbSearch').oninput = function (e) {
      query = e.target.value.trim().toLowerCase();
      renderTimeline(); renderAgenda(); drawMap();
    };

    document.getElementById('pbTabs').onclick = function (e) {
      var b = e.target.closest('button[data-tab]'); if (!b) return;
      var tab = b.getAttribute('data-tab');
      if (tab === 'expense') { location.href = 'budget.html'; return; }
      if (tab === 'history') { location.href = 'trips.html'; return; }
      if (tab === 'proposal') { alert('提案面板：多人对行程项投票与建议，需账号同步，后续接入。'); return; }
      this.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); });
    };

    var modal = document.getElementById('pbModal');
    document.getElementById('pbAdd').onclick = function () { modal.hidden = false; };
    modal.querySelectorAll('[data-close]').forEach(function (x) { x.onclick = function () { modal.hidden = true; }; });

    document.getElementById('pbForm').onsubmit = function (e) {
      e.preventDefault();
      var fd = new FormData(this);
      var it = {
        id: 'it-' + Date.now(),
        time: String(fd.get('time') || '全天'),
        title: String(fd.get('title') || '未命名活动'),
        place: String(fd.get('place') || ''),
        tag: String(fd.get('tag') || '景点'),
        lat: Number(fd.get('lat')) || null,
        lon: Number(fd.get('lon')) || null
      };
      if (it.lat == null || it.lon == null) { it.lat = 42.3600; it.lon = -71.0500; }
      trip.days[currentDay].items.push(it);
      idbPut(trip).then(function () { modal.hidden = true; renderAll(); });
      this.reset();
    };
  }

  /* ---------- 启动 ---------- */
  idbAll().then(function (rows) {
    trip = (rows && rows.length) ? rows[0] : JSON.parse(JSON.stringify(SEED));
    if (!rows || !rows.length) idbPut(trip);
    initMap();
    bindEvents();
    renderAll();
  }).catch(function () {
    trip = JSON.parse(JSON.stringify(SEED));
    initMap(); bindEvents(); renderAll();
  });
})();
