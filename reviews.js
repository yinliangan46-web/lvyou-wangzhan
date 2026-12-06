/* MYL 评价墙 · Supabase 数据动态闭环
 * - 加载时读取最新评价，渲染到评价墙顶部；
 * - 表单提交入库后即时上屏；
 * - 表不存在 / 网络失败时静默降级，保留页面内置示例，不打断浏览。
 * 依赖：@supabase/supabase-js 已在 index.html 引入；配置见 auth-config.js。
 */
(function () {
    'use strict';

    var grid = document.querySelector('.testimonial-grid');
    var form = document.getElementById('reviewForm');
    if (!grid || !form) return;

    function getClient() {
        var cfg = window.AUTH_CONFIG || {};
        if (!window.supabase || !cfg.url || !cfg.key) return null;
        return window.supabase.createClient(cfg.url, cfg.key);
    }

    /* 纯文本安全写入，避免 XSS */
    function el(tag, cls, text) {
        var node = document.createElement(tag);
        if (cls) node.className = cls;
        if (text != null) node.textContent = text;
        return node;
    }

    function starRow(rating) {
        var row = el('div', 'testimonial-stars');
        var n = Math.max(1, Math.min(5, parseInt(rating, 10) || 5));
        for (var i = 1; i <= 5; i++) {
            row.appendChild(el('i', i <= n ? 'fas fa-star' : 'far fa-star'));
        }
        return row;
    }

    function avatarChar(name) {
        var ch = (name || '游').trim().charAt(0) || '游';
        var box = el('div', 'review-avatar');
        box.textContent = ch;
        return box;
    }

    function buildCard(r) {
        var card = el('div', 'testimonial-card');
        card.appendChild(starRow(r.rating));
        card.appendChild(el('p', null, r.text || ''));

        var user = el('div', 'testimonial-user');
        user.appendChild(avatarChar(r.name));
        var meta = el('div');
        meta.appendChild(el('h4', null, r.name || '匿名旅行者'));
        meta.appendChild(el('span', null, r.dest || 'MYL 之旅'));
        user.appendChild(meta);
        card.appendChild(user);
        return card;
    }

    function prependReview(r) {
        grid.insertBefore(buildCard(r), grid.firstChild);
    }

    function loadReviews(client) {
        client
            .from('reviews')
            .select('id, name, dest, rating, text, created_at')
            .order('created_at', { ascending: false })
            .limit(20)
            .then(function (res) {
                if (res.error || !Array.isArray(res.data)) return; // 表未建/失败：保留内置示例
                res.data.forEach(prependReview);
            })
            .catch(function () { /* 静默降级 */ });
    }

    function bindForm(client) {
        var btn = form.querySelector('button[type="submit"]');
        var hint = form.querySelector('.review-hint');

        form.addEventListener('submit', function (ev) {
            ev.preventDefault();
            if (!client) {
                setHint(hint, '当前离线，评价暂未保存，稍后再试。', true);
                return;
            }
            var payload = {
                name: document.getElementById('reviewName').value.trim().slice(0, 20),
                dest: document.getElementById('reviewDest').value.trim().slice(0, 30),
                rating: parseInt(document.getElementById('reviewRating').value, 10),
                text: document.getElementById('reviewText').value.trim().slice(0, 300)
            };
            if (!payload.name || !payload.text) return;

            if (btn) btn.disabled = true;
            client
                .from('reviews')
                .insert(payload)
                .then(function (res) {
                    if (res.error) {
                        setHint(hint, '发布失败，请稍后再试。', true);
                    } else {
                        prependReview(payload);
                        form.reset();
                        setHint(hint, '感谢分享，评价已展示在上方。', false);
                    }
                })
                .catch(function () {
                    setHint(hint, '网络异常，评价暂未保存。', true);
                })
                .then(function () {
                    if (btn) btn.disabled = false;
                });
        });
    }

    function setHint(hint, msg, isError) {
        if (!hint) return;
        hint.textContent = msg;
        hint.style.color = isError ? '#dc2626' : '#16a34a';
    }

    document.addEventListener('DOMContentLoaded', function () {
        var client = getClient();
        if (client) {
            loadReviews(client);
            bindForm(client);
        }
    });
})();
