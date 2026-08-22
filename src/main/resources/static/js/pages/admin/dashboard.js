/**
 * ============================================================
 * ADMIN DASHBOARD — JavaScript
 * - Guard: chỉ ADMIN được vào
 * - Load thống kê thực từ GET /api/admin/statistics
 * - Load recent products
 * ============================================================
 */

import { authService }  from '../../services/auth.service.js';
import { productApi }   from '../../api/product.api.js';
import { adminApi }     from '../../api/admin.api.js';
import { toast }        from '../../services/toast.service.js';
import { formatCurrency, formatProductStatus } from '../../utils/format.util.js';

document.addEventListener('DOMContentLoaded', async () => {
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
    loadAdminStats(),
    loadRecentProducts(),
  ]);
}

async function loadAdminStats() {
  try {
    const stats = await adminApi.getDashboardStats();

    // 1. Total Products
    const prodEl = document.getElementById('stat-products');
    if (prodEl) prodEl.textContent = stats.totalProducts ?? 0;

    // 2. Total Orders
    const orderEl = document.getElementById('stat-orders');
    if (orderEl) orderEl.textContent = stats.totalOrders ?? 0;

    // 3. Total Revenue
    const revEl = document.getElementById('stat-revenue');
    if (revEl) revEl.textContent = formatCurrency(stats.totalRevenue || 0);

    // 4. Total Users
    const userEl = document.getElementById('stat-users');
    if (userEl) userEl.textContent = stats.totalUsers ?? 0;

  } catch (err) {
    console.warn('[Dashboard] Could not load admin stats:', err);
    toast.apiError(err);
  }
}

async function loadRecentProducts() {
  try {
    const data = await productApi.getAll({ page: 0, size: 5 });
    const products = data?.content || [];

    const prodChEl = document.getElementById('stat-products-change');
    if (prodChEl && data?.totalElements != null) {
      prodChEl.textContent = `${products.filter(p => p.status === 'ACTIVE' || p.status === 'active').length} đang mở bán`;
    }

    renderRecentProducts(products.slice(0, 5));
  } catch (err) {
    toast.apiError(err);
  }
}

// ─── RECENT PRODUCTS ────────────────────────────
function renderRecentProducts(products) {
  const container = document.getElementById('recent-products-container');
  if (!container) return;

  if (products.length === 0) {
    container.innerHTML = '<div class="empty-state" style="padding:var(--space-8)"><p class="text-muted text-sm">Chưa có sản phẩm nào</p></div>';
    return;
  }

  container.innerHTML = `
    <div style="display:flex;flex-direction:column">
      ${products.map(p => {
        const status = formatProductStatus(p.status);
        const hasValidImg = p.thumbnailUrl && (p.thumbnailUrl.startsWith('http') || p.thumbnailUrl.startsWith('/'));
        return `
          <div style="display:flex;align-items:center;gap:var(--space-3);padding:var(--space-3) var(--space-4);border-bottom:1px solid var(--border-color);transition:background-color var(--transition-fast);"
            onmouseover="this.style.backgroundColor='var(--surface-alt)'" 
            onmouseout="this.style.backgroundColor=''"
            onclick="location.href='/admin/product-form.html?id=${p.id}'" 
            style="cursor:pointer">
            <div style="width:40px;height:40px;border-radius:var(--border-radius-md);overflow:hidden;background:var(--surface-sunken);flex-shrink:0">
              ${hasValidImg 
                ? `<img src="${escHtml(p.thumbnailUrl)}" alt="${escHtml(p.name)}" style="width:100%;height:100%;object-fit:cover" onerror="this.src='/assets/images/placeholder-laptop.svg'">`
                : `<img src="/assets/images/placeholder-laptop.svg" alt="${escHtml(p.name)}" style="width:100%;height:100%;object-fit:cover">`}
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
    if (overlay) overlay.style.display = sidebar?.classList.contains('open') ? 'block' : 'none';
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
