/* 看点图鉴 · 分布洞察：谁家看点最多、标签都在讲什么 */
(function () {
  'use strict';

  var SPOTS = window.NPARK_SPOTS || [];
  var PARKS = window.NPARKS || [];
  var chips = document.getElementById('psChips');
  var bodyEl = document.getElementById('psBody');
  if (!SPOTS.length || !chips || !bodyEl) return;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var byPark = {};
  SPOTS.forEach(function (s) { byPark[s.park] = (byPark[s.park] || 0) + 1; });
  var nameOf = {};
  PARKS.forEach(function (p) { nameOf[p.id] = p.name; });

  var parkRows = Object.keys(byPark).sort(function (a, b) { return byPark[b] - byPark[a]; }).slice(0, 8);
  var maxPark = byPark[parkRows[0]] || 1;

  var tags = {};
  SPOTS.forEach(function (s) {
    (s.tags || []).forEach(function (t) { tags[t] = (tags[t] || 0) + 1; });
  });
  var tagRows = Object.keys(tags).sort(function (a, b) { return tags[b] - tags[a]; }).slice(0, 12);

  var parkCount = Object.keys(byPark).length;

  var css = ''
    + '.psi{margin:16px 0 4px;padding:16px;border:1px solid rgba(0,0,0,.07);border-radius:14px;background:#fff;'
    + 'max-width:100%;box-sizing:border-box}'
    + '.psi-h{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin-bottom:14px}'
    + '.psi-h b{font-size:13.5px;color:#1b2a24}'
    + '.psi-h span{font-size:11.5px;color:#8b918d}'
    + '.psi-tags{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px;max-width:100%}'
    + '.psi-more{appearance:none;border:1px dashed rgba(44,100,80,.35);background:#fff;color:#2c6450;font:inherit;font-size:11.5px;padding:4px 12px;border-radius:999px;cursor:pointer;margin-top:8px}'
    + '.psi-t{appearance:none;border:1px solid rgba(0,0,0,.08);background:#f5f7f5;color:#3c4842;font:inherit;font-size:11.5px;padding:4px 10px;border-radius:999px;cursor:pointer;transition:.16s}'
    + '.psi-t:hover{background:#e5efe9;border-color:rgba(44,100,80,.3);color:#1d5442}'
    + '.psi-t em{font-style:normal;color:#a5aba7;margin-left:5px}'
    + '.psi-bars{display:grid;grid-template-columns:minmax(90px,auto) 1fr auto;gap:6px 10px;align-items:center;margin-top:12px}'
    + '.psi-n{font-size:11.5px;color:#4a554f;white-space:nowrap}'
    + '.psi-b{height:6px;border-radius:3px;background:#2c6450;opacity:.85}'
    + '.psi-v{font-size:11px;color:#a0a6a2;font-variant-numeric:tabular-nums}'
    + '.psi-note{margin:12px 0 0;font-size:11px;color:#9aa19c;line-height:1.7}'
    + '.psi-min .psi-body{display:none}'
    + '.psi-h{justify-content:space-between}'
    + '.psi-fold{appearance:none;border:0;background:#f2f5f3;color:#2c6450;font:inherit;font-size:11.5px;'
    + 'padding:5px 12px;border-radius:999px;cursor:pointer;white-space:nowrap}'
    + '@media(max-width:720px){.psi{padding:13px 14px}.psi-body{max-height:42vh;overflow-y:auto;'
    + '-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding-right:4px}}';

  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  var narrow = window.matchMedia('(max-width: 720px)').matches;
  var open = false;
  var folded = narrow;

  function bodyHtml() {
    var tN = (narrow && !open) ? 6 : tagRows.length;
    var pN = (narrow && !open) ? 5 : parkRows.length;
    return '<div class="psi-tags">' + tagRows.slice(0, tN).map(function (t) {
      return '<button class="psi-t" data-tag="' + esc(t) + '">' + esc(t) + '<em>' + tags[t] + '</em></button>';
    }).join('') + '</div>' +
    '<div class="psi-bars">' + parkRows.slice(0, pN).map(function (id) {
      return '<span class="psi-n">' + esc(nameOf[id] || id) + '</span>' +
        '<i class="psi-b" style="width:' + (byPark[id] / maxPark * 100) + '%"></i>' +
        '<span class="psi-v">' + byPark[id] + '</span>';
    }).join('') + '</div>' +
    (narrow ? '<button class="psi-more" data-more="1">' + (open ? '收起' : '展开全部 ' + tagRows.length + ' 个标签、' + parkRows.length + ' 座园') + '</button>' : '') +
    '<p class="psi-note">点标签等于把搜索框填上它；条形是各园已整理看点条数，不是景点数量。</p>';
  }

  var el = document.createElement('div');
  el.className = 'psi';
  function headHtml() {
    return '<div class="psi-h"><div><b>这些看点都在讲什么</b>' +
      '<span style="margin-left:8px">' + SPOTS.length + ' 条 · ' + parkCount + ' 座园 · ' + tagRows.length + ' 个标签</span></div>' +
      (narrow ? '<button class="psi-fold" data-fold="1">' + (folded ? '展开 ▾' : '收起 ▴') + '</button>' : '') +
      '</div>';
  }
  el.innerHTML = headHtml() + '<div class="psi-body">' + bodyHtml() + '</div>';
  if (folded) el.classList.add('psi-min');

  chips.parentNode.insertBefore(el, chips.nextSibling);

  el.addEventListener('click', function (e) {
    var fold = e.target.closest('.psi-fold');
    if (fold) {
      folded = !folded;
      el.classList.toggle('psi-min', folded);
      fold.textContent = folded ? '展开 ▾' : '收起 ▴';
      return;
    }
    var more = e.target.closest('.psi-more');
    if (more) {
      open = !open;
      el.querySelector('.psi-body').innerHTML = bodyHtml();
      return;
    }
    var b = e.target.closest('.psi-t');
    if (!b) return;
    var q = document.getElementById('psQ');
    if (!q) return;
    q.value = b.getAttribute('data-tag');
    q.dispatchEvent(new Event('input', { bubbles: true }));
    q.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
})();
