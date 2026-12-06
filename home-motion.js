/* MYL 首页动态化（纯前端，无后端依赖）
 * 1) Hero 背景多图交叉轮播；2) 未覆盖卡片滚动入场；3) 尊重系统减少动效偏好。
 * 不改动现有布局与配色；dest-card 入场由 script.js 既有 observer 负责，这里不重复。
 */
(function () {
    'use strict';

    var reduceMotion = window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- 1) Hero 背景轮播 ---------- */
    function initHeroCarousel() {
        var box = document.querySelector('.hero-bg');
        if (!box) return;

        // 本地城市风光优先（电脑端不依赖境外图搜），末位保留原海景兜底
        var slides = [
            'images/cities/beijing.jpg',
            'images/cities/chongqing.jpg',
            'images/cities/dali.jpg',
            'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1920&q=80'
        ];

        // 清掉容器上写死的单图背景（改由层承担）
        box.style.backgroundImage = 'none';

        var layers = slides.map(function (src, i) {
            var layer = document.createElement('div');
            layer.className = 'hero-bg-layer' + (i === 0 ? ' active' : '');
            layer.style.backgroundImage = "url('" + src + "')";
            box.appendChild(layer);
            return layer;
        });

        if (reduceMotion || layers.length < 2) return;

        var idx = 0;
        setInterval(function () {
            layers[idx].classList.remove('active');
            idx = (idx + 1) % layers.length;
            layers[idx].classList.add('active');
        }, 6500);
    }

    /* ---------- 2) 卡片滚动入场 ---------- */
    function initReveal() {
        var targets = document.querySelectorAll(
            '.plays-grid .pcard, .testimonial-grid .testimonial-card, .routes-list .route-item'
        );
        if (!targets.length) return;

        if (reduceMotion) {
            targets.forEach(function (el) { el.classList.add('in'); });
            return;
        }

        targets.forEach(function (el, i) {
            el.classList.add('reveal');
            el.style.transitionDelay = (i % 4) * 70 + 'ms';
        });

        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in');
                    io.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

        targets.forEach(function (el) { io.observe(el); });
    }

    document.addEventListener('DOMContentLoaded', function () {
        initHeroCarousel();
        initReveal();
    });
})();
