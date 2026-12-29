(function (html) {
    "use strict";
    html.className = html.className.replace(/\bno-js\b/g, '') + ' js ';
    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ssPreloader = function () {
        const preloader = document.querySelector('#preloader');
        if (!preloader) return;
        const finish = function () {
            document.body.classList.remove('ss-preload');
            document.body.classList.add('ss-loaded');
            preloader.style.display = 'none';
        };
        window.addEventListener('load', function () {
            document.body.classList.remove('ss-preload');
            document.body.classList.add('ss-loaded');
            preloader.addEventListener('transitionend', function (e) {
                if (e.target.matches('#preloader')) {
                    this.style.display = 'none';
                }
            });
            setTimeout(finish, 1200);
        });
        // Safety fallback if a third-party asset stalls window.load
        setTimeout(finish, 5000);
    };
    const ssParallax = function () {
        if (prefersReducedMotion || typeof Rellax === 'undefined') return;
        new Rellax('.rellax');
    };
    const ssMoveHeader = function () {
        const hdr = document.querySelector('.s-header');
        const hero = document.querySelector('#hero');
        if (!(hdr && hero)) return;
        let triggerHeight = hero.offsetHeight - 170;
        const recompute = function () {
            triggerHeight = hero.offsetHeight - 170;
        };
        window.addEventListener('resize', recompute, { passive: true });
        setTimeout(recompute, 300);
        window.addEventListener('scroll', function () {
            const loc = window.scrollY;
            hdr.classList.toggle('sticky', loc > triggerHeight);
            hdr.classList.toggle('offset', loc > triggerHeight + 20);
            hdr.classList.toggle('scrolling', loc > triggerHeight + 150);
        }, { passive: true });
    };
    const ssMobileMenu = function () {
        const toggleButton = document.querySelector('.s-header__menu-toggle');
        const headerNavWrap = document.querySelector('.s-header__nav-wrap');
        const siteBody = document.body;
        if (!(toggleButton && headerNavWrap)) return;
        toggleButton.addEventListener('click', function (event) {
            event.preventDefault();
            const isOpen = toggleButton.classList.toggle('is-clicked');
            siteBody.classList.toggle('menu-is-open', isOpen);
            toggleButton.setAttribute('aria-expanded', String(isOpen));
        });
        headerNavWrap.querySelectorAll('.s-header__nav a').forEach(function (link) {
            link.addEventListener('click', function () {
                if (window.matchMedia('(max-width: 800px)').matches) {
                    toggleButton.classList.remove('is-clicked');
                    siteBody.classList.remove('menu-is-open');
                    toggleButton.setAttribute('aria-expanded', 'false');
                }
            });
        });
        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape' && siteBody.classList.contains('menu-is-open')) {
                toggleButton.classList.remove('is-clicked');
                siteBody.classList.remove('menu-is-open');
                toggleButton.setAttribute('aria-expanded', 'false');
            }
        });
        window.addEventListener('resize', function () {
            if (window.matchMedia('(min-width: 801px)').matches) {
                siteBody.classList.remove('menu-is-open');
                toggleButton.classList.remove('is-clicked');
                toggleButton.setAttribute('aria-expanded', 'false');
            }
        }, { passive: true });
    };
    const ssScrollSpy = function () {
        const sections = document.querySelectorAll('.target-section');
        if (!sections.length) return;
        function navHighlight() {
            const scrollY = window.scrollY;
            sections.forEach(function (current) {
                const sectionId = current.getAttribute('id');
                if (!sectionId) return;
                const navLink = document.querySelector('.s-header__nav a[href*="' + sectionId + '"]');
                if (!navLink || !navLink.parentNode) return;
                const sectionHeight = current.offsetHeight;
                const sectionTop = current.offsetTop - 50;
                const isActive = scrollY > sectionTop && scrollY <= sectionTop + sectionHeight;
                navLink.parentNode.classList.toggle('current', isActive);
            });
        }
        window.addEventListener('scroll', navHighlight, { passive: true });
    };
    const ssAlertBoxes = function () {
        const boxes = document.querySelectorAll('.alert-box');
        boxes.forEach(function (box) {
            box.addEventListener('click', function (e) {
                if (e.target.matches('.alert-box__close')) {
                    e.stopPropagation();
                    e.target.parentElement.classList.add('hideit');
                    setTimeout(function () {
                        box.style.display = 'none';
                    }, 500);
                }
            });
        });
    };
    const ssSmoothScroll = function () {
        const triggers = document.querySelectorAll('.smoothscroll');
        triggers.forEach(function (trigger) {
            trigger.addEventListener('click', function (e) {
                const target = trigger.getAttribute('href');
                if (!target || !target.startsWith('#')) return;
                const el = document.querySelector(target);
                if (!el) return;
                e.preventDefault();
                if (prefersReducedMotion || typeof Jump === 'undefined') {
                    el.scrollIntoView({ behavior: 'auto' });
                } else {
                    Jump(target, {
                        duration: 1200,
                        a11y: true,
                    });
                }
            });
        });
    };
    const ssBackToTop = function () {
        const pxShow = 900;
        const goTopButton = document.querySelector('.ss-go-top');
        if (!goTopButton) return;
        const update = function () {
            goTopButton.classList.toggle('link-is-visible', window.scrollY >= pxShow);
        };
        update();
        window.addEventListener('scroll', update, { passive: true });
    };
    (function ssInit() {
        ssPreloader();
        ssParallax();
        ssMoveHeader();
        ssMobileMenu();
        ssScrollSpy();
        ssAlertBoxes();
        ssSmoothScroll();
        ssBackToTop();
    })();
})(document.documentElement);
