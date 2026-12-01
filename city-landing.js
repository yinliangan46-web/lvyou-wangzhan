/* 城市旅行百科 · 无参数落地页（真实城市索引） */
(function () {
  'use strict';

  var qs = new URLSearchParams(location.search);
  if (qs.get('name') || qs.get('key') || qs.get('pk') || qs.get('province') || qs.get('ci')) return;
  window.__CG_INDEX__ = true;
  document.body.classList.add('cg-index-mode');

  var CD = window.CITY_DETAIL || {};
  var PROV = window.PROVINCES_ALL || [];

  // 已核实图片错误的城市，索引卡不挂图（宁可空，不挂错图）
  var NO_IMG = { '宿州': 1, '台州': 1, '抚州': 1, '玉林': 1, '宜春': 1 };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var cityTotal = 0;
  PROV.forEach(function (p) { cityTotal += (p.cities || []).length; });

  /* ---------- 顶部 ---------- */
  document.title = '城市旅行百科 · ' + cityTotal + ' 座城市，一页讲完 | MYL 旅行';
  var hero = document.getElementById('cgTop');
  var heroMedia = hero.querySelector('.cg-hero-media');
  var heroInner = hero.querySelector('.cg-hero-inner');
  var foot = hero.querySelector('.cg-hero-foot');
  if (heroMedia) heroMedia.innerHTML = '<img alt="城市天际线" src="images/cities/shanghai.jpg">';
  heroInner.innerHTML =
    '<p class="cg-kicker">CITY ATLAS · 每座城一页</p>' +
    '<h1>' + cityTotal + ' 座城<br><em>想知道哪座，就从这座进</em></h1>' +
    '<p class="cg-sub">已经有 ' + Object.keys(CD).length + ' 座城市拆到景点、美食、交通、住宿、预算和逐日行程；' +
      '其余城市先给省份归属、位置和看点方向。没资料的我们不会编，页面里会直接标出来。</p>' +
    '<div class="cg-hero-facts">' +
      '<div><b>' + cityTotal + '</b><span>座城市有归属</span></div>' +
      '<div><b>314</b><span>张城市实景</span></div>' +
      '<div><b>' + Object.keys(CD).length + '</b><span>座完整拆解</span></div>' +
    '</div>' +
    '<div class="cxi-search"><i class="fas fa-magnifying-glass"></i>' +
      '<input id="cxiQ" type="search" placeholder="打城市名，比如 喀什、景德镇、香格里拉" autocomplete="off">' +
      '<span id="cxiN"></span></div>';
  if (foot) foot.innerHTML = '<span>点一座城，进去看景点和吃法</span><span>↓</span>';

  var links = document.getElementById('cgLinks');
  if (links) {
    links.innerHTML =
      '<a href="workbench.html">工作室</a>' +
      '<a href="atlas.html">全站地图</a>' +
      '<a href="discover.html">发现</a>' +
      '<a href="#cxiAll">按省翻</a>';
  }

  /* ---------- 主体 ---------- */
  var main = document.querySelector('main');
  main.innerHTML =
    '<section class="cg-sec cxi-sec" id="cxiPick"><div class="cg-wrap">' +
      '<div class="cxi-head"><div><p class="cxi-k">完整拆解的 ' + Object.keys(CD).length + ' 座</p>' +
      '<h2>这些城的景点、吃法、交通都写全了</h2></div>' +
      '<p class="cxi-note">按停留天数排的，短的排前面</p></div>' +
      '<div class="cxi-grid" id="cxiGrid"></div>' +
    '</div></section>' +
    '<section class="cg-sec cxi-sec" id="cxiAll"><div class="cg-wrap">' +
      '<div class="cxi-head"><div><p class="cxi-k">全量 · ' + PROV.length + ' 个省级单位</p>' +
      '<h2>想找的那座城不在这里？按省翻</h2></div>' +
      '<p class="cxi-note">点省名展开</p></div>' +
      '<div class="cxi-prov" id="cxiProv"></div>' +
    '</div></section>';

  /* ---------- 卡片 ---------- */
  function cityHref(name) { return 'city-guide.html?name=' + encodeURIComponent(name); }

  var rich = Object.keys(CD).map(function (k) { return CD[k]; }).filter(function (d) { return d && d.name; });
  rich.sort(function (a, b) { return (parseInt(a.days, 10) || 9) - (parseInt(b.days, 10) || 9); });

  var LOCAL_IMG = (function () {
    var m = {};
    PROV.forEach(function (p) {
      (p.cities || []).forEach(function (c) {
        if (c.img && !/text_to_image/.test(c.img) && !NO_IMG[c.name]) m[c.name] = c.img;
      });
    });
    return m;
  })();

  function cardImg(name, raw) {
    if (LOCAL_IMG[name]) return LOCAL_IMG[name];
    var poi = (window.CITY_CARD_IMG || {})[name];
    if (poi) return poi;
    if (raw && !/text_to_image/.test(raw)) return raw;
    return 'images/city-fallback.jpg';
  }

  function cardHTML(d) {
    var img = cardImg(d.name, d.img);
    var tag = (d.tags || [])[0] || '';
    var sub = [d.country && d.country !== '中国' ? d.country : '', tag].filter(Boolean).join(' · ') || '城市旅行百科';
    return '<a class="cxi-card" href="' + cityHref(d.name) + '">' +
      '<div class="cxi-thumb">' +
        (img ? '<img loading="lazy" src="' + esc(img) + '" alt="' + esc(d.name) + '" onerror="this.remove()">' : '') +
        '<span class="cxi-days">' + esc(d.days || '') + '</span>' +
      '</div>' +
      '<div class="cxi-body"><h3>' + esc(d.name) + '</h3><p>' + esc(sub) + '</p></div></a>';
  }

  var grid = document.getElementById('cxiGrid');
  grid.innerHTML = rich.map(cardHTML).join('');

  var provBox = document.getElementById('cxiProv');
  provBox.innerHTML = PROV.map(function (p, i) {
    var cs = p.cities || [];
    var open = i < 1 ? ' open' : '';
    return '<div class="cxi-pbox">' +
      '<button class="cxi-pbtn' + open + '">' +
        '<span>' + esc(p.name) + '</span><em>' + cs.length + ' 城</em><i class="fas fa-chevron-down"></i></button>' +
      '<div class="cxi-pbody' + open + '">' +
        cs.map(function (c) {
          var hasRich = rich.some(function (d) { return d.name === c.name; });
          var img = NO_IMG[c.name] ? '' : cardImg(c.name, c.img);
          return '<a class="cxi-chip' + (hasRich ? ' is-rich' : '') + '" href="' + cityHref(c.name) + '">' +
            (img ? '<img loading="lazy" src="' + esc(img) + '" alt="" onerror="this.remove()">' : '<i></i>') +
            '<span>' + esc(c.name) + '</span>' +
            (hasRich ? '<b>全</b>' : '') +
          '</a>';
        }).join('') +
      '</div></div>';
  }).join('');

  provBox.addEventListener('click', function (e) {
    var b = e.target.closest('.cxi-pbtn');
    if (!b) return;
    b.classList.toggle('open');
    b.nextElementSibling.classList.toggle('open');
  });

  /* ---------- 搜索 ---------- */
  var input = document.getElementById('cxiQ');
  var cnt = document.getElementById('cxiN');
  var all = [];
  PROV.forEach(function (p) {
    (p.cities || []).forEach(function (c) {
      all.push({ name: c.name, prov: p.name, img: NO_IMG[c.name] ? '' : cardImg(c.name, c.img) });
    });
  });

  function search(v) {
    v = String(v || '').trim();
    if (!v) {
      grid.innerHTML = rich.map(cardHTML).join('');
      cnt.textContent = '';
      return;
    }
    var hit = all.filter(function (c) { return c.name.indexOf(v) >= 0 || c.prov.indexOf(v) >= 0; }).slice(0, 30);
    cnt.textContent = hit.length ? hit.length + ' 条' : '没找到';
    grid.innerHTML = hit.length ? hit.map(function (c) {
      return '<a class="cxi-card" href="' + cityHref(c.name) + '"><div class="cxi-thumb">' +
        (c.img ? '<img loading="lazy" src="' + esc(c.img) + '" alt="">' : '') +
        '</div><div class="cxi-body"><h3>' + esc(c.name) + '</h3><p>' + esc(c.prov) + '</p></div></a>';
    }).join('') : '<p class="cxi-empty">这个站里还没有这座城。试试省级旅游地，或者直接用 AI 定制问一句。</p>';
  }
  input.addEventListener('input', function () { search(this.value); });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { location.href = cityHref(this.value.trim()); }
  });
})();
