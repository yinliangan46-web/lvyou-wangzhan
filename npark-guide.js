/* MYL 国家公园详情页：按 ?id= 读取 npark-data.js 档案并渲染 */
(function () {
  var DATA = window.NPARKS || [];
  var EXTRA = window.NPARK_EXTRA || {};

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function $(id) { return document.getElementById(id); }

  var params = new URLSearchParams(location.search);
  var id = params.get('id') || '';
  var park = DATA.filter(function (p) { return p.id === id; })[0] || null;

  function renderFacts(p, ex) {
    var facts = [
      { k: '最佳季节', v: p.bestSeason },
      { k: '建议避开', v: ex.offSeason },
      { k: '建议天数', v: p.days },
      { k: '海拔/地形', v: p.elevation }
    ].filter(function (f) { return f.v; });
    $('npFacts').innerHTML = facts.map(function (f) {
      return '<div class="cg-fact"><span class="cg-fact-k">' + esc(f.k) + '</span><span class="cg-fact-v">' + esc(f.v) + '</span></div>';
    }).join('');
  }

  function renderHighlights(p) {
    if (!p.highlights || !p.highlights.length) { $('npHighlights').innerHTML = ''; return; }
    $('npHighlights').innerHTML =
      '<h3 class="np-panel-title">核心看点</h3>' +
      '<ul class="np-hl-list">' +
      p.highlights.map(function (h) { return '<li><i class="fas fa-circle"></i>' + esc(h) + '</li>'; }).join('') +
      '</ul>';
  }

  function renderPlans(p) {
    if (!p.routes || !p.routes.length) { $('npPlanCards').innerHTML = ''; return; }
    var ex = EXTRA[p.id] || {};
    var stopsAll = ex.stops || [];
    $('npPlanCards').innerHTML = p.routes.map(function (r, i) {
      var stops = stopsAll[i] || [];
      var stopsHtml = stops.length
        ? '<ol class="np-stops">' + stops.map(function (s, si) {
            var cls = si === 0 ? ' start' : (si === stops.length - 1 ? ' end' : '');
            return '<li class="np-stop' + cls + '"><span class="np-stop-dot"></span><span class="np-stop-txt">' + esc(s) + '</span></li>';
          }).join('') + '</ol>'
        : '';
      return (
        '<div class="cg-plan-card np-plan-card">' +
          '<div class="np-plan-level">' + esc(r.level) + '</div>' +
          '<h3>' + esc(r.title) + '</h3>' +
          '<p>' + esc(r.desc) + '</p>' +
          stopsHtml +
          '<div class="np-plan-meta">' +
            '<span><i class="far fa-clock"></i> ' + esc(r.duration) + '</span>' +
            '<span><i class="fas fa-signal"></i> 难度 ' + esc(r.difficulty) + '</span>' +
          '</div>' +
        '</div>'
      );
    }).join('');
  }

  function renderTips(p) {
    $('npTipsList').innerHTML = (p.tips || []).map(function (t) {
      return '<li><i class="fas fa-check-circle"></i>' + esc(t) + '</li>';
    }).join('');
  }

  function renderLinks(p) {
    if (!p.links || !p.links.length) { $('npLinksBox').innerHTML = '<p class="np-muted">暂无官方链接。</p>'; return; }
    $('npLinksBox').innerHTML = p.links.map(function (l) {
      return (
        '<a class="np-link-card" href="' + esc(l.url) + '" target="_blank" rel="noopener">' +
          '<div><b>' + esc(l.label) + '</b><span>' + esc(l.type || '链接') + '</span></div>' +
          '<i class="fas fa-arrow-right"></i>' +
        '</a>'
      );
    }).join('');
  }

  function renderPanorama(p) {
    var pan = p.panorama || {};
    var box = $('npPanoBox');
    if (pan.provider === 'qianyun') {
      box.innerHTML =
        '<div class="np-pano-card np-pano-pending">' +
          '<i class="fas fa-panorama"></i>' +
          '<h3>国内全景（芊云全景）</h3>' +
          '<p>' + esc(pan.note || '全景素材待上线') + '。素材到位后将在此内嵌 360° 漫游。</p>' +
        '</div>';
    } else if (pan.provider === 'google_streetview') {
      box.innerHTML =
        '<div class="np-pano-card np-pano-pending">' +
          '<i class="fas fa-street-view"></i>' +
          '<h3>国外全景 · Google Street View</h3>' +
          '<p>' + esc(pan.note || '待接入 Maps Embed API Key') + '。接入后按坐标内嵌街景 360° 全景；无街景覆盖条目将回退实拍图。</p>' +
          (pan.location ? '<p class="np-muted">坐标：' + esc(pan.location) + '</p>' : '') +
        '</div>';
    } else {
      box.innerHTML = '<div class="np-pano-card np-pano-pending"><i class="fas fa-image"></i><p>全景待规划。</p></div>';
    }
  }

  function renderMap(p) {
    var box = $('npMapBox');
    if (!window.L || !p.coords) { box.innerHTML = '<div class="np-muted" style="padding:40px 20px;text-align:center">暂无坐标。</div>'; return; }
    var overseas = p.region === 'world';
    var map = L.map(box, { scrollWheelZoom: false, attributionControl: overseas, zoomControl: true, zoomSnap: 0.5 });
    if (overseas) {
      map.attributionControl.setPrefix('');
      L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 19, minZoom: 3, attribution: 'Tiles &copy; <a href="https://www.esri.com/" target="_blank" rel="noopener">Esri</a>'
      }).addTo(map);
    } else {
      L.tileLayer('https://webst0{s}.is.autonavi.com/appmaptile?style=7&x={x}&y={y}&z={z}', {
        subdomains: ['1', '2', '3', '4'], maxZoom: 18, minZoom: 5
      }).addTo(map);
    }
    var ll = [p.coords[1], p.coords[0]];
    L.marker(ll, {
      icon: L.divIcon({ className: 'cg-marker', html: '<div class="cg-dot" style="--c:#2f6b4f"></div>', iconSize: [32, 32], iconAnchor: [16, 16] }),
      title: p.name
    }).addTo(map).bindPopup('<b>' + esc(p.name) + '</b>', { closeButton: false });
    map.setView(ll, overseas ? 6 : 9);
  }

  function renderHeroMedia(p) {
    var hero = $('npTop');
    if (!hero) return;
    var media = document.createElement('div');
    media.className = 'cg-hero-media';
    media.innerHTML = '<img src="images/parks/' + encodeURIComponent(p.id) + '.jpg" alt="' + esc(p.name) + '实拍图" onerror="this.parentElement.remove()" />';
    hero.insertBefore(media, hero.firstChild);
  }

  function renderNav(p) {
    var idx = DATA.indexOf(p);
    var prev = idx > 0 ? DATA[idx - 1] : null;
    var next = idx < DATA.length - 1 ? DATA[idx + 1] : null;
    var footer = document.querySelector('.cg-footer');
    if (!footer) return;
    var link = function (park, dir) {
      if (!park) return '<span class="np-nav-empty">' + (dir === 'prev' ? '已是首个' : '已是末个') + '</span>';
      var arrow = dir === 'prev' ? '← ' : ' ';
      var arrowR = dir === 'next' ? ' →' : '';
      return '<a class="np-nav-link" href="npark-guide.html?id=' + encodeURIComponent(park.id) + '">' + arrow + esc(park.name) + arrowR + '</a>';
    };
    footer.insertAdjacentHTML('beforeend',
      '<nav class="np-nav">' +
        '<div class="np-nav-side">' + link(prev, 'prev') + '</div>' +
        '<div class="np-nav-side np-nav-next">' + link(next, 'next') + '</div>' +
      '</nav>');
  }

  function render(p) {
    var ex = EXTRA[p.id] || {};
    document.title = p.name + ' | MYL 国家公园百科';
    $('npKicker').textContent = (p.region === 'china' ? '中国国家公园' : '世界国家公园') + ' · MYL 百科';
    $('npTitle').textContent = p.name;
    $('npSub').textContent = (p.en ? p.en + ' · ' : '') + p.country + (p.province ? ' · ' + p.province : '');
    $('npChips').innerHTML = (p.tags || []).map(function (t) { return '<span class="cg-chip">' + esc(t) + '</span>'; }).join('');
    $('npOvDesc').textContent = p.overview || '';
    $('npLead').textContent = p.overview || '';
    $('npTransport').textContent = p.transport || '暂无交通信息。';
    $('npLodging').textContent = p.lodging || '暂无住宿信息。';
    renderHeroMedia(p);
    renderFacts(p, ex);
    renderHighlights(p);
    renderPlans(p);
    renderTips(p);
    renderLinks(p);
    renderPanorama(p);
    renderMap(p);
    renderNav(p);
  }

  function fallback() {
    $('npTitle').textContent = '未找到对应国家公园';
    $('npSub').textContent = '请从板块列表进入，或返回国家公园板块浏览。';
    $('npOvDesc').textContent = '';
    $('npLead').textContent = '';
  }

  if (park) { render(park); } else { fallback(); }
})();
