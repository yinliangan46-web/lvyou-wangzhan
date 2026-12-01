/* 统一页脚导航：把全站收进三行链接，避免每个页脚各写一套 */
(function () {
  'use strict';
  if (window.__SITE_FOOT__) return;
  window.__SITE_FOOT__ = true;

  var ROWS = [
    { k: '逛', items: [
      ['城市旅行百科', 'city-guide.html'], ['省级旅游地', 'index.html#provinces'],
      ['环线百科', 'loop-guide.html'], ['主题线路', 'themes.html'], ['夜市图鉴', 'night-market.html']
    ] },
    { k: '看', items: [
      ['国家公园', 'npark-guide.html'], ['看点图鉴', 'park-spots.html'],
      ['几月去哪', 'monthly.html'], ['全站地图', 'atlas.html'], ['景点/夜食详情', 'spot-detail.html']
    ] },
    { k: '用', items: [
      ['AI 定制', 'index.html#planner'], ['对话路书', 'planner-chat.html'],
      ['目的地对比', 'compare.html'], ['花费拆解', 'budget.html'],
      ['智能工具', 'tools.html'], ['旅行工作室', 'workbench.html']
    ] },
    { k: '记', items: [
      ['拾迹集册', 'album.html'], ['打卡印记', 'stamps.html'],
      ['分享中心', 'share.html'], ['发现 MYL', 'discover.html'], ['站点地图', 'sitemap.txt']
    ] }
  ];

  var css = ''
    + '.sf{padding:22px 0 8px;border-top:1px solid rgba(0,0,0,.08);margin-top:22px}'
    + '.sf-row{display:flex;gap:10px;align-items:baseline;flex-wrap:wrap;margin-bottom:7px}'
    + '.sf-k{flex:0 0 auto;font-size:10px;letter-spacing:.2em;color:#b3a074;font-weight:600;width:16px}'
    + '.sf-row a{font-size:11.5px;color:#8b918d;text-decoration:none;padding:2px 0}'
    + '.sf-row a:hover{color:#2c6450}'
    + '.sf-row a::after{content:"·";margin-left:10px;color:#d5d9d6}'
    + '.sf-row a:last-child::after{content:""}';

  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  function mount() {
    var f = document.querySelector('footer') || document.querySelector('.cg-foot') || document.querySelector('.at-footer');
    if (!f) return;
    var box = document.createElement('div');
    box.className = 'sf';
    box.innerHTML = ROWS.map(function (r) {
      return '<div class="sf-row"><span class="sf-k">' + r.k + '</span>' +
        r.items.map(function (i) { return '<a href="' + i[1] + '">' + i[0] + '</a>'; }).join('') + '</div>';
    }).join('');
    f.appendChild(box);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
