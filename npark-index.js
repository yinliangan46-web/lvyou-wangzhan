/* MYL 国家公园板块：首页卡片渲染（数据见 npark-data.js） */
(function () {
  var DATA = window.NPARKS || [];

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function cardHtml(p) {
    var isChina = p.region === 'china';
    var tagLabel = isChina ? '国家公园' : 'National Park';
    var tags = (p.tags || []).slice(0, 3).join(' · ');
    var place = isChina ? esc(p.province) : esc(p.country + ' · ' + p.province);
    var grad = isChina
      ? 'linear-gradient(150deg,#2f6b4f 0%,#5a9a72 55%,#8fbfa4 100%)'
      : 'linear-gradient(150deg,#274b6b 0%,#4f7fa3 55%,#8fb6cf 100%)';
    var cover = 'images/parks/' + encodeURIComponent(p.id) + '.jpg';
    return (
      '<div class="dest-card china-card npark-card" onclick="location.href=\'npark-guide.html?id=' + encodeURIComponent(p.id) + '\'">' +
        '<div class="dest-img npark-cover" style="background:' + grad + '">' +
          '<img class="npark-photo" src="' + cover + '" alt="' + esc(p.name) + '实拍图" loading="lazy" onerror="this.remove()" />' +
          '<i class="fas fa-mountain npark-cover-ico"></i>' +
          '<span class="dest-price">' + esc(tagLabel) + '</span>' +
        '</div>' +
        '<div class="dest-info">' +
          '<h3>' + esc(p.name) + '</h3>' +
          '<p>' + place + '</p>' +
          '<div class="dest-meta">' +
            '<span><i class="far fa-calendar"></i>' + esc(p.bestSeason) + '</span>' +
            '<span><i class="far fa-clock"></i>' + esc(p.days) + '</span>' +
          '</div>' +
          (tags ? '<div class="npark-tags">' + esc(tags) + '</div>' : '') +
        '</div>' +
      '</div>'
    );
  }

  function render(gridId, region) {
    var grid = document.getElementById(gridId);
    if (!grid) return;
    var list = DATA.filter(function (p) { return p.region === region; });
    grid.innerHTML = list.map(cardHtml).join('');
  }

  function init() {
    render('nparkGridChina', 'china');
    render('nparkGridWorld', 'world');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
