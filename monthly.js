/* 时节矩阵 monthly v1 */
(function () {
  'use strict';

  var PARKS = window.NPARKS || [];
  var SPOTS = window.NPARK_SPOTS || [];
  var NOW = new Date();
  var curMonth = NOW.getMonth() + 1; // 1-12，按用户本地时间
  var selMonth = curMonth;

  var MN = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];

  /* 把 "6–10月" / "11–次年4月" / "9–11月 / 3–5月" / "6–9月 / 冬季极光季" 解析成月份集合 */
  function parseSeason(str) {
    var best = {}, ok = {};
    if (!str) return { best: best, ok: ok };
    String(str).split('/').forEach(function (seg) {
      seg = seg.trim();
      if (!seg) return;
      if (/极光|冬季/.test(seg) && !/\d/.test(seg)) {
        [12, 1, 2].forEach(function (m) { best[m] = 1; });
        return;
      }
      var re = /(\d{1,2})\s*(?:月)?\s*(?:[–\-—~至]\s*(?:次年)?\s*(\d{1,2}))?\s*(?:月)?/g;
      var m;
      while ((m = re.exec(seg))) {
        var a = parseInt(m[1], 10);
        var b = m[2] ? parseInt(m[2], 10) : a;
        if (a < 1 || a > 12) continue;
        if (b < 1 || b > 12) b = a;
        var span = (b >= a) ? (b - a) : (12 - a + b);
        if (span > 11) span = 5;
        for (var i = 0; i <= span; i++) {
          var mm = ((a - 1 + i) % 12) + 1;
          best[mm] = 1;
        }
      }
    });
    return { best: best, ok: ok };
  }

  var rows = PARKS.map(function (p) {
    var s = parseSeason(p.bestSeason);
    return { p: p, best: s.best };
  });

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function parkImg(id) { return 'images/parks/' + encodeURIComponent(id) + '.jpg'; }

  function renderMonths() {
    document.getElementById('moMonths').innerHTML = MN.map(function (n, i) {
      var m = i + 1;
      return '<button class="mo-m' + (m === selMonth ? ' on' : '') + '" data-m="' + m + '">' + n + '</button>';
    }).join('');
  }

  function inSeason(m) {
    return rows.filter(function (r) { return r.best[m]; });
  }

  function renderStat() {
    var list = inSeason(selMonth);
    var spots = SPOTS.filter(function (s) { return list.some(function (r) { return r.p.id === s.park; }); });
    document.getElementById('moStat').innerHTML =
      '<div><b>' + list.length + '</b>座公园在季</div>' +
      '<div><b>' + spots.length + '</b>条看点可看</div>' +
      '<div><b>' + (selMonth === curMonth ? '本月' : MN[selMonth - 1]) + '</b>当前档期</div>';
  }

  function renderCards() {
    var list = inSeason(selMonth);
    document.getElementById('moTitle').textContent = MN[selMonth - 1] + ' 在季的 ' + list.length + ' 座公园';
    var html = list.map(function (r) {
      var p = r.p;
      var firstSpot = SPOTS.filter(function (s) { return s.park === p.id; })[0];
      var outs = SPOTS.filter(function (s) { return s.park === p.id; });
      return '<a class="mo-card" href="npark-guide.html?id=' + encodeURIComponent(p.id) + '">' +
        '<div class="mo-thumb"><img loading="lazy" src="' + parkImg(p.id) + '" alt="' + esc(p.name) + '" ' +
          'onerror="this.style.display=\'none\'">' +
          '<span class="mo-flag">' + esc(p.country || '') + '</span></div>' +
        '<div class="mo-cbody">' +
          '<h3>' + esc(p.name) + '</h3>' +
          '<div class="mo-cmeta">' + esc(p.bestSeason || '') + ' · ' + esc(p.days || '') + '</div>' +
          '<div class="mo-cse">' + esc(p.elevation || '') + '</div>' +
          (firstSpot ? '<div class="mo-cspot"><i class="fas fa-camera-retro"></i>' +
            esc(firstSpot.name) + (outs.length > 1 ? ' 等 ' + outs.length + ' 个看点' : '') + '</div>' : '') +
        '</div></a>';
    }).join('');
    document.getElementById('moCards').innerHTML = html || '<p style="color:var(--ink-400);font-size:13px">这个月没有园区落在它的最佳季，可以看下全表找相邻月份。</p>';
  }

  function renderMatrix() {
    var head = '<thead><tr><th></th>' + MN.map(function (n, i) {
      return '<th class="' + ((i + 1) === selMonth ? 'cur' : '') + '">' + (i + 1) + '</th>';
    }).join('') + '</tr></thead>';

    var body = '<tbody>' + rows.map(function (r) {
      var cells = '';
      for (var m = 1; m <= 12; m++) {
        var lv = r.best[m] ? 'lv2' : 'lv0';
        cells += '<td class="mo-cell ' + lv + (m === selMonth ? ' cur' : '') + '"></td>';
      }
      return '<tr><td class="mo-park"><a href="npark-guide.html?id=' + encodeURIComponent(r.p.id) + '">' +
        '<i class="fas fa-location-dot" style="color:#c9a063;font-size:10px"></i>' + esc(r.p.name) +
        ' <em>' + esc(r.p.bestSeason || '') + '</em></a></td>' + cells + '</tr>';
    }).join('') + '</tbody>';

    document.getElementById('moMatrix').innerHTML = head + body;
  }

  document.getElementById('moMonths').addEventListener('click', function (e) {
    var b = e.target.closest('.mo-m');
    if (!b) return;
    selMonth = parseInt(b.getAttribute('data-m'), 10);
    renderMonths(); renderStat(); renderCards(); renderMatrix();
  });

  window.addEventListener('scroll', function () {
    document.getElementById('moNav').classList.toggle('solid', window.scrollY > 40);
  }, { passive: true });

  renderMonths();
  renderStat();
  renderCards();
  renderMatrix();
})();
