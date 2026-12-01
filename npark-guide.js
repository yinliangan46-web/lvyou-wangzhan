/* MYL 国家公园详情页 v2：档案渲染 + 线路筛选 + 可切换地图 */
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

  /* ---------------- 首屏数据条（玻璃块） ---------------- */
  function renderFacts(p, ex) {
    var facts = [
      { k: '最佳季节', v: p.bestSeason },
      { k: '建议避开', v: ex.offSeason },
      { k: '建议天数', v: p.days },
      { k: '海拔 / 地形', v: p.elevation }
    ].filter(function (f) { return f.v; });
    $('npFacts').innerHTML = facts.map(function (f) {
      return '<div class="cg-hf"><span>' + esc(f.k) + '</span><b>' + esc(f.v) + '</b></div>';
    }).join('');
  }

  /* ---------------- 核心看点：编号卡片 ---------------- */
  function spotOf(pid, i) {
    var S = window.NPARK_SPOTS || [];
    for (var k = 0; k < S.length; k++) if (S[k].park === pid && S[k].idx === i) return S[k];
    return null;
  }
  function renderHighlights(p) {
    var hs = p.highlights || [];
    if (!hs.length) { $('npHighlights').innerHTML = ''; return; }
    var withImg = hs.map(function (h, i) { return spotOf(p.id, i); }).filter(Boolean);
    if (withImg.length) {
      $('npHighlights').innerHTML =
        '<h3 class="np-panel-title" style="margin-bottom:14px">核心看点 <span class="np-hl-hint">点开看实拍与云游</span></h3>' +
        '<div class="np-hl-grid">' +
        hs.map(function (h, i) {
          var s = spotOf(p.id, i);
          var no = (i + 1 < 10 ? '0' : '') + (i + 1);
          if (!s) {
            return '<div class="np-hl-item"><span class="np-hl-no">' + no + '</span>' +
              '<span class="np-hl-name">' + esc(h) + '</span></div>';
          }
          var img = 'images/parks/spots/' + encodeURIComponent(s.id) + '.jpg';
          return '<a class="np-hl-card" href="npark-spot.html?id=' + encodeURIComponent(s.id) + '">' +
            '<div class="np-hl-card-img"><img src="' + img + '" alt="' + esc(h) + '" loading="lazy" ' +
            'onerror="this.parentNode.parentNode.classList.add(\'no-img\');this.remove()"><span class="np-hl-card-no">' + no + '</span></div>' +
            '<div class="np-hl-card-body"><b>' + esc(h) + '</b><span>' + esc(s.summary || '') + '</span>' +
            '<em><i class="fas fa-camera"></i> 实拍 · 详情 <i class="fas fa-chevron-right"></i></em></div>' +
            '</a>';
        }).join('') +
        '</div>';
    } else {
      $('npHighlights').innerHTML =
        '<h3 class="np-panel-title" style="margin-bottom:14px">核心看点</h3>' +
        '<div class="np-hl-grid">' +
        hs.map(function (h, i) {
          return '<div class="np-hl-item"><span class="np-hl-no">' + (i + 1 < 10 ? '0' : '') + (i + 1) + '</span>' +
            '<span class="np-hl-name">' + esc(h) + '</span></div>';
        }).join('') +
        '</div>';
    }
  }

  /* ---------------- 节点类型识别 ---------------- */
  var TYPE_RULES = [
    { re: /营地|营位|住宿|民宿|宾馆|酒店|度假村|客栈/, icon: 'fa-campground', label: '住宿营位' },
    { re: /码头|游船|竹筏|乘船|登船|渡|船|急流|漂流/, icon: 'fa-ship', label: '乘船段' },
    { re: /停车场|集合点|游客中心|入园|门区|山门|入口|起点|终点/, icon: 'fa-location-dot', label: '进出点' },
    { re: /观兽|观鸟|物种|兽群|踪迹|保护站|管护|监测|样方|样线|观测点|辨识/, icon: 'fa-paw', label: '生态观测' },
    { re: /片区|廊道|样段|林区|基地|景区/, icon: 'fa-route', label: '廊道片区' },
    { re: /寺|庙|碑|文化|纪念|故居|古城|祠|宫$/, icon: 'fa-landmark', label: '人文点' },
    { re: /观景|远眺|眺|视点|平台|窗口|草甸|平原|峡谷|河谷|峰|岭|顶|边缘|垭口|洞$|马斯维普|马瑟点|火山口/, icon: 'fa-binoculars', label: '观景点' },
    { re: /步道|栈道|徒步|登山|阶梯|碎石|下撤|林道|穿越|环线|山麓|山脚|步廊|冰缝|冰上/, icon: 'fa-person-hiking', label: '步行段' },
    { re: /湖|河|溪|瀑|冰川|冰舌|冰洞|海|湾|湿地|泉|滩/, icon: 'fa-water', label: '水域' },
    { re: /镇|县城|市区|村|乡|玛多|珲春|卡通巴|卡拉法特|霍芬|玉树|曲麻莱/, icon: 'fa-city', label: '城镇补给' }
  ];
  function nodeType(name) {
    for (var i = 0; i < TYPE_RULES.length; i++) {
      if (TYPE_RULES[i].re.test(name)) return TYPE_RULES[i];
    }
    if (name && name.length <= 4 && /^(玛多|珲春|卡通巴|霍芬|卡拉法特)$/.test(name)) return { icon: 'fa-city', label: '城镇补给' };
    return { icon: 'fa-map-pin', label: '途经点' };
  }

  var TONE = {
    '低': '#2f6b4f', '中': '#c2701e', '中高': '#b4571c', '高': '#bf3b2f'
  };
  function tone(d) { return TONE[d] || '#2f6b4f'; }
  function sigLevel(d) { if (d === '低') return 1; if (d === '高') return 3; return 2; }
  function sigHtml(d) {
    var lv = sigLevel(d);
    return '<div class="np-sig"><span>难度</span><b>' +
      [1, 2, 3].map(function (i) { return '<s class="' + (i <= lv ? 'on' : '') + '"></s>'; }).join('') +
      '</b><span>' + esc(d || '') + '</span></div>';
  }
  function planKind(r) {
    var t = (r.level || '') + (r.duration || '');
    if (/半日|轻量/.test(t)) return 'half';
    if (/多日|天/.test(t)) return 'multi';
    return 'day';
  }
  var KIND_META = {
    half: { label: '半日轻量', short: '半日', icon: 'fa-sun' },
    day: { label: '整日深度', short: '一日', icon: 'fa-compass' },
    multi: { label: '多日穿越', short: '多日', icon: 'fa-mountain-sun' }
  };

  /* ---------------- 线路卡 + 节点时间轴 ---------------- */
  var planStore = [];
  var NOTES = window.NPARK_NOTE || {};


  function navHref(overseas, lat, lng, name) {
    var q = encodeURIComponent(name);
    return overseas
      ? 'https://maps.apple.com/?daddr=' + lat + ',' + lng + '&q=' + q
      : 'https://uri.amap.com/navigation?to=' + lng + ',' + lat + ',' + q + '&mode=car&callnative=1&coordinate=gaode';
  }

  function renderPlans(p) {
    if (!p.routes || !p.routes.length) { $('npPlanCards').innerHTML = ''; return; }
    var ex = EXTRA[p.id] || {};
    var stopsAll = ex.stops || [];
    planStore = p.routes.map(function (r, i) {
      return { index: i, kind: planKind(r), title: r.title };
    });
    $('npPlanCards').innerHTML = p.routes.map(function (r, i) {
      var stops = stopsAll[i] || [];
      var c = tone(r.difficulty);
      var stepsHtml = stops.length
        ? stops.map(function (s, si) {
            var ty = nodeType(s);
            var flag = si === 0 ? '<span class="np-flag start">起点</span>'
              : (si === stops.length - 1 ? '<span class="np-flag end">终点</span>' : '');
            var note = NOTES[s] || '';
            return '<div class="np-step">' +
              '<span class="np-step-no">' + (si + 1 < 10 ? '0' : '') + (si + 1) + '</span>' +
              '<div class="np-step-body">' +
                '<span class="np-step-main"><span class="np-step-name">' + esc(s) + '</span>' + flag + '</span>' +
                '<span class="np-step-sub"><span class="np-step-tag"><i class="fas ' + ty.icon + '"></i>' + ty.label + '</span></span>' +
                (note ? '<span class="np-step-note">' + esc(note) + '</span>' : '') +
              '</div>' +
            '</div>';
          }).join('')
        : '<div class="np-step"><span class="np-step-no">–</span><div class="np-step-body"><span class="np-step-main"><span class="np-step-tag">节点序列整理中</span></span></div></div>';
      var C = window.NPARK_COORD || {}, ov = p.region === 'world';
      function navBtn(name, label, icon) {
        if (!name) return '';
        var cc = C[p.id + '|' + name];
        if (!cc) return '';
        return '<a class="np-route-nav" href="' + navHref(ov, cc[0], cc[1], name) + '" target="_blank" rel="noopener">' +
          '<i class="fas ' + icon + '"></i>' + label + '</a>';
      }
      return '<article class="np-route" data-kind="' + planKind(r) + '" data-i="' + i + '" style="--rc:' + c + '">' +
        '<div class="np-route-top">' +
          '<span class="np-route-lv"><i class="fas ' + KIND_META[planKind(r)].icon + '"></i>' + esc(r.level) + '</span>' +
          sigHtml(r.difficulty) +
        '</div>' +
        '<h3>' + esc(r.title) + '</h3>' +
        '<p class="np-route-desc">' + esc(r.desc) + '</p>' +
        '<div class="np-route-meta">' +
          '<span><i class="far fa-clock"></i>' + esc(r.duration) + '</span>' +
          '<span><i class="fas fa-route"></i>' + (stops.length ? stops.length + ' 个节点' : '节点待补') + '</span>' +
          (stops.length ? '<button class="np-route-map" data-i="' + i + '" type="button"><i class="fas fa-map-location-dot"></i>地图上看这条</button>' : '') +
        '</div>' +
        (stops.length ? '<div class="np-route-navs">' +
          navBtn(stops[0], '导航到起点', 'fa-location-arrow') +
          navBtn(stops[stops.length - 1], '导航到终点', 'fa-flag-checkered') +
        '</div>' : '') +
        '<div class="np-track">' +
          '<div class="np-track-cap"><b>怎么走</b><span>· 节点顺序</span></div>' +
          stepsHtml +
        '</div>' +
      '</article>';
    }).join('');
  }

  /* ---------------- 决策条：按时间筛选 ---------------- */
  function renderPicker() {
    var box = $('npPicker');
    if (!box) return;
    var kinds = ['half', 'day', 'multi'].filter(function (k) {
      return planStore.some(function (s) { return s.kind === k; });
    });
    var all = { label: '全部', icon: 'fa-layer-group' };
    box.innerHTML = '<button class="np-pill" data-kind="all" aria-pressed="true"><i class="fas ' + all.icon + '"></i>' + all.label + ' <b class="np-pill-n">' + planStore.length + '</b></button>' +
      kinds.map(function (k) {
        var m = KIND_META[k];
        var n = planStore.filter(function (s) { return s.kind === k; }).length;
        return '<button class="np-pill" data-kind="' + k + '" aria-pressed="false"><i class="fas ' + m.icon + '"></i>' + m.short + ' <b class="np-pill-n">' + n + '</b></button>';
      }).join('');

    box.addEventListener('click', function (e) {
      var btn = e.target.closest('.np-pill');
      if (!btn) return;
      var k = btn.getAttribute('data-kind');
      Array.prototype.forEach.call(box.querySelectorAll('.np-pill'), function (b) {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      var cards = $('npPlanCards').querySelectorAll('.np-route');
      var first = null;
      Array.prototype.forEach.call(cards, function (c) {
        var show = (k === 'all' || c.getAttribute('data-kind') === k);
        c.hidden = !show;
        c.classList.remove('is-active');
        if (show && !first) first = c;
      });
      if (first) {
        first.classList.add('is-active');
        var top = first.getBoundingClientRect().top + window.pageYOffset - 104;
        window.scrollTo({ top: top, behavior: 'smooth' });
      }
    });
  }

  /* ---------------- 其余板块 ---------------- */
  function renderTips(p) {
    $('npTipsList').innerHTML = (p.tips || []).map(function (t) {
      return '<li><i class="fas fa-circle-check"></i><span>' + esc(t) + '</span></li>';
    }).join('');
  }

  function renderLinks(p) {
    if (!p.links || !p.links.length) { $('npLinksBox').innerHTML = '<p class="np-muted">暂无官方链接。</p>'; return; }
    $('npLinksBox').innerHTML = p.links.map(function (l) {
      return '<a class="np-link-card" href="' + esc(l.url) + '" target="_blank" rel="noopener">' +
          '<div><b>' + esc(l.label) + '</b><span>' + esc(l.type || '链接') + '</span></div>' +
          '<i class="fas fa-arrow-up-right-from-square"></i>' +
        '</a>';
    }).join('');
  }

  function renderPanorama(p) {
    var pan = p.panorama || {};
    var box = $('npPanoBox');
    mountParkVr(p);
    if (pan.provider === 'qianyun') {
      box.innerHTML = '<div class="np-pano-card"><i class="fas fa-panorama"></i><h3>国内全景（芊云全景）</h3>' +
        '<p>' + esc(pan.note || '全景素材待上线') + '。素材到位后将在此内嵌 360° 漫游。</p></div>';
    } else if (pan.provider === 'google_streetview') {
      box.innerHTML = '<div class="np-pano-card"><i class="fas fa-street-view"></i><h3>国外全景 · Google Street View</h3>' +
        '<p>' + esc(pan.note || '待接入 Maps Embed API Key') + '。接入后按坐标内嵌街景 360° 全景；无街景覆盖条目将回退实拍图。</p>' +
        (pan.location ? '<p class="np-muted">坐标：' + esc(pan.location) + '</p>' : '') + '</div>';
    } else {
      box.innerHTML = '<div class="np-pano-card"><i class="fas fa-image"></i><p>全景待规划。</p></div>';
    }
  }

  /* ---------------- 公园级实景云游 ---------------- */
  var vrMounted = false;
  function mountParkVr(p) {
    if (vrMounted || !window.MYL_VR || !window.MYL_VR.mount) return;
    var host = $('meMap');
    if (!host) return;
    vrMounted = true;
    try {
      var pbox = $('npPanoBox');
      if (pbox) pbox.innerHTML = '';
      window.MYL_VR.mount({
        name: p.name,
        city: (p.province || '').replace(/省$|自治区$|特别行政区$/g, ''),
        gallery: [{ src: 'images/parks/' + encodeURIComponent(p.id) + '.jpg', label: '实拍', credit: 'MYL 公园档案实拍' }]
      });
    } catch (e) {
      vrMounted = false;
      var fb = $('npVrFallback');
      if (fb) { fb.hidden = false; var im = $('npVrImg'); if (im) im.src = 'images/parks/' + encodeURIComponent(p.id) + '.jpg'; }
    }
  }

  /* ---------------- 地图：可切底图 / 全屏 / 外部导航 ---------------- */
  var TILES = {
    amap: function () {
      return L.tileLayer('https://webst0{s}.is.autonavi.com/appmaptile?style=7&x={x}&y={y}&z={z}', {
        subdomains: ['1', '2', '3', '4'], maxZoom: 18, minZoom: 4, attribution: '&copy; 高德'
      });
    },
    amapSat: function () {
      return L.tileLayer('https://webst0{s}.is.autonavi.com/appmaptile?style=6&x={x}&y={y}&z={z}', {
        subdomains: ['1', '2', '3', '4'], maxZoom: 18, minZoom: 4, attribution: '&copy; 高德卫星'
      });
    },
    topo: function () {
      return L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 18, minZoom: 3, attribution: 'Tiles &copy; Esri'
      });
    },
    street: function () {
      return L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 19, minZoom: 3, attribution: 'Tiles &copy; <a href="https://www.esri.com/" target="_blank" rel="noopener">Esri</a>'
      });
    }
  };


  /* ---------------- 线路图层：三条线同一张图 ---------------- */
  var RCOLORS = ['#2f6b4f', '#c2703d', '#3a5f9e'];
  function drawRoutes(map, p) {
    var COORD = window.NPARK_COORD || {};
    var ex = EXTRA[p.id] || {};
    var groups = [], all = [], missing = 0;
    (ex.stops || []).forEach(function (stops, ri) {
      var pts = [];
      stops.forEach(function (n, si) {
        var c = COORD[p.id + '|' + n];
        if (!c) { missing++; return; }
        pts.push({ n: n, si: si, lat: c[0], lng: c[1], approx: c[2] });
      });
      if (pts.length < 2) return;
      var color = RCOLORS[ri % RCOLORS.length];
      var g = L.layerGroup();
      var b = L.latLngBounds(pts.map(function (pt) { return [pt.lat, pt.lng]; }));
      g.__bounds = b;
      L.polyline(pts.map(function (pt) { return [pt.lat, pt.lng]; }), {
        color: color, weight: 3.4, opacity: .9, dashArray: '7 7', lineCap: 'round'
      }).addTo(g);
      pts.forEach(function (pt) {
        var num = (pt.si + 1 < 10 ? '0' : '') + (pt.si + 1);
        var ty = nodeType(pt.n);
        var isEnd = pt.si === stops.length - 1;
        var pinCls = 'np-node-pin' + (pt.approx ? ' is-approx' : '') + (pt.si === 0 ? ' is-start' : '') + (isEnd ? ' is-end' : '');
        var m = L.marker([pt.lat, pt.lng], {
          icon: L.divIcon({
            className: 'np-node',
            html: '<span class="' + pinCls + '" style="--nc:' + color + '"><i></i><b>' + num + '</b></span>',
            iconSize: [58, 20], iconAnchor: [5, 10]
          }),
          zIndexOffset: 300 - pt.si
        });
        m.bindPopup(
          '<b class="np-pop-name">' + num + ' · ' + esc(pt.n) + '</b>' +
          '<span class="np-pop-type"><i class="fas ' + ty.icon + '"></i> ' + ty.label + ' · 线路 ' + (ri + 1) + (pt.approx ? ' · 沿线示意' : '') + '</span>' +
          (function () {
            var ph = (window.NPARK_PHOTO || {})[p.id + '|' + pt.n];
            if (!ph) return '';
            return '<a class="np-pop-shot" href="npark-spot.html?id=' + encodeURIComponent(ph.img) + '">' +
              '<img src="images/parks/spots/' + encodeURIComponent(ph.img) + '.jpg" alt="' + esc(ph.name) + ' 实拍" loading="lazy" />' +
              '<span class="np-pop-shot-cap"><em>' + esc(ph.name) + '</em><i>' + esc(ph.credit) + '</i></span></a>';
          })() +
          (NOTES[pt.n] ? '<p>' + esc(NOTES[pt.n]) + '</p>' : '') +
          '<a class="np-pop-nav" href="' + navHref(p.region === 'world', pt.lat, pt.lng, pt.n) + '" target="_blank" rel="noopener">' +
          '<i class="fas fa-diamond-turn-right"></i> 导航到这里' + (pt.approx ? '（示意位）' : '') + '</a>',
          { maxWidth: 250, minWidth: 190 }
        );
        m.addTo(g);
        all.push([pt.lat, pt.lng]);
      });
      g.addTo(map);
      g.__markers = g.getLayers().filter(function (l) { return !!l.getLatLng; });
      g.__pts = pts; g.__ri = ri;
      groups.push(g);
    });
    return { groups: groups, all: all, missing: missing };
  }


  function declutter(map, groups) {
    var placed = [];
    groups.forEach(function (g) {
      if (!map.hasLayer(g)) return;
      (g.__markers || []).forEach(function (l) {
        var el = l.getElement();
        if (!el) return;
        var pt = map.latLngToContainerPoint(l.getLatLng());
        var tight = false;
        for (var i = 0; i < placed.length; i++) {
          var q = placed[i];
          if (Math.abs(q.x - pt.x) < 30 && Math.abs(q.y - pt.y) < 13) { tight = true; break; }
        }
        el.classList.toggle('is-tight', tight);
        if (!tight) placed.push(pt);
      });
    });
  }

  function focusAll(map, drawn) {
    drawn.groups.forEach(function (g) { if (!map.hasLayer(g)) map.addLayer(g); });
    Array.prototype.forEach.call(document.querySelectorAll('.np-lg-item'), function (b) {
      var isAll = b.getAttribute('data-g') === 'all';
      b.setAttribute('aria-pressed', isAll ? 'true' : 'false');
      b.classList.toggle('is-off', false);
    });
    Array.prototype.forEach.call(document.querySelectorAll('.np-route'), function (c) { c.classList.remove('is-active'); });
    if (drawn.all.length) map.fitBounds(L.latLngBounds(drawn.all).pad(0.14), { maxZoom: 11 });
    var bar = document.getElementById('npStepLine');
    if (bar) bar.hidden = true;
  }

  function focusRoute(map, drawn, i, card) {
    var g = drawn.groups[i];
    if (!g) return;
    drawn.groups.forEach(function (gg, gi) {
      if (gi === i) { if (!map.hasLayer(gg)) map.addLayer(gg); }
      else if (map.hasLayer(gg)) map.removeLayer(gg);
    });
    Array.prototype.forEach.call(document.querySelectorAll('.np-lg-item'), function (b) {
      var on = b.getAttribute('data-g') === String(i);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.classList.toggle('is-off', !on);
    });
    if (card) {
      Array.prototype.forEach.call(document.querySelectorAll('.np-route'), function (c) {
        c.classList.toggle('is-active', c === card);
      });
    }
    if (g.__bounds && g.__bounds.isValid()) map.fitBounds(g.__bounds.pad(0.25), { maxZoom: 11 });
    renderStepLine(map, drawn, i);
  }

  function renderStepLine(map, drawn, i) {
    var bar = document.getElementById('npStepLine');
    if (!bar) return;
    var g = drawn.groups[i];
    if (!g || !g.__pts) { bar.hidden = true; return; }
    bar.hidden = false;
    bar.innerHTML = '<div class="np-sl-head"><b>线路 ' + (i + 1) + ' 沿线</b><span>按顺序点开每一站</span></div>' +
      '<div class="np-sl-track">' + g.__pts.map(function (pt, k) {
        var num = (pt.si + 1 < 10 ? '0' : '') + (pt.si + 1);
        return '<button class="np-sl-chip' + (pt.approx ? ' is-approx' : '') + '" data-k="' + k + '" type="button">' +
          '<em>' + num + '</em><span>' + esc(pt.n) + '</span></button>';
      }).join('<i class="np-sl-arrow"><i class="fas fa-angle-right"></i></i>') + '</div>';
    bar.querySelector('.np-sl-track').addEventListener('click', function (e) {
      var bt = e.target.closest('.np-sl-chip');
      if (!bt) return;
      var k = parseInt(bt.getAttribute('data-k'), 10);
      var pt = g.__pts[k], mk = g.__markers[k];
      if (!mk) return;
      Array.prototype.forEach.call(bar.querySelectorAll('.np-sl-chip'), function (c) { c.classList.remove('is-on'); });
      bt.classList.add('is-on');
      map.flyTo([pt.lat, pt.lng], Math.max(map.getZoom(), 13), { duration: 0.9 });
      setTimeout(function () { mk.openPopup(); }, 950);
    });
  }

  function buildLegend(map, p, drawn) {
    var legend = L.DomUtil.create('div', 'np-map-key', map.getContainer());
    var routes = (EXTRA[p.id] || {}).stops || [];
    var titles = (p.routes || []).map(function (r) { return r.title; });
    legend.innerHTML =
      '<div class="np-lg-head"><i class="fas fa-diagram-project"></i> 三条线路<span class="np-lg-fold"><i class="fas fa-chevron-down"></i></span></div>' +
      '<button class="np-lg-item np-lg-all" data-g="all" aria-pressed="false"><span class="np-lg-dot is-all"></span><span class="np-lg-name">三条一起看</span></button>' +
      drawn.groups.map(function (g, i) {
        return '<button class="np-lg-item" data-g="' + i + '" aria-pressed="true">' +
          '<span class="np-lg-dot" style="background:' + RCOLORS[i % RCOLORS.length] + '"></span>' +
          '<span class="np-lg-name">线路 ' + (i + 1) + ' · ' + esc((titles[i] || '').slice(0, 12)) + '</span>' +
          '</button>';
      }).join('');
    legend.classList.add('is-mini');
    L.DomEvent.disableClickPropagation(legend);
    L.DomEvent.disableScrollPropagation(legend);
    legend.querySelector('.np-lg-head').addEventListener('click', function () {
      legend.classList.toggle('is-mini');
    });
    declutter(map, drawn.groups);
    map.on('zoomend moveend', function () { declutter(map, drawn.groups); });
    legend.addEventListener('click', function (e) {
      var bt = e.target.closest('.np-lg-item');
      if (!bt) return;
      var gv = bt.getAttribute('data-g');
      if (gv === 'all') { focusAll(map, drawn); return; }
      focusRoute(map, drawn, parseInt(gv, 10));
    });

    /* 线路卡里的「地图上看这条」 */
    Array.prototype.forEach.call(document.querySelectorAll('.np-route'), function (card) {
      var btn = card.querySelector('.np-route-map');
      if (!btn) return;
      btn.addEventListener('click', function () {
        var i = parseInt(btn.getAttribute('data-i'), 10);
        if (!drawn.groups[i]) return;
        var fr = document.getElementById('npMapFrame');
        if (fr) fr.scrollIntoView({ behavior: 'smooth', block: 'center' });
        focusRoute(map, drawn, i, card);
      });
    });
  }

  function noteCoverage(p, drawn) {
    var el = document.getElementById('npMapNote');
    if (!el) return;
    var total = 0;
    ((EXTRA[p.id] || {}).stops || []).forEach(function (r) { total += r.length; });
    var shown = drawn.all.length;
    var txt = '共 ' + total + ' 个节点，' + shown + ' 个已上图';
    if (total - shown > 0) txt += '（' + (total - shown) + ' 个无公开坐标，未画线）';
    txt += ' · 实心点按公开资料定位，空心点沿线示意';
    el.textContent = txt;
  }

  function renderMap(p) {
    var box = $('npMapBox');
    if (!window.L || !p.coords) {
      box.innerHTML = '<div class="np-muted" style="padding:60px 20px;text-align:center">暂无坐标。</div>';
      return;
    }
    var overseas = p.region === 'world';
    var ll = [p.coords[1], p.coords[0]];
    var map = L.map(box, {
      scrollWheelZoom: false, zoomControl: false, zoomSnap: 0.5,
      attributionControl: overseas
    });
    if (overseas) map.attributionControl.setPrefix('');
    L.control.zoom({ position: 'bottomright' }).addTo(map);

    var current = [];
    function labelLayer() {
      return L.tileLayer('https://webst0{s}.is.autonavi.com/appmaptile?style=8&x={x}&y={y}&z={z}', {
        subdomains: ['1', '2', '3', '4'], maxZoom: 18, minZoom: 4, opacity: 0.92
      });
    }
    function setBase(key) {
      current.forEach(function (l) { map.removeLayer(l); });
      current = [TILES[key]().addTo(map)];
      if (key === 'amapSat') current.push(labelLayer().addTo(map));
      Array.prototype.forEach.call($('npMapBar').querySelectorAll('button'), function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-base') === key ? 'true' : 'false');
      });
    }

    var buttons = overseas
      ? [{ k: 'street', t: '街道' }, { k: 'topo', t: '地形' }, { k: 'amapSat', t: '卫星' }]
      : [{ k: 'amap', t: '矢量' }, { k: 'amapSat', t: '卫星' }, { k: 'topo', t: '地形' }];

    $('npMapBar').innerHTML = buttons.map(function (b) {
      return '<button class="cg-mapbtn" data-base="' + b.k + '" aria-pressed="false">' + b.t + '</button>';
    }).join('') + '<button class="cg-mapbtn" data-act="full" aria-pressed="false"><i class="fas fa-expand"></i> 全屏</button>';

    setBase(buttons[0].k);

    var marker = L.marker(ll, {
      icon: L.divIcon({ className: 'cg-marker', html: '<div class="np-pin"><i class="fas fa-tree"></i></div>', iconSize: [38, 38], iconAnchor: [19, 19] }),
      title: p.name
    }).addTo(map).bindPopup('<b>' + esc(p.name) + '</b>', { closeButton: false });

    /* ---- 三条线路画在同一张图上 ---- */
    var drawn = drawRoutes(map, p);
    var frame = $('npMapFrame');
    var allPts = drawn.all;
    if (allPts.length) {
      map.fitBounds(L.latLngBounds(allPts).pad(0.12), { maxZoom: overseas ? 10 : 11 });
    } else {
      map.setView(ll, overseas ? 7 : 8);
    }
    buildLegend(map, p, drawn);
    noteCoverage(p, drawn);
    $('npMapBar').addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.getAttribute('data-act') === 'full') { toggleFull(true); return; }
      setBase(b.getAttribute('data-base'));
    });
    function toggleFull(on) {
      frame.classList.toggle('is-full', on);
      setTimeout(function () { map.invalidateSize(); }, 60);
    }
    if ($('npMapClose')) $('npMapClose').addEventListener('click', function () { toggleFull(false); });

    var lng = p.coords[0], lat = p.coords[1], nm = encodeURIComponent(p.name);
    var open = $('npMapOpen');
    if (open) {
      open.href = overseas
        ? 'https://maps.apple.com/?ll=' + lat + ',' + lng + '&q=' + nm
        : 'https://uri.amap.com/marker?position=' + lng + ',' + lat + '&name=' + nm + '&coordinate=gaode&callnative=1';
    }

    map.whenReady(function () { setTimeout(function () { map.invalidateSize(); }, 200); });
    window.addEventListener('resize', function () { map.invalidateSize(); });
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
    var link = function (pk, dir) {
      if (!pk) return '<span class="np-nav-empty">' + (dir === 'prev' ? '已是首个' : '已是末个') + '</span>';
      var arrow = dir === 'prev' ? '← ' : ' ';
      var arrowR = dir === 'next' ? ' →' : '';
      return '<a class="np-nav-link" href="npark-guide.html?id=' + encodeURIComponent(pk.id) + '">' + arrow + esc(pk.name) + arrowR + '</a>';
    };
    footer.insertAdjacentHTML('beforeend',
      '<nav class="np-nav"><div class="np-nav-side">' + link(prev, 'prev') + '</div>' +
      '<div class="np-nav-side np-nav-next">' + link(next, 'next') + '</div></nav>');
  }

  /* ---------------- 顶部滚动进度 ---------------- */
  function initProgress() {
    var nav = document.getElementById('npNav');
    if (!nav) return;
    var bar = document.createElement('div');
    bar.className = 'cg-progress';
    nav.appendChild(bar);
    function upd() {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (h > 0 ? Math.min(100, window.scrollY / h * 100) : 0) + '%';
    }
    window.addEventListener('scroll', upd, { passive: true });
    upd();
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
    renderPicker();
    renderTips(p);
    renderLinks(p);
    renderPanorama(p);
    renderMap(p);
    renderNav(p);
    initProgress();
  }

  function fallback() {
    $('npTitle').textContent = '未找到对应国家公园';
    $('npSub').textContent = '请从板块列表进入，或返回国家公园板块浏览。';
    $('npOvDesc').textContent = '';
    $('npLead').textContent = '';
  }

  if (park) { render(park); } else { fallback(); }
})();
