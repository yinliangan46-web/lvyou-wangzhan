/* 夜市图鉴 · 分批上屏：先渲染前几省，滚到底再放下一批，避免一次拉上千张远程图 */
(function () {
  'use strict';

  var main = document.getElementById('nmMain');
  if (!main) return;

  var STEP = 3;          // 每次放出几个省
  var groups = [];
  var shown = 0;
  var sentinel = null;
  var io = null;

  function attach() {
    groups = [].slice.call(main.querySelectorAll('.nm-group'));
    if (!groups.length) return;
    groups.forEach(function (g, i) { g.classList.toggle('is-later', i >= STEP); });
    shown = Math.min(STEP, groups.length);
    if (sentinel) sentinel.remove();
    if (io) io.disconnect();
    if (shown >= groups.length) return;

    sentinel = document.createElement('div');
    sentinel.className = 'nm-more';
    sentinel.innerHTML = '<b>已显示 ' + shown + ' / ' + groups.length + ' 个省的' +
      '点位</b><span>继续往下滑，自动加载</span>';
    main.appendChild(sentinel);

    io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      var next = groups.slice(shown, shown + STEP);
      shown += next.length;
      next.forEach(function (g) { g.classList.remove('is-later'); });
      if (shown >= groups.length) { sentinel.remove(); io.disconnect(); }
      else sentinel.innerHTML = '<b>已显示 ' + shown + ' / ' + groups.length + ' 个省份</b><span>继续下滑</span>';
    }, { rootMargin: '600px 0px' });
    io.observe(sentinel);
  }

  var css = ''
    + '.nm-group.is-later{display:none}'
    + '.nm-more{margin:22px auto 6px;max-width:420px;text-align:center;padding:14px 18px;'
    + 'border:1px dashed rgba(0,0,0,.12);border-radius:12px;background:#fff}'
    + '.nm-more b{display:block;font-size:13px;color:#1b2a24}'
    + '.nm-more span{font-size:11.5px;color:#8b918d}';
  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  var t = null;
  var obs = new MutationObserver(function () {
    clearTimeout(t);
    t = setTimeout(attach, 60);
  });
  obs.observe(main, { childList: true });
  attach();
})();
