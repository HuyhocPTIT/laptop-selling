/**
 * HuyCom - Pure Liquid Glass Navigation Bar Service (Style A)
 * Handles dynamic category links, active tab detection, hover gliding,
 * and cross-page spring transition for the Liquid Glass droplet pill.
 */
(() => {
  'use strict';

  const STORAGE_KEY = 'huycom_liquid_nav_prev';
  let navEl = null;
  let pillEl = null;
  let activeLink = null;
  let overrideCategoryId = undefined;

  function escapeHtml(str) {
    if (typeof FormatUtil !== 'undefined' && FormatUtil.escapeHtml) {
      return FormatUtil.escapeHtml(str);
    }
    return String(str || '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  function ensureStructure() {
    navEl = document.getElementById('nav-categories-list');
    if (!navEl) return false;

    navEl.classList.add('liquid-nav-track');

    pillEl = navEl.querySelector('.liquid-nav-pill');
    if (!pillEl) {
      pillEl = document.createElement('span');
      pillEl.className = 'liquid-nav-pill';
      pillEl.setAttribute('aria-hidden', 'true');
      navEl.prepend(pillEl);
    }

    navEl.querySelectorAll('a').forEach(link => {
      link.className = 'liquid-nav-link';
    });

    return true;
  }

  function resolveActiveLink() {
    if (!navEl) return null;
    const links = Array.from(navEl.querySelectorAll('a.liquid-nav-link'));
    if (links.length === 0) return null;

    const path = window.location.pathname;
    const params = new URLSearchParams(window.location.search);
    const catIdParam = overrideCategoryId !== undefined
      ? (overrideCategoryId === null ? null : String(overrideCategoryId))
      : params.get('categoryId');
    const catSlugParam = params.get('category');

    // 0. Home page -> highlight "Trang chủ"
    if (path === '/' || path === '/index.html') {
      return links.find(a => {
        try {
          const u = new URL(a.href, window.location.origin);
          return u.pathname === '/' || u.pathname === '/index.html';
        } catch (_) { return false; }
      }) || links[0];
    }

    // 1. Exact categoryId match
    if (catIdParam) {
      const byId = links.find(a => {
        try {
          const url = new URL(a.href, window.location.origin);
          return url.searchParams.get('categoryId') === catIdParam;
        } catch (_) { return false; }
      });
      if (byId) return byId;
    }

    // 2. Category keyword slug match (e.g. ?category=gaming / office / macbook / creator)
    if (catSlugParam) {
      const slug = catSlugParam.toLowerCase();
      const bySlug = links.find(a => {
        try {
          const url = new URL(a.href, window.location.origin);
          if ((url.searchParams.get('category') || '').toLowerCase() === slug) return true;
        } catch (_) {}
        const label = (a.textContent || '').toLowerCase();
        if (slug === 'gaming' && label.includes('gaming')) return true;
        if (slug === 'office' && (label.includes('văn phòng') || label.includes('ultrabook'))) return true;
        if (slug === 'macbook' && label.includes('macbook')) return true;
        if (slug === 'creator' && (label.includes('đồ họa') || label.includes('workstation') || label.includes('ai'))) return true;
        return false;
      });
      if (bySlug) return bySlug;
    }

    // 3. Products page without category filter -> highlight "Tất cả máy"
    if (path.endsWith('/pages/products.html')) {
      return links.find(a => {
        try {
          const u = new URL(a.href, window.location.origin);
          return u.pathname.endsWith('/pages/products.html') && !u.search;
        } catch (_) { return false; }
      }) || links[1] || links[0];
    }

    return null;
  }

  function positionPill(targetLink, animate = true) {
    if (!pillEl || !navEl) return;

    if (!targetLink) {
      pillEl.classList.remove('is-visible');
      return;
    }

    const x = targetLink.offsetLeft;
    const w = targetLink.offsetWidth;
    if (w <= 0) return;

    if (!animate) {
      pillEl.style.transition = 'none';
    }
    pillEl.style.width = `${w}px`;
    pillEl.style.transform = `translateX(${x}px)`;
    pillEl.classList.add('is-visible');

    if (!animate) {
      pillEl.offsetHeight; // force reflow
      pillEl.style.transition = '';
    }
  }

  function applyActiveState(animate = false, tryCrossPageGlide = false) {
    if (!navEl) return;
    const links = Array.from(navEl.querySelectorAll('a.liquid-nav-link'));
    activeLink = resolveActiveLink();

    links.forEach(a => a.classList.toggle('is-active', a === activeLink));

    if (tryCrossPageGlide && activeLink && pillEl) {
      try {
        const raw = sessionStorage.getItem(STORAGE_KEY);
        sessionStorage.removeItem(STORAGE_KEY);
        if (raw) {
          const prev = JSON.parse(raw);
          if (prev && Date.now() - prev.ts < 2500 && prev.w > 0) {
            pillEl.style.transition = 'none';
            pillEl.style.width = `${prev.w}px`;
            pillEl.style.transform = `translateX(${prev.x}px)`;
            pillEl.classList.add('is-visible');
            pillEl.offsetHeight;
            pillEl.style.transition = '';
            requestAnimationFrame(() => positionPill(activeLink, true));
            return;
          }
        }
      } catch (_) {}
    }

    positionPill(activeLink, animate);
  }

  function bindInteractions() {
    if (!navEl) return;

    const links = Array.from(navEl.querySelectorAll('a.liquid-nav-link'));
    links.forEach(link => {
      link.addEventListener('mouseenter', () => {
        positionPill(link, true);
      });
      link.addEventListener('focus', () => {
        positionPill(link, true);
      });
      link.addEventListener('click', () => {
        try {
          const ref = activeLink || link;
          sessionStorage.setItem(STORAGE_KEY, JSON.stringify({
            x: ref.offsetLeft,
            w: ref.offsetWidth,
            ts: Date.now()
          }));
        } catch (_) {}
      });
    });

    navEl.addEventListener('mouseleave', () => {
      positionPill(activeLink, true);
    });
    navEl.addEventListener('focusout', (e) => {
      if (!navEl.contains(e.relatedTarget)) {
        positionPill(activeLink, true);
      }
    });
  }

  async function loadDynamicCategories() {
    if (!navEl) return;
    try {
      let categories = [];
      if (typeof CategoryAPI !== 'undefined' && typeof CategoryAPI.getAllCategories === 'function') {
        categories = await CategoryAPI.getAllCategories();
      } else {
        const base = (typeof CONFIG !== 'undefined' && CONFIG.API_BASE_URL) ? CONFIG.API_BASE_URL : '/api';
        const res = await fetch(`${base}/categories`);
        if (res.ok) categories = await res.json();
      }

      if (Array.isArray(categories) && categories.length > 0) {
        let html = `<span class="liquid-nav-pill" aria-hidden="true"></span>`;
        html += `<a class="liquid-nav-link" href="/">Trang chủ</a>`;
        html += `<a class="liquid-nav-link" href="/pages/products.html">Tất cả máy</a>`;
        categories.slice(0, 4).forEach(cat => {
          html += `<a class="liquid-nav-link" href="/pages/products.html?categoryId=${cat.id}">${escapeHtml(cat.name)}</a>`;
        });
        navEl.innerHTML = html;
        pillEl = navEl.querySelector('.liquid-nav-pill');
        bindInteractions();
        applyActiveState(false, true);
      }
    } catch (_) {
      // Keep default HTML links
    }
  }

  const NavbarService = {
    async init() {
      if (!ensureStructure()) return;
      bindInteractions();
      applyActiveState(false, true);

      // Re-align after fonts finish loading or window resizes
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => positionPill(activeLink, false));
      }
      window.addEventListener('resize', () => positionPill(activeLink, false));

      await loadDynamicCategories();
    },

    setActiveCategory(categoryId) {
      overrideCategoryId = categoryId;
      applyActiveState(true, false);
    },

    refresh() {
      applyActiveState(true, false);
    }
  };

  window.NavbarService = NavbarService;
  document.addEventListener('DOMContentLoaded', () => NavbarService.init());
})();
