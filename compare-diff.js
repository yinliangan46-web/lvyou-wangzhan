/* 对比页 · 看点差异模式：不只比分数，直接比“各自独有的东西” */
(function () {
  'use strict';

  var box = document.getElementById('result');
  if (!box || !window.MYL) return;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function namesInResult() {
    var heads = box.querySelectorAll('.obj-head span:first-child');
    if (!heads.length) {
      // 单卡片布局里 obj-head 可能不存在，退回表格首行城市名
      var objs = box.querySelectorAll('table .obj .obj-head');
      return [].map.call(objs, function (o) { return o.querySelector('span').textContent.trim(); });
    }
    return [].map.call(heads, function (h) { return h.textContent.trim(); });
  }

  function tagSet(c) {
    var out = {};
    (c.tags || []).forEach(function (t) { if (t) out[String(t).trim()] = 1; });
    return out;
  }

  var obs = null;
  var building = false;

  function build() {
    if (building) return;
    building = true;
    // 先断开自己，避免我们自己的增删再触发 observer，形成无限递归把页面卡死
    if (obs) obs.disconnect();
    try { buildInner(); }
    finally {
      building = false;
      if (obs) obs.observe(box, { childList: true });
    }
  }

  function buildInner() {
    var old = box.querySelector('.cd-diff');
    var names = namesInResult();
    if (names.length < 2) return;

    var cities = names.map(function (n) { return window.MYL.getCity(n); }).filter(Boolean);
    if (cities.length < 2) return;

    var sets = cities.map(tagSet);
    var all = {};
    sets.forEach(function (s) { Object.keys(s).forEach(function (k) { all[k] = (all[k] || 0) + 1; }); });

    var shared = Object.keys(all).filter(function (k) { return all[k] === cities.length; });
    var LK = window.CITYLOOK;
    var each = cities.map(function (c, i) {
      var lm = LK ? LK.landmarks(c.name, c) : (c.bLandmarks || c.landmarks || []);
      var fd = LK ? LK.foods(c.name, c) : (c.bFoods || []);
      return {
        name: c.name,
        only: Object.keys(sets[i]).filter(function (k) { return all[k] === 1; }),
        marks: lm.slice(0, 8).map(function (x) { return LK ? x.name : x; }),
        foods: fd.slice(0, 8).map(function (x) { return (LK ? x.name : x); }),
        nMark: lm.length,
        nFood: fd.length
      };
    });

    var maxMark = Math.max.apply(null, each.map(function (e) { return e.nMark; })) || 1;
    var maxFood = Math.max.apply(null, each.map(function (e) { return e.nFood; })) || 1;

    var html =
      '<div class="card cd-diff"><h3><i class="fas fa-code-compare"></i> 差在哪 · 看点差异模式</h3>' +
      '<p class="cd-lede">上面那张矩阵比的是分数。这张比的是“各自有什么是别人没有的”——独有标签、地标和吃的东西，数据直接来自各城条目。</p>' +
      '<div class="cd-grid">' +
      each.map(function (e) {
        return '<div class="cd-col">' +
          '<div class="cd-name">' + esc(e.name) + '</div>' +
          '<div class="cd-bar"><span>地标 ' + e.nMark + ' 处</span><i style="width:' + (e.nMark / maxMark * 100) + '%"></i></div>' +
          '<div class="cd-bar"><span>美食 ' + e.nFood + ' 项</span><i class="is-food" style="width:' + (e.nFood / maxFood * 100) + '%"></i></div>' +
          '<div class="cd-blk"><b>只有这里有</b>' +
            (e.only.length ? e.only.map(function (t) { return '<span class="cd-tag only">' + esc(t) + '</span>'; }).join('')
              : '<span class="cd-none">标签没有独占项，说明气质和另一个很像</span>') +
          '</div>' +
          '<div class="cd-blk"><b>具体能看什么</b>' +
            (e.marks.length ? '<ul class="cd-list">' + e.marks.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul>'
              : '<span class="cd-none">该城暂无点位数据</span>') +
          '</div>' +
          '<div class="cd-blk"><b>吃</b>' +
            (e.foods.length ? '<div class="cd-tags">' + e.foods.map(function (f) { return '<span class="cd-tag food">' + esc(f) + '</span>'; }).join('') + '</div>'
              : '<span class="cd-none">该城暂无美食数据</span>') +
          '</div>' +
        '</div>';
      }).join('') +
      '</div>' +
      (shared.length ? '<div class="cd-shared"><b>都有的</b>' + shared.map(function (t) {
        return '<span class="cd-tag">' + esc(t) + '</span>';
      }).join('') + '</div>' : '') +
      '<p class="cd-note">「只有这里有」按城市标签做集合差集算的；标签少的老城会显得独占项多，不代表更好。</p>' +
      '</div>';

    if (old && old.outerHTML === html) return;
    if (old) old.remove();
    var card = document.createElement('div');
    card.innerHTML = html;
    var node = card.firstChild;
    box.insertBefore(node, box.firstChild);
  }

  var timer = null;
  obs = new MutationObserver(function () {
    if (timer) clearTimeout(timer);
    timer = setTimeout(function () { timer = null; build(); }, 60);
  });
  obs.observe(box, { childList: true });
  if (box.querySelector('table')) build();
})();
