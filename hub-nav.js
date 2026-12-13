/* MYL 公共 Hub 顶栏：注入统一导航 + 实时时钟 + 移动抽屉，串联全站 */
(function () {
  'use strict';
  var NAV = [
    { href: 'index.html', label: '首页' },
    { href: 'trips.html', label: '行程' },
    { href: 'planner-board.html', label: '规划台' },
    { href: 'album.html', label: '拾迹集册' },
    { href: 'stamps.html', label: '打卡' },
    { href: 'budget.html', label: '开支' },
    { href: 'library.html', label: '图书馆' },
    { href: 'news.html', label: '资讯台' },
    { href: 'tools.html', label: '工具箱' },
    { href: 'discover.html', label: '发现' },
    { href: 'account.html', label: '账号' }
  ];
  var here = location.pathname.split('/').pop() || 'index.html';

  /* 娄底兜底坐标（用户所在地） */
  var FALLBACK = { lat: 27.7006, lon: 112.0077, name: '娄底' };

  /* WMO weather_code → { 文案, FA 图标 } */
  var WMO = {
    0:  ['晴', 'fa-sun'], 1: ['大部晴朗', 'fa-cloud-sun'], 2: ['多云', 'fa-cloud-sun'],
    3: ['阴', 'fa-cloud'], 45: ['雾', 'fa-smog'], 48: ['雾凇', 'fa-smog'],
    51: ['毛毛雨', 'fa-cloud-rain'], 53: ['毛毛雨', 'fa-cloud-rain'], 55: ['毛毛雨', 'fa-cloud-rain'],
    56: ['冻雨', 'fa-cloud-rain'], 57: ['冻雨', 'fa-cloud-rain'],
    61: ['小雨', 'fa-cloud-rain'], 63: ['中雨', 'fa-cloud-rain'], 65: ['大雨', 'fa-cloud-rain'],
    66: ['冻雨', 'fa-cloud-rain'], 67: ['冻雨', 'fa-cloud-rain'],
    71: ['小雪', 'fa-snowflake'], 73: ['中雪', 'fa-snowflake'], 75: ['大雪', 'fa-snowflake'],
    77: ['雪粒', 'fa-snowflake'], 80: ['阵雨', 'fa-cloud-rain'], 81: ['阵雨', 'fa-cloud-rain'],
    82: ['强阵雨', 'fa-cloud-rain'], 85: ['阵雪', 'fa-snowflake'], 86: ['阵雪', 'fa-snowflake'],
    95: ['雷雨', 'fa-bolt'], 96: ['雷雨冰雹', 'fa-bolt'], 99: ['雷雨冰雹', 'fa-bolt']
  };

  function renderWeather(w) {
    var box = document.getElementById('hubWeather');
    var icon = document.getElementById('hubWeatherIcon');
    var text = document.getElementById('hubWeatherText');
    if (!box || !icon || !text) return;
    var code = WMO[w.code] || ['晴', 'fa-sun'];
    icon.className = 'fas ' + code[1];
    text.textContent = code[0] + ' · ' + Math.round(w.temp) + '°C';
    box.hidden = false;
    box.title = (w.name || '本地天气') + ' · ' + code[0] + ' · 风速 ' + Math.round(w.wind) + ' km/h';
  }

  function fetchWeather(lat, lon, name) {
    var url = 'https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lon +
      '&current=temperature_2m,weather_code,wind_speed_10m&timezone=Asia%2FShanghai';
    return fetch(url, { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) {
        var c = d.current || {};
        renderWeather({ code: c.weather_code, temp: c.temperature_2m, wind: c.wind_speed_10m, name: name });
      })
      .catch(function () { /* 保留默认占位 */ });
  }

  function refreshWeather() {
    if (!navigator.geolocation) { fetchWeather(FALLBACK.lat, FALLBACK.lon, FALLBACK.name); return; }
    var timer = window.setTimeout(function () { fetchWeather(FALLBACK.lat, FALLBACK.lon, FALLBACK.name); }, 1500);
    navigator.geolocation.getCurrentPosition(
      function (pos) {
        window.clearTimeout(timer);
        fetchWeather(pos.coords.latitude, pos.coords.longitude, '当前位置');
      },
      function () { window.clearTimeout(timer); fetchWeather(FALLBACK.lat, FALLBACK.lon, FALLBACK.name); },
      { timeout: 1500, maximumAge: 600000 }
    );
  }

  function link(a) {
    var on = a.href === here ? ' on' : '';
    return '<a href="' + a.href + '" class="' + on.trim() + '">' + a.label + '</a>';
  }

  var bar = document.createElement('header');
  bar.className = 'hub-nav';
  var star = '<svg viewBox="0 0 24 24" fill="none" width="20" height="20"><defs><linearGradient id="nav-brand-sea" x2="1" y2="1"><stop stop-color="#e5c17b"/><stop offset=".53" stop-color="#c89b48"/><stop offset="1" stop-color="#f8e3b0"/></linearGradient></defs><path fill="url(#nav-brand-sea)" d="M12 1.4c1.95 7.05 3.55 8.65 10.6 10.6-7.05 1.95-8.65 3.55-10.6 10.6C10.05 15.55 8.45 13.95 1.4 12 8.45 10.05 10.05 8.45 12 1.4Z"/></svg>';
  bar.innerHTML =
    '<div class="hub-nav__in">' +
      '<a href="index.html" class="hub-nav__logo">' + star + '<span>MYL</span></a>' +
      '<nav class="hub-nav__links">' + NAV.map(link).join('') + '</nav>' +
      '<div class="hub-nav__right">' +
        '<div class="hub-nav__weather" id="hubWeather" hidden><i id="hubWeatherIcon" class="fas fa-sun"></i><span id="hubWeatherText">天气</span></div>' +
        '<div class="hub-nav__clock"><span class="t" id="hubClock">--:--:--</span><span class="d" id="hubDate"></span></div>' +
      '</div>' +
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
  refreshWeather();
  setInterval(refreshWeather, 10 * 60 * 1000);
})();
