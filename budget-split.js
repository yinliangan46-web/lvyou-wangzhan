/* MYL 行程 AA 分摊：本地 IndexedDB 记账，往来结算 / 按天账单 / 分类图表 */
(function () {
  var DB_NAME = 'myl-budget-split', STORE = 'expenses';
  var MEMBERS = [
    { id: 'me', name: 'Tracy（你）', short: 'T', color: '#2563eb' },
    { id: 'mia', name: 'Mia', short: 'M', color: '#7c5cd6' },
    { id: 'leo', name: 'Leo', short: 'L', color: '#2f9e6e' },
    { id: 'alex', name: 'Alex', short: 'A', color: '#e0a23a' }
  ];
  var CAT_COLOR = { '住宿': '#2563eb', '餐饮': '#d9534f', '交通': '#2f9e6e', '活动': '#7c5cd6', '购物': '#e0a23a' };
  var CAT_ICO = { '住宿': 'fa-bed', '餐饮': 'fa-utensils', '交通': 'fa-train-subway', '活动': 'fa-ticket', '购物': 'fa-bag-shopping' };

  var SEED = [
    { id: 's1', day: 1, cat: '交通', title: '机场专车 & 地铁通票', payer: 'alex', amount: 96, split: ['me', 'mia', 'leo', 'alex'], settled: false },
    { id: 's2', day: 1, cat: '活动', title: '新英格兰水族馆门票', payer: 'leo', amount: 38, split: ['me', 'mia', 'leo', 'alex'], settled: false },
    { id: 's3', day: 1, cat: '餐饮', title: 'Neptune Oyster 海鲜晚餐', payer: 'mia', amount: 264, split: ['me', 'mia', 'leo', 'alex'], settled: false },
    { id: 's4', day: 1, cat: '住宿', title: '纽伯里波士酒店（3 晚）', payer: 'me', amount: 855, split: ['me', 'mia', 'leo', 'alex'], settled: false },
    { id: 's5', day: 2, cat: '餐饮', title: '蚝屋小馆晚餐', payer: 'me', amount: 192, split: ['me', 'mia', 'leo', 'alex'], settled: false },
    { id: 's6', day: 3, cat: '活动', title: '伊莎贝拉艺术博物馆门票', payer: 'me', amount: 44, split: ['me', 'mia', 'leo', 'alex'], settled: false }
  ];

  var state = { bills: [], filter: '全部' };

  function dbOpen() {
    return new Promise(function (resolve, reject) {
      var req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = function () {
        var db = req.result;
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'id' });
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    });
  }
  function tx(db, mode) { return db.transaction(STORE, mode).objectStore(STORE); }
  function dbAll() {
    return dbOpen().then(function (db) {
      return new Promise(function (resolve, reject) {
        var r = tx(db, 'readonly').getAll();
        r.onsuccess = function () { resolve(r.result || []); };
        r.onerror = function () { reject(r.error); };
      });
    });
  }
  function dbPut(bill) {
    return dbOpen().then(function (db) {
      return new Promise(function (resolve, reject) {
        var r = tx(db, 'readwrite').put(bill);
        r.onsuccess = function () { resolve(); };
        r.onerror = function () { reject(r.error); };
      });
    });
  }
  function dbSeed() {
    return dbAll().then(function (all) {
      if (all.length) return all;
      return Promise.all(SEED.map(dbPut)).then(function () { return SEED; });
    });
  }

  function fmt(n) { return 'USD ' + n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function fmtNum(n) { return n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function member(id) { return MEMBERS.find(function (m) { return m.id === id; }) || MEMBERS[0]; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function calc() {
    var bills = state.bills;
    var settled = bills.every(function (b) { return b.settled; });
    var total = bills.reduce(function (s, b) { return s + (+b.amount || 0); }, 0);
    var net = {}; MEMBERS.forEach(function (m) { net[m.id] = 0; });
    var byCat = {}, byDay = {};
    bills.forEach(function (b) {
      var split = b.split && b.split.length ? b.split : MEMBERS.map(function (m) { return m.id; });
      var share = (+b.amount || 0) / split.length;
      net[b.payer] = (net[b.payer] || 0) + (+b.amount || 0);
      split.forEach(function (sid) { net[sid] = (net[sid] || 0) - share; });
      byCat[b.cat] = (byCat[b.cat] || 0) + (+b.amount || 0);
      byDay[b.day] = (byDay[b.day] || 0) + (+b.amount || 0);
    });
    var per = MEMBERS.length ? total / MEMBERS.length : 0;
    return { settled: settled, total: total, net: net, byCat: byCat, byDay: byDay, per: per };
  }

  function renderLeft(c) {
    var el = document.getElementById('bsLeft');
    var total = c.total;
    var rows = MEMBERS.map(function (m) {
      var v = c.net[m.id];
      var cls = v >= 0 ? 'in' : 'out';
      var sign = v >= 0 ? '+' : '-';
      var label = v >= 0 ? '别人欠你' : '你欠对方';
      return '<div class="bs-person">' +
        '<span class="bs-avatar" style="background:' + m.color + '">' + m.short + '</span>' +
        '<div class="pm"><b>' + esc(m.name) + '</b><span>' + label + '</span></div>' +
        '<span class="pv ' + cls + '">' + sign + fmtNum(Math.abs(v)) + '</span></div></div>';
    }).join('');
    el.innerHTML =
      '<h3>往来结算</h3>' +
      '<div class="bs-balance"><div class="bl">行程合计</div><div class="bn">' + fmtNum(total) + '</div><div class="bs-sub">共 ' + MEMBERS.length + ' 人同行 · 人均 ' + fmtNum(c.per) + '</div></div>' +
      '<div class="bs-people">' + rows + '</div>' +
      '<button class="bs-settle" id="bsSettle" ' + (c.settled ? 'disabled' : '') + '><i class="fas fa-check"></i> ' + (c.settled ? '已全部结清' : '标记为已结清') + '</button>';
    var settle = document.getElementById('bsSettle');
    if (settle && !c.settled) settle.addEventListener('click', function () {
      state.bills.forEach(function (b) { b.settled = true; });
      Promise.all(state.bills.map(dbPut)).then(render);
    });
  }

  function renderMid(c) {
    var el = document.getElementById('bsMid');
    var cats = ['全部', '住宿', '餐饮', '交通', '活动', '购物'];
    var tabs = cats.map(function (cat) {
      return '<button data-cat="' + cat + '" class="' + (state.filter === cat ? 'on' : '') + '">' + cat + '</button>';
    }).join('');
    var bills = state.bills.filter(function (b) { return state.filter === '全部' || b.cat === state.filter; })
      .sort(function (a, b) { return a.day - b.day || a.id < b.id ? -1 : 1; });
    var cards = bills.length ? bills.map(function (b) {
      var payer = member(b.payer);
      var split = b.split && b.split.length ? b.split : MEMBERS.map(function (m) { return m.id; });
      var share = (+b.amount || 0) / split.length;
      var tag = b.settled ? '<span class="bs-bill-tag tag-done">已结清</span>' : '';
      return '<div class="bs-bill">' +
        '<div class="bs-bill-top">' +
          '<span class="bs-bill-ico"><i class="fas ' + (CAT_ICO[b.cat] || 'fa-receipt') + '"></i></span>' +
          '<div class="bs-bill-main"><b>' + esc(b.title) + tag + '</b><div class="meta">第 ' + b.day + ' 天 · ' + esc(b.cat) + ' · 付款人：' + esc(payer.name) + '</div></div>' +
          '<div class="bs-bill-amt"><div class="a">' + fmtNum(b.amount) + '</div><div class="s">USD</div></div>' +
        '</div>' +
        '<div class="bs-bill-row"><span>每人分摊</span><span class="you">' + fmtNum(share) + ' / 人 · ' + split.length + ' 人均摊</span></div>' +
      '</div>';
    }).join('') : '<div class="bs-bill" style="color:var(--bs-muted);text-align:center">这个分类下还没有账单。</div>';
    el.innerHTML = '<h3>按天账单</h3><div class="bs-tabs">' + tabs + '</div><div class="bs-bills">' + cards + '</div>';
    Array.prototype.forEach.call(el.querySelectorAll('.bs-tabs button'), function (btn) {
      btn.addEventListener('click', function () { state.filter = btn.dataset.cat; render(); });
    });
  }

  function renderRight(c) {
    var el = document.getElementById('bsRight');
    var cats = Object.keys(CAT_COLOR).filter(function (k) { return c.byCat[k]; });
    var total = c.total || 1;
    // 环形
    var acc = 0, stops = [];
    cats.forEach(function (cat) {
      var val = c.byCat[cat];
      var from = acc / total * 100, to = (acc + val) / total * 100;
      stops.push(CAT_COLOR[cat] + ' ' + from.toFixed(2) + '% ' + to.toFixed(2) + '%');
      acc += val;
    });
    var donut = cats.length
      ? '<div class="bs-donut" style="background:conic-gradient(' + stops.join(',') + ')"><div class="d-num"><div><b>' + fmtNum(c.total) + '</b><span>合计</span></div></div></div>'
      : '<div class="bs-donut" style="background:var(--bs-line)"><div class="d-num"><div><b>0</b><span>合计</span></div></div></div>';
    var legend = cats.map(function (cat) {
      var pct = (c.byCat[cat] / total * 100).toFixed(0);
      return '<div class="bs-lg"><i style="background:' + CAT_COLOR[cat] + '"></i>' + esc(cat) + '<span class="v">' + pct + '%</span></div>';
    }).join('');
    var maxDay = Math.max.apply(null, Object.keys(c.byDay).map(function (k) { return c.byDay[k]; }).concat([1]));
    var days = [1, 2, 3].map(function (d) {
      var v = c.byDay[d] || 0;
      var w = (v / maxDay * 100).toFixed(1);
      return '<div class="bs-day-row"><div class="dh"><span class="dt">第 ' + d + ' 天</span><span class="dv">' + fmtNum(v) + '</span></div><div class="bs-day-track"><div class="bs-day-fill" style="width:' + w + '%"></div></div></div>';
    }).join('');
    el.innerHTML =
      '<h3>分类占比</h3>' +
      '<div class="bs-chart-wrap">' + donut + '<div class="bs-legend">' + legend + '</div></div>' +
      '<h3 style="margin-top:6px">按天支出</h3><div class="bs-days">' + days + '</div>' +
      '<div class="bs-per"><span>人均分摊</span><b>' + fmtNum(c.per) + '</b></div>';
  }

  function render() {
    var c = calc();
    renderLeft(c); renderMid(c); renderRight(c);
  }

  function initPayer() {
    var sel = document.getElementById('bsPayer');
    if (!sel || sel.options.length) return;
    MEMBERS.forEach(function (m) {
      var o = document.createElement('option');
      o.value = m.id; o.textContent = m.name;
      sel.appendChild(o);
    });
  }

  function addBill() {
    var title = document.getElementById('bsTitle').value.trim();
    var amount = parseFloat(document.getElementById('bsAmount').value);
    var cat = document.getElementById('bsCat').value;
    var payer = document.getElementById('bsPayer').value;
    var day = parseInt(document.getElementById('bsDay').value, 10);
    if (!title || !(amount > 0)) { alert('填好事项和金额再记账。'); return; }
    var bill = {
      id: 'b' + Date.now(), day: day, cat: cat, title: title,
      payer: payer, amount: amount, split: MEMBERS.map(function (m) { return m.id; }), settled: false
    };
    dbPut(bill).then(function () {
      state.bills.push(bill);
      document.getElementById('bsTitle').value = '';
      document.getElementById('bsAmount').value = '';
      render();
    });
  }

  function boot() {
    initPayer();
    var addBtn = document.getElementById('bsAddBtn');
    if (addBtn) addBtn.addEventListener('click', addBill);
    dbSeed().then(function (all) { state.bills = all; render(); })
      .catch(function () { state.bills = SEED; render(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
