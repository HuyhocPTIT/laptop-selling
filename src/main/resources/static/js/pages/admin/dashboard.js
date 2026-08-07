/**
 * ============================================================
 * ADMIN DASHBOARD — JavaScript
 * - Guard: chỉ ADMIN được vào
 * - Load thống kê từ các API hiện có
 * - Load recent products
 * ============================================================
 */

import { authService }  from '../../services/auth.service.js';
import { productApi }   from '../../api/product.api.js';
import { categoryApi }  from '../../api/category.api.js';
import { brandApi }     from '../../api/brand.api.js';
import { toast }        from '../../services/toast.service.js';
import { formatCurrency, formatProductStatus } from '../../utils/format.util.js';

document.addEventListener('DOMContentLoaded', async () => {
  // Guard: ADMIN only
  if (!authService.requireAdmin()) return;

  initTheme();
  initSidebar();

  const username = authService.getUsername() || 'Admin';
  const el = document.getElementById('sidebar-username');
  if (el) el.textContent = username;
  const av = document.getElementById('sidebar-avatar');
  if (av) av.textContent = username.charAt(0).toUpperCase();

  document.getElementById('sidebar-logout')?.addEventListener('click', () => {
    authService.logout();
    window.location.href = '/pages/login.html';
  });

  await loadDashboardData();
});

// ─── DASHBOARD DATA ─────────────────────────────
async function loadDashboardData() {
  await Promise.allSettled([
    loadProductStats(),
    loadCategoryStats(),
    loadBrandStats(),
  ]);
}

async function loadProductStats() {
  try {
    const data = await productApi.getAll({ page: 0, size: 100 });
    const products = data?.content || [];
    const total    = data?.totalElements || products.length;

    // Stat card
    const el = document.getElementById('stat-products');
    if (el) el.textContent = total;
    const chEl = document.getElementById('stat-products-change');
    if (chEl) {
      chEl.textContent = `${products.filter(p => p.status === 'ACTIVE').length} đang bán`;
      chEl.className = 'stat-card__change up';
    }

    // Mock: đơn hàng (API chưa có all orders)
    const orderEl = document.getElementById('stat-orders');
    if (orderEl) orderEl.textContent = '—';
    const orderChEl = document.getElementById('stat-orders-change');
    if (orderChEl) {
      orderChEl.textContent = 'API chưa có';
      orderChEl.style.color = 'var(--text-muted)';
    }

    // Render recent products
    renderRecentProducts(products.slice(0, 5));
  } catch (err) {
    toast.apiError(err);
  }
}

async function loadCategoryStats() {
  try {
    const cats = await categoryApi.getAll();
    const el = document.getElementById('stat-categories');
    if (el) el.textContent = cats.length;
    const chEl = document.getElementById('stat-categories-change');
    if (chEl) { chEl.textContent = `${cats.length} danh mục`; chEl.className = 'stat-card__change'; }
  } catch {}
}

async function loadBrandStats() {
  try {
    const brands = await brandApi.getAll();
    const el = document.getElementById('stat-brands');
    if (el) el.textContent = brands.length;
    const chEl = document.getElementById('stat-brands-change');
    if (chEl) { chEl.textContent = `${brands.length} thương hiệu`; chEl.className = 'stat-card__change'; }
  } catch {}
}

// ─── RECENT PRODUCTS ────────────────────────────
function renderRecentProducts(products) {
  const container = document.getElementById('recent-products-container');
  if (!container) return;

  if (products.length === 0) {
    container.innerHTML = '<div class="empty-state" style="padding:var(--space-8)"><p class="text-muted text-sm">Chưa có sản phẩm</p></div>';
    return;
  }

  container.innerHTML = `
    <div style="display:flex;flex-direction:column">
      ${products.map(p => {
        const status = formatProductStatus(p.status);
        return `
          <div style="display:flex;align-items:center;gap:var(--space-3);padding:var(--space-3) var(--space-4);border-bottom:1px solid var(--border-color);transition:background-color var(--transition-fast);"
            onmouseover="this.style.backgroundColor='var(--surface-alt)'" 
            onmouseout="this.style.backgroundColor=''"
            onclick="location.href='/admin/product-form.html?id=${p.id}'" 
            style="cursor:pointer">
            <div style="width:40px;height:40px;border-radius:var(--border-radius-md);overflow:hidden;background:var(--surface-sunken);flex-shrink:0">
              ${p.thumbnailUrl 
                ? `<img src="${escHtml(p.thumbnailUrl)}" alt="${escHtml(p.name)}" style="width:100%;height:100%;object-fit:cover">`
                : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;color:var(--text-muted)">📦</div>`}
            </div>
            <div style="flex:1;min-width:0">
              <div style="font-size:var(--font-size-sm);font-weight:var(--font-weight-medium);color:var(--text-primary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escHtml(p.name)}</div>
              <div style="font-size:var(--font-size-xs);color:var(--text-muted)">${escHtml(p.brandName || '—')} · ${formatCurrency(p.basePrice)}</div>
            </div>
            <span class="badge ${status.class} badge-no-dot">${status.label}</span>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

// ─── SIDEBAR ────────────────────────────────────
function initSidebar() {
  const sidebar  = document.getElementById('admin-sidebar');
  const toggle   = document.getElementById('sidebar-toggle');
  const overlay  = document.getElementById('sidebar-overlay');

  toggle?.addEventListener('click', () => {
    sidebar?.classList.toggle('open');
    overlay?.style && (overlay.style.display = sidebar?.classList.contains('open') ? 'block' : 'none');
  });

  overlay?.addEventListener('click', () => {
    sidebar?.classList.remove('open');
    if (overlay) overlay.style.display = 'none';
  });
}

// ─── THEME ──────────────────────────────────────
function initTheme() {
  const saved = localStorage.getItem('ls_theme') || 'light';
  document.documentElement.setAttribute('data-theme', saved);
  document.getElementById('theme-toggle')?.addEventListener('click', () => {
    const t = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', t);
    localStorage.setItem('ls_theme', t);
  });
}

function escHtml(str) {
  return String(str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
