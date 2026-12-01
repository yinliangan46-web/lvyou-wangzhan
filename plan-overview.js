/* 路书总览轴：把整趟行程压成一条带子，看节奏、看哪天最累 */
(function () {
  'use strict';

  var body = document.getElementById('plResultBody');
  if (!body) return;

  var COLORS = ['#2c6450', '#2b5b74', '#b8802a', '#6d4f7a', '#8a5a3a', '#3f6b5e'];

  function txt(el) { return el ? el.textContent.trim() : ''; }

  function build() {
    var days = body.querySelectorAll('#plDaysList .pl-day');
    if (!days.length) return;
    var list = [];
    [].forEach.call(days, function (d, i) {
      var head = d.querySelector('.pl-day-head');
      var meta = d.querySelectorAll('.pl-day-meta span');
      list.push({
        i: i,
        no: txt(head && head.querySelector('.pl-day-badge')).replace('Day ', ''),
        city: txt(head && head.querySelector('.pl-day-city')),
        theme: txt(head && head.querySelector('.pl-day-theme')),
        km: parseFloat(txt(meta[0]).replace(/[^\d.]/g, '')) || 0,
        ticket: txt(meta[1])
      });
    });

    var totalKm = list.reduce(function (s, d) { return s + d.km; }, 0);
    var maxKm = Math.max.apply(null, list.map(function (d) { return d.km; })).toFixed(1);

    var cx = 0;
    var nodes = list.map(function (d, i) {
      var color = COLORS[i % COLORS.length];
      var w = Math.max(9, Math.min(26, (d.km / Math.max(totalKm, 1)) * 100));
      var isMove = d.city !== (list[i - 1] && list[i - 1].city);
      return '<button class="po-day" data-i="' + d.i + '" style="--po-c:' + color + ';flex:' + w + '" ' +
        'title="' + d.city + ' · ' + d.theme + ' · ' + d.km + ' km">' +
        '<span class="po-dn">D' + d.no + '</span>' +
        '<span class="po-city">' + (isMove ? '↗ ' : '') + d.city + '</span>' +
        '<span class="po-theme">' + d.theme + '</span>' +
        '<span class="po-km">' + d.km + ' km</span></button>';
    }).join('');

    var el = document.createElement('div');
    el.className = 'po-wrap';
    el.innerHTML =
      '<div class="po-head"><b>整条行程的节奏</b>' +
      '<span>' + list.length + ' 天 · 合计 ' + totalKm.toFixed(0) + ' km · 最重的一天 ' + maxKm + ' km</span></div>' +
      '<div class="po-track">' + nodes + '</div>' +
      '<p class="po-note">带宽按当天里程分配。带 ↗ 的是换城市那天，通常也最挤；点任何一天跳到下面详细时间轴。</p>';
    body.insertBefore(el, body.querySelector('.pl-stats'));

    el.addEventListener('click', function (e) {
      var b = e.target.closest('.po-day');
      if (!b) return;
      var day = body.querySelectorAll('#plDaysList .pl-day')[parseInt(b.getAttribute('data-i'), 10)];
      if (!day) return;
      day.scrollIntoView({ behavior: 'smooth', block: 'center' });
      day.classList.add('po-flash');
      setTimeout(function () { day.classList.remove('po-flash'); }, 1400);
    });
  }

  var obs = new MutationObserver(function () {
    var wrap = body.querySelector('.po-wrap');
    if (wrap) wrap.remove();
    if (body.querySelector('#plDaysList .pl-day')) build();
  });
  obs.observe(body, { childList: true });
  if (body.querySelector('#plDaysList .pl-day')) build();
})();
