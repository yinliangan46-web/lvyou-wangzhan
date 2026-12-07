/* MYL 收藏：收藏城市 / 线路 + 收藏夹弹窗
 * 渐进式云端同步：
 * - 未登录 / 离线 / 数据库不可用：纯本机 localStorage，行为与旧版一致；
 * - 登录后：启动时拉取云端收藏合并到本机；新增 / 取消收藏异步同步到云端；
 * - 云端读写失败一律静默降级，不阻塞本地操作与界面。
 * 心标点击不触发卡片本身的目的地弹窗。
 */
(function () {
    'use strict';

    var STORE_KEY = 'myl_favs';

    function load() {
        try { return JSON.parse(localStorage.getItem(STORE_KEY)) || []; }
        catch (e) { return []; }
    }
    function save(list) {
        localStorage.setItem(STORE_KEY, JSON.stringify(list));
        updateCount();
        renderFavList();
    }
    function findIndex(list, key) {
        for (var i = 0; i < list.length; i++) if (list[i].key === key) return i;
        return -1;
    }

    /* ---------- 云端同步层（可选，失败静默降级） ---------- */

    function getClient() {
        var cfg = window.AUTH_CONFIG || {};
        if (!window.supabase || !cfg.url || !cfg.key) return null;
        try { return window.supabase.createClient(cfg.url, cfg.key); }
        catch (e) { return null; }
    }

    /* 仅在登录态执行回调；未登录直接跳过，不上云 */
    function withSession(client, cb) {
        if (!client) return;
        client.auth.getSession().then(function (r) {
            var s = r.data && r.data.session;
            if (s && s.user) cb(s);
        }).catch(function () {});
    }

    /* 启动拉取：把账号云端已收藏的条目合并进本机，按 key 去重 */
    function cloudPull() {
        var client = getClient();
        if (!client) return;
        withSession(client, function (s) {
            var uid = s.user.id;
            client.from('favorites')
                .select('key,name,dest,kind')
                .eq('user_id', uid)
                .then(function (res) {
                    if (res.error || !Array.isArray(res.data)) return;
                    var local = load();
                    var have = {};
                    local.forEach(function (f) { have[f.key] = f; });
                    var changed = false;
                    res.data.forEach(function (c) {
                        if (c && c.key && !have[c.key]) {
                            local.push({ key: c.key, name: c.name, dest: c.dest, kind: c.kind });
                            changed = true;
                        }
                    });
                    if (changed) save(local);
                })
                .catch(function () {});
        });
    }

    function cloudUpsert(meta) {
        var client = getClient();
        if (!client) return;
        withSession(client, function (s) {
            var uid = s.user.id;
            /* 老表无账号唯一约束：先删后插，避免重复收藏产生重复行 */
            client.from('favorites').delete().match({ user_id: uid, key: meta.key })
                .then(function () {
                    client.from('favorites').insert({
                        user_id: uid,
                        key: meta.key,
                        name: meta.name,
                        dest: meta.dest,
                        kind: meta.kind
                    }).catch(function () {});
                })
                .catch(function () {});
        });
    }

    function cloudRemove(meta) {
        var client = getClient();
        if (!client) return;
        withSession(client, function (s) {
            var uid = s.user.id;
            client.from('favorites')
                .delete()
                .match({ user_id: uid, key: meta.key })
                .catch(function () {});
        });
    }

    /* ---------- 心标注入 ---------- */
    function metaFromCard(card) {
        var h3 = card.querySelector('h3');
        var p = card.querySelector('.dest-info p');
        var onclick = card.getAttribute('onclick') || '';
        var kind = 'city', key = '';
        var m = onclick.match(/openProvinceModal\('([^']+)'\)/);
        if (m) { kind = 'province'; key = m[1]; }
        else {
            m = onclick.match(/openModal\('([^']+)'\)/);
            if (m) { kind = 'city'; key = m[1]; }
        }
        if (!key) key = h3 ? h3.textContent.trim() : '';
        return {
            key: key,
            name: h3 ? h3.textContent.trim() : '',
            dest: p ? p.textContent.trim() : '',
            kind: kind
        };
    }

    function syncBtn(card) {
        var btn = card.querySelector('.fav-btn');
        if (!btn) return;
        var meta = metaFromCard(card);
        var on = findIndex(load(), meta.key) >= 0;
        btn.classList.toggle('on', on);
        btn.innerHTML = on ? '<i class="fas fa-heart"></i>' : '<i class="far fa-heart"></i>';
    }

    function decorateCards() {
        document.querySelectorAll('.dest-card').forEach(function (card) {
            if (card.querySelector('.fav-btn')) { syncBtn(card); return; }
            var btn = document.createElement('button');
            btn.className = 'fav-btn';
            btn.type = 'button';
            btn.setAttribute('aria-label', '收藏');
            btn.innerHTML = '<i class="far fa-heart"></i>';
            btn.addEventListener('click', function (e) {
                e.stopPropagation();
                e.preventDefault();
                toggle(metaFromCard(card));
            });
            var img = card.querySelector('.dest-img') || card;
            img.appendChild(btn);
            syncBtn(card);
        });
    }

    /* ---------- 收藏增删 ---------- */
    function toggle(meta) {
        if (!meta || !meta.key) return;
        var list = load();
        var idx = findIndex(list, meta.key);
        if (idx >= 0) {
            list.splice(idx, 1);
            cloudRemove(meta);
        } else {
            list.push(meta);
            cloudUpsert(meta);
        }
        save(list);
        decorateCards();
    }

    /* ---------- 收藏夹弹窗 ---------- */
    function openFavModal() {
        var modal = document.getElementById('favModal');
        if (!modal) return;
        renderFavList();
        modal.classList.add('active');
        document.body.classList.add('modal-open');
    }
    function closeFavModal() {
        var modal = document.getElementById('favModal');
        if (!modal) return;
        modal.classList.remove('active');
        document.body.classList.remove('modal-open');
    }

    function renderFavList() {
        var box = document.getElementById('favList');
        if (!box) return;
        var list = load();
        if (!list.length) {
            box.innerHTML = '<div class="fav-empty"><i class="far fa-heart"></i><p>还没收藏想去的地方<br />点城市卡片右上角的心形即可收藏</p></div>';
            return;
        }
        box.innerHTML = '';
        list.forEach(function (fav) {
            var item = document.createElement('div');
            item.className = 'fav-item';

            var info = document.createElement('div');
            var name = document.createElement('h4');
            name.textContent = fav.name || fav.key;
            var dest = document.createElement('span');
            dest.textContent = fav.dest || '';
            info.appendChild(name);
            info.appendChild(dest);

            var actions = document.createElement('div');
            actions.className = 'fav-item-actions';

            var enter = document.createElement('button');
            enter.className = 'btn btn-sm';
            enter.textContent = '查看';
            enter.addEventListener('click', function () {
                closeFavModal();
                if (fav.kind === 'province' && window.openProvinceModal) window.openProvinceModal(fav.key);
                else if (window.openModal) window.openModal(fav.key);
            });

            var remove = document.createElement('button');
            remove.className = 'fav-remove';
            remove.textContent = '取消收藏';
            remove.addEventListener('click', function () { toggle(fav); });

            actions.appendChild(enter);
            actions.appendChild(remove);
            item.appendChild(info);
            item.appendChild(actions);
            box.appendChild(item);
        });
    }

    function updateCount() {
        var el = document.querySelector('.fav-count');
        if (el) el.textContent = String(load().length);
    }

    /* ---------- 初始化 ---------- */
    function init() {
        decorateCards();
        updateCount();
        var entry = document.getElementById('favEntry');
        if (entry) entry.addEventListener('click', function (e) { e.preventDefault(); openFavModal(); });
        var closeBtn = document.querySelector('#favModal .modal-close');
        if (closeBtn) closeBtn.addEventListener('click', function () { closeFavModal(); });
        var overlay = document.querySelector('#favModal .modal-overlay');
        if (overlay) overlay.addEventListener('click', function () { closeFavModal(); });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeFavModal(); });

        // 登录态下拉取云端收藏合并；未登录/失败不影响本机
        cloudPull();
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();

    // 供其他模块刷新心标状态
    window.__mylFavs = { toggle: toggle, reload: decorateCards };
})();
