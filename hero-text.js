/* Hero 标题粒子感动效（仅首页首屏标题 + 少量漂浮光点）
 * 不改动背景图、卡片、收藏或其他区块；系统开启减少动效时全部跳过。
 */
(function () {
    'use strict';

    var reduceMotion = window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function escapeHtml(ch) {
        return ch.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    function splitTitle() {
        var h1 = document.querySelector('.hero-content h1');
        if (!h1) return;
        var segments = ['MYL 旅行', '探索世界，发现自我'];
        var html = '';
        var i = 0;
        segments.forEach(function (text, pi) {
            if (pi === 1) html += '<br />';
            text.split('').forEach(function (ch) {
                var safe = ch === ' ' ? '\u00A0' : escapeHtml(ch);
                html += '<span class="h-char" style="--i:' + (i++) + '">' + safe + '</span>';
            });
        });
        h1.innerHTML = html;
    }

    function spawnParticles() {
        var hero = document.querySelector('.hero');
        if (!hero) return;
        var layer = document.createElement('div');
        layer.className = 'hero-particles';
        var count = 16;
        for (var k = 0; k < count; k++) {
            var p = document.createElement('span');
            p.className = 'hero-particle';
            p.style.left = Math.random() * 100 + '%';
            p.style.top = 35 + Math.random() * 60 + '%';
            p.style.animationDelay = (Math.random() * 4).toFixed(2) + 's';
            p.style.animationDuration = (3 + Math.random() * 3).toFixed(2) + 's';
            layer.appendChild(p);
        }
        var content = hero.querySelector('.hero-content');
        hero.insertBefore(layer, content);
    }

    function init() {
        if (reduceMotion) return; // 减少动效：标题保持静态，不加点
        splitTitle();
        spawnParticles();
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
