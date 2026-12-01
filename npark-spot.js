/* MYL 国家公园看点详情页 v1 */
(function () {
  'use strict';
  var SPOTS = window.NPARK_SPOTS || [];
  var PARKS = window.NPARKS || [];

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var id = new URLSearchParams(location.search).get('id') || '';
  var spot = SPOTS.filter(function (s) { return s.id === id; })[0] || null;
  var park = spot ? PARKS.filter(function (p) { return p.id === spot.park; })[0] || null : null;
  var siblings = spot ? SPOTS.filter(function (s) { return s.park === spot.park; }) : [];

  function imgSrc(s) { return 'images/parks/spots/' + encodeURIComponent(s.id) + '.jpg'; }

  function renderHero(s, p) {
    var img = $('nsHeroImg');
    img.src = imgSrc(s);
    img.alt = s.name + ' 现场实拍';
    img.onerror = function () {
      this.src = 'images/parks/' + encodeURIComponent(s.park) + '.jpg';
    };
    $('nsKicker').textContent = (p ? p.name : s.parkName) + ' · 看点 ' + String(s.idx + 1).padStart(2, '0');
    $('nsTitle').textContent = s.name;
    $('nsLede').textContent = s.summary || '';
    $('nsTags').innerHTML = (s.tags || []).map(function (t) {
      return '<span class="ns-tag">' + esc(t) + '</span>';
    }).join('');
    $('nsCredit').innerHTML = s.credit ? '<i class="fas fa-camera"></i> 实拍来源：' + esc(s.credit) : '';
    var parkHref = 'npark-guide.html?id=' + encodeURIComponent(s.park);
    $('nsBack').href = parkHref;
    $('nsParkLink').href = parkHref;
    $('nsFootPark').href = parkHref;

    var i = SPOTS.indexOf(s);
    var next = SPOTS[(i + 1) % SPOTS.length];
    $('nsNext').href = 'npark-spot.html?id=' + encodeURIComponent(next.id);
    $('nsNext').querySelector('span').textContent = '下一个：' + next.name;
    $('nsFootNext').href = $('nsNext').href;
    $('nsFootNext').innerHTML = '下一个：' + esc(next.name) + ' <i class="fas fa-arrow-right"></i>';
  }

  function renderFacts(s, p) {
    var facts = [
      { k: '所在公园', v: p ? p.name : s.parkName },
      { k: '最佳季节', v: p ? p.bestSeason : '—' },
      { k: '建议天数', v: p ? p.days : '—' },
      { k: '海拔 / 地形', v: p ? p.elevation : '—' }
    ];
    $('nsFacts').innerHTML = facts.map(function (f) {
      return '<div class="ns-fact"><span>' + esc(f.k) + '</span><b>' + esc(f.v) + '</b></div>';
    }).join('');
  }

  function renderMore(s) {
    var box = $('nsMoreCards');
    var list = siblings.filter(function (x) { return x.id !== s.id; }).slice(0, 3);
    if (!list.length) { $('nsMore').hidden = true; return; }
    box.innerHTML = list.map(function (x) {
      return '<a class="ns-card" href="npark-spot.html?id=' + encodeURIComponent(x.id) + '">' +
        '<div class="ns-card-img"><img src="' + imgSrc(x) + '" alt="' + esc(x.name) + '" loading="lazy" onerror="this.remove()"></div>' +
        '<div class="ns-card-body"><b>' + esc(x.name) + '</b><span>' + esc((x.tags || []).slice(0, 2).join(' · ')) + '</span></div>' +
      '</a>';
    }).join('');
  }

  function mountVr(s, p) {
    var host = $('meMap');
    var payload = {
      name: s.name,
      city: (p && p.province) ? p.province.replace(/省$|自治区$|特别行政区$/g, '') : '',
      gallery: [{ src: imgSrc(s), label: '实拍', credit: s.credit || '' }]
    };
    if (window.MYL_VR && window.MYL_VR.mount) {
      try {
        window.MYL_VR.mount(payload);
        return;
      } catch (e) { /* 落到兜底 */ }
    }
    $('nsVrFallback').hidden = false;
    $('nsVrImg').src = imgSrc(s);
    host.hidden = true;
  }

  /* 滚动后导航转实底 */
  function initNav() {
    var nav = $('nsNav');
    if (!nav) return;
    function tick() {
      var y = window.scrollY || window.pageYOffset || 0;
      nav.classList.toggle('is-solid', y > 140);
    }
    window.addEventListener('scroll', tick, { passive: true });
    tick();
  }

  function init() {
    initNav();
    if (!spot) {
      $('nsTitle').textContent = '没找到这个看点';
      $('nsLede').textContent = '链接可能不完整，回到国家公园板块重新进入。';
      $('nsHeroImg').src = 'images/parks/sanjiangyuan.jpg';
      $('nsWhyText').textContent = '';
      var clone = $('nsSee');
      if (clone) clone.hidden = true;
      return;
    }
    document.title = spot.name + ' | MYL 国家公园看点';
    renderHero(spot, park);
    renderFacts(spot, park);
    $('nsWhyText').textContent = spot.why || '';
    $('nsSeeText').textContent = spot.look || '';
    $('nsTipText').innerHTML = spot.tip
      ? '<i class="fas fa-circle-info"></i><span>' + esc(spot.tip) + '</span>'
      : '<i class="fas fa-circle-info"></i><span>无明显限制，按公园公示与现场指引活动。</span>';
    renderMore(spot);
    setTimeout(function () { mountVr(spot, park); }, 60);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
