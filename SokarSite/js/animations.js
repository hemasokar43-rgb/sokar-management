'use strict';

if (window.AOS) {
    AOS.init({ duration: 800, once: true, offset: 80, easing: 'ease-out-cubic' });
}

function showNotif(msg,bg) { let n = document.createElement('div'); n.innerText = msg; n.style.cssText = `position:fixed; bottom:20px; right:20px; background:${bg}; color:white; padding:12px 24px; border-radius:30px; z-index:9999; font-weight:bold;`; document.body.appendChild(n); setTimeout(()=>n.remove(), 3000); }

function initScrollAnimations() {
    const targets = document.querySelectorAll('.section, .product-card, .explain-card, .visual-card, .service-card, .ps4-card');
    targets.forEach((el) => el.classList.add('reveal-on-scroll'));
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    targets.forEach((el) => observer.observe(el));
}

function initDynamicCardLighting() {
    const cards = document.querySelectorAll('.product-card, .explain-card, .visual-card');
    cards.forEach((card) => {
        card.addEventListener('pointermove', (event) => {
            const rect = card.getBoundingClientRect();
            const x = ((event.clientX - rect.left) / rect.width) * 100;
            const y = ((event.clientY - rect.top) / rect.height) * 100;
            card.style.setProperty('--mx', `${x}%`);
            card.style.setProperty('--my', `${y}%`);
            if (window.matchMedia('(pointer: fine)').matches) {
                const rotateY = (x - 50) * 0.08;
                const rotateX = (50 - y) * 0.08;
                card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translate3d(0,-6px,0)`;
            }
        });
        card.addEventListener('pointerleave', () => {
            card.style.transform = '';
        });
    });
}

function optimizeMediaLoading() {
    document.querySelectorAll('img').forEach((img, index) => {
        if (!img.hasAttribute('loading')) img.loading = index < 2 ? 'eager' : 'lazy';
        if (!img.hasAttribute('decoding')) img.decoding = 'async';
    });
    document.querySelectorAll('video').forEach((video) => {
        if (!video.hasAttribute('preload')) video.preload = 'metadata';
    });
}

function initLoadingState() {
    document.body.classList.add('is-loading');
    requestAnimationFrame(() => {
        document.body.classList.remove('is-loading');
        document.body.classList.add('is-ready');
    });
}