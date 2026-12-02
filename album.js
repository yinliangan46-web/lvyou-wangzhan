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
  var REC = raw.map(function (r, i) {
    var d = parseDate(r.date);
    return {
      i: i, key: r.key || '', city: r.city || '', spot: r.spot || '',
      img: (window.MYLPhoto ? MYLPhoto.get(r.key) : (r.img || '')), rawImg: r.img || '',
      date: d, dateStr: r.date || '', geo: GEO[r.city] || null
    };
  });
  REC.sort(function (a, b) {
    if (a.date && b.date) return a.date - b.date;
    if (a.date) return -1;
    if (b.date) return 1;
    return a.i - b.i;
  });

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
            '<div class="tk-note" contenteditable="true" spellcheck="false" data-note="' + esc(nk) + '">' +
              esc(note) + '</div>' +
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
      '<div class="wrap-k">MYL · ' + new Date().getFullYear() + ' 足迹报告</div>' +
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

    txt('MYL · ' + new Date().getFullYear() + ' 足迹报告', 88, 300, 30, '#8e9aa6', 'ui-monospace,monospace');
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

    cv.toBlob(function (blob) {
      shipImage(blob, 'myl-wrapped-' + new Date().getFullYear() + '.png');
    }, 'image/png');
  });

  /* 存图出口：手机上直接弹预览让用户长按存相册，桌面上才走下载 */
  var PVURL = '';
  function shipImage(blob, name) {
    var url = URL.createObjectURL(blob);
    var mob = /iPad|iPhone|iPod|Android/.test(navigator.userAgent || '');
    if (mob && $('pv') && $('pvImg')) {
      if (PVURL) URL.revokeObjectURL(PVURL);
      PVURL = url;
      $('pvImg').src = url;
      if ($('pvSize')) $('pvSize').textContent = '约 ' + Math.round(blob.size / 1024) + ' KB · ' + name;
      $('pv').hidden = false;
      $('pv').scrollTop = 0;
      return;
    }
    var a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); }, 3000);
  }

  function bindPv() {
    if (!$('pvClose')) return;
    $('pvClose').onclick = function () {
      $('pv').hidden = true;
      if (PVURL) { URL.revokeObjectURL(PVURL); PVURL = ''; $('pvImg').src = ''; }
    };
  }
  bindPv();

  /* ================= 12. 整册长图（发朋友圈） ================= */
  $('btnSaveLong').addEventListener('click', function () {
    if (!REC.length) { alert('还没有票根，先记一张再来。'); return; }
    var btn = this, old = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-hourglass-half"></i> 正在拼图…';

    var urls = REC.map(function (r) { return window.MYLPhoto ? MYLPhoto.get(r.key) : (r.img || ''); });
    Promise.all(urls.map(function (u) {
      return new Promise(function (res) {
        if (!u) return res(null);
        var im = new Image();
        im.onload = function () { res(im); };
        im.onerror = function () { res(null); };
        im.src = u;
      });
    })).then(function (ims) {
      try { drawLong(ims); } catch (e) { alert('拼图失败：' + (e && e.message || '未知原因')); }
      btn.disabled = false; btn.innerHTML = old;
    });
  });

  function drawLong(ims) {
    var W = 1080, PAD = 76;
    var FONT = '-apple-system,"PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif';
    var MONO = 'ui-monospace,SFMono-Regular,Menlo,monospace';
    var SERIF = '"Noto Serif SC","Songti SC",serif';
    function chash(x) { var h = 0; for (var i = 0; i < x.length; i++) h = (h * 31 + x.charCodeAt(i)) >>> 0; return h; }

    var withPho = [];
    REC.forEach(function (r, i) { if (ims[i]) withPho.push({ r: r, im: ims[i] }); });
    var shots = withPho.slice(-9).reverse();

    var cols = 3, gap = 22;
    var cellW = Math.round((W - PAD * 2 - gap * (cols - 1)) / cols);
    var cellH = Math.round(cellW * .74);
    var shotRows = Math.ceil(shots.length / cols);
    var hShot = shotRows ? shotRows * (cellH + gap) + 96 : 0;

    var chRows = Math.ceil(cities.length / 4);
    var H = 900 + hShot + 820 + 640 + (chRows ? chRows * 236 + 110 : 0) + 210;

    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var ctx = cv.getContext('2d');
    if (!ctx) { alert('这台设备的浏览器不支持画布导出，直接用系统截屏吧。'); return; }

    function t(s, x, y, size, color, font, align) {
      ctx.fillStyle = color || '#14171c';
      ctx.font = size + 'px ' + (font || FONT);
      ctx.textAlign = align || 'left';
      ctx.fillText(s, x, y);
    }
    function wrap(s, x, y, maxW, lh, size, color, font) {
      ctx.font = size + 'px ' + (font || FONT);
      ctx.textAlign = 'left';
      var out = '', yy = y;
      for (var i = 0; i < s.length; i++) {
        var test = out + s[i];
        if (ctx.measureText(test).width > maxW && out) {
          t(out, x, yy, size, color, font, 'left'); out = s[i]; yy += lh;
        } else out = test;
      }
      if (out) t(out, x, yy, size, color, font, 'left');
      return yy;
    }

    /* 纸底 */
    ctx.fillStyle = '#f3efe5'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(20,23,28,.03)';
    for (var gy = 0; gy < H; gy += 6) ctx.fillRect(0, gy, W, 1);

    var y = 0;

    /* ---- 封面 ---- */
    var coverIm = withPho.length ? withPho[withPho.length - 1].im : null;
    ctx.fillStyle = '#14171c'; ctx.fillRect(0, 0, W, 720);
    if (coverIm) {
      var ir = coverIm.width / coverIm.height, r2 = W / 720, sw, sh, sx, sy;
      if (ir > r2) { sh = coverIm.height; sw = sh * r2; sx = (coverIm.width - sw) / 2; sy = 0; }
      else { sw = coverIm.width; sh = sw / r2; sx = 0; sy = (coverIm.height - sh) / 2; }
      ctx.globalAlpha = .30;
      ctx.drawImage(coverIm, sx, sy, sw, sh, 0, 0, W, 720);
      ctx.globalAlpha = 1;
    }
    t('MYL · 拾迹集册', PAD, 108, 26, '#9aa5b2', MONO);
    t(String(REC.length), PAD - 6, 360, 168, '#fff', MONO);
    ctx.font = '168px ' + MONO;
    var wn = ctx.measureText(String(REC.length)).width;
    t('处足迹', PAD + wn + 14, 360, 36, '#c8ff3d');
    t(cities.length + ' 座城 · ' + Object.keys(provs).length + ' 个省 · ' + fmt(km) + ' km', PAD, 430, 30, '#dfe5ec');
    t('拾迹 · ' + (REC[0] && REC[0].dateStr ? REC[0].dateStr : '') + ' 起', PAD, 660, 22, '#8b96a3', MONO);

    ctx.fillStyle = '#f3efe5'; ctx.fillRect(0, 720, W, 180);
    var jy = wrap(judgeLine(), PAD, 812, W - PAD * 2, 54, 36, '#2a3038', SERIF);

    y = 900;

    /* ---- 票根照片墙 ---- */
    if (shotRows) {
      t('最近的 ' + shots.length + ' 张票根', PAD, y + 34, 24, '#8a7355', MONO);
      for (var i = 0; i < shots.length; i++) {
        var c = i % cols, rr = Math.floor(i / cols);
        var bx = PAD + c * (cellW + gap), by = y + 62 + rr * (cellH + gap);
        var im2 = shots[i].im, ir2 = im2.width / im2.height, r3 = cellW / cellH;
        var w2, h2, x2, y2;
        if (ir2 > r3) { h2 = im2.height; w2 = h2 * r3; x2 = (im2.width - w2) / 2; y2 = 0; }
        else { w2 = im2.width; h2 = w2 / r3; x2 = 0; y2 = (im2.height - h2) / 2; }
        ctx.drawImage(im2, x2, y2, w2, h2, bx, by, cellW, cellH);
        t(shots[i].r.city + ' · ' + shots[i].r.spot, bx + 2, by + cellH + 26, 20, '#5c6470', FONT);
      }
      y += shotRows * (cellH + gap) + 96;
    }

    /* ---- 星图 ---- */
    var sy0 = y;
    ctx.fillStyle = '#0d1117'; ctx.fillRect(PAD, sy0, W - PAD * 2, 720);
    t('走过的城市', PAD + 34, sy0 + 52, 22, 'rgba(232,236,241,.55)', MONO);
    var mx = PAD + 40, my = sy0 + 90, mw = W - PAD * 2 - 80, mh = 570;
    function pj(g) {
      return [mx + (g[0] - 73) / (135 - 73) * mw, my + (54 - g[1]) / (54 - 18) * mh];
    }
    ctx.strokeStyle = 'rgba(143,160,178,.14)'; ctx.lineWidth = 1;
    for (var gi = 0; gi <= 5; gi++) {
      var ly = my + gi * mh / 5;
      ctx.beginPath(); ctx.moveTo(mx, ly); ctx.lineTo(mx + mw, ly); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(200,255,61,.30)';
    var prev = null;
    REC.forEach(function (r) {
      if (!r.geo) return;
      var p = pj(r.geo);
      if (prev && (Math.abs(prev[0] - p[0]) > .5 || Math.abs(prev[1] - p[1]) > .5)) {
        ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(p[0], p[1]); ctx.stroke();
      }
      prev = p;
    });
    cities.forEach(function (c) {
      var p = pj(GEO[c]), n = CNT[c];
      ctx.beginPath();
      ctx.arc(p[0], p[1], 3 + Math.min(6, n * 1.6), 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(200,255,61,.9)'; ctx.fill();
    });
    cities.slice().sort(function (a, b) { return CNT[b] - CNT[a]; }).slice(0, 6).forEach(function (c) {
      var p = pj(GEO[c]);
      t(c, p[0] + 10, p[1] - 10, 18, 'rgba(232,236,241,.6)', FONT);
    });

    y = sy0 + 820;

    /* ---- 数字条 ---- */
    t('这一年的账', PAD, y + 40, 24, '#8a7355', MONO);
    var rows2 = [
      ['去过 ' + cities.length + ' 座城', Object.keys(provs).length + ' 省'],
      [REC.length + ' 处足迹', Object.keys(months).length + ' 个月'],
      [fmt(km) + ' km', '直线累加']
    ];
    rows2.forEach(function (l, i2) {
      var yy2 = y + 120 + i2 * 96;
      t(l[0], PAD, yy2, 44, '#14171c', MONO);
      t(l[1], W - PAD, yy2, 24, '#8a929c', FONT, 'right');
    });
    var mmax = 0;
    Object.keys(months).forEach(function (mk) { if (months[mk] > mmax) mmax = months[mk]; });
    if (topMonth) t('最常出发 ' + topMonth + ' 月 · ' + mmax + ' 次', PAD, y + 120 + 3 * 96, 30, '#4a525c');
    if (northmost) t('最北 ' + northmost.city + ' ' + northmost.geo[1].toFixed(1) + '°N', W - PAD, y + 120 + 3 * 96, 24, '#8a929c', FONT, 'right');

    y += 640;

    /* ---- 城章墙 ---- */
    if (chRows) {
      t('城章墙', PAD, y + 40, 24, '#8a7355', MONO);
      var inks = ['#b23a2e', '#2b3a55', '#5b4226', '#5a2d4a', '#22322a', '#8a3e1c'];
      cities.forEach(function (c, i3) {
        var col = i3 % 4, rw = Math.floor(i3 / 4);
        var cx = PAD + col * ((W - PAD * 2) / 4) + (W - PAD * 2) / 8;
        var cy = y + 96 + rw * 236 + 84;
        var ink = inks[chash(c) % inks.length];
        ctx.strokeStyle = ink; ctx.fillStyle = ink;
        ctx.lineWidth = 3.4;
        ctx.beginPath(); ctx.arc(cx, cy, 80, 0, Math.PI * 2); ctx.stroke();
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(cx, cy, 71, 0, Math.PI * 2); ctx.stroke();
        var name = c.replace(/市$/, '');
        var fs = name.length <= 2 ? 38 : (name.length === 3 ? 30 : 24);
        ctx.font = fs + 'px ' + SERIF; ctx.textAlign = 'center';
        ctx.fillText(name, cx, cy + fs / 3 - 8);
        ctx.font = '15px ' + FONT;
        ctx.fillText((GEO[c][2] || '') + ' · ' + CNT[c] + ' 次', cx, cy + 34);
        ctx.font = '12px ' + MONO;
        ctx.fillText('MYL · ENTRY', cx, cy - 44);
      });
      y += chRows * 236 + 110;
    }

    /* ---- 页尾 ---- */
    ctx.fillStyle = '#14171c'; ctx.fillRect(0, H - 170, W, 170);
    t('拾迹集册 · ' + REC.length + ' 张票根 · ' + new Date().toISOString().slice(0, 10), PAD, H - 96, 24, '#9aa5b2', MONO);
    t('yinliangan46-web.github.io/lvyou-wangzhan', PAD, H - 52, 22, '#6a7480', MONO);

    cv.toBlob(function (blob) {
      shipImage(blob, 'myl-album-' + new Date().toISOString().slice(0, 10) + '.png');
    }, 'image/png');
  }

  /* ================= 11. 照片仓就绪后补图 ================= */
  if (window.MYLPhoto) {
    MYLPhoto.init().then(function () {
      var boxes = document.querySelectorAll('[data-pk]');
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
    });
  }

})();
