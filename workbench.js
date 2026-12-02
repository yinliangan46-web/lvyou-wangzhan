/* 旅行工作室 workbench v1 */
(function () {
  'use strict';

  var DATA = [
    {
      id: 'stage-before', num: '01', title: '行前 · 想清楚去哪',
      desc: '这一段解决的是"选"的问题：先看有哪些地方，再做对比、定季节、算预算。',
      groups: [
        {
          name: '先看有什么',
          items: [
            { n: '发现页 · 旅行人格', d: '六个入口拼在一起：旅行人格、必去清单、剧游、Solo、最佳时节、预算测算。适合完全没有方向的时候乱点。', h: 'discover.html', i: 'fa-compass', c: 'ink', t: ['六合一'] },
            { n: '主题线路库', d: '按主题串好的线路，不是按城市。冰川、荒野、夜食、岛链这几类各自成库，适合"我想玩这个类型"。', h: 'themes.html', i: 'fa-layer-group', c: 'green' },
            { n: '环线旅行百科', d: '把一条大环线拆成天，讲清哪一段值、哪一段只是赶路。', h: 'loop-guide.html', i: 'fa-route', c: 'green' },
            { n: '城市旅行百科', d: '单座城市的完整读本：看点、吃、住、交通、周边，一页装完。', h: 'city-guide.html', i: 'fa-city', c: 'ink' },
            { n: '国家公园百科', d: '19 座园的速览、地图、三条线路、交通住宿与须知。', h: 'npark-guide.html', i: 'fa-mountain-sun', c: 'green', b: '主入口' }
          ]
        },
        {
          name: '国家公园 · 三张附属表',
          note: '这三张都是从 19 座国家公园里拆出来的索引，不是独立板块；先去国家公园百科定园，再来这里对号。',
          items: [
            { n: '看点图鉴', d: '75 个公园看点摊在一页，按大区或按公园翻，标签可搜。', h: 'park-spots.html', i: 'fa-images', c: 'green', b: '附属', bn: 'sub' },
            { n: '季节矩阵', d: '19 座公园 × 12 个月的热力表，一眼看出这个月该去哪座。', h: 'monthly.html', i: 'fa-calendar-days', c: 'sea', b: '附属', bn: 'sub' },
            { n: '全站地图总览', d: '只画点不画线：城市、夜食、公园三类点落在同一张图上，用来判断"离得远不远"。', h: 'atlas.html', i: 'fa-map', c: 'sea', b: '附属', bn: 'sub' }
          ]
        },
        {
          name: '比较与决策',
          items: [
            { n: '目的地对比', d: '两个地方并排看：季节、天数、强度、花费、适合的人。', h: 'compare.html', i: 'fa-scale-balanced', c: 'ink' },
            { n: '花费拆解', d: '把一趟行程的钱拆成交通、住宿、门票、吃，逐项给区间。', h: 'budget.html', i: 'fa-coins', c: 'amber' },
            { n: '个性推荐', d: '按你的偏好和约束筛出一小撮地方，不给一百个选项。', h: 'recommend.html', i: 'fa-wand-magic-sparkles', c: 'amber' },
            { n: '出行日历', d: '把候选地方排到具体日期上，看哪天在哪、有没有撞期。', h: 'calendar.html', i: 'fa-calendar-check', c: 'sea' }
          ]
        },
        {
          name: '把行程落成文字',
          items: [
            { n: 'AI 定制（首页）', d: '深色大模型接进来的行程助手，按天给点位数和顺序。', h: 'index.html#planner', i: 'fa-robot', c: 'green', b: 'DeepSeek' },
            { n: '对话路书', d: '用聊天的方式改行程：加一天、换一个点、少走路。', h: 'planner-chat.html', i: 'fa-comments', c: 'green' },
            { n: '行前备忘单', d: '签证、装备、保险、插头、时差，走之前照着划勾。', h: 'cheatsheet.html', i: 'fa-list-check', c: 'ink' },
            { n: '智能工具箱', d: '汇率、时差、里程、天气这类小工具集合。', h: 'tools.html', i: 'fa-toolbox', c: 'ink' }
          ]
        }
      ]
    },
    {
      id: 'stage-on', num: '02', title: '行中 · 到了地方看什么',
      desc: '这一段解决的是"看"的问题：站在一个点位前，知道该往哪看、几点光最好。',
      groups: [
        {
          name: '看点与夜食 · 按省翻',
          note: '一天的两半。白天那一页翻景点与吃食，入夜那一页翻夜市——同源，同一套点位库，按省一页页翻。',
          items: [
            { n: '景点与美食总索引', d: '4184 个景点与吃食塞进一个搜索框：搜名字、城市、省份都行，点开是这个点自己的档案——坐标、距市中心多远、有没有站内实拍。', h: 'spot-index.html', i: 'fa-magnifying-glass', c: 'ink', b: '新', bn: 'new' },
            { n: '夜市图鉴', d: '全国 340 余座城的夜市、美食街、小吃街、集市，343 处点位按省归集，滑到底自动续下一批。', h: 'night-market.html', i: 'fa-bowl-food', c: 'amber', b: '新', bn: 'new' }
          ]
        },
        {
          name: '点位详情',
          items: [
            { n: '公园看点详情', d: '75 条看点的实拍大图 + 现场读法，站哪里、什么时间、看什么细节。', h: 'park-spots.html', i: 'fa-camera-retro', c: 'green' },
            { n: '城市画像', d: '一座城的性格速写，帮你判断该用走马观花还是慢住两天。', h: 'portrait.html', i: 'fa-user-astronaut', c: 'sea' },
            { n: '线路剧情', d: '把一条线讲成故事，让"第几天到哪"有叙事顺序。', h: 'story.html', i: 'fa-book-open', c: 'ink' }
          ]
        },
        {
          name: '现场增强',
          items: [
            { n: '720° 全景看景', d: '站内不再摆固定全景房。这里给的是 720 云的全景库入口，点进去自己搜城市或景点名——能看的不止一座，也不用等我们补。', h: 'https://www.720yun.com/', i: 'fa-street-view', c: 'sea', b: '外链', bn: 'sub' },
            { n: '旅行常用语手册', d: '行中站在柜台前才想起不会说：30 条常用句，中文对英日韩泰，点语言只留你要说的那行。', h: 'phrasebook.html', i: 'fa-language', c: 'green', b: '新', bn: 'new' },
            { n: '打卡印记', d: '到一个点盖一个印，攒成一条自己的路线。', h: 'stamps.html', i: 'fa-stamp', c: 'amber' },
            { n: '分享中心', d: '把行程或集册生成为可发的图文卡片。', h: 'share.html', i: 'fa-share-nodes', c: 'ink' }
          ]
        }
      ]
    },
    {
      id: 'stage-after', num: '03', title: '行后 · 留下什么',
      desc: '这一段解决的是"存"的问题：走过的路变成能回看、能分享的东西。',
      groups: [
        {
          name: '收束',
          items: [
            { n: '拾迹集册', d: '把打卡、照片、行程合成一本可翻的旅行册。', h: 'album.html', i: 'fa-book', c: 'amber', b: '终点' },
            { n: '打卡印记', d: '印记墙按时间铺开，看这一年走成什么形状。', h: 'stamps.html', i: 'fa-stamp', c: 'amber' },
            { n: '分享中心', d: '生成对外可看的版本，链接直接发人。', h: 'share.html', i: 'fa-share-nodes', c: 'ink' },
            { n: '季节点评 / 反馈', d: '把"这个季节去值不值"记下来，给下一次和你自己用。', h: 'index.html#contact', i: 'fa-comment-dots', c: 'ink' }
          ]
        }
      ]
    }
  ];

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function card(it) {
    var cls = 'wb-card' + (it.c === 'amber' ? ' is-amber' : it.c === 'sea' ? ' is-sea' : it.c === 'ink' ? ' is-ink' : '');
    var badge = it.b ? '<span class="wb-cbadge' + (it.bn === 'new' ? ' is-new' : '') + '">' + esc(it.b) + '</span>' : '';
    var meta = (it.t || []).map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('');
    var ext = /^https?:/.test(it.h) ? ' target="_blank" rel="noopener"' : '';
    return '<a class="' + cls + '" href="' + esc(it.h) + '"' + ext + '>' +
      '<div class="wb-cicon"><i class="fas ' + esc(it.i) + '"></i></div>' +
      '<div class="wb-cname">' + esc(it.n) + badge + '</div>' +
      '<div class="wb-cdesc">' + esc(it.d) + '</div>' +
      (meta ? '<div class="wb-cmeta">' + meta + '</div>' : '') +
      '</a>';
  }

  function render() {
    var html = DATA.map(function (st) {
      var groups = st.groups.map(function (g) {
        return '<div class="wb-group">' +
          '<div class="wb-gtitle">' + esc(g.name) +
          (g.note ? '<span class="wb-gnote">' + esc(g.note) + '</span>' : '') + '</div>' +
          '<div class="wb-grid">' + g.items.map(card).join('') + '</div></div>';
      }).join('');
      return '<section class="wb-stage" id="' + st.id + '"><div class="wb-stage-inner">' +
        '<div class="wb-shead"><div class="wb-snum">' + st.num + '</div>' +
        '<div class="wb-sth"><h2>' + esc(st.title) + '</h2><p>' + esc(st.desc) + '</p></div></div>' +
        groups + '</div></section>';
    }).join('');
    document.getElementById('wbBody').innerHTML = html;
  }

  window.addEventListener('scroll', function () {
    document.getElementById('wbNav').classList.toggle('solid', window.scrollY > 40);
  }, { passive: true });

  render();
})();
