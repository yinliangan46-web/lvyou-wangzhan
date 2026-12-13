/* 行程档案列表 */
(function () {
  'use strict';

  var DB = 'myl-trips', STORE = 'trips';
  var AVATAR_COLORS = ['#2b5b74', '#2c6450', '#b8802a', '#8d5f8f'];
  var STATUS_LABEL = { planning: '规划中', done: '已完成', archived: '已归档' };

  var SEED = [
    { id: 't-boston', title: '波士顿 · 从海港到哈佛', destination: '波士顿', country: '美国', start: '2026-12-18', end: '2026-12-21', members: ['你', 'Mia', 'Leo', 'Alex'], status: 'planning', items: 12, proposals: 0, cover: 'cv-1' },
    { id: 't-jiangnan', title: '江南秋色环线', destination: '杭州', country: '中国', start: '2026-11-10', end: '2026-11-17', members: ['你', '朋友'], status: 'done', items: 18, proposals: 0, cover: 'cv-2' },
    { id: 't-chuanu', title: '川渝长安丝路行', destination: '成都', country: '中国', start: '2026-09-14', end: '2026-09-23', members: ['你', 'Leo', 'Alex'], status: 'done', items: 22, proposals: 1, cover: 'cv-3' },
    { id: 't-dali', title: '滇桂高原山水行', destination: '大理', country: '中国', start: '2026-07-08', end: '2026-07-16', members: ['你', '朋友'], status: 'done', items: 16, proposals: 0, cover: 'cv-4' },
    { id: 't-dunhuang', title: '丝路敦煌备忘', destination: '敦煌', country: '中国', start: '2025-10-02', end: '2025-10-06', members: ['你'], status: 'archived', items: 9, proposals: 0, cover: 'cv-5' }
  ];

  var trips = [];
  var status = 'all', query = '', sort = 'recommend';

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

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

  function daysBetween(t) {
    var a = new Date(t.start), b = new Date(t.end);
    return Math.round((b - a) / 86400000) + 1;
  }
  function countdown(t) {
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var s = new Date(t.start);
    return Math.round((s - today) / 86400000);
  }
  function fmt(d) { var p = function (n) { return (n < 10 ? '0' : '') + n; }; var x = new Date(d); return x.getFullYear() + '年' + (x.getMonth() + 1) + '月' + x.getDate() + '日'; }

  function filtered() {
    var list = trips.filter(function (t) {
      if (status !== 'all' && t.status !== status) return false;
      if (query && (t.title + ' ' + t.destination + ' ' + t.country).toLowerCase().indexOf(query) === -1) return false;
      return true;
    });
    list.sort(function (a, b) {
      if (sort === 'nearest') return new Date(a.start) - new Date(b.start);
      if (sort === 'days') return daysBetween(b) - daysBetween(a);
      var pw = { planning: 0, done: 1, archived: 2 };
      if (pw[a.status] !== pw[b.status]) return pw[a.status] - pw[b.status];
      return new Date(b.start) - new Date(a.start);
    });
    return list;
  }

  function avatars(members) {
    return members.map(function (m, i) {
      var c = AVATAR_COLORS[i % AVATAR_COLORS.length];
      return '<span class="tp-avatar" style="background:' + c + '">' + esc(m.slice(0, 1).toUpperCase()) + '</span>';
    }).join('');
  }

  function renderCounts() {
    var c = { all: trips.length, planning: 0, done: 0, archived: 0 };
    trips.forEach(function (t) { c[t.status] = (c[t.status] || 0) + 1; });
    document.getElementById('cntAll').textContent = c.all;
    document.getElementById('cntPlanning').textContent = c.planning;
    document.getElementById('cntDone').textContent = c.done;
    document.getElementById('cntArchived').textContent = c.archived;
  }

  function renderHero() {
    var el = document.getElementById('tpHero');
    var t = trips.find(function (x) { return x.status === 'planning'; });
    if (!t) { el.innerHTML = ''; return; }
    var cd = countdown(t);
    el.innerHTML =
      '<div class="tp-banner ' + t.cover + '">' +
        '<div class="tp-banner-inner">' +
          '<div>' +
            '<span class="tp-tag"><i class="fas fa-location-dot"></i> 下一程旅行</span>' +
            '<h2>' + esc(t.title) + '</h2>' +
            '<div class="tp-meta"><i class="fas fa-calendar"></i>' + fmt(t.start) + ' – ' + fmt(t.end) + ' · ' + esc(t.destination) + ', ' + esc(t.country) + '</div>' +
            '<div class="tp-members">' + avatars(t.members) + '</div>' +
            '<div class="tp-banner-stats"><span><b>' + t.items + '</b>项安排</span><span><b>' + t.proposals + '</b>项提案进行中</span></div>' +
          '</div>' +
          '<div class="tp-banner-cta">' +
            '<div class="tp-countdown">' +
              '<div class="tp-cd-num">' + Math.max(0, cd) + '</div><div class="tp-cd-label">天后出发</div>' +
              '<div class="tp-cd-dates">出发 ' + fmt(t.start) + '<br>返回 ' + fmt(t.end) + '</div>' +
            '</div>' +
            '<a class="myl-btn" href="planner-board.html">打开行程 →</a>' +
          '</div>' +
        '</div>' +
        '<div class="tp-barcode">' + Array.from({ length: 22 }, function (_, i) { return '<i style="height:34px;width:' + (i % 3 === 0 ? 4 : 2) + 'px"></i>'; }).join('') + '</div>' +
      '</div>';
  }

  function card(t) {
    return '<article class="tp-card">' +
      '<div class="tp-cover ' + t.cover + '"><span class="tp-badge ' + t.status + '">' + STATUS_LABEL[t.status] + '</span></div>' +
      '<div class="tp-card-body">' +
        '<h3>' + esc(t.title) + '</h3>' +
        '<div class="tp-place"><i class="fas fa-location-dot"></i> ' + esc(t.destination) + ', ' + esc(t.country) + '</div>' +
        '<div class="tp-dates">' + fmt(t.start) + ' · ' + daysBetween(t) + ' 天</div>' +
        '<div class="tp-card-actions">' +
          '<a class="myl-btn" href="planner-board.html">打开行程</a>' +
          '<a class="myl-btn is-primary" href="planner-chat.html"><i class="fas fa-robot"></i> 问 AI</a>' +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function renderGrid() {
    var list = filtered();
    document.getElementById('tpGrid').innerHTML = list.length ? list.map(card).join('') : '<p class="tp-empty">没有匹配的行程。</p>';
  }

  function renderAll() { renderCounts(); renderHero(); renderGrid(); }

  /* ---------- 事件 ---------- */
  document.getElementById('tpTabs').onclick = function (e) {
    var b = e.target.closest('button[data-status]'); if (!b) return;
    status = b.getAttribute('data-status');
    this.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); });
    renderGrid();
  };
  document.getElementById('tpSearch').oninput = function (e) { query = e.target.value.trim().toLowerCase(); renderGrid(); };
  document.getElementById('tpSort').onchange = function (e) { sort = e.target.value; renderGrid(); };
  document.getElementById('tpImport').onclick = function () { alert('导入行程：后续可上传行程文件或粘贴链接解析，当前版本以本地清单为准。'); };

  /* ---------- 启动 ---------- */
  idbAll().then(function (rows) {
    trips = (rows && rows.length) ? rows : JSON.parse(JSON.stringify(SEED));
    renderAll();
  }).catch(function () { trips = JSON.parse(JSON.stringify(SEED)); renderAll(); });
})();
