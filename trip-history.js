/* 行程历史回看（planner-chat 页面）
 * - 登录态从 Supabase trips 表拉取本人历史行程，折叠面板展示标题/时间/摘要；
 * - 点击条目把保存的行程以只读方式回填到方案区，便于翻看；继续调整可重新生成；
 * - 未登录、表不存在或网络失败时静默隐藏，不打断页面；不改动本地规划逻辑。
 */
(function () {
    'use strict';

    function getClient() {
        var cfg = window.AUTH_CONFIG || {};
        if (!window.supabase || !cfg.url || !cfg.key) return null;
        try { return window.supabase.createClient(cfg.url, cfg.key); }
        catch (e) { return null; }
    }

    function fmt(ts) {
        if (!ts) return '';
        var d = new Date(ts);
        if (isNaN(d)) return '';
        var p = function (n) { return String(n).padStart(2, '0'); };
        return (d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
    }

    function esc(t) {
        return String(t == null ? '' : t)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    function mount() {
        var box = document.getElementById('planBox');
        if (!box) return;

        var st = document.createElement('style');
        st.textContent = [
            '.trip-history{margin:18px 0 6px}',
            '.th-toggle{display:flex;align-items:center;justify-content:space-between;gap:8px;background:#f1f5f9;border:1px solid #e2e8f0;color:#1e293b;border-radius:12px;padding:10px 14px;font-size:13px;cursor:pointer;width:100%}',
            '.th-count{font-size:11px;color:#64748b}',
            '.th-list{margin-top:10px;display:flex;flex-direction:column;gap:8px}',
            '.th-item{border:1px solid #e2e8f0;border-radius:12px;padding:12px 14px;cursor:pointer;background:#fff;transition:border-color .2s,box-shadow .2s}',
            '.th-item:hover{border-color:#2563eb;box-shadow:0 6px 18px rgba(37,99,235,.1)}',
            '.th-title{font-size:14px;font-weight:700;color:#1e293b;margin-bottom:4px}',
            '.th-meta{font-size:11.5px;color:#64748b;line-height:1.6}'
        ].join('\n');
        document.head.appendChild(st);

        var wrap = document.createElement('div');
        wrap.className = 'trip-history';
        wrap.innerHTML =
            '<button class="th-toggle" type="button"><span>📁 我的历史行程</span><span class="th-count"></span></button>' +
            '<div class="th-list" hidden></div>';
        box.parentNode.insertBefore(wrap, box);

        var list = wrap.querySelector('.th-list');
        var count = wrap.querySelector('.th-count');
        var toggle = wrap.querySelector('.th-toggle');
        var open = false;

        toggle.addEventListener('click', function () {
            open = !open;
            list.hidden = !open;
        });

        function fill(trip) {
            var body = esc(trip.plan || '');
            box.innerHTML =
                '<div class="plan"><div class="plan-cover"><h2>📖 ' + esc(trip.title) + '</h2>' +
                '<div class="sub">保存于 ' + fmt(trip.updated_at) + ' · 历史回看，需要调整可在下方重新生成</div></div>' +
                '<div class="section"><pre style="white-space:pre-wrap;font-family:inherit;font-size:13px;line-height:1.8;color:#334155;padding:4px 2px">' + body + '</pre></div></div>';
            box.scrollIntoView({ behavior: 'smooth' });
        }

        function load() {
            var client = getClient();
            if (!client) return;
            client.auth.getSession().then(function (r) {
                var s = r.data && r.data.session;
                if (!s || !s.user) return;
                client.from('trips')
                    .select('title,prompt,plan,updated_at')
                    .order('updated_at', { ascending: false })
                    .limit(20)
                    .then(function (res) {
                        if (res.error || !Array.isArray(res.data) || !res.data.length) return;
                        count.textContent = res.data.length + ' 条';
                        res.data.forEach(function (t) {
                            var item = document.createElement('div');
                            item.className = 'th-item';
                            var snip = String(t.plan || '').replace(/\s+/g, ' ').slice(0, 60);
                            item.innerHTML = '<div class="th-title">' + esc(t.title) + '</div>' +
                                '<div class="th-meta">' + fmt(t.updated_at) + (snip ? ' · ' + esc(snip) : '') + '</div>';
                            item.addEventListener('click', function () { fill(t); });
                            list.appendChild(item);
                        });
                    })
                    .catch(function () {});
            }).catch(function () {});
        }

        load();
        window.__mylTripHistory = { reload: load };
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
    else mount();
})();
