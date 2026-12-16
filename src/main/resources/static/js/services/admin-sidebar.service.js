/**
 * HuyCom Admin - Vertical Pure Liquid Glass Sidebar Service (Style A)
 */
(() => {
  'use strict';

  const STORAGE_KEY = 'huycom_admin_sidebar_prev';

  function initAdminSidebar() {
    const nav = document.getElementById('admin-sidebar-nav');
    if (!nav) return;

    nav.classList.add('liquid-sidebar-track');

    let pill = nav.querySelector('.liquid-sidebar-pill');
    if (!pill) {
      pill = document.createElement('span');
      pill.className = 'liquid-sidebar-pill';
      pill.setAttribute('aria-hidden', 'true');
      nav.prepend(pill);
    }

    const links = Array.from(nav.querySelectorAll('a.liquid-sidebar-link'));
    if (links.length === 0) return;

    const path = window.location.pathname;
    let activeLink = links.find(a => {
      try {
        const targetPath = new URL(a.href, window.location.origin).pathname;
        if (path.endsWith('/admin/product-form.html') && targetPath.endsWith('/admin/products.html')) {
          return true;
        }
        return path === targetPath;
      } catch (_) {
        return false;
      }
    }) || links.find(a => a.classList.contains('is-active')) || links[0];

    links.forEach(a => a.classList.toggle('is-active', a === activeLink));

    function positionPill(target, animate = true) {
      if (!target) return;
      const y = target.offsetTop;
      const h = target.offsetHeight;
      if (h <= 0) return;

      if (!animate) pill.style.transition = 'none';
      pill.style.height = `${h}px`;
      pill.style.transform = `translateY(${y}px)`;
      pill.classList.add('is-visible');
      if (!animate) {
        pill.offsetHeight;
        pill.style.transition = '';
      }
    }

    // Cross-page smooth vertical glide
    let glided = false;
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      sessionStorage.removeItem(STORAGE_KEY);
      if (raw) {
        const prev = JSON.parse(raw);
        if (prev && Date.now() - prev.ts < 2500 && prev.h > 0) {
          pill.style.transition = 'none';
          pill.style.height = `${prev.h}px`;
          pill.style.transform = `translateY(${prev.y}px)`;
          pill.classList.add('is-visible');
          pill.offsetHeight;
          pill.style.transition = '';
          requestAnimationFrame(() => positionPill(activeLink, true));
          glided = true;
        }
      }
    } catch (_) {}

    if (!glided) {
      positionPill(activeLink, false);
    }

    links.forEach(link => {
      link.addEventListener('mouseenter', () => positionPill(link, true));
      link.addEventListener('focus', () => positionPill(link, true));
      link.addEventListener('click', () => {
        try {
          const ref = activeLink || link;
          sessionStorage.setItem(STORAGE_KEY, JSON.stringify({
            y: ref.offsetTop,
            h: ref.offsetHeight,
            ts: Date.now()
          }));
        } catch (_) {}
      });
    });

    nav.addEventListener('mouseleave', () => positionPill(activeLink, true));
    nav.addEventListener('focusout', (e) => {
      if (!nav.contains(e.relatedTarget)) positionPill(activeLink, true);
    });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => positionPill(activeLink, false));
    }
    window.addEventListener('resize', () => positionPill(activeLink, false));
  }

  document.addEventListener('DOMContentLoaded', initAdminSidebar);
})();
