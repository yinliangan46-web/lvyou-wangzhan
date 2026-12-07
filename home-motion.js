/* MYL 首页入场动效（纯前端，无后端依赖）
 * 仅负责：工具卡 / 评价卡 / 线路卡滚动入场；尊重系统减少动效偏好。
 * Hero 背景图沿用站点原图，动态感由 styles.css 既有 heroZoom 缩放承担，这里不换图。
 * dest-card 入场由 script.js 既有 observer 负责，这里不重复。
 */
(function () {
    'use strict';

    var reduceMotion = window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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

    /* 区块标题（section-header / plays-head）进入视口时淡入上移 */
    function initHeadReveal() {
        var heads = document.querySelectorAll('.section-header, .plays-head');
        if (!heads.length) return;

        if (reduceMotion) {
            heads.forEach(function (el) { el.classList.add('in'); });
            return;
        }

        heads.forEach(function (el) { el.classList.add('head-reveal'); });

        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in');
                    io.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15, rootMargin: '0px 0px -30px 0px' });

        heads.forEach(function (el) { io.observe(el); });
    }

    document.addEventListener('DOMContentLoaded', function () {
        initReveal();
        initHeadReveal();
    });
})();
