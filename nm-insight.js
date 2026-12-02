/* 夜市图鉴 · 省份密度榜（从已渲染的分组直接统计，不另建数据） */
(function () {
  'use strict';

  var main = document.getElementById('nmMain');
  if (!main) return;

  var css = ''
    + '.nmr{margin:0 0 18px;padding:14px 16px;border:1px solid rgba(0,0,0,.07);border-radius:14px;background:#fff}'
    + '.nmr-h{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin-bottom:12px}'
    + '.nmr-h b{font-size:13.5px;color:#1b2a24}'
    + '.nmr-h span{font-size:11.5px;color:#8b918d}'
    + '.nmr-bars{display:grid;grid-template-columns:minmax(64px,auto) 1fr auto;gap:5px 10px;align-items:center}'
    + '.nmr-n{font-size:11.5px;color:#4a554f;white-space:nowrap}'
    + '.nmr-b{height:6px;border-radius:3px;background:linear-gradient(90deg,#d79a34,#b8802a)}'
    + '.nmr-v{font-size:11px;color:#a0a6a2;font-variant-numeric:tabular-nums}'
    + '.nmr-note{margin:10px 0 0;font-size:11px;color:#9aa19c;line-height:1.7}';

  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  var obs = null, timer = null, sig = '';

  function build() {
    if (obs) obs.disconnect();   /* 断开自己，避免删插卡片触发自己形成死循环 */
    try { buildInner(); }
    finally { if (obs) obs.observe(main, { childList: true }); }
  }

  function buildInner() {
    var rows = [];
    /* 优先用夜市脚本给出的全量分组，避免只统计到已上屏的那几省 */
    if (window.__NM_GROUPS) {
      Object.keys(window.__NM_GROUPS).forEach(function (k) {
        rows.push({ n: k, c: window.__NM_GROUPS[k].length });
      });
    } else {
      var groups = main.querySelectorAll('.nm-group');
      if (!groups.length) return;
      [].forEach.call(groups, function (g) {
        var name = g.querySelector('.nm-group-head h2');
        var cnt = g.querySelectorAll('.nm-card').length;
        if (name && cnt) rows.push({ n: name.textContent.trim(), c: cnt });
      });
    }
    if (!rows.length) return;
    rows.sort(function (a, b) { return b.c - a.c; });
    var top = rows.slice(0, 10);
    var max = top[0] ? top[0].c : 1;
    var total = rows.reduce(function (s, r) { return s + r.c; }, 0);

    var el = document.createElement('section');
    el.className = 'nmr';
    el.innerHTML =
      '<div class="nmr-h"><b>点位密度：哪几个省的夜市最密</b><span>当前筛选下 ' + total + ' 处 · ' + rows.length + ' 个省级单位</span></div>' +
      '<div class="nmr-bars">' + top.map(function (r) {
        return '<span class="nmr-n">' + r.n + '</span>' +
          '<i class="nmr-b" style="width:' + (r.c / max * 100) + '%"></i>' +
          '<span class="nmr-v">' + r.c + '</span>';
      }).join('') + '</div>' +
      '<p class="nmr-note">统计跟着上面的省份筛选和搜索词走，筛完自动重算；密度高只说明收得多，不代表每家都好。</p>';

    if (sig === el.innerHTML) return;
    sig = el.innerHTML;
    var old = main.querySelector('.nmr');
    if (old) old.remove();
    main.insertBefore(el, main.firstChild);
  }

  obs = new MutationObserver(function () {
    if (timer) clearTimeout(timer);
    timer = setTimeout(function () { timer = null; build(); }, 120);
  });
  obs.observe(main, { childList: true });
  build();
})();
