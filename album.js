/* 拾迹集册 v2
   数据：myl-stamps（打卡：key/city/spot/img/date） + myl_wishlist + myl_hunt_stamps（AR 印章）
   派生：城市坐标与省份取自 album-geo.js；里程/星图/年度卡全部由真实记录算出 */
(function () {
  'use strict';

  var $ = function (i) { return document.getElementById(i); };
  var GEO = window.ALBUM_GEO || {};
  var STAMP_KEY = 'myl-stamps';
  var WISH_KEY = 'myl_wishlist';
  var NOTE_KEY = 'myl-ticket-notes';
  var pendingPhotoKey = null;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function load(key, dft) {
    try { var v = JSON.parse(localStorage.getItem(key) || 'null'); return v == null ? dft : v; }
    catch (e) { return dft; }
  }
  function save(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) { } }

  /* ---------- EXIF 解析 ---------- */
  var EXIF_FIELDS = ['Make', 'Model', 'LensModel', 'FocalLength', 'FNumber', 'ExposureTime', 'ISO'];
  var exifCache = {};
  function cleanStr(s) { return String(s == null ? '' : s).replace(/\0+$/g, '').trim(); }
  function fmtShutter(t) {
    if (t == null || isNaN(t)) return '--';
    if (t < 1) return '1/' + Math.round(1 / t);
    return (t >= 1 ? (Math.round(t * 10) / 10) : t) + 's';
  }
  function exifCard(p) {
    if (!p) return [];
    var make = cleanStr(p.Make), model = cleanStr(p.Model);
    var cam = [make, model].filter(Boolean).join(' ');
    var lens = cleanStr(p.LensModel);
    var focal = (p.FocalLength != null && !isNaN(p.FocalLength)) ? Math.round(p.FocalLength) + 'mm' : '';
    var aperture = (p.FNumber != null && !isNaN(p.FNumber)) ? 'f/' + (Math.round(p.FNumber * 10) / 10) : '';
    var shutter = fmtShutter(p.ExposureTime);
    var iso = (p.ISO != null && !isNaN(p.ISO)) ? 'ISO ' + p.ISO : '';
    var rows = [];
    if (cam) rows.push({ l: '相机', v: cam });
    if (lens) rows.push({ l: '镜头', v: lens });
    if (focal) rows.push({ l: '焦距', v: focal });
    if (aperture) rows.push({ l: '光圈', v: aperture });
    if (shutter && shutter !== '--') rows.push({ l: '快门', v: shutter });
    if (iso) rows.push({ l: 'ISO', v: iso });
    return rows;
  }
  function readExif(key, url) {
    if (!url) return Promise.resolve(null);
    if (exifCache[key] !== undefined) return Promise.resolve(exifCache[key]);
    if (!window.exifr || !window.exifr.parse) { exifCache[key] = null; return Promise.resolve(null); }
    return fetch(url).then(function (r) { return r.arrayBuffer(); }).then(function (buf) {
      return window.exifr.parse(buf, { pick: EXIF_FIELDS });
    }).then(function (p) {
      p = p || null; exifCache[key] = p; return p;
    }).catch(function () { exifCache[key] = null; return null; });
  }

  function parseDate(s) {
    if (!s) return null;
    var m = String(s).match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/);
    if (!m) return null;
    return new Date(+m[1], +m[2] - 1, +m[3]);
  }
  function ymd(d) { return d ? d.getFullYear() + '.' + (d.getMonth() + 1) + '.' + d.getDate() : ''; }
  function km2(a, b) {
    var R = 6371, rad = Math.PI / 180;
    var dLat = (b[1] - a[1]) * rad, dLon = (b[0] - a[0]) * rad;
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
  }
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  /* ---------- 打卡数据 ---------- */
  var raw = load(STAMP_KEY, []);
  if (!Array.isArray(raw)) raw = [];
  var ALLREC = raw.map(function (r, i) {
    var d = parseDate(r.date);
    return {
      i: i, key: r.key || '', city: r.city || '', spot: r.spot || '',
      img: (window.MYLPhoto ? (MYLPhoto.get(r.key) || r.img) : (r.img || '')), rawImg: r.img || '',
      date: d, dateStr: r.date || '', geo: GEO[r.city] || null
    };
  });
  ALLREC.sort(function (a, b) {
    if (a.date && b.date) return a.date - b.date;
    if (a.date) return -1;
    if (b.date) return 1;
    return a.i - b.i;
  });

  /* 年份筛选：album.html?year=2025；缺省为全部足迹 */
  var VIEW_YEAR = (function () {
    var m = String(location.search || '').match(/[?&]year=(\d{4})/);
    return m ? m[1] : '';
  })();
  var REC = (VIEW_YEAR
    ? ALLREC.filter(function (r) { return r.date && r.date.getFullYear() === +VIEW_YEAR; })
    : ALLREC).slice();
  var VIEW_YEAR_LABEL = VIEW_YEAR || new Date().getFullYear();

  var CNT = {};
  REC.forEach(function (r) { if (r.geo) CNT[r.city] = (CNT[r.city] || 0) + 1; });
  var cities = Object.keys(CNT);
  var provs = {};
  cities.forEach(function (c) { provs[GEO[c][2]] = (provs[GEO[c][2]] || 0) + 1; });

  var firstDate = REC.length ? REC[0].date : null;
  var lastDate = REC.length ? REC[REC.length - 1].date : null;

  var pts = REC.filter(function (r) { return r.geo; });
  var km = 0, legs = [];
  for (var i = 1; i < pts.length; i++) {
    var A = pts[i - 1], B = pts[i];
    if (A.city === B.city && A.spot === B.spot) continue;
    var d2 = km2(A.geo, B.geo);
    km += d2;
    legs.push({ from: A, to: B, km: d2 });
  }
  var farthest = legs.slice().sort(function (x, y) { return y.km - x.km; })[0] || null;
  var northmost = pts.slice().sort(function (a, b) { return b.geo[1] - a.geo[1]; })[0] || null;
  var southmost = pts.slice().sort(function (a, b) { return a.geo[1] - b.geo[1]; })[0] || null;
  var mostCity = Object.keys(CNT).sort(function (a, b) { return CNT[b] - CNT[a]; })[0] || '';

  var months = {};
  REC.forEach(function (r) { if (r.date) { var m = r.date.getMonth() + 1; months[m] = (months[m] || 0) + 1; } });
  var topMonth = Object.keys(months).sort(function (a, b) { return months[b] - months[a]; })[0] || '';


  /* ---------- 心愿单 ---------- */
  function parseWish() {
    var arr = load(WISH_KEY, []);
    if (!Array.isArray(arr)) return [];
    return arr.map(function (s) {
      var p = String(s).split('|');
      return { type: p[0] === 'food' ? 'food' : 'spot', name: p[1] || '', city: p[2] || '' };
    }).filter(function (w) { return w.name; });
  }
  function wishHref(w) {
    return 'spot-detail.html?type=' + w.type + '&name=' + encodeURIComponent(w.name) +
      (w.city ? '&city=' + encodeURIComponent(w.city) : '');
  }

  /* ---------- 节气（公历近似表，±1 天） ---------- */
  var SOLAR = [[1, 5, '小寒'], [1, 20, '大寒'], [2, 4, '立春'], [2, 19, '雨水'], [3, 6, '惊蛰'], [3, 21, '春分'],
    [4, 5, '清明'], [4, 20, '谷雨'], [5, 6, '立夏'], [5, 21, '小满'], [6, 6, '芒种'], [6, 21, '夏至'],
    [7, 7, '小暑'], [7, 23, '大暑'], [8, 8, '立秋'], [8, 23, '处暑'], [9, 8, '白露'], [9, 23, '秋分'],
    [10, 8, '寒露'], [10, 23, '霜降'], [11, 7, '立冬'], [11, 22, '小雪'], [12, 7, '大雪'], [12, 22, '冬至']];
  function solarOf(d) {
    if (!d) return '';
    var y = d.getFullYear(), best = null, bestAbs = 999;
    SOLAR.forEach(function (s) {
      [y - 1, y, y + 1].forEach(function (yy) {
        var t = new Date(yy, s[0] - 1, s[1]);
        var dd = Math.round((d - t) / 86400000);
        if (Math.abs(dd) < bestAbs) { bestAbs = Math.abs(dd); best = { name: s[2], dd: dd }; }
      });
    });
    if (!best || bestAbs > 8) return '';
    if (bestAbs <= 1) return '在' + best.name + '这天';
    return best.name + (best.dd < 0 ? '前' : '后');
  }

  var PAL = ['#14171c', '#c8402f', '#2f5d8a', '#7a5c1e', '#3f6b45', '#6b3f5e', '#b06a1c'];
  function hueOf(s) {
    var h = 0;
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973;
    return PAL[h % PAL.length];
  }

  /* ================= 1. 封面 ================= */
  (function () {
    $('coverNum').textContent = REC.length;
    $('coverSub').textContent = cities.length + ' 城 · ' + Object.keys(provs).length + ' 省';

    var withImg = REC.filter(function (r) { return r.img; });
    if (withImg.length && $('coverBg')) $('coverBg').style.backgroundImage = 'url("' + withImg[withImg.length - 1].img + '")';

    var line;
    if (!REC.length) {
      line = '这一册还没盖章。去一个地方，拍一张照片，第一张票根就归位了。';
    } else if (REC.length === 1) {
      line = '第一张票根落在 ' + (firstDate ? ymd(firstDate) : '某天') + '，' + (REC[0].city || '某地') + '。册子刚翻开。';
    } else {
      var span = (lastDate && firstDate) ? Math.max(1, Math.round((lastDate - firstDate) / 86400000)) : 0;
      line = '从 ' + ymd(firstDate) + ' 到 ' + ymd(lastDate) + '，' + (span ? span + ' 天里' : '这些天里') +
        '，你把 ' + cities.length + ' 座城做成了 ' + REC.length + ' 张票根。';
    }
    $('coverLine').textContent = line;

    var metas = [];
    if (km > 0) metas.push('路程 ' + fmt(km) + ' km');
    if (northmost) metas.push('最北 ' + northmost.geo[1].toFixed(1) + '°N');
    if (cities.length) metas.push(cities.length + ' 枚城章');
    $('coverMeta').innerHTML = metas.map(function (m) { return '<span>' + esc(m) + '</span>'; }).join('');
  })();

  /* ================= 2. 票根墙 ================= */
  var NOTES = load(NOTE_KEY, {}) || {};
  (function () {
    var wall = $('ticketWall');

    if (!REC.length) {
      wall.innerHTML =
        '<div class="passport">' +
          '<h3>拾 迹 护 照</h3>' +
          '<div class="pp-line"><span>持册人</span><b>MYL 旅行者</b></div>' +
          '<div class="pp-line"><span>签发日</span><b>' + new Date().getFullYear() + '.—.—</b></div>' +
          '<div class="pp-line"><span>已用页数</span><b>000</b></div>' +
          '<div class="pp-visa"><i>第一页空着</i><i>第二页空着</i><i>第三页空着</i>' +
          '<i>第四页空着</i><i>第五页空着</i><i>第六页空着</i></div>' +
          '<div class="pp-acts">' +
            '<a class="b-btn" href="spot-index.html"><i class="fas fa-compass"></i> 看点图鉴</a>' +
            '<a class="b-btn b-btn-solid" href="stamps.html"><i class="fas fa-stamp"></i> 盖第一枚</a>' +
          '</div>' +
        '</div>';
      $('wallCount').textContent = '0 张';
      return;
    }

    function ticketHTML(r, idx) {
      var nk = r.city + '|' + r.spot;
      var note = NOTES[nk];
      if (note === undefined) note = NOTES[nk + '|' + (r.dateStr || idx)] || '';
      var solar = solarOf(r.date);
      return '<div class="tk" data-k="' + esc(nk) + '" data-m="' + (r.date ? r.date.getMonth() + 1 : 0) + '">' +
        '<div class="tk-in">' +
          '<div class="tk-front">' +
            '<div class="tk-band" style="background:' + hueOf(r.city || '') + '"></div>' +
            '<div class="tk-no">NO.' + ('00' + (idx + 1)).slice(-3) + '</div>' +
            '<div class="tk-city">' + esc(r.city || '—') + '</div>' +
            '<div class="tk-name">' + esc(r.spot || '旅程') + '</div>' +
            '<div class="tk-rule"></div>' +
            '<div class="tk-date">' + (r.date ? ymd(r.date) : '未记日期') + '</div>' +
            (solar ? '<div class="tk-solar">' + esc(solar) + '</div>' : '<div class="tk-solar">—</div>') +
            '<div class="tk-stub">' +
              '<div class="tk-bar"></div>' +
              '<div class="tk-hint">点一下 · 看背面</div>' +
            '</div>' +
          '</div>' +
          '<div class="tk-back">' +
            '<div class="tk-photo" data-pk="' + esc(r.key) + '">' + (r.img
              ? '<img src="' + r.img + '" alt="' + esc(r.spot) + '" loading="lazy" />'
              : '<div class="tk-photo-empty">这张票根没有照片<br />盖章时补一张就完整了</div>') + '</div>' +
            '<div class="tk-meta">' +
              '<span><i class="fas fa-location-dot"></i> ' + esc(r.city || '—') + (r.geo ? ' · ' + r.geo[0].toFixed(2) + ', ' + r.geo[1].toFixed(2) : '') + '</span>' +
              '<span><i class="far fa-calendar"></i> ' + (r.dateStr || '未记日期') + '</span>' +
            '</div>' +
            '<div class="tk-exif" data-exif="' + esc(r.key) + '"></div>' +
            '<div class="tk-note" contenteditable="true" spellcheck="false" data-note="' + esc(nk) + '">' +
              esc(note) + '</div>' +
            (r.img ? '<button type="button" class="tk-wp" data-wp-k="' + esc(r.key) + '"><i class="far fa-image"></i> 设为首页背景</button>' : '') +
            '<button type="button" class="tk-photo-btn" data-pk="' + esc(r.key) + '"><i class="fas fa-camera"></i> ' + (r.img ? '换照片' : '补照片') + '</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    }

    /* 按月一节，时间倒序 */
    var byMonth = {};
    REC.forEach(function (r, idx) {
      var m = r.date ? r.date.getMonth() + 1 : 0;
      (byMonth[m] = byMonth[m] || []).push({ r: r, i: idx });
    });
    var mkeys = Object.keys(byMonth).map(Number).sort(function (a, b) { return b - a; });

    var html = mkeys.map(function (m) {
      var items = byMonth[m].slice().reverse();
      return '<div class="tk-month" data-m="' + m + '">' +
        '<div class="tk-mh">' + (m ? m + ' 月' : '未记日期') + '<em>' + items.length + ' 张</em></div>' +
        '<div class="tk-row">' + items.map(function (o) { return ticketHTML(o.r, o.i); }).join('') + '</div>' +
        '</div>';
    }).join('');

    var wish = parseWish();
    var blanks = wish.slice(-2).reverse().map(function (w) {
      return '<a class="tk-blank" href="' + esc(wishHref(w)) + '">' +
        '<i class="far fa-square-plus"></i>' +
        '<b>' + esc(w.name) + '</b>' +
        '<span>' + esc(w.city || '心愿单') + ' · 还没去</span>' +
        '</a>';
    }).join('');

    wall.innerHTML = html + (blanks ? '<div class="tk-month"><div class="tk-mh">留白<em>' + wish.slice(-2).length + ' 个位置</em></div>' +
      '<div class="tk-row">' + blanks + '</div></div>' : '');
    $('wallCount').textContent = REC.length + ' 张';

    wall.addEventListener('click', function (e) {
      var photoBtn = e.target.closest('.tk-photo-btn');
      if (photoBtn) {
        e.preventDefault();
        pendingPhotoKey = photoBtn.getAttribute('data-pk');
        var fp = $('filePhoto'); if (fp) fp.click();
        return;
      }
      var wpBtn = e.target.closest('.tk-wp');
      if (wpBtn) {
        var k = wpBtn.getAttribute('data-wp-k');
        var img = wpBtn.closest('.tk-back').querySelector('.tk-photo img');
        if (img && img.src) {
          try { localStorage.setItem('myl-dh-wall-custom', JSON.stringify(img.src)); } catch (err) { }
          wpBtn.classList.add('done'); wpBtn.innerHTML = '<i class="fas fa-check"></i> 已设为背景';
        }
        return;
      }
      if (e.target.closest('.tk-note') || e.target.closest('.tk-blank')) return;
      var tk = e.target.closest('.tk');
      if (tk) tk.classList.toggle('flip');
    });
    wall.addEventListener('focusout', function (e) {
      var n = e.target.closest && e.target.closest('.tk-note');
      if (!n) return;
      NOTES[n.getAttribute('data-note')] = n.textContent.trim();
      save(NOTE_KEY, NOTES);
    });

    /* 月份筛选（由体温条触发） */
    window.__albumFilter = function (m) {
      var months = wall.querySelectorAll('.tk-month');
      var on = 0;
      Array.prototype.forEach.call(months, function (g) {
        var gm = g.getAttribute('data-m');
        var show = !m || gm === String(m);
        g.classList.toggle('hide', !show);
        if (show) on += g.querySelectorAll('.tk').length;
      });
      $('wallCount').textContent = m ? (m + ' 月 · ' + on + ' 张') : (REC.length + ' 张');
      Array.prototype.forEach.call(document.querySelectorAll('.temp-c'), function (c) {
        c.classList.toggle('on', !!m && c.getAttribute('data-m') === String(m));
      });
    };
    window.__albumFilterMonth = function (m) { window.__albumFilter(m); };
  })();

  /* ================= 足迹地图（d3-geo 五模式，渲染由 globe.js 模块接管） ================= */
  (function () {
    var host = $('globe');
    if (!host) return;
    var mapHost = $('skyMap');
    var points = cities.map(function (c) {
      var g = GEO[c];
      return { city: c, lon: g[0], lat: g[1], prov: g[2], n: CNT[c] };
    });
    window.MYL_GLOBE = { points: points, recs: REC };
    if (!points.length) { host.hidden = true; return; }

    var tabs = document.querySelectorAll('.map-tab');
    tabs.forEach(function (b) {
      b.addEventListener('click', function () {
        tabs.forEach(function (x) { x.classList.toggle('on', x === b); });
        var mode = b.getAttribute('data-mode');
        if (window.MYL_GLOBE_HOOKS && window.MYL_GLOBE_HOOKS.setMode) {
          window.MYL_GLOBE_HOOKS.setMode(mode);
        }
      });
    });
    document.querySelectorAll('.map-zoom-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        if (!window.MYL_GLOBE_HOOKS) return;
        if (b.getAttribute('data-zoom') === 'in') window.MYL_GLOBE_HOOKS.zoomIn();
        else window.MYL_GLOBE_HOOKS.zoomOut();
      });
    });

    /* 点地点回调：在票根墙定位该城（供 globe.js 调用） */
    window.__albumSelectCity = function (city) {
      var tks = document.querySelectorAll('.tk');
      var hit = null;
      tks.forEach(function (tk) {
        var cityEl = tk.querySelector('.tk-city');
        if (cityEl && cityEl.textContent.trim() === city) hit = tk;
      });
      if (hit) {
        hit.scrollIntoView({ behavior: 'smooth', block: 'center' });
        hit.classList.add('flip');
      }
    };
  })();

  /* ================= 3. 星图（高德底图 + 点位覆盖，失败回退 SVG） ================= */
  (function () {
    var host = $('sky'), mapHost = $('skyMap');

    var miss = {};
    REC.forEach(function (r) { if (!r.geo && r.city) miss[r.city] = 1; });
    var missTxt = Object.keys(miss).length ? ' ｜ ' + Object.keys(miss).join('、') + ' 暂无坐标，未上图' : '';

    if (!cities.length) {
      if (mapHost) mapHost.hidden = true;
      if (host) {
        host.hidden = false;
        host.innerHTML = '<p class="sky-hint">还没有带坐标的足迹。打卡会按城市记位置，这里就会亮起来。</p>';
      }
      $('starsNote').textContent = 'EMPTY';
      return;
    }

    /* ---- 有 Leaflet：真底图 ---- */
    if (mapHost && window.L && window.L.map) {
      try {
        var m = L.map(mapHost, { scrollWheelZoom: true, zoomSnap: .5, minZoom: 3 });
        window.__albumMap = m;
        L.tileLayer('https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}', {
          subdomains: ['1', '2', '3', '4'], maxZoom: 18, minZoom: 3,
          attribution: '底图 © 高德地图'
        }).addTo(m);

        var seq = [];
        REC.forEach(function (r) { if (r.geo) seq.push([GEO[r.city][1], GEO[r.city][0]]); });
        if (seq.length > 1) {
          L.polyline(seq, {
            color: '#7a8a12', weight: 2, opacity: .75, dashArray: '1 7', lineCap: 'round'
          }).addTo(m);
        }

        cities.forEach(function (c) {
          var g = GEO[c], n = CNT[c];
          L.circleMarker([g[1], g[0]], {
            radius: 4.5 + Math.min(7, n * 1.7),
            color: '#ffffff', weight: 1.6,
            fillColor: '#b6e51f', fillOpacity: .95
          }).addTo(m).bindPopup('<b>' + esc(c) + '</b><br />' + n + ' 处 · ' + esc(g[2] || ''), {
            closeButton: true, autoPan: true
          });
        });

        var lls = cities.map(function (c) { return [GEO[c][1], GEO[c][0]]; });
        if (lls.length === 1) m.setView(lls[0], 7);
        else m.fitBounds(L.latLngBounds(lls), { padding: [34, 34], maxZoom: 8 });

        var hint = document.createElement('p');
        hint.className = 'sky-hint';
        hint.textContent = cities.length + ' 个城市 · 连线 ' + Math.max(0, seq.length - 1) +
          ' 段 · 直线累加 ' + fmt(km) + ' km（不是实际路程）｜ 点位为城市中心，与底图存在几十米到数百米偏移' + missTxt;
        mapHost.parentNode.insertBefore(hint, mapHost.nextSibling);

        $('starsNote').textContent = cities.length + ' CITY · AMAP';
        return;
      } catch (err) {
        if (mapHost) { mapHost.hidden = true; mapHost.innerHTML = ''; }
      }
    }

    /* ---- 回退：原 SVG 星图 ---- */
    if (mapHost) mapHost.hidden = true;
    host.hidden = false;
    var W = 1000, H = 600, PAD = 46;
    function proj(g) {
      return [PAD + (g[0] - 73) / (135 - 73) * (W - PAD * 2),
              PAD + (54 - g[1]) / (54 - 18) * (H - PAD * 2)];
    }

    var links = '';
    var order = [];
    REC.forEach(function (r) { if (r.geo) order.push(r.city); });
    for (var i2 = 1; i2 < order.length; i2++) {
      if (order[i2] === order[i2 - 1]) continue;
      var a = proj(GEO[order[i2 - 1]]), b = proj(GEO[order[i2]]);
      links += '<line x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + b[0].toFixed(1) +
        '" y2="' + b[1].toFixed(1) + '" stroke="rgba(200,255,61,.22)" stroke-width="1.2" />';
    }

    var dots = cities.map(function (c) {
      var p = proj(GEO[c]), n = CNT[c];
      var r = 3.4 + Math.min(6, n * 1.7);
      return '<g><title>' + esc(c) + ' · ' + n + ' 次</title>' +
        '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + (r + 5).toFixed(1) + '" fill="rgba(200,255,61,.10)" />' +
        '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + r.toFixed(1) +
        '" fill="#c8ff3d" opacity="' + (0.55 + Math.min(.45, n * .15)).toFixed(2) + '" /></g>';
    }).join('');

    var labels = cities.slice().sort(function (x, y) { return CNT[y] - CNT[x]; }).slice(0, 8).map(function (c) {
      var p = proj(GEO[c]);
      return '<text x="' + (p[0] + 9).toFixed(1) + '" y="' + (p[1] - 9).toFixed(1) +
        '" fill="rgba(232,236,241,.7)" font-size="11">' + esc(c) + '</text>';
    }).join('');

    var grid = '';
    for (var g = 0; g <= 6; g++) {
      var gy = PAD + g * (H - PAD * 2) / 6;
      grid += '<line x1="' + PAD + '" y1="' + gy.toFixed(1) + '" x2="' + (W - PAD) + '" y2="' + gy.toFixed(1) + '" stroke="#8fa0b2" />';
    }

    host.innerHTML =
      '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid meet" role="img" aria-label="走过的城市星图">' +
        '<rect width="' + W + '" height="' + H + '" fill="#0c0f14" />' +
        '<g opacity=".12">' + grid + '</g>' + links + dots + labels +
      '</svg>' +
      '<p class="sky-hint">' + cities.length + ' 个城市 · ' + Math.max(0, order.length - 1) + ' 段连线 · 直线累加 ' +
      fmt(km) + ' km（底图没加载出来，先用示意点位）' + missTxt + '</p>';
    $('starsNote').textContent = cities.length + ' CITY';
  })();

  /* ================= 4. 体温条 + 年度卡 ================= */
  (function () {
    var maxM = Math.max.apply(null, [1].concat(Object.keys(months).map(function (m) { return months[m]; })));
    var bars = '';
    for (var m = 1; m <= 12; m++) {
      var v = months[m] || 0;
      bars += '<div class="temp-c" data-m="' + m + '"><div class="temp-bar"><span style="width:' + (v ? Math.max(10, v / maxM * 100) : 0) +
        '%"></span></div><div class="temp-lab">' + m + '</div></div>';
    }
    $('temp').innerHTML = bars;
    $('yearNote').textContent = topMonth ? (topMonth + ' 月最热 · ' + maxM + ' 次') : '无日期';

    if (REC.length) {
      $('temp').addEventListener('click', function (e) {
        var c = e.target.closest('.temp-c');
        if (!c) return;
        var m = c.getAttribute('data-m');
        var on = c.classList.contains('on');
        if (window.__albumFilter) window.__albumFilter(on ? 0 : m);
        if (!on) {
          var wall = document.getElementById('wall');
          if (wall && wall.scrollIntoView) wall.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    }

    var rows = [];
    if (REC.length) rows.push(['去处', REC.length + ' 处']);
    if (cities.length) rows.push(['城市', cities.length + ' 座']);
    if (Object.keys(provs).length) rows.push(['省份', Object.keys(provs).length + ' 个']);
    if (topMonth) rows.push(['最常出发', topMonth + ' 月 · ' + maxM + ' 次']);
    if (northmost) rows.push(['最北', northmost.city + ' ' + northmost.geo[1].toFixed(1) + '°N']);
    if (km > 0) rows.push(['路程', fmt(km) + ' km']);

    $('wrapCard').innerHTML =
      '<div class="wrap-k">MYL · ' + VIEW_YEAR_LABEL + ' 足迹报告</div>' +
      '<p class="wrap-big">' + REC.length + '<em>处</em></p>' +
      '<div class="wrap-lines">' + rows.map(function (r) {
        return '<div><b>' + esc(r[1]) + '</b><span>' + esc(r[0]) + '</span></div>';
      }).join('') + '</div>' +
      '<p class="wrap-judge">' + esc(judgeLine()) + '</p>' +
      '<div class="wrap-sig">' + esc(cities.slice(0, 6).join(' / ') || 'NO DATA') + '</div>';
  })();

  function judgeLine() {
    if (!REC.length) return '空白也是一种状态：册子还没开始写。';
    var north = 0;
    pts.forEach(function (r) { if (r.geo[1] > 33) north++; });
    var northShare = north / Math.max(1, pts.length);
    var repeat = 0;
    Object.keys(CNT).forEach(function (c) { if (CNT[c] > 1) repeat++; });
    if (topMonth && months[topMonth] / REC.length >= .4) {
      return '你是「' + topMonth + ' 月集中出发」型：一年的出行挤在三十天里，剩下十一个月都在攒假。';
    }
    if (northShare >= .6) return '偏北的季节收割机：六成以上票根盖在 33°N 以北，南边还欠着。';
    if (repeat >= 2) return '回访型选手：有几座城，你不是去了一次，是去第二次。';
    if (cities.length >= 5) return '四处开花型：' + cities.length + ' 座城，没有一座待够。';
    return '安静型：票根不多，但每张都留着照片。';
  }

  /* ================= 5. 目录 ================= */
  (function () {
    if (!REC.length) { $('dirBody').innerHTML = '<p class="sec-note">还没有可编目的记录。</p>'; return; }
    var byProv = {};
    REC.forEach(function (r) {
      var p = r.geo ? r.geo[2] : '未归类';
      byProv[p] = byProv[p] || {};
      var c = r.city || '未记城市';
      byProv[p][c] = byProv[p][c] || [];
      byProv[p][c].push(r);
    });
    var provNames = Object.keys(byProv).sort(function (a, b) {
      return Object.keys(byProv[b]).length - Object.keys(byProv[a]).length || a.localeCompare(b);
    });

    $('dirBody').innerHTML = provNames.map(function (p, idx) {
      var cs = byProv[p];
      var cityNames = Object.keys(cs);
      var cnt = cityNames.reduce(function (s, c) { return s + cs[c].length; }, 0);
      var body = cityNames.map(function (c) {
        return '<div class="dir-city"><b>' + esc(c) + '</b><div class="dir-spots">' +
          cs[c].map(function (r) {
            return '<span title="' + esc(r.date ? ymd(r.date) : '') + '">' + esc(r.spot || '—') + '</span>';
          }).join('') + '</div></div>';
      }).join('');
      return '<details class="dir-item"' + (idx === 0 ? ' open' : '') + '>' +
        '<summary><b>' + esc(p) + '</b><span>' + cityNames.length + ' 城 · ' + cnt + ' 处</span></summary>' +
        '<div class="dir-body">' + body + '</div></details>';
    }).join('');
    $('dirNote').textContent = provNames.length + ' PROVINCE';
  })();

  /* ================= 6. 还没去 ================= */
  (function () {
    var wish = parseWish();
    if (!wish.length) {
      $('wishBody').innerHTML = '<p class="sec-note">心愿单是空的。在景点页点「加入心愿单」，这里会替你记着。</p>';
      $('wishNote').textContent = '0';
      return;
    }
    $('wishBody').innerHTML = wish.slice().reverse().map(function (w) {
      return '<a class="wish-item" href="' + esc(wishHref(w)) + '">' +
        '<i class="fas fa-bookmark"></i>' +
        '<b>' + esc(w.name) + '</b>' +
        '<span>' + esc(w.city || '未标城市') + (w.type === 'food' ? ' · 吃' : '') + '</span></a>';
    }).join('');
    $('wishNote').textContent = wish.length + ' 处待办';
  })();

  /* ================= 7. 册尾 · 附页（城章台 + 省版画架） ================= */
  (function () {
    var ORDER = [], INFO = {};
    REC.forEach(function (r) {
      if (!r.city) return;
      var ci = INFO[r.city];
      if (!ci) {
        ci = INFO[r.city] = {
          city: r.city, geo: r.geo, prov: r.geo ? r.geo[2] : '未归类',
          n: 0, first: null, last: null, spots: []
        };
        ORDER.push(r.city);
      }
      ci.n++;
      if (r.spot) ci.spots.push({ name: r.spot, date: r.date });
      if (r.date) {
        if (!ci.first || r.date < ci.first) ci.first = r.date;
        if (!ci.last || r.date > ci.last) ci.last = r.date;
      }
    });

    var INKS = ['#b23a2e', '#2b3a55', '#5b4226', '#5a2d4a', '#22322a', '#8a3e1c'];
    function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973; return h; }
    function sealInk(p) { return INKS[hash(String(p)) % INKS.length]; }
    function shortProv(p) {
      var t = String(p).replace(/(省|市|自治区|特别行政区|壮族|回族|维吾尔|藏族|自治州)/g, '');
      return t || p;
    }
    function pad2(n) { return ('0' + n).slice(-2); }
    function dstr(d) { return d ? d.getFullYear() + '.' + pad2(d.getMonth() + 1) : ''; }
    function dstrFull(d) { return d ? d.getFullYear() + '.' + pad2(d.getMonth() + 1) + '.' + pad2(d.getDate()) : ''; }

    function citySeal(ci, i) {
      var ink = sealInk(ci.prov);
      var nm = ci.city;
      var fs = nm.length <= 2 ? 25 : nm.length === 3 ? 19 : 15;
      var sub = dstr(ci.first) + (ci.n > 1 ? ' · ' + ci.n + ' 次' : '');
      return '<svg viewBox="0 0 120 120" class="st-svg" aria-hidden="true">' +
        '<defs><path id="seal-arc-' + i + '" d="M60,60 m-41,0 a41,41 0 1,1 82,0 a41,41 0 1,1 -82,0"/></defs>' +
        '<circle cx="60" cy="60" r="55" fill="none" stroke="' + ink + '" stroke-width="2.4"/>' +
        '<circle cx="60" cy="60" r="47" fill="none" stroke="' + ink + '" stroke-width=".9" stroke-dasharray="2.5 3.2" opacity=".72"/>' +
        '<text x="60" y="60" text-anchor="middle" font-size="8.4" letter-spacing="1.4" fill="' + ink + '" opacity=".9">' +
        '<textPath href="#seal-arc-' + i + '" startOffset="0">MYL · 拾迹 · 入境 · ENTRY · </textPath></text>' +
        '<text x="60" y="' + (60 + fs * 0.34).toFixed(1) + '" text-anchor="middle" font-size="' + fs +
        '" letter-spacing="1.4" fill="' + ink + '">' + esc(nm) + '</text>' +
        '<text x="60" y="82" text-anchor="middle" font-size="7.4" letter-spacing=".4" fill="' + ink + '" opacity=".82">' + esc(sub) + '</text>' +
        '<text x="60" y="93" text-anchor="middle" font-size="6.2" letter-spacing="1" fill="' + ink + '" opacity=".55">' + esc(shortProv(ci.prov)) + '</text>' +
        '</svg>';
    }

    /* --- 左：城章台 --- */
    if (!ORDER.length) {
      $('stampGrid').innerHTML = '<p class="back-empty">纸上还空着。去记一笔，回来这里就多一枚章。</p>';
      $('deskCount').textContent = '0 枚';
    } else {
      $('stampGrid').innerHTML = ORDER.map(function (c, i) {
        var ci = INFO[c];
        return '<button type="button" class="st got" data-city="' + esc(c) + '"' +
          ' style="--ink:' + sealInk(ci.prov) + ';--rot:' + ((hash(c) % 17) - 8) + 'deg">' +
          '<span class="st-in">' + citySeal(ci, i) + '</span>' +
          '<span class="st-cap">' + ci.n + ' 处</span>' +
          '</button>';
      }).join('');
      $('deskCount').textContent = ORDER.length + ' 枚 · ' + REC.length + ' 处';
    }

    /* --- 右：省版画架 --- */
    var PROVS = [], PMAP = {};
    ORDER.forEach(function (c) {
      var ci = INFO[c];
      var pv = ci.prov;
      var p = PMAP[pv];
      if (!p) { p = PMAP[pv] = { prov: pv, cities: [], n: 0, first: ci.first }; PROVS.push(p); }
      p.cities.push(c);
      p.n += ci.n;
      if (ci.first && (!p.first || ci.first < p.first)) p.first = ci.first;
    });
    PROVS.sort(function (a, b) { return b.n - a.n; });

    var SWATCH = ['#1e2a38', '#2b2420', '#1d2823', '#2c2026', '#22243a', '#2a2a1e'];
    if (!PROVS.length) {
      $('rackSlots').innerHTML = '<p class="back-empty">架子上什么都没有。走过一个省，这里就多一张。</p>';
      $('rackCount').textContent = '0 省';
    } else {
      $('rackSlots').innerHTML = PROVS.map(function (p, i) {
        var bg = SWATCH[hash(p.prov) % SWATCH.length];
        return '<button type="button" class="slot got" data-prov="' + esc(p.prov) + '" style="--bg:' + bg + ';">' +
          '<span class="slot-art art-on">' +
            '<span class="sa-no">No.' + ('0' + (i + 1)).slice(-2) + '</span>' +
            '<span class="pa-cities">' + p.cities.map(function (c) { return '<em>' + esc(c) + '</em>'; }).join('') + '</span>' +
            '<span class="sa-sign">' + p.cities.length + ' 城 · ' + p.n + ' 处</span>' +
          '</span>' +
          '<span class="slot-tag"><b>' + esc(p.prov) + '</b><i>' + p.cities.length + ' 城 / ' + p.n + ' 处</i></span>' +
          '</button>';
      }).join('') +
        (34 - PROVS.length > 0
          ? '<div class="slot-empty"><i>待印</i><span>还差 ' + (34 - PROVS.length) + ' 个省</span></div>'
          : '');
      $('rackCount').textContent = PROVS.length + ' / 34 省已印';
    }

    $('backNote').textContent = 'CITY ' + ORDER.length + ' · PROV ' + PROVS.length;

    /* --- 详情条 --- */
    var box = $('backDetail');
    function showDetail(html) {
      box.innerHTML = html;
      box.hidden = false;
      if (box.scrollIntoView) box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    $('stampGrid').addEventListener('click', function (e) {
      var b = e.target.closest('.st');
      if (!b) return;
      var c = b.getAttribute('data-city');
      var ci = INFO[c];
      if (!ci) return;
      var spots = ci.spots.slice(0, 8).map(function (s) {
        return '<div class="need"><em><i class="fas fa-dot-circle"></i></em><b>' + esc(s.name) + '</b>' +
          '<span>' + esc(dstrFull(s.date)) + '</span></div>';
      }).join('');
      showDetail('<div class="bd-two">' +
        '<div class="bd-seal" style="--ink:' + sealInk(ci.prov) + '">' + citySeal(ci, 999) + '</div>' +
        '<div class="bd-txt">' +
          '<div class="bd-k">城 · ' + esc(shortProv(ci.prov)) + '</div>' +
          '<h3>' + esc(ci.city) + '</h3>' +
          '<div class="bd-poi">首访 ' + esc(dstrFull(ci.first)) + ' · 最近 ' + esc(dstrFull(ci.last)) + ' · ' + ci.n + ' 处</div>' +
          '<div class="need-list">' + spots + (ci.spots.length > 8 ? '<div class="bd-note">还有 ' + (ci.spots.length - 8) + ' 处没列出来</div>' : '') + '</div>' +
          '<div class="bd-acts">' +
            '<a class="b-btn b-btn-solid" href="stamps.html"><i class="fas fa-plus"></i> 这城再记一张</a>' +
            '<a class="b-btn" href="city-guide.html?name=' + encodeURIComponent(ci.city) + '">看这城攻略</a>' +
          '</div>' +
        '</div></div>');
    });

    $('rackSlots').addEventListener('click', function (e) {
      var b = e.target.closest('.slot');
      if (!b) return;
      var pv = b.getAttribute('data-prov');
      var p = PMAP[pv];
      if (!p) return;
      var rows = p.cities.map(function (c) {
        var ci = INFO[c];
        return '<div class="need"><em><i class="fas fa-check"></i></em><b>' + esc(c) + '</b>' +
          '<span>' + dstr(ci.first) + ' · ' + ci.n + ' 处</span></div>';
      }).join('');
      showDetail('<div class="bd-two">' +
        '<div class="bd-art on" style="background:' + SWATCH[hash(p.prov) % SWATCH.length] + ';">' +
          '<span class="ba-k">No.</span><span class="pa-cities pa-big">' +
            p.cities.map(function (c) { return '<em>' + esc(c) + '</em>'; }).join('') + '</span>' +
        '</div>' +
        '<div class="bd-txt">' +
          '<div class="bd-k">省 · ' + p.cities.length + ' 城 / ' + p.n + ' 处</div>' +
          '<h3>' + esc(p.prov) + '</h3>' +
          '<div class="bd-poi">第一次踩进这个省：' + esc(dstrFull(p.first)) + '</div>' +
          '<div class="need-list">' + rows + '</div>' +
          '<div class="bd-note">这张版画是按你在本省去过的城自动排的，多去一座，它就多一个名字。</div>' +
        '</div></div>');
    });
  })();

  /* ================= 9. 页脚：里程章 + 这一年最 ================= */
  (function () {
    $('sealKm').textContent = fmt(km);
    var tops = [];
    if (northmost) tops.push(['最北', northmost.city, northmost.geo[1].toFixed(1) + '°N']);
    if (southmost) tops.push(['最南', southmost.city, southmost.geo[1].toFixed(1) + '°N']);
    if (farthest) tops.push(['最远一趟', farthest.from.city + ' → ' + farthest.to.city, fmt(farthest.km) + ' km']);
    if (mostCity && CNT[mostCity] >= 2) tops.push(['去得最多', mostCity, CNT[mostCity] + ' 次']);
    $('tops').innerHTML = tops.length ? tops.map(function (t) {
      return '<div class="top-badge"><em>' + esc(t[0]) + '</em><b>' + esc(t[1]) + '</b><span>' + esc(t[2]) + '</span></div>';
    }).join('') : '<div class="top-badge"><em>NOTHING YET</em><b>还没有“最”可比</b><span>攒够两张票根，这里会自动排出最北、最南、最远一趟</span></div>';
  })();

  /* ================= 10. 导出 / 导入 / 打印 ================= */
  $('btnExport').addEventListener('click', function () {
    var incPhotos = confirm('导出包里要不要带照片？\n\n确定 = 带照片（文件几 MB，换手机不会丢图）\n取消 = 不带照片（只有几百 KB）');
    var stamps = raw.map(function (s, i) {
      var o = { key: s.key, city: s.city, spot: s.spot, date: s.date };
      var im = window.MYLPhoto ? (MYLPhoto.get(s.key) || s.img || '') : (s.img || '');
      if (incPhotos && im) o.img = im;
      return o;
    });
    var pack = {
      app: 'MYL-拾迹集册', v: 2, at: new Date().toISOString(),
      stamps: stamps, wish: load(WISH_KEY, []), notes: NOTES,
    };
    var blob = new Blob([JSON.stringify(pack)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'myl-album-' + new Date().toISOString().slice(0, 10) + (incPhotos ? '-full' : '-lite') + '.json';
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 3000);
  });

  $('fileImport').addEventListener('change', function (e) {
    var f = e.target.files && e.target.files[0];
    if (!f) return;
    var fr = new FileReader();
    fr.onload = function () {
      var pack;
      try { pack = JSON.parse(fr.result); } catch (err) { alert('这不是有效的 JSON。'); return; }
      if (!pack || !Array.isArray(pack.stamps)) { alert('包里没有 stamps 字段。'); return; }
      var cur = load(STAMP_KEY, []);
      if (!Array.isArray(cur)) cur = [];
      var sig = {};
      cur.forEach(function (s) { sig[(s.key || '') + '|' + (s.city || '') + '|' + (s.spot || '') + '|' + (s.date || '')] = 1; });
      var added = 0;
      pack.stamps.forEach(function (s) {
        var k = (s.key || '') + '|' + (s.city || '') + '|' + (s.spot || '') + '|' + (s.date || '');
        if (!sig[k]) { cur.push(s); sig[k] = 1; added++; }
      });
      /* 导入包里的照片不能写回 localStorage（会撑爆 5MB），先塞进照片仓 */
      var jobs = [];
      cur.forEach(function (s2) {
        if (s2.img) {
          var u = s2.img; delete s2.img;
          if (window.MYLPhoto) jobs.push(MYLPhoto.put(s2.key, u));
        }
      });
      save(STAMP_KEY, cur);
      if (Array.isArray(pack.wish)) {
        var w = load(WISH_KEY, []); if (!Array.isArray(w)) w = [];
        pack.wish.forEach(function (x) { if (w.indexOf(x) < 0) w.push(x); });
        save(WISH_KEY, w);
      }
      if (pack.notes) { Object.keys(pack.notes).forEach(function (k) { if (!NOTES[k]) NOTES[k] = pack.notes[k]; }); save(NOTE_KEY, NOTES); }
      Promise.all(jobs).then(function () {
        alert('导入完成：新增 ' + added + ' 张票根' + (added ? '。' : '（都已存在）。'));
        location.reload();
      });
    };
    fr.readAsText(f);
  });

  $('btnPrint').addEventListener('click', function () { window.print(); });

  /* ---------- 票根补照片 / 换照片 ---------- */
  function shrinkPhoto(file, cb) {
    var reader = new FileReader();
    reader.onload = function (e) {
      var img = new Image();
      img.onload = function () {
        var MAX = 1600, w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
        var sc = Math.min(1, MAX / Math.max(w, h));
        var cv = document.createElement('canvas');
        cv.width = Math.max(1, Math.round(w * sc)); cv.height = Math.max(1, Math.round(h * sc));
        var ctx = cv.getContext('2d');
        if (!ctx) { cb(e.target.result); return; }
        ctx.fillStyle = '#111'; ctx.fillRect(0, 0, cv.width, cv.height);
        ctx.drawImage(img, 0, 0, cv.width, cv.height);
        var q = .85, url = cv.toDataURL('image/jpeg', q);
        while (url.length > 900 * 1024 && q > .45) { q -= .1; url = cv.toDataURL('image/jpeg', q); }
        cb(url);
      };
      img.onerror = function () { alert('这张照片读不出来，换一张试试'); };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  $('filePhoto').addEventListener('change', function () {
    var f = this.files && this.files[0];
    var key = pendingPhotoKey;
    this.value = ''; pendingPhotoKey = null;
    if (!f || !key) return;
    if (f.size > 8 * 1024 * 1024) { alert('图片超过 8MB，换一张小点的。'); return; }
    shrinkPhoto(f, function (url) {
      if (window.MYLPhoto) MYLPhoto.put(key, url);
      var logged = !!(window.MYLStampSync && MYLStampSync.isLoggedIn());
      /* 局部更新对应卡片 */
      Array.prototype.forEach.call(document.querySelectorAll('.tk-photo[data-pk]'), function (b) {
        if (b.getAttribute('data-pk') === key) b.innerHTML = '<img src="' + url + '" alt="" loading="lazy" />';
      });
      Array.prototype.forEach.call(document.querySelectorAll('.tk-photo-btn'), function (b) {
        if (b.getAttribute('data-pk') === key) b.innerHTML = '<i class="fas fa-camera"></i> 换照片';
      });
      fillExif();
      var withImg = REC.filter(function (r) { return window.MYLPhoto && MYLPhoto.get(r.key); });
      if (withImg.length && $('coverBg')) {
        $('coverBg').style.backgroundImage = 'url("' + MYLPhoto.get(withImg[withImg.length - 1].key) + '")';
      }
      if (window.MYLStampSync && logged) {
        MYLStampSync.uploadPhoto(key, url).then(function (res) {
          var ok = res && res.ok;
          alert(ok ? '照片已保存，并已备份到云端。' : '照片已保存到本机；云端备份失败：' + ((res && res.msg) || '未知') + '，可再点一次重试。');
        });
      } else {
        alert('照片已保存到本机；当前未登录，不会上传云端。');
      }
    });
  });

  /* ================= 11. 年度卡存图 ================= */
  $('btnSaveWrap').addEventListener('click', function () {
    var W = 1080, H = 1920;
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var ctx = cv.getContext('2d');

    ctx.fillStyle = '#0f141a'; ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.translate(W * .78, 220); ctx.rotate(24 * Math.PI / 180);
    ctx.fillStyle = 'rgba(200,255,61,.14)'; ctx.fillRect(-160, -160, 320, 320);
    ctx.restore();

    function txt(s, x, y, size, color, font, align) {
      ctx.fillStyle = color || '#eef2f7';
      ctx.font = size + 'px ' + (font || '-apple-system,"PingFang SC","Noto Sans SC",sans-serif');
      ctx.textAlign = align || 'left';
      ctx.fillText(s, x, y);
    }

    txt('MYL · ' + VIEW_YEAR_LABEL + ' 足迹报告', 88, 300, 30, '#8e9aa6', 'ui-monospace,monospace');
    txt(String(REC.length), 84, 500, 190, '#ffffff', 'ui-monospace,monospace,700');
    ctx.font = '190px ui-monospace,monospace';
    var wNum = ctx.measureText(String(REC.length)).width;
    txt('处', 84 + wNum + 16, 500, 40, '#c8ff3d');

    var maxM = Math.max.apply(null, [1].concat(Object.keys(months).map(function (m) { return months[m]; })));
    var y = 640;
    var lines = [];
    if (cities.length) lines.push([cities.length + ' 座城市', '城市']);
    if (Object.keys(provs).length) lines.push([Object.keys(provs).length + ' 个省份', '省份']);
    if (topMonth) lines.push([topMonth + ' 月 · ' + maxM + ' 次', '最常出发']);
    if (km > 0) lines.push([fmt(km) + ' km', '路程']);
    if (northmost) lines.push([northmost.city + ' ' + northmost.geo[1].toFixed(1) + '°N', '最北']);
    if (farthest) lines.push([farthest.from.city + ' → ' + farthest.to.city, '最远一趟']);
    lines.forEach(function (l) {
      txt(l[0], 88, y, 46, '#ffffff', 'ui-monospace,monospace,600');
      txt(l[1], W - 88, y, 26, '#7c8794', undefined, 'right');
      y += 78;
    });

    /* 判词换行 */
    ctx.font = '40px "Noto Serif SC","Songti SC",serif';
    var words = judgeLine(), line = '', yy = y + 70;
    for (var q = 0; q < words.length; q++) {
      var test = line + words[q];
      if (ctx.measureText(test).width > W - 176) { txt(line, 88, yy, 40, '#eef2f7', '"Noto Serif SC","Songti SC",serif'); line = words[q]; yy += 62; }
      else line = test;
    }
    txt(line, 88, yy, 40, '#eef2f7', '"Noto Serif SC","Songti SC",serif');

    txt('yinliangan46-web.github.io/lvyou-wangzhan', 88, H - 110, 24, '#5d6673', 'ui-monospace,monospace');
    txt('拾迹集册 · ' + REC.length + ' 张票根', 88, H - 66, 24, '#5d6673', 'ui-monospace,monospace');
    txt('VOL.' + VIEW_YEAR_LABEL, W - 88, H - 66, 24, '#5d6673', 'ui-monospace,monospace', 'right');

    cv.toBlob(function (blob) {
      shipImage(blob, 'myl-wrapped-' + VIEW_YEAR_LABEL + '.png');
    }, 'image/png');
  });

  /* 存图出口：手机上直接弹预览让用户长按存相册，桌面上才走下载 */
  var PVURL = '', PVBLOB = null, PVNAME = '';

  function downloadBlob(blob, name) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); }, 3000);
  }

  /* blob → 全屏预览。iOS 长按 blob 图没有“存储图像”，
     所以真正的保存走系统分享面板（存储图像/微信），兜底才用 data URL 长按。 */
  function shipImage(blob, name) {
    var mob = /iPad|iPhone|iPod|Android/.test(navigator.userAgent || '');
    if (!mob || !$('pv') || !$('pvImg')) {
      downloadBlob(blob, name);
      return;
    }
    if (PVURL) URL.revokeObjectURL(PVURL);
    PVBLOB = blob;
    PVNAME = name;
    PVURL = URL.createObjectURL(blob);
    $('pvImg').src = PVURL;
    if ($('pvTip')) $('pvTip').textContent = '约 ' + Math.round(blob.size / 1024) + ' KB · ' + name;
    $('pv').hidden = false;
  }

  /* iOS 不支持 share 时，把图换成 data URL，长按才有“存储到照片” */
  function toDataUrlFallback() {
    if (!PVBLOB) return;
    var fr = new FileReader();
    fr.onload = function () {
      $('pvImg').src = fr.result;
      if ($('pvTip')) $('pvTip').textContent = '长按这张图 → 存储到照片';
    };
    fr.readAsDataURL(PVBLOB);
  }

  function shareIt() {
    if (!PVBLOB) return false;
    var file = null;
    try { file = new File([PVBLOB], PVNAME || 'myl.png', { type: PVBLOB.type || 'image/png' }); } catch (e) { file = null; }
    if (file && navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
      navigator.share({ files: [file], title: '拾迹集册' }).catch(function (err) {
        if (err && err.name === 'AbortError') return;
        toDataUrlFallback();
      });
      return true;
    }
    return false;
  }

  function bindPv() {
    if (!$('pvClose')) return;
    $('pvClose').onclick = function () {
      $('pv').hidden = true;
      if (PVURL) { URL.revokeObjectURL(PVURL); PVURL = ''; }
      PVBLOB = null;
      $('pvImg').src = '';
    };
    if ($('pvSave')) {
      $('pvSave').onclick = function () {
        if (!shareIt()) {
          if (PVBLOB && /iPad|iPhone|iPod|Android/.test(navigator.userAgent || '')) {
            toDataUrlFallback();
          } else if (PVBLOB) {
            downloadBlob(PVBLOB, PVNAME);
          }
        }
      };
    }
    if ($('pvDl')) {
      $('pvDl').onclick = function () { if (PVBLOB) downloadBlob(PVBLOB, PVNAME); };
    }
  }
  bindPv();

  /* ================= 12. 整册长图（发朋友圈） ================= */
  $('btnSaveLong').addEventListener('click', function () {
    if (!REC.length) { alert('还没有票根，先记一张再来。'); return; }
    var btn = this, old = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-hourglass-half"></i> 正在拼图…';

    var urls = REC.map(function (r) { return window.MYLPhoto ? MYLPhoto.get(r.key) : (r.img || ''); });
    var loaders = urls.map(function (u) {
      return new Promise(function (res) {
        if (!u) { res(null); return; }
        var im = new Image();
        im.onload = function () { res(im); };
        im.onerror = function () { res(null); };
        im.src = u;
      });
    });

    Promise.all(loaders).then(function (ims) {
      return drawLong(ims).then(function () {
        btn.disabled = false; btn.innerHTML = old;
      });
    }).catch(function (e) {
      alert('拼图失败：' + (e && e.message || '未知原因'));
      btn.disabled = false; btn.innerHTML = old;
    });
  });

  /* Web 墨卡托：世界像素坐标，用来把高德瓦片和城市点对齐 */
  function mercPx(lat, lon, z) {
    var n = 256 * Math.pow(2, z), rad = lat * Math.PI / 180;
    return [(lon + 180) / 360 * n,
      (1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2 * n];
  }

  function pickZoom(pts, w, h) {
    for (var z = 7; z >= 3; z--) {
      var xs = [], ys = [];
      pts.forEach(function (p) {
        var m = mercPx(p[1], p[0], z);
        xs.push(m[0]);
        ys.push(m[1]);
      });
      var bw = Math.max.apply(null, xs) - Math.min.apply(null, xs);
      var bh = Math.max.apply(null, ys) - Math.min.apply(null, ys);
      if (bw <= w - 60 && bh <= h - 60 && (bw >= w * .28 || bh >= h * .28)) return z;
    }
    return 3;
  }

  function tileUrl(z, x, y) {
    var s = ((x + y) % 4) + 1;
    return 'https://webrd0' + s + '.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x=' +
      x + '&y=' + y + '&z=' + z;
  }

  function drawLong(ims) {
    return new Promise(function (resolve, reject) {
      var W = 1080, PAD = 76;
      var FONT = '-apple-system,"PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif';
      var MONO = 'ui-monospace,SFMono-Regular,Menlo,monospace';
      var SERIF = '"Noto Serif SC","Songti SC",serif';
      var INKS = ['#1c232b', '#b23a2e', '#2b3a55', '#5b4226', '#5a2d4a', '#8a3e1c'];

      /* 干支 + 汉字年份（用于封面书法大字） */
      var GAN = '甲乙丙丁戊己庚辛壬癸', ZHI = '子丑寅卯辰巳午未申酉戌亥', CN = '〇一二三四五六七八九';
      function ganzhi(y) { var i = (((y - 4) % 60) + 60) % 60; return GAN[i % 10] + ZHI[i % 12]; }
      function cnYear(y) { return String(y).split('').map(function (d) { return CN[+d]; }).join(''); }

      /* 预载烫金衬线字体，避免导出时回退 */
      if (document.fonts && document.fonts.load) {
        document.fonts.load('700 140px "Noto Serif SC"');
      }

      function chash(x) {
        var h = 0;
        for (var i = 0; i < x.length; i++) h = (h * 31 + x.charCodeAt(i)) >>> 0;
        return h;
      }

      /* 数据 */
      var withPho = [];
      REC.forEach(function (r, i) { if (ims[i]) withPho.push({ r: r, im: ims[i] }); });
      var shots = withPho.slice().reverse();

      /* 邮票尺寸：张数越多列越密，票面按比例缩 */
      var cols = shots.length <= 12 ? 4 : (shots.length <= 24 ? 5 : 6);
      var gap = cols === 4 ? 18 : (cols === 5 ? 14 : 12);
      var cardW = Math.round((W - PAD * 2 - gap * (cols - 1)) / cols);
      var phH = Math.round(cardW * 1.34);
      var headH = Math.round(6 + cardW * .84);
      var footH = Math.round(cardW * .34);
      var cardH = headH + phH + footH;
      var padIn = Math.round(cardW * .07);
      var shotRows = Math.ceil(shots.length / cols);
      var hShot = shotRows ? shotRows * (cardH + gap) + 110 : 0;

      var chRows = Math.ceil(cities.length / 4);
      var dirRows = Math.ceil(cities.length / 2);
      var hDir = cities.length ? dirRows * 62 + 120 : 0;
      var wish = load(WISH_KEY, []);
      if (!Array.isArray(wish)) wish = [];
      var hWish = wish.length ? 176 : 0;

      var H = 780 + 140 + hShot + 760 + 560 + (chRows ? chRows * 226 + 110 : 0) + hDir + hWish + 190;

      var cv = document.createElement('canvas');
      cv.width = W;
      cv.height = H;
      var ctx = cv.getContext('2d');
      if (!ctx) { reject(new Error('浏览器不支持画布')); return; }

      function t(s, x, y, size, color, font, align) {
        ctx.fillStyle = color || '#14171c';
        ctx.font = size + 'px ' + (font || FONT);
        ctx.textAlign = align || 'left';
        ctx.fillText(s, x, y);
      }

      function cover(im, dx, dy, dw, dh) {
        var ir = im.width / im.height, r = dw / dh, w2, h2, x2, y2;
        if (ir > r) { h2 = im.height; w2 = h2 * r; x2 = (im.width - w2) / 2; y2 = 0; }
        else { w2 = im.width; h2 = w2 / r; x2 = 0; y2 = (im.height - h2) / 2; }
        ctx.drawImage(im, x2, y2, w2, h2, dx, dy, dw, dh);
      }

      function wrap(s, x, y, maxW, lh, size, color, font) {
        ctx.font = size + 'px ' + (font || FONT);
        ctx.textAlign = 'left';
        var out = '', yy = y;
        for (var i = 0; i < s.length; i++) {
          var test = out + s[i];
          if (ctx.measureText(test).width > maxW && out) {
            t(out, x, yy, size, color, font, 'left');
            out = s[i];
            yy += lh;
          } else {
            out = test;
          }
        }
        if (out) t(out, x, yy, size, color, font, 'left');
        return yy;
      }

      /* 一张竖长票：文字在上，照片落在票面空白，条形码垫底 */
      function stamp(sx, sy, o, num) {
        var L = -cardW / 2, R = cardW / 2, T = -cardH / 2, B = cardH / 2;
        var ink = INKS[chash(o.r.city) % INKS.length];
        var pad = padIn;

        ctx.save();
        ctx.translate(sx + cardW / 2, sy + cardH / 2);

        ctx.fillStyle = '#fbf8f0';
        ctx.fillRect(L, T, cardW, cardH);
        ctx.fillStyle = ink;
        ctx.fillRect(L, T, cardW, 6);
        ctx.strokeStyle = 'rgba(20,23,28,.10)';
        ctx.lineWidth = 1;
        ctx.strokeRect(L + .5, T + .5, cardW - 1, cardH - 1);

        t('NO.' + ('00' + num).slice(-3), L + pad, T + 6 + cardW * .15, Math.max(7, cardW * .045), '#8a929c', MONO);
        t(o.r.city, L + pad, T + 6 + cardW * .28, Math.max(8, cardW * .062), '#4a525c', FONT);

        var fs2 = Math.min(cardW * .15, 26);
        ctx.font = fs2 + 'px ' + SERIF;
        while (fs2 > 8 && ctx.measureText(o.r.spot).width > cardW - pad * 2) {
          fs2 -= 1;
          ctx.font = fs2 + 'px ' + SERIF;
        }
        ctx.fillStyle = '#14171c';
        ctx.textAlign = 'left';
        ctx.fillText(o.r.spot, L + pad, T + 6 + cardW * .46);

        var yl = T + 6 + cardW * .53;
        ctx.strokeStyle = 'rgba(20,23,28,.16)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(L + pad, yl);
        ctx.lineTo(R - pad, yl);
        ctx.stroke();

        t(o.r.dateStr || '', L + pad, yl + cardW * .13, Math.max(8, cardW * .068), '#2a3038', MONO);
        t(solarOf(o.r.date) || '', L + pad, yl + cardW * .25, Math.max(7, cardW * .055), '#8a8f96', FONT);

        /* 照片：正好落在票面空白处 */
        var pTop = yl + cardW * .31;
        cover(o.im, L + pad, pTop, cardW - pad * 2, phH);

        /* 条形码 */
        var bTop = B - footH + 6;
        var bH = Math.max(12, footH * .42);
        var bx = L + pad;
        var seed = (chash(o.r.key) % 99991) + 1;
        while (bx < R - pad - 1) {
          seed = (seed * 1103515245 + 12345) % 2147483648;
          var bw = 1 + (seed % 3);
          if (Math.floor(seed / 7) % 3) {
            ctx.fillStyle = '#1c232b';
            ctx.fillRect(bx, bTop, bw, bH);
          }
          bx += bw + 1 + (Math.floor(seed / 11) % 2);
        }

        t('MYL · ENTRY', L + pad, B - 9, Math.max(7, cardW * .05), '#9aa0a8', MONO);
        ctx.restore();
      }

      /* 纸底 + 细纹 */
      ctx.fillStyle = '#f3efe5';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(20,23,28,.028)';
      for (var gy = 0; gy < H; gy += 6) ctx.fillRect(0, gy, W, 1);

      /* ---- 封面 ---- */
      var coverIm = withPho.length ? withPho[withPho.length - 1].im : null;
      ctx.fillStyle = '#14171c';
      ctx.fillRect(0, 0, W, 640);
      if (coverIm) {
        ctx.globalAlpha = .28;
        cover(coverIm, 0, 0, W, 640);
        ctx.globalAlpha = 1;
      }
      /* 封面深色渐变遮罩：左侧白字区压暗，保证淡照片上文字与标签清晰 */
      var maskG = ctx.createLinearGradient(0, 0, W, 0);
      maskG.addColorStop(0, 'rgba(10,12,15,.55)');
      maskG.addColorStop(.55, 'rgba(10,12,15,.16)');
      maskG.addColorStop(1, 'rgba(10,12,15,.30)');
      ctx.fillStyle = maskG;
      ctx.fillRect(0, 0, W, 640);

      ctx.strokeStyle = 'rgba(200,255,61,.28)';
      ctx.lineWidth = 1;
      ctx.strokeRect(PAD, 56, W - PAD * 2, 528);

      /* 烫金阿拉伯年份大字（横排，右侧） */
      (function () {
        var fs = 140, cx = 730, cy = 300;
        ctx.save();
        ctx.globalAlpha = .86;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '700 ' + fs + 'px "Noto Serif SC",Georgia,"Times New Roman",serif';
        var grad = ctx.createLinearGradient(0, cy - fs / 2, 0, cy + fs / 2);
        grad.addColorStop(0, '#fbf3d8');
        grad.addColorStop(.35, '#ecd99a');
        grad.addColorStop(.6, '#d8bd6a');
        grad.addColorStop(1, '#b89c4e');
        ctx.shadowColor = 'rgba(0,0,0,.35)';
        ctx.shadowBlur = 8;
        ctx.shadowOffsetY = 3;
        ctx.fillStyle = grad;
        ctx.fillText(VIEW_YEAR_LABEL, cx, cy);
        ctx.shadowColor = 'transparent';
        ctx.lineWidth = 1;
        ctx.strokeStyle = 'rgba(96,70,16,.3)';
        ctx.strokeText(VIEW_YEAR_LABEL, cx, cy);
        ctx.restore();
      })();

      /* 装饰：年份下金线 + 中点菱形 + 星芒 + 英文小字 */
      (function () {
        var cx = 730, cy = 300, gold = '#d8bd6a', light = '#ecd99a';
        function star(x, y, s) {
          ctx.beginPath();
          ctx.moveTo(x, y - s);
          ctx.quadraticCurveTo(x, y, x + s, y);
          ctx.quadraticCurveTo(x, y, x, y + s);
          ctx.quadraticCurveTo(x, y, x - s, y);
          ctx.quadraticCurveTo(x, y, x, y - s);
          ctx.fill();
        }
        ctx.save();
        ctx.globalAlpha = .8;
        ctx.fillStyle = light;
        star(cx + 100, cy - 60, 10);
        star(cx - 106, cy + 56, 8);
        ctx.strokeStyle = gold;
        ctx.lineWidth = 1;
        var ly = 446;
        ctx.beginPath(); ctx.moveTo(cx - 120, ly); ctx.lineTo(cx - 18, ly); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx + 18, ly); ctx.lineTo(cx + 120, ly); ctx.stroke();
        ctx.fillStyle = gold;
        ctx.beginPath();
        ctx.moveTo(cx, ly - 5); ctx.lineTo(cx + 5, ly); ctx.lineTo(cx, ly + 5); ctx.lineTo(cx - 5, ly);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = gold;
        ctx.font = '600 13px ui-monospace,Menlo,monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText('ANNUAL TRAVEL LOG', cx, ly + 16);
        ctx.restore();
      })();

      ctx.fillStyle = '#c8ff3d';
      ctx.fillRect(PAD + 16, 110, 4, 24);
      t('MYL · 拾迹集册', PAD + 30, 122, 24, '#9aa5b2', MONO);
      var MID = 300;
      ctx.save();
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.font = '156px ' + MONO;
      ctx.fillStyle = '#fff';
      ctx.fillText(String(REC.length), PAD + 22, MID);
      var wn = ctx.measureText(String(REC.length)).width;
      ctx.font = '34px ' + FONT;
      ctx.fillStyle = '#c8ff3d';
      ctx.fillText('处足迹', PAD + wn + 34, MID + 4);
      ctx.restore();
      /* 年轻化分隔：亮绿圆点 + 短横线 */
      ctx.save();
      ctx.fillStyle = '#c8ff3d';
      ctx.beginPath(); ctx.arc(PAD + 28, 388, 4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(223,229,236,.28)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(PAD + 44, 388); ctx.lineTo(PAD + 200, 388); ctx.stroke();
      ctx.restore();
      /* 统计小标签：城 / 省 / 里程，三色 chip */
      (function () {
        function rr(x, y, w, h, r) {
          ctx.beginPath();
          ctx.moveTo(x + r, y);
          ctx.arcTo(x + w, y, x + w, y + h, r);
          ctx.arcTo(x + w, y + h, x, y + h, r);
          ctx.arcTo(x, y + h, x, y, r);
          ctx.arcTo(x, y, x + w, y, r);
          ctx.closePath();
        }
        function hexA(hex, a) {
          var n = parseInt(hex.slice(1), 16);
          return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')';
        }
        var chips = [
          { num: String(cities.length), unit: '座城', color: '#c8ff3d' },
          { num: String(Object.keys(provs).length), unit: '个省', color: '#e6c25a' },
          { num: fmt(km), unit: 'km', color: '#7cc4ff' }
        ];
        var chipY = 414, chipH = 44, gap = 12, padX = 14, x = PAD + 28;
        ctx.save();
        chips.forEach(function (c) {
          ctx.font = '700 22px ' + FONT;
          var wNum = ctx.measureText(c.num).width;
          ctx.font = '15px ' + FONT;
          var wUnit = ctx.measureText(c.unit).width;
          var w = padX + wNum + 6 + wUnit + padX;
          rr(x, chipY, w, chipH, 12);
          ctx.fillStyle = hexA(c.color, .10); ctx.fill();
          ctx.strokeStyle = hexA(c.color, .55); ctx.lineWidth = 1; ctx.stroke();
          var midY = chipY + chipH / 2;
          ctx.textBaseline = 'middle';
          ctx.textAlign = 'left';
          ctx.font = '700 22px ' + FONT;
          ctx.fillStyle = c.color;
          ctx.fillText(c.num, x + padX, midY + 1);
          ctx.font = '15px ' + FONT;
          ctx.fillStyle = '#dfe5ec';
          ctx.fillText(c.unit, x + padX + wNum + 6, midY + 1);
          x += w + gap;
        });
        ctx.restore();
      })();
      t('ENTRY BOOK · ' + (REC[0] && REC[0].dateStr ? REC[0].dateStr : ''), PAD + 28, 528, 20, '#7c8794', MONO);

      wrap(judgeLine(), PAD + 10, 726, W - PAD * 2 - 20, 50, 32, '#2a3038', SERIF);
      ctx.strokeStyle = 'rgba(20,23,28,.14)';
      ctx.beginPath();
      ctx.moveTo(PAD, 870);
      ctx.lineTo(W - PAD, 870);
      ctx.stroke();

      var y = 780 + 140;

      /* ---- 邮票页 ---- */
      if (shotRows) {
        t('邮票页', PAD, y - 26, 26, '#8a7355', SERIF);
        t('STAMPS · 全部 ' + shots.length + ' 张', W - PAD, y - 26, 16, '#a29a8b', MONO, 'right');
        shots.forEach(function (o, i) {
          var c = i % cols, rr = Math.floor(i / cols);
          stamp(PAD + c * (cardW + gap), y + rr * (cardH + gap), o, shots.length - i);
        });
        y += shotRows * (cardH + gap) + 110;
      }

      /* ---- 星图（真底图） ---- */
      var skyRect = { x: PAD, y: y, w: W - PAD * 2, h: 700 };
      ctx.fillStyle = '#0d1117';
      ctx.fillRect(skyRect.x, skyRect.y, skyRect.w, skyRect.h);
      t('走过的城市', skyRect.x + 30, skyRect.y + 48, 26, '#c8ff3d', SERIF);
      t('MAP · ' + cities.length + ' CITY', skyRect.x + skyRect.w - 30, skyRect.y + 48, 15, 'rgba(232,236,241,.5)', MONO, 'right');

      var mapArea = { x: skyRect.x + 20, y: skyRect.y + 78, w: skyRect.w - 40, h: skyRect.h - 130 };
      var pts = cities.map(function (c) { return GEO[c]; });
      var z = pickZoom(pts, mapArea.w, mapArea.h);
      var ms = pts.map(function (g) { return mercPx(g[1], g[0], z); });
      var minx = Math.min.apply(null, ms.map(function (m) { return m[0]; }));
      var maxx = Math.max.apply(null, ms.map(function (m) { return m[0]; }));
      var miny = Math.min.apply(null, ms.map(function (m) { return m[1]; }));
      var maxy = Math.max.apply(null, ms.map(function (m) { return m[1]; }));
      var ox = (minx + maxx) / 2 - mapArea.w / 2;
      var oy = (miny + maxy) / 2 - mapArea.h / 2;

      function toPx(g) {
        var m = mercPx(g[1], g[0], z);
        return [mapArea.x + m[0] - ox, mapArea.y + m[1] - oy];
      }

      var tx0 = Math.floor(ox / 256), tx1 = Math.floor((ox + mapArea.w) / 256);
      var ty0 = Math.floor(oy / 256), ty1 = Math.floor((oy + mapArea.h) / 256);
      var maxT = Math.pow(2, z) - 1;
      var jobs = [];
      for (var tx = tx0; tx <= tx1; tx++) {
        for (var ty = ty0; ty <= ty1; ty++) {
          if (ty < 0 || ty > maxT || tx < 0 || tx > maxT) continue;
          jobs.push({ tx: tx, ty: ty });
        }
      }

      function paintSky() {
        ctx.save();
        ctx.beginPath();
        ctx.rect(mapArea.x, mapArea.y, mapArea.w, mapArea.h);
        ctx.clip();
        jobs.forEach(function (j) {
          if (j.im) ctx.drawImage(j.im, mapArea.x + j.tx * 256 - ox, mapArea.y + j.ty * 256 - oy, 256, 256);
        });
        ctx.restore();

        ctx.fillStyle = 'rgba(9,13,19,.56)';
        ctx.fillRect(mapArea.x, mapArea.y, mapArea.w, mapArea.h);

        ctx.strokeStyle = 'rgba(200,255,61,.34)';
        ctx.lineWidth = 1.4;
        var prev = null;
        REC.forEach(function (r) {
          if (!r.geo) return;
          var p = toPx(r.geo);
          if (prev && (Math.abs(prev[0] - p[0]) > .5 || Math.abs(prev[1] - p[1]) > .5)) {
            ctx.beginPath();
            ctx.moveTo(prev[0], prev[1]);
            ctx.lineTo(p[0], p[1]);
            ctx.stroke();
          }
          prev = p;
        });

        cities.forEach(function (c) {
          var p = toPx(GEO[c]), n = CNT[c];
          var rr2 = 3.2 + Math.min(6, n * 1.6);
          ctx.beginPath();
          ctx.arc(p[0], p[1], rr2 + 2, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(200,255,61,.18)';
          ctx.fill();
          ctx.beginPath();
          ctx.arc(p[0], p[1], rr2, 0, Math.PI * 2);
          ctx.fillStyle = '#c8ff3d';
          ctx.fill();
        });

        cities.slice().sort(function (a, b) { return CNT[b] - CNT[a]; }).slice(0, 7).forEach(function (c) {
          var p = toPx(GEO[c]);
          t(c, p[0] + 9, p[1] - 9, 16, 'rgba(232,236,241,.82)', FONT);
        });
        t('底图 © 高德地图 · 点位为城市中心', skyRect.x + 30, skyRect.y + skyRect.h - 22, 12, 'rgba(232,236,241,.35)', MONO);
      }

      /* ---- 账目 ---- */
      y = skyRect.y + skyRect.h + 20;
      t('这一年的账', PAD, y + 46, 26, '#8a7355', SERIF);
      t('LEDGER', W - PAD, y + 46, 15, '#a29a8b', MONO, 'right');

      var mmax = 0;
      Object.keys(months).forEach(function (k) { if (months[k] > mmax) mmax = months[k]; });

      var rows2 = [
        ['去过 ' + cities.length + ' 座城', Object.keys(provs).length + ' 个省'],
        [REC.length + ' 处足迹', Object.keys(months).length + ' 个月'],
        [fmt(km) + ' km', '直线累加']
      ];
      rows2.forEach(function (l, i2) {
        var yy2 = y + 132 + i2 * 92;
        t(l[0], PAD, yy2, 40, '#14171c', MONO);
        t(l[1], W - PAD, yy2, 22, '#8a929c', FONT, 'right');
        ctx.strokeStyle = 'rgba(20,23,28,.10)';
        ctx.beginPath();
        ctx.moveTo(PAD, yy2 + 26);
        ctx.lineTo(W - PAD, yy2 + 26);
        ctx.stroke();
      });
      if (topMonth) t('最常出发 ' + topMonth + ' 月 · ' + mmax + ' 次', PAD, y + 132 + 3 * 92, 28, '#4a525c');
      if (northmost) t('最北 ' + northmost.city + ' ' + northmost.geo[1].toFixed(1) + '°N', W - PAD, y + 132 + 3 * 92, 22, '#8a929c', FONT, 'right');

      y += 560;

      /* ---- 城章墙 ---- */
      if (chRows) {
        t('城章墙', PAD, y + 44, 26, '#8a7355', SERIF);
        t('CITY SEALS', W - PAD, y + 44, 15, '#a29a8b', MONO, 'right');
        cities.forEach(function (c, i3) {
          var col = i3 % 4, rw = Math.floor(i3 / 4);
          var cw2 = (W - PAD * 2) / 4;
          var cx = PAD + col * cw2 + cw2 / 2;
          var cy = y + 96 + rw * 226 + 70;
          var ink = INKS[chash(c) % INKS.length];
          ctx.strokeStyle = ink;
          ctx.fillStyle = ink;
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.arc(cx, cy, 74, 0, Math.PI * 2);
          ctx.stroke();
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(cx, cy, 66, 0, Math.PI * 2);
          ctx.stroke();

          var name = c.replace(/市$/, '');
          var fs = name.length <= 2 ? 34 : (name.length === 3 ? 27 : 22);
          ctx.font = fs + 'px ' + SERIF;
          ctx.textAlign = 'center';
          ctx.fillText(name, cx, cy + fs / 3 - 6);
          ctx.font = '13px ' + FONT;
          ctx.fillText((GEO[c][2] || '') + ' · ' + CNT[c] + ' 次', cx, cy + 30);
          ctx.font = '10px ' + MONO;
          ctx.fillText('MYL · ENTRY', cx, cy - 40);
        });
        y += chRows * 226 + 110;
      }

      /* ---- 目录 ---- */
      if (cities.length) {
        t('目录', PAD, y + 44, 26, '#8a7355', SERIF);
        t('INDEX · 省 / 城 / 点', W - PAD, y + 44, 15, '#a29a8b', MONO, 'right');
        ctx.strokeStyle = 'rgba(20,23,28,.12)';
        ctx.beginPath();
        ctx.moveTo(PAD, y + 66);
        ctx.lineTo(W - PAD, y + 66);
        ctx.stroke();

        var perCol = Math.ceil(cities.length / 2);
        var colW = (W - PAD * 2) / 2;
        cities.forEach(function (c, i4) {
          var col2 = Math.floor(i4 / perCol), row2 = i4 % perCol;
          var ix = PAD + col2 * colW, iy = y + 106 + row2 * 62;
          t(c, ix, iy, 22, '#1c232b', SERIF);
          t(GEO[c][2] || '', ix + 100, iy, 12, '#a29a8b', MONO);
          var spots = REC.filter(function (r) { return r.city === c; }).map(function (r) { return r.spot; });
          var line2 = spots.slice(0, 3).join(' · ') + (spots.length > 3 ? ' · 等 ' + spots.length + ' 处' : '');
          t(line2, ix, iy + 24, 13, '#6a727e', FONT);
        });
        y += hDir;
      }

      /* ---- 还没去 ---- */
      if (hWish) {
        t('还没去', PAD, y + 44, 26, '#8a7355', SERIF);
        t('WISH LIST · ' + wish.length, W - PAD, y + 44, 15, '#a29a8b', MONO, 'right');
        var wl = wish.slice(0, 6).map(function (w2) {
          var parts = String(w2).split('|');
          return (parts[1] || '') + (parts[2] ? '·' + parts[2] : '');
        });
        var wlTxt = wl.join('　');
        if (wish.length > 6) wlTxt += '　…还差 ' + (wish.length - 6) + ' 处';
        wrap(wlTxt, PAD, y + 92, W - PAD * 2, 40, 20, '#4a525c', FONT);
        y += hWish;
      }

      /* ---- 页尾 ---- */
      ctx.fillStyle = '#14171c';
      ctx.fillRect(0, H - 170, W, 170);
      t('拾迹集册 · ' + REC.length + ' 张票根 · ' + new Date().toISOString().slice(0, 10), PAD, H - 96, 22, '#9aa5b2', MONO);
      t('yinliangan46-web.github.io/lvyou-wangzhan', PAD, H - 52, 20, '#6a7480', MONO);

      /* ---- 瓦片到位后补星图，再导出 ---- */
      var done = 0;
      var finished = false;

      function finish() {
        if (finished) return;
        finished = true;
        cv.toBlob(function (blob) {
          shipImage(blob, 'myl-album-' + new Date().toISOString().slice(0, 10) + '.png');
          resolve();
        }, 'image/png');
      }

      if (!jobs.length) {
        paintSky();
        finish();
        return;
      }

      jobs.forEach(function (j) {
        var im = new Image();
        im.crossOrigin = 'anonymous';
        im.onload = function () {
          j.im = im;
          done += 1;
          if (done === jobs.length) { paintSky(); finish(); }
        };
        im.onerror = function () {
          done += 1;
          if (done === jobs.length) { paintSky(); finish(); }
        };
        im.src = tileUrl(z, j.tx, j.ty);
      });

      /* 兜底：8 秒还没齐就先出图 */
      setTimeout(function () {
        if (!finished) {
          try { paintSky(); } catch (e) { }
          finish();
        }
      }, 8000);
    });
  }

  /* ================= 年份切换条 ================= */
  (function renderYearBar() {
    var bar = $('yearBar');
    if (!bar) return;
    var years = [];
    ALLREC.forEach(function (r) {
      if (r.date) { var y = r.date.getFullYear(); if (years.indexOf(y) < 0) years.push(y); }
    });
    years.sort(function (a, b) { return b - a; });
    function chip(label, href, active) {
      return '<a class="yb-chip' + (active ? ' on' : '') + '" href="' + href + '">' + esc(label) + '</a>';
    }
    var html = chip('全部足迹', 'album.html', !VIEW_YEAR);
    years.forEach(function (y) {
      html += chip(y + ' 年', 'album.html?year=' + y, VIEW_YEAR === String(y));
    });
    bar.innerHTML = html;
  })();

  /* ================= 11. 照片仓就绪后补图 ================= */
  function exifHTML(rows) {
    if (!rows.length) return '';
    return rows.map(function (x) {
      return '<span class="ex"><em>' + esc(x.l) + '</em>' + esc(x.v) + '</span>';
    }).join('');
  }
  function fillExif() {
    var boxes = document.querySelectorAll('[data-exif]');
    for (var i = 0; i < boxes.length; i++) {
      var box = boxes[i], key = box.getAttribute('data-exif');
      var url = (window.MYLPhoto && MYLPhoto.get(key)) || '';
      if (!url) { var rec = ALLREC.find(function (r) { return r.key === key; }); if (rec) url = rec.img; }
      if (!url) continue;
      (function (b, k, u) {
        readExif(k, u).then(function (p) {
          var rows = exifCard(p);
          if (rows.length) { b.innerHTML = exifHTML(rows); b.classList.add('on'); }
          else { b.classList.remove('on'); b.innerHTML = ''; }
        });
      })(box, key, url);
    }
  }

  /* ---------- 从云端同步照片 ---------- */
  function refreshWallPhotos() {
    var boxes = document.querySelectorAll('.tk-photo[data-pk]');
    for (var i = 0; i < boxes.length; i++) {
      var b = boxes[i], k = b.getAttribute('data-pk');
      var u = window.MYLPhoto ? MYLPhoto.get(k) : '';
      if (u) b.innerHTML = '<img src="' + u + '" alt="" loading="lazy" />';
    }
    fillExif();
  }
  (function bindSyncBtn() {
    var btn = $('btnSyncPhoto');
    if (!btn) return;
    btn.addEventListener('click', function () {
      if (!window.MYLStampSync || !MYLStampSync.isLoggedIn()) {
        alert('请先在「账号」页登录，再从云端补回照片');
        return;
      }
      btn.disabled = true;
      btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 正在同步…';
      function restore() {
        MYLStampSync.restorePhotos().then(function (res) {
          refreshWallPhotos();
          var msg = '补回 ' + res.restored.length + ' 张';
          if (res.missing.length) msg += '；' + res.missing.length + ' 张云端没存过（无法找回）';
          if (res.failed.length) msg += '；' + res.failed.length + ' 张网络失败，可再点一次重试';
          alert(msg);
        }).catch(function () { alert('同步失败，请稍后重试'); })
          .then(function () {
            btn.disabled = false;
            btn.innerHTML = '<i class="fas fa-rotate"></i> 同步照片';
          });
      }
      restore();
    });
  })();

  if (window.MYLPhoto) {
    MYLPhoto.init().then(function () {
      var boxes = document.querySelectorAll('.tk-photo[data-pk]');
      for (var i = 0; i < boxes.length; i++) {
        var u = MYLPhoto.get(boxes[i].getAttribute('data-pk'));
        if (!u) continue;
        var img = boxes[i].querySelector('img');
        if (img) { img.src = u; }
        else { boxes[i].innerHTML = '<img src="' + u + '" alt="" loading="lazy" />'; }
      }
      var withImg = REC.filter(function (r) { return MYLPhoto.get(r.key); });
      if (withImg.length && $('coverBg')) {
        $('coverBg').style.backgroundImage = 'url("' + MYLPhoto.get(withImg[withImg.length - 1].key) + '")';
      }
      fillExif();
    });
  } else {
    fillExif();
  }

  /* ================= 12. 灯箱（点击照片放大 + 参数） ================= */
  (function lightbox() {
    var lb = document.createElement('div');
    lb.className = 'lb'; lb.innerHTML =
      '<div class="lb-mask"></div><div class="lb-body">' +
      '<img class="lb-img" alt="" />' +
      '<div class="lb-exif"></div>' +
      '<button class="lb-close" type="button" aria-label="关闭"><i class="fas fa-xmark"></i></button>' +
      '</div>';
    document.body.appendChild(lb);
    var img = lb.querySelector('.lb-img'), ex = lb.querySelector('.lb-exif');
    function open(key, url) {
      if (!url) return;
      img.src = url; ex.innerHTML = '<span class="lb-loading">读取拍摄参数…</span>';
      lb.classList.add('on');
      readExif(key, url).then(function (p) {
        var rows = exifCard(p);
        ex.innerHTML = rows.length ? exifHTML(rows) : '<span class="lb-note">这张照片未保留 EXIF 参数</span>';
      });
    }
    function close() { lb.classList.remove('on'); img.src = ''; ex.innerHTML = ''; }
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (t && t.classList && t.classList.contains('lb-close')) { close(); return; }
      if (t && t.classList && t.classList.contains('lb-mask')) { close(); return; }
      var ph = t.closest ? t.closest('.tk-photo img') : null;
      if (ph) {
        var box = ph.closest('.tk-photo');
        var key = box ? box.getAttribute('data-pk') : '';
        open(key, ph.src);
      }
    });
  })();

})();
