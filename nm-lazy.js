/* 夜市图鉴 · 分批上屏：先放前几省，滚到底自动续，按钮也可点；不因自身插入而重排 */
(function () {
  'use strict';

  var main = document.getElementById('nmMain');
  if (!main) return;

  var STEP = 4;
  var groups = [];
  var shown = 0;
  var btn = null;
  var tick = 0;

  var css = ''
    + '.nm-group.is-later{display:none}'
    + '.nm-more{display:block;width:100%;max-width:420px;margin:22px auto 6px;padding:14px 18px;'
    + 'border:1px dashed rgba(0,0,0,.14);border-radius:12px;background:#fff;cursor:pointer;'
    + 'font:inherit;text-align:center;line-height:1.5}'
    + '.nm-more b{display:block;font-size:13px;color:#1b2a24;font-weight:600}'
    + '.nm-more span{font-size:11.5px;color:#8b918d}';
  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  function label() {
    if (!btn) return;
    btn.innerHTML = '<b>已显示 ' + shown + ' / ' + groups.length + ' 个省份的点位</b>' +
      '<span>继续往下滑自动加载，或点这里再来一批</span>';
  }

  function show(n) {
    if (!groups.length) return;
    shown = Math.min(shown + n, groups.length);
    for (var i = 0; i < shown; i++) groups[i].classList.remove('is-later');
    if (shown >= groups.length) {
      if (btn) { btn.remove(); btn = null; }
      return;
    }
    label();
  }

  function mkBtn() {
    if (btn) btn.remove();
    btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'nm-more';
    btn.addEventListener('click', function () { show(STEP); });
    main.appendChild(btn);
    label();
  }

  function reset(all) {
    groups = [].slice.call(main.querySelectorAll('.nm-group'));
    if (!groups.length) { if (btn) { btn.remove(); btn = null; } return; }
    if (all) {
      groups.forEach(function (g) { g.classList.remove('is-later'); });
      shown = groups.length;
      if (btn) { btn.remove(); btn = null; }
      return;
    }
    groups.forEach(function (g, i) { g.classList.toggle('is-later', i >= STEP); });
    shown = Math.min(STEP, groups.length);
    if (shown < groups.length) mkBtn();
    else if (btn) { btn.remove(); btn = null; }
  }

  /* 滚动接近按钮时自动续一批，节流 80ms */
  window.addEventListener('scroll', function () {
    if (!btn) return;
    var now = Date.now();
    if (now - tick < 80) return;
    tick = now;
    var r = btn.getBoundingClientRect();
    if (r.top < window.innerHeight + 500) show(STEP);
  }, { passive: true });

  window.nmLazy = { reset: reset };

  /* 首屏：等夜市脚本把分组铺好再分批（最多等 1.2s） */
  var tries = 0;
  (function boot() {
    if (main.querySelectorAll('.nm-group').length) { reset(false); return; }
    if (tries++ > 12) return;
    setTimeout(boot, 100);
  })();
})();
