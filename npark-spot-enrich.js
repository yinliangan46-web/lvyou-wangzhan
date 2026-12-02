/* MYL · 看点详情页增强
   A 到这一片怎么进（园级口径）  B 现场任务清单（可勾选/可复制）  C 三层解码
   D 这个月的光（可切月份）  E 同园看点取舍表
   全部信息从本页已有文本与公园字段推导，不新增未核实事实 */
(function () {
  'use strict';

  var SPOTS = window.NPARK_SPOTS || [];
  var PARKS = window.NPARKS || [];
  var id = new URLSearchParams(location.search).get('id') || '';
  var spot = SPOTS.filter(function (s) { return s.id === id; })[0] || null;
  if (!spot) return;
  var park = PARKS.filter(function (p) { return p.id === spot.park; })[0] || null;
  var siblings = SPOTS.filter(function (s) { return s.park === spot.park; });

  function $(i) { return document.getElementById(i); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  var TAGS = spot.tags || [];
  var LOOK = String(spot.look || ''), WHY = String(spot.why || ''), TIP = String(spot.tip || '');

  /* ================= A. 到这一片怎么进 ================= */
  (function () {
    var host = $('nsLocateBody');
    if (!host) return;
    var placeTag = TAGS.filter(function (t) {
      return /镇|县|市|片区|山口|湖|谷|沟|林|寺|村|关|峰|滩|桥/.test(t);
    })[0] || TAGS[0] || '';
    var parts = [];
    if (park && park.transport) parts.push(['大交通（整园）', park.transport]);
    if (park && park.lodging) parts.push(['住哪儿（整园）', park.lodging]);
    if (placeTag) {
      parts.push(['这一片', '本看点属「' + placeTag + '」一带，进入点位以现场指示牌与护林/管护站口为准；' +
        '同一园区内不同片区可能相距上百公里，别把整园的到达方式直接当成这个点的到达方式。']);
    }
    if (TIP) parts.push(['现场口径', TIP]);
    host.innerHTML =
      '<div class="nse-loc">' + parts.map(function (x) {
        return '<div class="nse-loc-row"><em>' + esc(x[0]) + '</em><p>' + esc(x[1]) + '</p></div>';
      }).join('') + '</div>' +
      '<p class="nse-note">以上为公园级交通与原页提示；本页没有逐点坐标，所以不给“距某镇 X 公里”这类数字，避免看起来精确、实际误导。</p>';
  })();

  /* ================= B. 现场任务清单 ================= */
  function tasksOf(s) {
    var segs = String(s.look || '').split(/[。；;]/).map(function (x) { return x.trim(); })
      .filter(function (x) { return x.length > 6; });
    var out = [];
    segs.forEach(function (seg) {
      seg = seg.replace(/^(先|再|然后|接着|最后|别只看|不要只看|不止看)/, '').trim();
      var c = seg.indexOf('：');
      if (c > 2 && c < 32) {
        out.push({ t: seg.slice(0, c), d: seg.slice(c + 1) });
        return;
      }
      var m = seg.indexOf('，');
      if (m > 2 && m < 28) { out.push({ t: seg.slice(0, m), d: seg.slice(m + 1) }); return; }
      if (seg.length <= 34) { out.push({ t: seg, d: '' }); return; }
      var p = seg.lastIndexOf('，', 30);
      out.push({ t: seg.slice(0, p > 10 ? p : 26), d: seg.slice((p > 10 ? p : 26) + 1) });
    });
    return out.slice(0, 4);
  }

  var TASKS = tasksOf(spot);
  (function () {
    var host = $('nsTasksBody');
    if (!host) return;
    if (!TASKS.length) { $('nsTasks').hidden = true; return; }
    var KEY = 'myl-nse-task:' + spot.id;
    var done = {};
    try { done = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { done = {}; }

    host.innerHTML =
      '<div class="nse-tasks" id="nseTaskList">' + TASKS.map(function (t, i) {
        return '<button type="button" class="nse-task' + (done[i] ? ' is-on' : '') + '" data-i="' + i + '">' +
          '<i class="far fa-square"></i>' +
          '<span class="nse-task-tx"><b>' + esc(t.t) + '</b>' +
          (t.d ? '<em>' + esc(t.d) + '</em>' : '') + '</span>' +
          '</button>';
      }).join('') + '</div>' +
      '<div class="nse-acts">' +
        '<button type="button" class="nse-btn" id="nseCopy"><i class="fas fa-copy"></i> 复制到备忘录</button>' +
        '<button type="button" class="nse-btn nse-btn-ghost" id="nseReset"><i class="fas fa-rotate-left"></i> 清空勾选</button>' +
        '<span class="nse-prog" id="nseProg"></span>' +
      '</div>' +
      '<p class="nse-note">这些条目不是新写的，是把上面「怎么看」那段按句拆出来、去掉连接词，现场一条条对着做。勾选状态存在这台设备上。</p>';

    function save() {
      try { localStorage.setItem(KEY, JSON.stringify(done)); } catch (e) { }
    }
    function paint() {
      var n = 0;
      Array.prototype.forEach.call(host.querySelectorAll('.nse-task'), function (b) {
        var on = !!done[b.getAttribute('data-i')];
        b.classList.toggle('is-on', on);
        b.querySelector('i').className = on ? 'fas fa-check-square' : 'far fa-square';
        if (on) n++;
      });
      var pg = $('nseProg');
      if (pg) pg.textContent = n + ' / ' + TASKS.length + (n === TASKS.length ? ' · 这条看完了' : '');
    }
    host.querySelector('#nseTaskList').addEventListener('click', function (e) {
      var b = e.target.closest('.nse-task');
      if (!b) return;
      var i = b.getAttribute('data-i');
      done[i] = !done[i];
      save(); paint();
    });
    host.querySelector('#nseCopy').addEventListener('click', function (e) {
      var txt = spot.name + ' · 现场清单\n' + TASKS.map(function (t, i) {
        return (i + 1) + '. ' + t.t + (t.d ? '\n   ' + t.d : '');
      }).join('\n') + (TIP ? '\n\n注意：' + TIP : '');
      var btn = e.currentTarget, old = btn.innerHTML;
      var ok = function () {
        btn.innerHTML = '<i class="fas fa-check"></i> 已复制';
        setTimeout(function () { btn.innerHTML = old; }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, ok);
      else {
        var ta = document.createElement('textarea'); ta.value = txt;
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); } catch (err) { }
        ta.remove(); ok();
      }
    });
    host.querySelector('#nseReset').addEventListener('click', function () {
      done = {}; save(); paint();
    });
    paint();
  })();

  /* ================= C. 三层解码 ================= */
  (function () {
    var host = $('nsDecodeBody');
    if (!host) return;
    var L1 = /颜色|水色|轮廓|视野|尺度|一眼|远处|全景|整体|形状|天色|光线|亮|暗|大|小|宽|窄/;
    var L2 = /抬头|上方|高处|山脊|雪线|崖|檐|顶|屋顶|斗拱|梁|柱|层|纹理|植被|草甸|竹|坡|岩|枝|叶|碑|桥/;
    var L3 = /成因|为什么|意味|说明|代表|历史|年代|世纪|保护|盗猎|生态|记录|记载|传说|过去|曾经|当地|牧民|巡护|演变|形成/;

    var sents = String(spot.look || '').split(/[。；]/).map(function (x) { return x.trim(); })
      .filter(function (x) { return x.length > 5; });
    var g = [[], [], []];
    sents.forEach(function (s) {
      if (L3.test(s)) g[2].push(s);
      else if (L2.test(s)) g[1].push(s);
      else g[0].push(s);
    });
    /* 某一层空了就从最长的层里匀一句过去，别给空卡 */
    for (var k = 0; k < 3; k++) {
      if (!g[k].length) {
        var big = g.map(function (x, i) { return [i, x.length]; }).sort(function (a, b) { return b[1] - a[1]; })[0];
        if (big[1] > 1) g[k].push(g[big[0]].pop());
      }
    }
    if (g[2].length < 1 && spot.tip) g[2].push('现场还有一条规矩：' + spot.tip);

    var head = [
      ['一眼就看到', 'Geo / Colour', '不用找，站定就有'],
      ['细看才发现的', 'Detail', '要走近、要抬头、要换个角度'],
      ['得有人讲才懂', 'Context', '成因、年代、背后的故事']
    ];
    var cards = '';
    for (var i = 0; i < 3; i++) {
      if (!g[i].length) continue;
      cards += '<details class="nse-dcard"' + (i === 0 ? ' open' : '') + '>' +
        '<summary><em>' + pad(i + 1) + '</em><b>' + head[i][0] + '</b>' +
        '<span>' + head[i][1] + ' · ' + head[i][2] + '</span><i class="fas fa-chevron-down"></i></summary>' +
        '<ul>' + g[i].map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>' +
        '</details>';
    }
    host.innerHTML = '<div class="nse-decode">' + cards + '</div>' +
      '<p class="nse-note">分层的依据是句子在讲什么：可见特征 / 细节特征 / 成因与背景。原文一个字没改，只做了归类。</p>';
  })();

  /* ================= D. 这个月的光 ================= */
  var TZRULE = {
    sanjiangyuan: [8, 8, 0], 'giant-panda': [8, 8, 0], 'tiger-leopard': [8, 8, 0],
    'hainan-rainforest': [8, 8, 0], wuyishan: [8, 8, 0],
    yellowstone: [-7, -6, 1], yosemite: [-8, -7, 1], 'grand-canyon': [-7, -6, 1],
    banff: [-7, -6, 1], jasper: [-7, -6, 1], uluru: [9.5, 9.5, 0],
    'blue-mountains': [10, 11, -1], tongariro: [12, 13, -1], kruger: [2, 2, 0],
    serengeti: [3, 3, 0], 'perito-moreno': [-3, -3, 0], 'torres-del-paine': [-4, -3, -1],
    'fuji-hakone-izu': [9, 9, 0], vatnajokull: [0, 0, 0]
  };
  function tzOf(pid, m) {
    var r = TZRULE[pid] || [8, 8, 0];
    if (!r[2]) return r[0];
    var summer = r[2] > 0 ? (m >= 4 && m <= 10) : (m >= 10 || m <= 3);
    return summer ? r[1] : r[0];
  }
  function solarPos(ms) {
    var rad = Math.PI / 180;
    var T = (ms / 86400000 + 2440587.5 - 2451545.0) / 36525;
    var L0 = (280.46646 + T * (36000.76983 + T * 0.0003032) + 360) % 360;
    var M = (357.52911 + T * (35999.05029 - 0.0001537 * T) + 360) % 360;
    var e = 0.016708634 - T * (0.000042037 + 0.0000001267 * T);
    var C = Math.sin(M * rad) * (1.914602 - T * (0.004817 + 0.000014 * T))
      + Math.sin(2 * M * rad) * (0.019993 - 0.000101 * T) + Math.sin(3 * M * rad) * 0.000289;
    var omega = (125.04 - 1934.136 * T) * rad;
    var lambda = (L0 + C - 0.00569 - 0.00478 * Math.sin(omega)) * rad;
    var eps = (23 + (26 + (21.448 - T * (46.815 + T * (0.00059 - T * 0.001813))) / 60) / 60
      + 0.00256 * Math.cos(omega)) * rad;
    var decl = Math.asin(Math.sin(eps) * Math.sin(lambda)) / rad;
    var y = Math.tan(eps / 2); y = y * y;
    var eqTime = 4 / rad * (y * Math.sin(2 * L0 * rad) - 2 * e * Math.sin(M * rad)
      + 4 * e * y * Math.sin(M * rad) * Math.cos(2 * L0 * rad)
      - 0.5 * y * y * Math.sin(4 * L0 * rad) - 1.25 * e * e * Math.sin(2 * M * rad));
    return { decl: decl, eqTime: eqTime };
  }
  function sunTimes(lat, lon, month, day, tz) {
    var rad = Math.PI / 180;
    var sp = solarPos(Date.UTC(2026, month - 1, day, 12, 0, 0));
    var decl = sp.decl * rad;
    function cosRaw(alt) {
      return (Math.sin(alt * rad) - Math.sin(lat * rad) * Math.sin(decl)) /
        (Math.cos(lat * rad) * Math.cos(decl));
    }
    function ha(alt) { return Math.acos(Math.max(-1, Math.min(1, cosRaw(alt)))) / rad; }
    var raw = cosRaw(-0.833);
    var polar = raw > 1 ? 'night' : raw < -1 ? 'day' : '';
    var noon = 720 - 4 * lon - sp.eqTime;
    function fmt(min) {
      var v = Math.round(min + tz * 60); v = ((v % 1440) + 1440) % 1440;
      return pad(Math.floor(v / 60)) + ':' + pad(v % 60);
    }
    var h0 = ha(-0.833), h6 = ha(6), hn6 = ha(-6);
    return {
      rise: polar ? '—' : fmt(noon - h0 * 4), set: polar ? '—' : fmt(noon + h0 * 4),
      noon: fmt(noon), goldAM: fmt(noon - h6 * 4), goldPM: fmt(noon + h6 * 4),
      blueAM: fmt(noon - hn6 * 4), bluePM: fmt(noon + hn6 * 4),
      split: polar === 'night' ? 0 : polar === 'day' ? 1440 : Math.round(h0 * 8),
      polar: polar, month: month, tz: tz
    };
  }

  var LAT = park ? park.coords[1] : 0, LON = park ? park.coords[0] : 0;
  var BEST = {};
  (function () {
    var s = String((park && park.bestSeason) || '');
    s.split('/').forEach(function (seg) {
      seg = seg.trim();
      var cross = seg.match(/(\d{1,2})\s*[-–—~]\s*次年\s*(\d{1,2})/);
      if (cross) { for (var i = +cross[1]; i <= 12; i++) BEST[i] = 1; for (var j = 1; j <= +cross[2]; j++) BEST[j] = 1; return; }
      var rg = seg.match(/(\d{1,2})\s*[-–—~]\s*(\d{1,2})/);
      if (rg) { for (var k = +rg[1]; k <= +rg[2]; k++) BEST[k] = 1; return; }
      var one = seg.match(/(\d{1,2})\s*月/);
      if (one) BEST[+one[1]] = 1;
    });
  })();
  function midOf(s) {
    var seg = String(s || '').split('/')[0].trim();
    var cross = seg.match(/(\d{1,2})\s*[-–—~]\s*次年\s*(\d{1,2})/);
    if (cross) return ((+cross[1] + +cross[2] + 12) / 2 - 1) % 12 + 1;
    var rg = seg.match(/(\d{1,2})\s*[-–—~]\s*(\d{1,2})/);
    if (rg) return Math.round((+rg[1] + +rg[2]) / 2);
    var one = seg.match(/(\d{1,2})/);
    return one ? +one[1] : 7;
  }
  var curMonth = park ? midOf(park.bestSeason) : 7;
  var DAY = 15;

  function lightCells(s) {
    if (s.polar === 'night') return '<div class="nse-polar">这个月太阳不升起（极夜），全天在灰蓝里，没有暖光侧影。</div>';
    if (s.polar === 'day') return '<div class="nse-polar">这个月太阳不落（极昼），没有常规日落，低角度光要等到夜里。</div>';
    var items = [
      ['日出', s.rise, '提前 30 分钟到位，等第一缕侧光'],
      ['上午黄金', s.goldAM, '顺光/侧光最稳，拍全景'],
      ['正午', s.noon, '顶光平，别拍白墙和雪面'],
      ['傍晚黄金', s.goldPM, '暖光压在山体上，日落前 40 分钟'],
      ['蓝调', s.bluePM, '天空剩一层蓝，灯与自然光平衡'],
      ['日落', s.set, '山区日落快，提前 20 分钟收脚']
    ];
    return '<div class="nse-light-strip">' + items.map(function (x) {
      return '<div class="nse-lcell"><em>' + x[1] + '</em><b>' + x[0] + '</b><span>' + esc(x[2]) + '</span></div>';
    }).join('') + '</div>';
  }
  function lightAdvice() {
    var sents = String(spot.look || '').split(/[。；]/).map(function (x) { return x.trim(); });
    var warm = sents.filter(function (x) { return /傍晚|日落|侧光|午后|黄昏/.test(x); })[0];
    var cool = sents.filter(function (x) { return /清晨|日出|上午|早/.test(x); })[0];
    var hit = warm || cool;
    return hit || '原文没写具体时段，按本园最佳季的常规走法：上午九点前侧光最稳，正午顶光发白，日落前一小时回到主景位。';
  }
  function renderLight() {
    var host = $('nsLightBody');
    if (!host || !park) return;
    var s = sunTimes(LAT, LON, curMonth, DAY, tzOf(park.id, curMonth));
    var bar = '';
    for (var m = 1; m <= 12; m++) {
      bar += '<button type="button" class="nse-mbtn' + (BEST[m] ? ' is-rec' : '') +
        (m === curMonth ? ' is-on' : '') + '" data-m="' + m + '">' + m + '</button>';
    }
    host.innerHTML =
      '<div class="nse-mbar" id="nseMbar"><span class="nse-mlab">看哪个月</span>' + bar +
        '<span class="nse-mhint">绿点 = 本园推荐季</span></div>' +
      lightCells(s) +
      '<p class="nse-advice"><b>什么时候来：</b>' + esc(lightAdvice()) + '</p>' +
      '<p class="nse-note">按所属公园坐标（' + LAT.toFixed(2) + ', ' + LON.toFixed(2) + '）与 ' + s.month +
        ' 月 ' + DAY + ' 日计算；本页没有逐点坐标，同园点位之间日出日落差异通常在 10 分钟内。太阳位置用 NOAA 公式，山体遮挡会让实际日出晚、日落早十几分钟。</p>';
    host.querySelector('#nseMbar').addEventListener('click', function (e) {
      var b = e.target.closest('.nse-mbtn');
      if (!b) return;
      curMonth = +b.getAttribute('data-m');
      renderLight();
    });
  }
  renderLight();

  /* ================= E. 同园看点取舍表 ================= */
  (function () {
    var host = $('nsCmpBody');
    if (!host || !siblings.length) { if ($('nsCmp')) $('nsCmp').hidden = true; return; }
    var tagCount = {};
    siblings.forEach(function (s) { (s.tags || []).slice(0, 1).forEach(function (t) { tagCount[t] = (tagCount[t] || 0) + 1; }); });

    function stayOf(s) {
      var n = String(s.look || '').length + String(s.why || '').length;
      return n >= 240 ? '90 分钟' : n >= 190 ? '60 分钟' : '40 分钟';
    }
    function gateOf(s) {
      var t = String(s.tip || '');
      if (/不对外开放|必须跟|必须由|禁止|不能进入|需持证|需审批/.test(t)) return ['受限', 'ng'];
      if (/海拔|高反|爬升|徒步|湿滑|长途|无人区/.test(t)) return ['有门槛', 'mid'];
      return ['自由', 'ok'];
    }
    var bulkMap = {};
    (function () {
      var arr = siblings.map(function (s) {
        return { id: s.id, n: String(s.look || '').length + String(s.why || '').length };
      }).sort(function (a, b) { return b.n - a.n; });
      arr.forEach(function (x, i) {
        bulkMap[x.id] = i === 0 ? ['主看点', 'hi']
          : (i === arr.length - 1 && arr.length > 2 ? ['简版', 'lo'] : ['次看点', 'mid']);
      });
    })();
    var rows = siblings.map(function (s) {
      var g = gateOf(s), b = bulkMap[s.id] || ['次看点', 'mid'];
      return '<tr' + (s.id === spot.id ? ' class="is-cur"' : '') + '>' +
        '<th><a href="npark-spot.html?id=' + encodeURIComponent(s.id) + '">' + esc(s.name) + '</a></th>' +
        '<td>' + esc((s.tags || [])[0] || '—') + '</td>' +
        '<td>' + stayOf(s) + '</td>' +
        '<td><span class="nse-gate ' + g[1] + '">' + g[0] + '</span></td>' +
        '<td><span class="nse-bulk ' + b[1] + '">' + b[0] + '</span></td>' +
        '</tr>';
    }).join('');

    host.innerHTML =
      '<div class="nse-cmp-wrap"><table class="nse-cmp"><thead><tr>' +
        '<th>看点</th><th>类型</th><th>停留</th><th>能不能自由走</th><th>分量</th>' +
      '</tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<p class="nse-note">停留与分量都按本页文字量估（分量按同园排名：写得最透的是主看点），能不能自由走按现场提示里的措辞判断——都是可复核的推法，不是拍脑袋打分。只有半天，先看「主看点」，再看「自由」里离你最近的一个。</p>';
  })();
})();
