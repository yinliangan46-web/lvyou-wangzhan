/* MYL 公共 Hub 顶栏：注入统一导航 + 实时时钟 + 移动抽屉，串联全站 */
(function () {
  'use strict';
  var NAV = [
    { href: 'index.html', label: '首页' },
    { href: 'album.html', label: '拾迹集册' },
    { href: 'library.html', label: '图书馆' },
    { href: 'news.html', label: '资讯台' },
    { href: 'tools.html', label: '工具箱' },
    { href: 'discover.html', label: '发现' },
    { href: 'account.html', label: '账号' }
  ];
  var here = location.pathname.split('/').pop() || 'index.html';

  function link(a) {
    var on = a.href === here ? ' on' : '';
    return '<a href="' + a.href + '" class="' + on.trim() + '">' + a.label + '</a>';
  }

  var bar = document.createElement('header');
  bar.className = 'hub-nav';
  bar.innerHTML =
    '<div class="hub-nav__in">' +
      '<a href="index.html" class="hub-nav__logo"><i class="fas fa-compass"></i><span>MYL</span></a>' +
      '<nav class="hub-nav__links">' + NAV.map(link).join('') + '</nav>' +
      '<div class="hub-nav__clock"><span class="t" id="hubClock">--:--:--</span><span class="d" id="hubDate"></span></div>' +
      '<button class="hub-nav__burger" id="hubBurger" aria-label="菜单"><i class="fas fa-bars"></i></button>' +
    '</div>' +
    '<div class="hub-nav__drawer" id="hubDrawer">' + NAV.map(link).join('') + '</div>';

  /* 隐藏页面原有标准顶栏（含 nav-links / .nav 的 header）；定制 hero 顶栏保留 */
  Array.prototype.forEach.call(document.querySelectorAll('header'), function (h) {
    if (h.querySelector('.nav-links') || h.classList.contains('nav')) { h.style.display = 'none'; }
  });

  document.body.insertBefore(bar, document.body.firstChild);

  var drawer = document.getElementById('hubDrawer');
  var burger = document.getElementById('hubBurger');
  burger.addEventListener('click', function () { drawer.classList.toggle('on'); });

  function pad(x) { return String(x).padStart(2, '0'); }
  function tick() {
    var n = new Date();
    var t = document.getElementById('hubClock');
    var d = document.getElementById('hubDate');
    if (t) t.textContent = pad(n.getHours()) + ':' + pad(n.getMinutes()) + ':' + pad(n.getSeconds());
    if (d) d.textContent = n.getFullYear() + '-' + pad(n.getMonth() + 1) + '-' + pad(n.getDate());
  }
  tick();
  setInterval(tick, 1000);
})();
