/* 全站 AI 定制入口条：导览页读完就能直接排行程 */
(function () {
  'use strict';

  if (window.__AI_STRIP__) return;
  window.__AI_STRIP__ = true;

  var q = new URLSearchParams(location.search);
  var city = (q.get('name') || '').trim();
  var parkId = (q.get('id') || q.get('park') || '').trim();

  var parkName = '';
  if (parkId && window.NPARKS) {
    (window.NPARKS || []).forEach(function (p) { if (p.id === parkId) parkName = p.name; });
  }

  var path = location.pathname.split('/').pop();

  var head, sub, cta;
  if (path === 'city-guide.html' && city) {
    head = '把 ' + city + ' 排成走得完的几天';
    sub = '上面看完景点，这里直接落到时间表：哪天去哪、几点到、中午在哪吃、晚上住哪片，按你的天数和人数算。';
    cta = 'index.html?city=' + encodeURIComponent(city) + '&days=3#planner';
  } else if (path === 'npark-guide.html' && parkName) {
    head = '把 ' + parkName + ' 排进你的假';
    sub = '园子大、点位散，光看线路容易高估体力。让 AI 按天数替你压成能走完的一条，含进出交通时间。';
    cta = 'index.html#planner';
  } else if (path === 'park-spots.html' || path === 'monthly.html') {
    head = '看完这些，下一步是定几天';
    sub = '图鉴和月份只解决"看什么、什么时候"。真正要出发，还得有人把它压成日程表——几天、哪天去哪、住哪。';
    cta = 'index.html#planner';
  } else if (path === 'compare.html') {
    head = '比完了，就让 AI 选一条';
    sub = '对比矩阵给的是分数，行程给的是取舍。把你在意的维度告诉它，直接出两条候选路线。';
    cta = 'index.html#planner';
  } else if (path === 'night-market.html') {
    head = '夜食点位串成一条夜路';
    sub = '几百处点位不可能一晚上走完。按城市和营业时段筛，让 AI 排一条不折返的夜食线。';
    cta = 'index.html#planner';
  } else {
    head = '还没定？让 AI 先给一条';
    sub = '告诉它天数、人数、想避开什么，它按季节和距离给一条能走的，不是一堆列表。';
    cta = 'index.html#planner';
  }

  var css = ''
    + '.ais-wrap{background:#0e1a16;color:#fff;padding:34px 0}'
    + '.ais-in{width:min(1180px,92vw);margin:0 auto;display:flex;align-items:center;gap:22px;flex-wrap:wrap}'
    + '.ais-txt{flex:1 1 420px;min-width:260px}'
    + '.ais-k{font-size:10.5px;letter-spacing:.22em;color:#c9a063;margin:0 0 8px}'
    + '.ais-h{font-size:clamp(18px,2.4vw,25px);font-weight:600;margin:0 0 8px;line-height:1.35}'
    + '.ais-s{font-size:12.5px;line-height:1.9;color:rgba(255,255,255,.57);margin:0;max-width:620px}'
    + '.ais-btns{display:flex;gap:10px;flex-wrap:wrap}'
    + '.ais-b{display:inline-flex;align-items:center;gap:7px;font-size:13px;font-weight:600;text-decoration:none;padding:11px 18px;border-radius:999px;background:#c9a063;color:#12202a;transition:.2s}'
    + '.ais-b:hover{background:#e0b878}'
    + '.ais-b.is-ghost{background:transparent;color:#fff;border:1px solid rgba(255,255,255,.28);font-weight:500}'
    + '.ais-b.is-ghost:hover{border-color:rgba(201,160,99,.7);color:#c9a063}'
    + '@media(max-width:720px){.ais-wrap{padding:26px 0}.ais-btns{width:100%}.ais-b{flex:1;justify-content:center;padding:11px 12px;font-size:12.5px}}';

  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  var el = document.createElement('section');
  el.className = 'ais-wrap';
  el.innerHTML =
    '<div class="ais-in">' +
      '<div class="ais-txt"><p class="ais-k">AI PLANNER</p>' +
        '<h2 class="ais-h">' + head + '</h2>' +
        '<p class="ais-s">' + sub + '</p></div>' +
      '<div class="ais-btns">' +
        '<a class="ais-b" href="' + cta + '"><i class="fas fa-wand-magic-sparkles"></i>AI 直接排一条</a>' +
        '<a class="ais-b is-ghost" href="planner-chat.html"><i class="fas fa-comments"></i>对话式改行程</a>' +
      '</div>' +
    '</div>';

  function mount() {
    var f = document.querySelector('footer') || document.querySelector('.cg-foot') || document.querySelector('body > .footer');
    if (f && f.parentNode) f.parentNode.insertBefore(el, f);
    else document.body.appendChild(el);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
