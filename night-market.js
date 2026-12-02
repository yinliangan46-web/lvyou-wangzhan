/* ========== 夜市图鉴 · 数据与渲染 ========== */
(function () {
    'use strict';

    var RE = /夜市|美食街|小吃|好吃街|食街|大排档|集市|大集|菜市|排档/;

    /* 自治州 / 地区名 未在省份城市表里时的兜底归属 */
    var FALLBACK = [
        [/^(上海|黄浦|静安|徐汇|长宁|普陀|虹口|杨浦|闵行|宝山|嘉定|浦东|金山|松江|青浦|奉贤|崇明)/, '上海市'],
        [/^(天津|和平|河东|河西|南开|河北区|红桥|东丽|西青|津南|北辰|武清|宝坻|滨海)/, '天津市'],
        [/^(敦煌|酒泉|嘉峪关)/, '甘肃省'],
        [/^(九寨沟|黄龙)/, '四川省'],
        [/^(黄果树|荔波)/, '贵州省'],
        [/^(伊犁|喀什|阿克苏|阿勒泰|塔城|博尔塔拉|巴音郭楞|克孜勒苏|昌吉|和田|吐鲁番|哈密|乌鲁木齐)/, '新疆维吾尔自治区'],
        [/^(大理|丽江|西双版纳|迪庆|怒江|文山|楚雄|红河|德宏|临沧|保山|普洱|昭通|曲靖|玉溪|昆明)/, '云南省'],
        [/^(黔东南|黔南|黔西南|贵阳|遵义|安顺|毕节|铜仁|六盘水)/, '贵州省'],
        [/^(恩施|武汉|宜昌|襄阳|荆州|十堰|黄冈|孝感|咸宁|随州|荆门|鄂州|黄石)/, '湖北省'],
        [/^(湘西|长沙|张家界|怀化|岳阳|常德|益阳|娄底|邵阳|衡阳|永州|株洲|湘潭|郴州)/, '湖南省'],
        [/^(甘南|临夏|兰州|嘉峪关|金昌|天水|武威|张掖|平凉|酒泉|庆阳|定西|陇南|白银)/, '甘肃省'],
        [/^(海北|海西|玉树|果洛|黄南|海南藏|西宁|海东)/, '青海省'],
        [/^(阿坝|甘孜|凉山|成都|绵阳|德阳|南充|宜宾|乐山|自贡|内江|遂宁|广元|广安|达州|雅安|巴中|资阳|眉山|攀枝花)/, '四川省'],
        [/^(锡林郭勒|阿拉善|兴安|呼和浩特|包头|乌海|赤峰|通辽|鄂尔多斯|呼伦贝尔|巴彦淖尔|乌兰察布)/, '内蒙古自治区'],
        [/^(阿里|拉萨|日喀则|昌都|林芝|山南|那曲)/, '西藏自治区'],
        [/^(大兴安岭|哈尔滨|齐齐哈尔|牡丹江|佳木斯|大庆|伊春|黑河|鸡西|鹤岗|双鸭山|七台河)/, '黑龙江省'],
        [/^(延边|长春|吉林|四平|辽源|通化|白山|白城|松原)/, '吉林省'],
        [/^(台北|新北|桃园|台中|台南|高雄|基隆|新竹|嘉义)/, '台湾'],
        [/^(香港|九龙|新界|香港岛)/, '香港'],
        [/^(澳门|氹仔|路环|澳门半岛)/, '澳门']
    ];

    function provinceOf(city) {
        var list = window.PROVINCES_ALL || [];
        for (var i = 0; i < list.length; i++) {
            var cs = list[i].cities || [];
            for (var j = 0; j < cs.length; j++) {
                if (cs[j].name === city || cs[j].key === city) return list[i].name;
            }
        }
        for (var k = 0; k < FALLBACK.length; k++) {
            if (FALLBACK[k][0].test(city)) return FALLBACK[k][1];
        }
        return '其他地区';
    }

    function normCity(c) {
        return String(c || '').replace(/·.+$/, '');
    }

    function kindOf(name) {
        if (/集市|大集|菜市/.test(name)) return '集市';
        if (/好吃街|食街/.test(name)) return '食街';
        if (/美食街|小吃街/.test(name)) return '美食街';
        return '夜市';
    }

    var ALL = [];
    function build() {
        /* 预生成的精简数据：省/城/名/类/图，省掉现场解析 700KB 库的时间 */
        if (window.NM_DATA && window.NM_DATA.length) {
            ALL = window.NM_DATA.map(function (x) {
                return {
                    city: x.c, name: x.n, img: x.i, kind: x.k, prov: x.p,
                    schematic: /_s\.jpg$/.test(x.i)
                };
            });
            ALL.sort(function (a, b) { return a.city.localeCompare(b.city, 'zh'); });
            return;
        }
        var src = window.CITY_HOTSPOT_COORDS || {};
        var seen = {};
        Object.keys(src).forEach(function (k) {
            var parts = k.split('·');
            var city = parts[0], name = parts.slice(1).join('·');
            if (!city || !name || !RE.test(name)) return;
            var sig = city + '|' + name;
            if (seen[sig]) return;
            seen[sig] = 1;
            var img = (window.mylPOIImg || function () { return 'images/city-fallback.jpg'; })(name, 'spot', city);
            if (!img) img = 'images/city-fallback.jpg';
            ALL.push({
                city: city, name: name, img: img, kind: kindOf(name),
                prov: provinceOf(city), schematic: /_s\.jpg$/.test(img)
            });
        });
        ALL.sort(function (a, b) { return a.city.localeCompare(b.city, 'zh'); });
    }

    var state = { prov: '', q: '' };
    var main, chips;

    function esc(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    function detailUrl(it) {
        return 'spot-detail.html?type=spot&name=' + encodeURIComponent(it.name) +
            '&city=' + encodeURIComponent(it.city) + '&back=' + encodeURIComponent('night-market.html');
    }

    function filtered() {
        return ALL.filter(function (it) {
            if (state.prov && it.prov !== state.prov) return false;
            if (state.q) {
                var q = state.q.toLowerCase();
                if (it.name.toLowerCase().indexOf(q) < 0 && it.city.toLowerCase().indexOf(q) < 0) return false;
            }
            return true;
        });
    }

    function card(it) {
        return '<a class="nm-card" href="' + detailUrl(it) + '" target="_blank" rel="noopener" title="' + esc(it.city + ' · ' + it.name) + '">' +
            '<div class="nm-thumb">' +
            '<img src="' + esc(it.img) + '" alt="' + esc(it.city + ' ' + it.name) + '" loading="lazy" decoding="async" ' +
            'onerror="this.onerror=null;this.src=\'images/city-fallback.jpg\'">' +
            '<span class="nm-city">' + esc(it.city) + '</span>' +
            '<span class="nm-tag">' + esc(it.kind) + '</span>' +
            '<b class="nm-name">' + esc(it.name) + '</b>' +
            '</div></a>';
    }

    /* ---- 分省增量上屏：先挂 4 个省，滚到底再续，切省/搜索只渲染该省 ---- */
    var STEP = 4;
    var _order = [], _groups = {}, _cache = {}, _shown = 0, _feed = null, _btn = null, _tick = 0;

    function sectionHtml(p) {
        if (_cache[p]) return _cache[p];
        var list = _groups[p];
        var h = '<section class="nm-group">' +
            '<div class="nm-group-head"><h2>' + esc(p) + '</h2><b>NIGHT MARKET</b><span>' + list.length + ' 处</span></div>' +
            '<div class="nm-grid">' + list.map(card).join('') + '</div>' +
            '</section>';
        _cache[p] = h;
        return h;
    }

    function labelBtn() {
        if (!_btn) return;
        _btn.innerHTML = '<b>已显示 ' + _shown + ' / ' + _order.length + ' 个省份</b>' +
            '<span>继续往下滑自动加载，或点这里再来一批</span>';
    }

    function makeBtn() {
        if (_btn) _btn.remove();
        if (_shown >= _order.length) { _btn = null; return; }
        _btn = document.createElement('button');
        _btn.type = 'button';
        _btn.className = 'nm-more';
        _btn.addEventListener('click', function () { appendBatch(STEP); });
        main.appendChild(_btn);
        labelBtn();
    }

    function appendBatch(n) {
        if (!_feed || _shown >= _order.length) return;
        var end = Math.min(_shown + n, _order.length), buf = '';
        for (; _shown < end; _shown++) buf += sectionHtml(_order[_shown]);
        _feed.insertAdjacentHTML('beforeend', buf);
        if (_shown >= _order.length) { if (_btn) { _btn.remove(); _btn = null; } }
        else labelBtn();
    }

    function render() {
        var rows = filtered();
        if (!rows.length) { main.innerHTML = '<p class="nm-empty">没有匹配的夜市，换个关键词试试。</p>'; _feed = null; _btn = null; _order = []; return; }
        _groups = {};
        rows.forEach(function (it) { (_groups[it.prov] = _groups[it.prov] || []).push(it); });
        _order = Object.keys(_groups).sort(function (a, b) {
            if (a === '其他地区') return 1;
            if (b === '其他地区') return -1;
            return _groups[b].length - _groups[a].length;
        });
        _cache = {}; _shown = 0;
        main.innerHTML = '<div class="nm-feed"></div>';
        _feed = main.querySelector('.nm-feed');
        if (_btn) { _btn.remove(); _btn = null; }
        /* 搜索或已选定省份：结果有限，一次铺满；否则分批 */
        appendBatch(state.q || state.prov ? _order.length : STEP);
        makeBtn();
        /* 供密度榜读取全量分组，分批上屏也不影响统计 */
        window.__NM_GROUPS = _groups;
    }

    window.addEventListener('scroll', function () {
        if (!_btn) return;
        var now = Date.now();
        if (now - _tick < 120) return;
        _tick = now;
        var r = _btn.getBoundingClientRect();
        if (r.top < window.innerHeight + 600) appendBatch(STEP);
    }, { passive: true });


    function renderChips() {
        var counts = {};
        ALL.forEach(function (it) { counts[it.prov] = (counts[it.prov] || 0) + 1; });
        var provs = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; });
        var html = '<button class="nm-chip on" data-prov="">全部 <i>' + ALL.length + '</i></button>';
        provs.forEach(function (p) {
            html += '<button class="nm-chip" data-prov="' + esc(p) + '">' +
                esc(p.replace(/省|市|自治区|壮族|回族|维吾尔|特别行政区/g, '')) + ' <i>' + counts[p] + '</i></button>';
        });
        chips.innerHTML = html;
        chips.addEventListener('click', function (e) {
            var b = e.target.closest('.nm-chip');
            if (!b) return;
            state.prov = b.getAttribute('data-prov');
            Array.prototype.forEach.call(chips.children, function (c) { c.classList.toggle('on', c === b); });
            render();
        });
    }

    function fillStats() {
        var n = ALL.length, cities = {}, sch = 0;
        ALL.forEach(function (it) { cities[it.city] = 1; if (it.schematic) sch++; });
        var el = document.getElementById('nmStats');
        if (!el) return;
        el.innerHTML =
            '<div class="nm-stat"><b>' + n + '</b><span>夜市 / 食街</span></div>' +
            '<div class="nm-stat"><b>' + Object.keys(cities).length + '</b><span>覆盖城市</span></div>' +
            '<div class="nm-stat"><b>' + (n - sch) + '</b><span>点位实拍</span></div>' +
            '<div class="nm-stat"><b>' + sch + '</b><span>示意配图</span></div>';
    }

    function boot() {
        main = document.getElementById('nmMain');
        chips = document.getElementById('nmChips');
        if (!main || !chips) return;
        build();
        fillStats();
        renderChips();
        render();
        var box = document.getElementById('nmSearchInput');
        if (box) {
            var t = null;
            box.addEventListener('input', function () {
                clearTimeout(t);
                t = setTimeout(function () { state.q = box.value.trim(); render(); }, 220);
            });
        }
    }

    if (document.readyState === 'complete' || document.readyState === 'interactive') boot();
    else document.addEventListener('DOMContentLoaded', boot);
})();
