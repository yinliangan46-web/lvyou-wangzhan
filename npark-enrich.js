/* 国家公园详情页 · 增强模块
   1 设园年份与资历  2 历史时间轴  3 全年档期热力图  4 体力账单
   5 这一天跑得完吗  6 四时光线  7 劝退清单  8 进园卡  9 双园串联  10 横向对比 */
(function () {
  'use strict';

  var DATA = window.NPARKS || [];
  var EN = window.NPARK_ENRICH || {};
  var COORD = window.NPARK_COORD || {};
  var EXTRA = window.NPARK_EXTRA || {};
  var id = new URLSearchParams(location.search).get('id') || '';
  var park = DATA.filter(function (p) { return p.id === id; })[0] || null;
  if (!park) return;
  var en = EN[park.id] || {};
  var isCN = park.region === 'china';

  function $(i) { return document.getElementById(i); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ============ 天文：日出日落 + 黄金时刻（NOAA 简化） ============ */
  var TZ = {
    sanjiangyuan: 8, 'giant-panda': 8, 'tiger-leopard': 8, 'hainan-rainforest': 8, wuyishan: 8,
    yellowstone: -7, yosemite: -8, 'grand-canyon': -7, banff: -7, jasper: -7,
    uluru: 9.5, 'blue-mountains': 11, tongariro: 13, kruger: 2, serengeti: 3,
    'perito-moreno': -3, 'torres-del-paine': -3, 'fuji-hakone-izu': 9, vatnajokull: 0
  };
  function sunTimes(lat, lon, date, tz) {
    tz = tz == null ? 8 : tz;
    var rad = Math.PI / 180;
    var day = Math.floor((date - new Date(date.getFullYear(), 0, 1)) / 86400000) + 1;
    var g = 2 * Math.PI / 365 * (day - 1);
    var eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g)
      - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
    var decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g)
      - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g)
      - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
    function hourAngle(alt) {
      var cosH = (Math.sin(alt * rad) - Math.sin(lat * rad) * Math.sin(decl)) /
        (Math.cos(lat * rad) * Math.cos(decl));
      cosH = Math.max(-1, Math.min(1, cosH));
      return Math.acos(cosH) / rad;
    }
    var noon = 720 - 4 * lon - eq;
    function fmt(min) {
      min = ((min + tz * 60) % 1440 + 1440) % 1440;
      return pad(Math.floor(min / 60)) + ':' + pad(Math.round(min % 60));
    }
    var h0 = hourAngle(-0.833), h6 = hourAngle(6), hn6 = hourAngle(-6);
    return {
      rise: fmt(noon - h0 * 4),
      set: fmt(noon + h0 * 4),
      noon: fmt(noon),
      goldAM: fmt(noon - h6 * 4),
      goldPM: fmt(noon + h6 * 4),
      blueAM: fmt(noon - hn6 * 4),
      bluePM: fmt(noon + hn6 * 4),
      noonMin: noon + tz * 60,
      riseMin: ((noon - h0 * 4 + tz * 60) % 1440 + 1440) % 1440,
      setMin: ((noon + h0 * 4 + tz * 60) % 1440 + 1440) % 1440,
      tz: tz
    };
  }
  var lat = park.coords[1], lon = park.coords[0];
  var sun = sunTimes(lat, lon, new Date(), TZ[park.id]);

  /* ============ 1. 首屏：设园年份 + 资历 ============ */
  (function () {
    var box = $('npFacts');
    if (box && en.founded) {
      var age = en.year ? (new Date().getFullYear() - en.year) : 0;
      var d = document.createElement('div');
      d.className = 'cg-hf np-hf-year';
      d.innerHTML = '<span>设园</span><b>' + esc(en.founded) + '</b>' +
        (age > 0 ? '<em>至今 ' + age + ' 年</em>' : '');
      box.appendChild(d);
    }
    var chips = $('npChips');
    if (chips && en.tier) {
      chips.insertAdjacentHTML('afterbegin',
        '<span class="cg-chip np-tier np-tier-' + (en.tier === '老牌' ? 'old' : en.tier === '中生代' ? 'mid' : 'new') + '">' +
        esc(en.tier) + (en.year ? ' · ' + en.year : '') + '</span>');
    }
    var sub = $('npSub');
    if (sub && en.foundedNote) {
      if (!sub.dataset.base) sub.dataset.base = sub.textContent;
      sub.textContent = sub.dataset.base + (sub.dataset.base ? ' · ' : '') + en.foundedNote;
    }
  })();

  /* ============ 2. 历史时间轴 ============ */
  (function () {
    var host = $('npHist');
    if (!host) return;
    var tl = en.timeline || [];
    if (!tl.length) { host.closest('section').hidden = true; return; }
    host.innerHTML =
      '<div class="np-hist-hd"><b>这个园是怎么来的</b><span>' + esc(en.tier || '') +
      (en.founded ? ' · ' + esc(en.founded) : '') + '</span></div>' +
      '<ol class="np-hist-line">' + tl.map(function (n, i) {
        return '<li class="np-hist-node' + (i === tl.length - 1 ? ' is-now' : '') + '">' +
          '<i class="np-hist-dot"></i>' +
          '<em>' + esc(n.y) + '</em>' +
          '<p>' + esc(n.t) + '</p>' +
          '</li>';
      }).join('') + '</ol>' +
      '<p class="np-hist-note">年份只取能公开核对的节点；“试点 / 设园”分开写，因为中国这批国家公园两者相差数年。</p>';
  })();

  /* ============ 3. 全年档期热力图 ============ */
  function parseMonths(s) {
    var out = {};
    String(s || '').split('/').forEach(function (raw) {
      var seg = raw.trim();
      var cross = seg.match(/(\d{1,2})\s*[-–—~]\s*次年\s*(\d{1,2})/);
      if (cross) {
        for (var i = +cross[1]; i <= 12; i++) out[i] = 1;
        for (var j = 1; j <= +cross[2]; j++) out[j] = 1;
        return;
      }
      var rg = seg.match(/(\d{1,2})\s*[-–—~]\s*(\d{1,2})/);
      if (rg) { for (var k = +rg[1]; k <= +rg[2]; k++) out[k] = 1; return; }
      var one = seg.match(/(\d{1,2})\s*月/);
      if (one) out[+one[1]] = 1;
    });
    if (/极光/.test(s)) { out[2] = out[3] = out[10] = out[11] = 1; }
    return out;
  }
  (function () {
    var host = $('npSeason');
    if (!host) return;
    var rows = DATA.map(function (p) {
      var m = parseMonths(p.bestSeason);
      var cells = [];
      for (var i = 1; i <= 12; i++) cells.push(m[i] ? 2 : (i === 1 || i === 12 ? 1 : 0));
      return { p: p, cells: cells };
    });
    var head = '<div class="np-heat-row np-heat-head"><span class="np-heat-name">园</span>' +
      cells12() + '</div>';
    function cells12() {
      var s = '';
      for (var i = 1; i <= 12; i++) s += '<i class="np-heat-lab">' + i + '</i>';
      return '<span class="np-heat-cells">' + s + '</span>';
    }
    host.innerHTML =
      '<div class="np-heat-hd"><b>全年哪几个月能来</b><span>绿=当季适宜 · 浅绿=边缘 · 灰=不建议（手机上左右滑动看全 12 个月）</span></div>' +
      head +
      rows.map(function (r) {
        var cur = r.p.id === park.id;
        return '<div class="np-heat-row' + (cur ? ' is-cur' : '') + '">' +
          '<a class="np-heat-name" href="npark-guide.html?id=' + encodeURIComponent(r.p.id) + '"' +
          (cur ? ' aria-current="page"' : '') + '>' + esc(r.p.name.replace(/国家公园|国立公园/g, '')) + '</a>' +
          '<span class="np-heat-cells">' + r.cells.map(function (v, i) {
            return '<i class="np-heat-c v' + v + '" title="' + esc(r.p.name + ' · ' + (i + 1) + ' 月：' +
              (v === 2 ? '当季适宜' : v === 1 ? '可去，属边缘时段' : '不建议') + '（站内按最佳季节推算）') + '"></i>';
          }).join('') + '</span>' +
          '</div>';
      }).join('') +
      '<p class="np-heat-note">色块由各园“最佳季节”字段推算，不是实时天气；同一月里具体能不能进，还要看当年的封路与预约公告。</p>';
  })();

  /* ============ 4/5. 体力账单 + 这一天跑得完吗 ============ */
  function hav(a, b, c, d) {
    var R = 6371, r = Math.PI / 180;
    var dLat = (c - a) * r, dLon = (d - b) * r;
    var s = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(a * r) * Math.cos(c * r) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.asin(Math.sqrt(s));
  }
  function eleRange() {
    var m = String(park.elevation || '').match(/(\d{2,5})\s*[–\-~至]\s*(\d{2,5})/);
    if (m) return +m[2] - +m[1];
    var one = String(park.elevation || '').match(/(\d{3,5})/);
    return one ? Math.round(+one[1] * 0.18) : 500;
  }
  function diffScore(d) { return d === '高' ? 3 : d === '低' ? 1 : 2; }

  (function () {
    var cards = document.querySelectorAll('#npPlanCards .np-route');
    if (!cards.length) return;
    var stopsAll = (EXTRA[park.id] || {}).stops || [];
    Array.prototype.forEach.call(cards, function (card) {
      var i = +card.getAttribute('data-i');
      var r = (park.routes || [])[i];
      if (!r) return;
      var stops = stopsAll[i] || [];
      var pts = [];
      stops.forEach(function (s) { var c = COORD[park.id + '|' + s]; if (c) pts.push({ n: s, lat: c[0], lon: c[1] }); });

      /* —— 里程与时间 —— */
      var km = 0;
      for (var k = 1; k < pts.length; k++) km += hav(pts[k - 1].lat, pts[k - 1].lon, pts[k].lat, pts[k].lon) * 1.35;
      var isMulti = /多日|3.?5天|天/.test(r.duration || '') && !/半日|一日/.test(r.duration || '');
      var walkKm = isMulti ? Math.max(km * 1.6, 12) : km;
      var climb = Math.round((isMulti ? 1.4 : 0.8) * eleRange() * (diffScore(r.difficulty) / 2));
      var steps = Math.round(walkKm * 1312);
      var fatigue = Math.max(1, Math.min(5, Math.round(diffScore(r.difficulty) + (walkKm > 8 ? 1 : 0) + (climb > 600 ? 1 : 0))));

      /* —— 时间轴 —— */
      var totalMin = 0, run = null;
      if (pts.length > 1) {
        var start = 8 * 60 + 30;
        var drive = km / 38 * 60;          /* 山区公路按 38km/h 保守估 */
        var stay = (pts.length - 2) * 35;  /* 中间节点各留 35 分钟 */
        totalMin = Math.round(drive + stay + 40);
        var end = start + totalMin;
        run = {
          start: start, end: end,
          ok: end < sun.setMin - 30,
          after: end - (sun.setMin - 30)
        };
      }

      var box = document.createElement('div');
      box.className = 'np-budget';
      box.innerHTML =
        '<div class="np-bd-head"><b>体力账单</b><span>按节点与难度估算，非官方里程</span></div>' +
        '<div class="np-bd-grid">' +
        '<div><em>' + (walkKm < 10 ? walkKm.toFixed(1) : Math.round(walkKm)) + ' km</em><span>步行 / 车上移动总里程</span></div>' +
        '<div><em>' + climb + ' m</em><span>累计爬升</span></div>' +
        '<div><em>' + steps.toLocaleString('zh-CN') + '</em><span>预计步数</span></div>' +
        '<div><em class="np-fat f' + fatigue + '">' + '●'.repeat(fatigue) + '○'.repeat(5 - fatigue) + '</em><span>疲劳分 ' + fatigue + '/5</span></div>' +
        '</div>' +
        (run ? '<div class="np-bd-run ' + (run.ok ? 'ok' : 'ng') + '">' +
          '<i class="fas ' + (run.ok ? 'fa-circle-check' : 'fa-triangle-exclamation') + '"></i>' +
          '<span>' + (run.ok
            ? '08:30 出发，约 ' + fmtMin(run.end) + ' 回到起点；日落 ' + sun.set + '，来得及。'
            : '08:30 出发，约 ' + fmtMin(run.end) + ' 才收得回来，已经过了日落（' + sun.set + '）' +
              (run.after > 60 ? '，天黑后还在山里' : '') + '——要么提前 1 小时进园，要么砍掉一个中间点。') +
          '</span></div>' : '') +
        '<p class="np-bd-note">爬升按园区海拔区间与线路难度折算；疲劳分把“下坡伤膝盖”也算进去了，不是体能评级。</p>';
      var track = card.querySelector('.np-track');
      card.insertBefore(box, track || null);
    });
  })();
  function fmtMin(m) { m = Math.round(m); return pad(Math.floor(m / 60)) + ':' + pad(m % 60); }

  /* ============ 6. 四时光线 ============ */
  (function () {
    var host = $('npLight');
    if (!host) return;
    var items = [
      { k: '蓝调（日出处）', t: sun.blueAM, d: '天光刚亮，雪峰与湖面呈冷蓝，适合拍空镜' },
      { k: '黄金时刻（上午）', t: sun.goldAM, d: '侧光斜射，山体有层次；逆光雪峰会发白' },
      { k: '正午', t: sun.noon, d: '顶光最平，适合赶路而不是拍照' },
      { k: '黄金时刻（傍晚）', t: sun.goldPM, d: '暖光打崖壁，日落前 40 分钟到位最稳' },
      { k: '蓝调（日落后）', t: sun.bluePM, d: '天空剩一层蓝，人造光与自然光平衡' },
      { k: '日落', t: sun.set, d: '山区日落比平原快，提前 20 分钟收脚' }
    ];
    host.innerHTML =
      '<div class="np-light-hd"><b>今天的光怎么走</b><span>按坐标算的，' + esc(park.name) + ' · 当前日期</span></div>' +
      '<div class="np-light-strip">' + items.map(function (x) {
        return '<div class="np-light-cell"><em>' + x.t + '</em><b>' + esc(x.k) + '</b><span>' + esc(x.d) + '</span></div>';
      }).join('') + '</div>' +
      '<p class="np-light-note">日出 ' + sun.rise + ' · 日落 ' + sun.set +
      '。时间按经纬度与当日太阳赤纬算，实际受地形遮挡会晚/早十几分钟；高纬园区（冰岛、班夫）季节差更大。</p>';
  })();

  /* ============ 7. 劝退清单 ============ */
  (function () {
    var host = $('npWarn');
    if (!host) return;
    var w = en.warn || [];
    if (!w.length) { host.closest('section').hidden = true; return; }
    host.innerHTML =
      '<div class="np-warn-hd"><b>什么情况下别来</b><span>比“出行贴士”更硬的三条底线</span></div>' +
      w.map(function (t, i) {
        return '<div class="np-warn-item"><em>' + pad(i + 1) + '</em><p>' + esc(t) + '</p></div>';
      }).join('');
  })();

  /* ============ 8. 进园卡 ============ */
  (function () {
    var host = $('npCard');
    if (!host) return;
    var c = en.card || {};
    var official = (park.links || [])[0] || {};
    var amap = 'https://uri.amap.com/marker?position=' + lon + ',' + lat + '&name=' + encodeURIComponent(park.name);
    host.innerHTML =
      '<div class="np-card-sheet" id="npCardSheet">' +
        '<div class="np-card-top"><span class="np-card-brand">MYL · 进园卡</span><span>' + esc(park.country) + (park.province ? ' · ' + esc(park.province) : '') + '</span></div>' +
        '<h3>' + esc(park.name) + '</h3>' +
        '<p class="np-card-en">' + esc(park.en || '') + '</p>' +
        '<div class="np-card-grid">' +
          '<div><span>坐标</span><b>' + lat.toFixed(4) + ', ' + lon.toFixed(4) + '</b></div>' +
          '<div><span>日出 / 日落</span><b>' + sun.rise + ' / ' + sun.set + '</b></div>' +
          '<div><span>最佳季</span><b>' + esc(park.bestSeason) + '</b></div>' +
          '<div><span>建议天数</span><b>' + esc(park.days) + '</b></div>' +
          '<div><span>紧急电话</span><b>' + esc(c.emergency || (isCN ? '110 / 120' : '—')) + '</b></div>' +
          '<div><span>许可</span><b>' + esc(c.permit || '以官方公告为准') + '</b></div>' +
        '</div>' +
        '<div class="np-card-ban"><span>禁区</span>' + esc(c.ban || '遵守园区公告') + '</div>' +
        '<div class="np-card-foot"><a href="' + (official.url || '#') + '" target="_blank" rel="noopener">' + esc(official.name || '官方网站') + '</a>' +
        '<span>·</span><a href="' + amap + '" target="_blank" rel="noopener">地图定位</a>' +
        '<span class="np-card-tip">截图存手机，没信号也能看</span></div>' +
      '</div>' +
      '<div class="np-card-acts">' +
        '<button type="button" class="np-card-btn" id="npCardPrint"><i class="fas fa-print"></i> 打印 / 存 PDF</button>' +
        '<button type="button" class="np-card-btn" id="npCardCopy"><i class="fas fa-copy"></i> 复制要点</i></button>' +
      '</div>';
    var btn = document.getElementById('npCardPrint');
    if (btn) btn.addEventListener('click', function () { window.print(); });
    var cp = document.getElementById('npCardCopy');
    if (cp) cp.addEventListener('click', function () {
      var txt = park.name + '\n坐标 ' + lat.toFixed(4) + ', ' + lon.toFixed(4) +
        '\n日出/日落 ' + sun.rise + ' / ' + sun.set +
        '\n最佳季 ' + park.bestSeason + ' · 建议 ' + park.days +
        '\n紧急电话 ' + (c.emergency || '') + '\n许可 ' + (c.permit || '') + '\n禁区 ' + (c.ban || '');
      var done = function () { cp.innerHTML = '<i class="fas fa-check"></i> 已复制'; setTimeout(function () {
        cp.innerHTML = '<i class="fas fa-copy"></i> 复制要点'; }, 1600); };
      if (navigator.clipboard) navigator.clipboard.writeText(txt).then(done, done);
      else { var ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); done(); }
    });
  })();

  /* ============ 9. 双园串联 ============ */
  (function () {
    var host = $('npCombo');
    if (!host) return;
    var near = DATA.filter(function (p) { return p.id !== park.id && p.region === park.region; })
      .map(function (p) {
        var km = hav(lat, lon, p.coords[1], p.coords[0]);
        return { p: p, km: km, hours: Math.round(km / 70 * 10) / 10 };
      }).sort(function (a, b) { return a.km - b.km; }).slice(0, 3);
    if (!near.length) { host.closest('section').hidden = true; return; }
    host.innerHTML =
      '<div class="np-combo-hd"><b>这趟还能捎上谁</b><span>直线距离折算的公路里程，只算同区域</span></div>' +
      near.map(function (x) {
        var days = (parseInt(park.days) || 3) + (parseInt(x.p.days) || 3) - 1;
        return '<a class="np-combo-item" href="npark-guide.html?id=' + encodeURIComponent(x.p.id) + '">' +
          '<b>' + esc(x.p.name) + '</b>' +
          '<span>' + Math.round(x.km) + ' km · 车程约 ' + x.hours + ' h · 两园连玩约 ' + days + ' 天</span>' +
          '<i class="fas fa-arrow-right"></i></a>';
      }).join('') +
      '<p class="np-combo-note">串两个园意味着多半天到一天在车上；如果只有 3 天，通常不如把一个园走透。</p>';
  })();

  /* ============ 10. 横向对比 ============ */
  (function () {
    var host = $('npCompare');
    if (!host) return;
    var peers = DATA.filter(function (p) { return p.region === park.region && p.id !== park.id; })
      .map(function (p) { return { p: p, km: hav(lat, lon, p.coords[1], p.coords[0]) }; })
      .sort(function (a, b) { return a.km - b.km; })
      .slice(0, 4)
      .map(function (x) { return x.p; });
    peers.unshift(park);
    var rows = [
      { k: '设园', f: function (p) { return (EN[p.id] || {}).founded || '—'; } },
      { k: '海拔', f: function (p) { return p.elevation; } },
      { k: '最佳季', f: function (p) { return p.bestSeason; } },
      { k: '建议天数', f: function (p) { return p.days; } },
      { k: '最累线路', f: function (p) { return '难度 ' + ((p.routes || [])[0] || {}).difficulty; } }
    ];
    host.innerHTML =
      '<div class="np-cmp-hd"><b>' + (isCN ? '中国这 5 个' : '同区域的其他园') + '怎么选</b><span>横向看，不只看单园</span></div>' +
      '<div class="np-cmp-wrap"><table class="np-cmp"><thead><tr><th>维度</th>' +
      peers.map(function (p) { return '<th' + (p.id === park.id ? ' class="is-cur"' : '') + '>' +
        '<a href="npark-guide.html?id=' + encodeURIComponent(p.id) + '">' + esc(p.name.replace(/国家公园|国立公园/g, '')) + '</a></th>'; }).join('') +
      '</tr></thead><tbody>' + rows.map(function (r) {
        return '<tr><th>' + r.k + '</th>' + peers.map(function (p) {
          return '<td' + (p.id === park.id ? ' class="is-cur"' : '') + '>' + esc(r.f(p) || '—') + '</td>';
        }).join('') + '</tr>';
      }).join('') + '</tbody></table></div>';
  })();
})();
