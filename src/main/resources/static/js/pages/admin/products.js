/**
 * ============================================================
 * ADMIN PRODUCTS — JavaScript
 * ============================================================
 */

import { authService }  from '../../services/auth.service.js';
import { productApi }   from '../../api/product.api.js';
import { toast }        from '../../services/toast.service.js';
import { formatCurrency, formatProductStatus } from '../../utils/format.util.js';

let allProducts = [];
let filteredProducts = [];
let currentPage = 0;
const PAGE_SIZE = 15;
let deleteTargetId = null;

document.addEventListener('DOMContentLoaded', async () => {
  if (!authService.requireAdmin()) return;

  initAdminNav();
  initTheme();

  const username = authService.getUsername() || 'Admin';
  const el = document.getElementById('sidebar-username');
  if (el) el.textContent = username;
  const av = document.getElementById('sidebar-avatar');
  if (av) av.textContent = username.charAt(0).toUpperCase();

  document.getElementById('sidebar-logout')?.addEventListener('click', () => {
    authService.logout();
    location.href = '/pages/login.html';
  });

  await loadProducts();
  initSearch();
  initDeleteModal();
});

async function loadProducts() {
  showSkeleton(true);
  try {
    const data = await productApi.getAll({ page: 0, size: 200 });
    allProducts = data?.content || [];
    filteredProducts = [...allProducts];
    renderTable();
    document.getElementById('product-count-desc').textContent = `${allProducts.length} sản phẩm`;
  } catch (err) {
    showSkeleton(false);
    toast.apiError(err);
  }
}

function renderTable() {
  showSkeleton(false);
  const tbody  = document.getElementById('products-tbody');
  const empty  = document.getElementById('table-empty');
  const table  = document.getElementById('table-container');

  if (filteredProducts.length === 0) {
    table.style.display = 'none';
    empty.style.display = 'flex';
    return;
  }

  empty.style.display = 'none';
  table.style.display = 'block';

  const start = currentPage * PAGE_SIZE;
  const paged = filteredProducts.slice(start, start + PAGE_SIZE);
  const totalPages = Math.ceil(filteredProducts.length / PAGE_SIZE);

  tbody.innerHTML = paged.map((p, i) => {
    const status = formatProductStatus(p.status);
    return `
      <tr>
        <td class="text-muted text-xs">${start + i + 1}</td>
        <td>
          <div style="width:48px;height:36px;border-radius:var(--border-radius-sm);overflow:hidden;background:var(--surface-sunken)">
            ${p.thumbnailUrl
              ? `<img src="${e(p.thumbnailUrl)}" alt="${e(p.name)}" style="width:100%;height:100%;object-fit:cover" onerror="this.src='/assets/images/placeholder-laptop.svg'">`
              : '<img src="/assets/images/placeholder-laptop.svg" alt="Laptop" style="width:100%;height:100%;object-fit:cover">'}
          </div>
        </td>
        <td>
          <div class="font-medium text-sm">${e(p.name)}</div>
          <div class="text-xs text-muted">${formatCurrency(p.basePrice)}</div>
        </td>
        <td class="text-sm">${e(p.brandName || '—')}</td>
        <td class="text-sm">${e(p.categoryName || '—')}</td>
        <td class="font-semibold text-sm" style="color:var(--color-accent)">${formatCurrency(p.basePrice)}</td>
        <td class="text-sm ${p.stockQuantity === 0 ? 'text-error' : ''}">${p.stockQuantity}</td>
        <td><span class="badge ${status.class} badge-no-dot">${status.label}</span></td>
        <td>
          <div class="table-actions">
            <a href="/admin/product-form.html?id=${p.id}" class="btn btn-ghost btn-xs" title="Chỉnh sửa">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            </a>
            <button class="btn btn-ghost btn-xs btn-delete" data-id="${p.id}" data-name="${e(p.name)}" title="Xóa" style="color:var(--color-error)">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
            </button>
          </div>
        </td>
      </tr>`;
  }).join('');

  // Delete buttons
  tbody.querySelectorAll('.btn-delete').forEach(btn => {
    btn.addEventListener('click', () => {
      deleteTargetId = parseInt(btn.dataset.id);
      document.getElementById('delete-product-name').textContent = `"${btn.dataset.name}" sẽ bị xóa vĩnh viễn.`;
      document.getElementById('delete-modal').classList.add('active');
    });
  });

  // Pagination
  renderPagination(totalPages);
}

function renderPagination(totalPages) {
  const container = document.getElementById('admin-pagination');
  if (totalPages <= 1) { container.style.display = 'none'; return; }
  container.style.display = 'flex';

  let html = `<button class="pagination-btn" ${currentPage === 0 ? 'disabled' : ''} onclick="adminChangePage(${currentPage - 1})">‹</button>`;
  for (let i = 0; i < totalPages; i++) {
    if (i === 0 || i === totalPages - 1 || Math.abs(i - currentPage) <= 1) {
      html += `<button class="pagination-btn ${i === currentPage ? 'active' : ''}" onclick="adminChangePage(${i})">${i + 1}</button>`;
    } else if (Math.abs(i - currentPage) === 2) {
      html += `<span class="pagination-dots">…</span>`;
    }
  }
  html += `<button class="pagination-btn" ${currentPage >= totalPages - 1 ? 'disabled' : ''} onclick="adminChangePage(${currentPage + 1})">›</button>`;
  container.innerHTML = html;
}

window.adminChangePage = (page) => { currentPage = page; renderTable(); };

function initSearch() {
  let timer;
  document.getElementById('product-search')?.addEventListener('input', e => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const q = e.target.value.trim().toLowerCase();
      filteredProducts = q
        ? allProducts.filter(p => p.name?.toLowerCase().includes(q) || p.brandName?.toLowerCase().includes(q))
        : [...allProducts];
      currentPage = 0;
      renderTable();
    }, 300);
  });
}

function initDeleteModal() {
  document.getElementById('cancel-delete')?.addEventListener('click', () => {
    document.getElementById('delete-modal').classList.remove('active');
    deleteTargetId = null;
  });

  document.getElementById('confirm-delete')?.addEventListener('click', async () => {
    if (!deleteTargetId) return;
    const btn = document.getElementById('confirm-delete');
    btn.disabled = true;
    btn.textContent = 'Đang xóa...';
    try {
      await productApi.delete(deleteTargetId);
      document.getElementById('delete-modal').classList.remove('active');
      toast.success('Đã xóa sản phẩm!');
      await loadProducts();
    } catch (err) {
      toast.apiError(err);
    } finally {
      btn.disabled = false;
      btn.textContent = 'Xóa sản phẩm';
      deleteTargetId = null;
    }
  });

  // Close modal on overlay click
  document.getElementById('delete-modal')?.addEventListener('click', e => {
    if (e.target === e.currentTarget) {
      e.currentTarget.classList.remove('active');
    }
  });
}

function showSkeleton(show) {
  document.getElementById('table-skeleton').style.display  = show ? 'block' : 'none';
  document.getElementById('table-container').style.display = show ? 'none' : (filteredProducts.length > 0 ? 'block' : 'none');
  document.getElementById('table-empty').style.display     = show ? 'none' : 'none';
}

function initAdminNav() {
  const sidebar = document.getElementById('admin-sidebar');
  const toggle  = document.getElementById('sidebar-toggle');
  const overlay = document.getElementById('sidebar-overlay');
  toggle?.addEventListener('click', () => {
    sidebar?.classList.toggle('open');
    if (overlay) overlay.style.display = sidebar?.classList.contains('open') ? 'block' : 'none';
  });
  overlay?.addEventListener('click', () => {
    sidebar?.classList.remove('open');
    if (overlay) overlay.style.display = 'none';
  });
}

function initTheme() {
  const saved = localStorage.getItem('ls_theme') || 'light';
  document.documentElement.setAttribute('data-theme', saved);
  document.getElementById('theme-toggle')?.addEventListener('click', () => {
    const t = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', t);
    localStorage.setItem('ls_theme', t);
  });
}

const e = (str) => String(str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
