/* Personal Hub 桌面层：世界时钟 / 壁纸切换 / 卡片拖拽（位置存本机） */
(function () {
  'use strict';

  var desk = document.getElementById('dhDesk');
  if (!desk) return;

  var MOBILE = window.matchMedia('(max-width: 620px)').matches;
  var POS_KEY = 'myl-dh-pos';
  var WALL_KEY = 'myl-dh-wall';
  var WALL_CUSTOM_KEY = 'myl-dh-wall-custom';

  function load(k, dft) {
    try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? dft : v; }
    catch (e) { return dft; }
  }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  /* ---------- 时钟 ---------- */
  var WEEK = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  var elTime = document.getElementById('dhClockTime');
  var elDate = document.getElementById('dhClockDate');
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function tick() {
    var d = new Date();
    if (elTime) elTime.textContent = pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
    if (elDate) elDate.textContent = d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日 · ' + WEEK[d.getDay()];
  }
  tick(); setInterval(tick, 1000);

  /* ---------- 壁纸 ---------- */
  var WALLS = [
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&q=80',
    'https://images.unsplash.com/photo-1469847096131-958d60ad7e96?w=1600&q=80',
    'https://images.unsplash.com/photo-1519508393991-053af2a763f1?w=1600&q=80',
    'https://images.unsplash.com/photo-1509316641137-38762c639465?w=1600&q=80'
  ];
  var wall = document.getElementById('dhWall');
  var wallOpts = document.querySelectorAll('.dh-wall-opt');
  function applyWallUrl(url) {
    if (wall) wall.style.backgroundImage = url ? 'url("' + url + '")' : '';
  }
  function applyWall(i) {
    applyWallUrl(WALLS[i]);
    wallOpts.forEach(function (o, k) { o.classList.toggle('on', k === i); });
  }
  var wallIdx = Math.max(0, Math.min(load(WALL_KEY, 0), WALLS.length - 1));
  var customWall = load(WALL_CUSTOM_KEY, '');
  if (customWall) { applyWallUrl(customWall); wallOpts.forEach(function (o) { o.classList.remove('on'); }); }
  else applyWall(wallIdx);
  wallOpts.forEach(function (o, k) {
    o.addEventListener('click', function () {
      wallIdx = k; applyWall(k); save(WALL_KEY, k); save(WALL_CUSTOM_KEY, '');
    });
  });

  /* 供集册/摄影馆一键把照片设为首页背景（写本机，下次进首页生效） */
  window.MYLSetWallpaper = function (url) {
    save(WALL_CUSTOM_KEY, url || '');
    if (customWall !== undefined) applyWallUrl(url);
  };

  /* ---------- 卡片拖拽（仅 PC，位置持久化） ---------- */
  if (MOBILE) return;
  var saved = load(POS_KEY, {});

  function setPos(card, x, y) {
    card.style.position = 'absolute';
    card.style.left = x + 'px';
    card.style.top = y + 'px';
  }

  var cards = desk.querySelectorAll('.dh-card');
  cards.forEach(function (card) {
    var id = card.getAttribute('data-id');
    if (id && saved[id]) {
      setPos(card, saved[id].x, saved[id].y);
    }

    card.addEventListener('pointerdown', function (e) {
      if (e.target.closest('a, button, input, .dh-wall-opt')) return;
      var r = card.getBoundingClientRect();
      var dr = desk.getBoundingClientRect();
      var offX = e.clientX - r.left, offY = e.clientY - r.top;
      var x = r.left - dr.left, y = r.top - dr.top;
      setPos(card, x, y);
      card.classList.add('dragging');
      try { card.setPointerCapture(e.pointerId); } catch (err) {}

      function move(ev) {
        x = Math.max(0, ev.clientX - dr.left - offX);
        y = Math.max(0, ev.clientY - dr.top - offY);
        card.style.left = x + 'px';
        card.style.top = y + 'px';
      }
      function up() {
        card.classList.remove('dragging');
        if (id) { saved[id] = { x: Math.round(x), y: Math.round(y) }; save(POS_KEY, saved); }
        card.removeEventListener('pointermove', move);
        card.removeEventListener('pointerup', up);
        card.removeEventListener('pointercancel', up);
      }
      card.addEventListener('pointermove', move);
      card.addEventListener('pointerup', up);
      card.addEventListener('pointercancel', up);
    });
  });
})();
