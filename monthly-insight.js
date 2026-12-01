/* 时节矩阵 · 南北半球对照：同一个月份，另一边在过什么季节 */
(function () {
  'use strict';

  var PARKS = window.NPARKS || [];
  var stat = document.getElementById('moStat');
  if (!PARKS.length || !stat) return;

  function parse(str) {
    var best = {};
    if (!str) return best;
    String(str).split('/').forEach(function (seg) {
      seg = seg.trim();
      if (!seg) return;
      if (/极光|冬季/.test(seg) && !/\d/.test(seg)) { [12, 1, 2].forEach(function (m) { best[m] = 1; }); return; }
      var re = /(\d{1,2})\s*(?:月)?\s*(?:[–\-—~至]\s*(?:次年)?\s*(\d{1,2}))?\s*(?:月)?/g, m;
      while ((m = re.exec(seg))) {
        var a = parseInt(m[1], 10), b = m[2] ? parseInt(m[2], 10) : a;
        if (a < 1 || a > 12) continue;
        if (b < 1 || b > 12) b = a;
        var span = b >= a ? b - a : 12 - a + b;
        if (span > 11) span = 5;
        for (var i = 0; i <= span; i++) best[((a - 1 + i) % 12) + 1] = 1;
      }
    });
    return best;
  }

  var rows = PARKS.map(function (p) {
    return { p: p, s: parse(p.bestSeason), south: p.coords ? p.coords[1] < 0 : false };
  });

  var css = ''
    + '.mhi{margin:14px 0 0;display:grid;grid-template-columns:1fr 1fr;gap:10px}'
    + '.mhi-box{border:1px solid rgba(255,255,255,.16);border-radius:12px;padding:12px 14px;background:rgba(255,255,255,.05)}'
    + '.mhi-box b{display:block;font-size:11px;letter-spacing:.18em;color:#c9a063;margin-bottom:7px}'
    + '.mhi-n{font-size:22px;font-weight:600;color:#fff;line-height:1.2}'
    + '.mhi-n em{font-style:normal;font-size:11.5px;color:rgba(255,255,255,.55);margin-left:5px;font-weight:400}'
    + '.mhi-list{margin:6px 0 0;font-size:11.5px;line-height:1.8;color:rgba(255,255,255,.62)}'
    + '@media(max-width:720px){.mhi{grid-template-columns:1fr}}';

  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  var el = document.createElement('div');
  el.className = 'mhi';

  function curMonth() {
    var on = document.querySelector('#moMonths .mo-m.on');
    return on ? parseInt(on.getAttribute('data-m'), 10) : (new Date().getMonth() + 1);
  }

  function render() {
    var m = curMonth();
    var north = rows.filter(function (r) { return !r.south && r.s[m]; });
    var south = rows.filter(function (r) { return r.south && r.s[m]; });
    el.innerHTML =
      '<div class="mhi-box"><b>北半球 · ' + m + ' 月</b>' +
        '<div class="mhi-n">' + north.length + '<em>座在季</em></div>' +
        '<p class="mhi-list">' + (north.slice(0, 4).map(function (r) { return r.p.name.replace(/国家公园$/, ''); }).join(' / ') || '这个月北半球园子都不在最佳季') + '</p></div>' +
      '<div class="mhi-box"><b>南半球 · ' + m + ' 月</b>' +
        '<div class="mhi-n">' + south.length + '<em>座在季</em></div>' +
        '<p class="mhi-list">' + (south.slice(0, 4).map(function (r) { return r.p.name.replace(/国家公园$/, ''); }).join(' / ') || '这个月南半球园子都不在最佳季') + '</p></div>';
  }

  stat.parentNode.insertBefore(el, stat.nextSibling);
  render();

  var months = document.getElementById('moMonths');
  if (months) months.addEventListener('click', function () { setTimeout(render, 0); });
})();
