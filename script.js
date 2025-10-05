// filepath: c:\Users\DELL\Desktop\Ace\script.js

// Respect reduced motion
const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// IntersectionObserver: reveal on-screen elements
document.addEventListener('DOMContentLoaded', () => {
    // Set year
    const y = new Date().getFullYear();
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = y;

    // Smooth scroll for internal links
    document.querySelectorAll('a[href^="#"]').forEach(a => {
        a.addEventListener('click', (e) => {
            const href = a.getAttribute('href');
            if (href && href.length > 1) {
                const tgt = document.querySelector(href);
                if (tgt) { e.preventDefault(); tgt.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
            }
        });
    });

    if (prefersReduced) {
        // remove animation classes so content shows immediately
        document.querySelectorAll('.anim').forEach(el => el.classList.add('in-view'));
        return;
    }

    // add anim attributes and delay variables
    document.querySelectorAll('[data-anim]').forEach((el, i) => {
        const delay = el.getAttribute('data-delay') || (i * 40);
        el.style.setProperty('--delay', delay + 'ms');
    });

    const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            const el = entry.target;
            if (entry.isIntersecting) {
                el.classList.add('in-view');
                // if element has number counters, trigger once
                if (el.querySelectorAll && el.querySelectorAll('[data-target]').length) {
                    el.querySelectorAll('[data-target]').forEach(startCounter);
                }
            } else {
                // allow re-triggering while scrolling back into view
                el.classList.remove('in-view');
            }
        });
    }, { threshold: 0.16, rootMargin: '0px 0px -8% 0px' });

    // Observe animatable elements
    document.querySelectorAll('.anim, [data-anim]').forEach(el => io.observe(el));

    // also observe metric numbers
    document.querySelectorAll('[data-target]').forEach(el => {
        // ensure metrics animate when their parent becomes visible
        const parent = el.closest('.anim') || el;
        io.observe(parent);
    });
});

// Count-up for numbers (supports values like "500" or "45")
function startCounter(el) {
    if (!el || el.__counting) return;
    const raw = el.getAttribute('data-target') || el.textContent || '0';
    // remove non digits (keep % and + if needed)
    const targetNum = parseFloat(String(raw).replace(/[^0-9\.\-]/g, ''));
    if (isNaN(targetNum)) return;
    el.__counting = true;
    const duration = 1200;
    const start = performance.now();
    const startVal = 0;
    const sign = raw.includes('-') ? -1 : 1;
    requestAnimationFrame(function tick(now) {
        const t = Math.min(1, (now - start) / duration);
        const eased = easeOutCubic(t);
        const val = Math.round((startVal + (targetNum - startVal) * eased) * 10) / 10;
        // preserve formatting for large numbers (add B/K if present)
        if (raw.includes('B')) {
            el.textContent = '$' + val + 'B+';
        } else if (raw.includes('K')) {
            el.textContent = val + 'K+';
        } else if (raw.includes('%')) {
            el.textContent = val + '%';
        } else {
            el.textContent = raw.match(/[^0-9]*$/) ? raw : (raw.includes('$') ? ('$' + val + '+') : val);
        }
        if (t < 1) requestAnimationFrame(tick);
    });
}

function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }

// basic graceful fallback: if IntersectionObserver not supported, show everything
if (!('IntersectionObserver' in window)) {
    document.addEventListener('DOMContentLoaded', () => document.querySelectorAll('.anim').forEach(el => el.classList.add('in-view')));
}