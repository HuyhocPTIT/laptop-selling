/**
 * ============================================================
 * PRODUCTS PAGE — JavaScript
 * ============================================================
 */

import { productApi }  from '../api/product.api.js';
import { categoryApi } from '../api/category.api.js';
import { brandApi }    from '../api/brand.api.js';
import { authService } from '../services/auth.service.js';
import { cartService } from '../services/cart.service.js';
import { toast }       from '../services/toast.service.js';
import { formatCurrency, formatProductStatus } from '../utils/format.util.js';

// ─── STATE ─────────────────────────────────────
const state = {
  page: 0,
  size: 12,
  name: '',
  totalPages: 0,
  totalElements: 0,
  sortBy: 'default',
  selectedCategoryName: '',
  selectedBrandName: '',
  minPrice: null,
  maxPrice: null,
  allProducts: [],  // client-side full list for filter/sort
};

// ─── INIT ──────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  initTheme();
  initNavbar();
  updateCartBadge();
  renderAuthArea();

  // Parse URL params
  const params = new URLSearchParams(window.location.search);
  if (params.get('name')) {
    state.name = params.get('name');
    document.getElementById('search-input').value = state.name;
    document.getElementById('sidebar-search').value = state.name;
  }

  await Promise.all([
    loadCategories(),
    loadBrands(),
    loadProducts(),
  ]);

  initFilters();
  initSort();
});

// ─── LOAD DATA ─────────────────────────────────
async function loadCategories() {
  const container = document.getElementById('category-options');
  try {
    const cats = await categoryApi.getAll();
    container.innerHTML = cats.map(c => `
      <label class="filter-option">
        <input type="radio" name="category" value="${escHtml(c.name)}">
        <span>${escHtml(c.name)}</span>
      </label>
    `).join('');
    container.querySelectorAll('input[name="category"]').forEach(radio => {
      radio.addEventListener('change', () => {
        state.selectedCategoryName = radio.value;
        state.page = 0;
        applyClientFilters();
        renderActiveFilters();
        document.getElementById('clear-category').style.display = 'block';
      });
    });
  } catch (e) {
    container.innerHTML = '<p style="padding:var(--space-3);color:var(--text-muted);font-size:var(--font-size-xs)">Không thể tải danh mục</p>';
  }
}

async function loadBrands() {
  const container = document.getElementById('brand-options');
  try {
    const brands = await brandApi.getAll();
    container.innerHTML = brands.map(b => `
      <label class="filter-option">
        <input type="radio" name="brand" value="${escHtml(b.name)}">
        <span>${escHtml(b.name)}</span>
      </label>
    `).join('');
    container.querySelectorAll('input[name="brand"]').forEach(radio => {
      radio.addEventListener('change', () => {
        state.selectedBrandName = radio.value;
        state.page = 0;
        applyClientFilters();
        renderActiveFilters();
        document.getElementById('clear-brand').style.display = 'block';
      });
    });
  } catch (e) {
    container.innerHTML = '<p style="padding:var(--space-3);color:var(--text-muted);font-size:var(--font-size-xs)">Không thể tải thương hiệu</p>';
  }
}

async function loadProducts() {
  showSkeleton(true);
  hideProductStates();

  try {
    // Load tất cả products (backend filter chỉ có name)
    const data = await productApi.getAll({ name: state.name, page: 0, size: 100 });
    state.allProducts = data?.content || [];
    state.totalElements = data?.totalElements || state.allProducts.length;
    applyClientFilters();
  } catch (err) {
    showSkeleton(false);
    showError(err.message);
    toast.apiError(err);
  }
}

// ─── CLIENT-SIDE FILTER & SORT ─────────────────
function applyClientFilters() {
  let filtered = [...state.allProducts];

  // Category filter
  if (state.selectedCategoryName) {
    filtered = filtered.filter(p => p.categoryName === state.selectedCategoryName);
  }

  // Brand filter
  if (state.selectedBrandName) {
    filtered = filtered.filter(p => p.brandName === state.selectedBrandName);
  }

  // Price filter
  if (state.minPrice != null) {
    filtered = filtered.filter(p => p.basePrice >= state.minPrice);
  }
  if (state.maxPrice != null) {
    filtered = filtered.filter(p => p.basePrice <= state.maxPrice);
  }

  // Sort
  switch (state.sortBy) {
    case 'price-asc':  filtered.sort((a, b) => a.basePrice - b.basePrice); break;
    case 'price-desc': filtered.sort((a, b) => b.basePrice - a.basePrice); break;
    case 'name-asc':   filtered.sort((a, b) => a.name.localeCompare(b.name)); break;
  }

  // Paginate client-side
  const total = filtered.length;
  const start = state.page * state.size;
  const paginated = filtered.slice(start, start + state.size);
  const totalPages = Math.ceil(total / state.size);

  renderProducts(paginated);
  renderPagination(totalPages);
  document.getElementById('products-count').textContent =
    total > 0 ? `Tìm thấy ${total} sản phẩm` : '';
}

// ─── RENDER ────────────────────────────────────
function renderProducts(products) {
  showSkeleton(false);
  const grid  = document.getElementById('product-grid');
  const empty = document.getElementById('product-empty');

  if (products.length === 0) {
    grid.style.display = 'none';
    empty.style.display = 'flex';
    return;
  }

  empty.style.display = 'none';
  grid.style.display  = 'grid';
  grid.innerHTML = products.map(renderCard).join('');

  // Add to cart handlers
  grid.querySelectorAll('.btn-add-cart').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const result = cartService.addItem({
        productId:    parseInt(btn.dataset.id),
        name:         btn.dataset.name,
        price:        parseFloat(btn.dataset.price),
        thumbnailUrl: btn.dataset.thumbnail,
        brandName:    btn.dataset.brand,
        stock:        parseInt(btn.dataset.stock),
        quantity:     1,
      });
      if (result.success) toast.success('Đã thêm vào giỏ!', btn.dataset.name);
      else toast.warning('Không thể thêm', result.message);
    });
  });
}

function renderCard(product) {
  const status  = formatProductStatus(product.status);
  const price   = formatCurrency(product.basePrice);
  const spec    = product.productSpec;
  const outStock = product.stockQuantity === 0;
  const specTags = spec
    ? [spec.cpu, spec.ram ? `RAM ${spec.ram}GB` : null, spec.ssd ? `SSD ${spec.ssd}GB` : null].filter(Boolean)
    : [];

  return `
    <article class="product-card card-clickable"
      onclick="location.href='/pages/product-detail.html?id=${product.id}'"
      tabindex="0" role="link" aria-label="${escHtml(product.name)}">
      <div class="product-card__image">
        ${product.thumbnailUrl
          ? `<img src="${escHtml(product.thumbnailUrl)}" alt="${escHtml(product.name)}" loading="lazy">`
          : `<div style="height:100%;display:flex;align-items:center;justify-content:center;color:var(--text-muted)">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>
             </div>`}
        <div class="product-card__badge">
          <span class="badge ${status.class} badge-no-dot">${status.label}</span>
        </div>
      </div>
      <div class="product-card__body">
        <div class="product-card__brand">${escHtml(product.brandName || '—')}</div>
        <h3 class="product-card__name">${escHtml(product.name)}</h3>
        ${specTags.length ? `
          <div class="product-card__spec">
            ${specTags.map(t => `<span class="product-card__spec-tag">${escHtml(t)}</span>`).join('')}
          </div>` : ''}
        <div class="product-card__price">${price}</div>
        <div style="font-size:var(--font-size-xs);color:${outStock ? 'var(--color-error)' : 'var(--color-success)'}">
          ${outStock ? 'Hết hàng' : `Còn ${product.stockQuantity}`}
        </div>
      </div>
      <div class="product-card__footer">
        <button class="btn btn-primary btn-sm flex-1 btn-add-cart"
          data-id="${product.id}" data-name="${escHtml(product.name)}"
          data-price="${product.basePrice}" data-thumbnail="${escHtml(product.thumbnailUrl || '')}"
          data-brand="${escHtml(product.brandName || '')}" data-stock="${product.stockQuantity}"
          ${outStock ? 'disabled' : ''}>
          ${outStock ? 'Hết hàng' : 'Thêm vào giỏ'}
        </button>
      </div>
    </article>`;
}

function renderPagination(totalPages) {
  const container = document.getElementById('pagination');
  if (totalPages <= 1) { container.style.display = 'none'; return; }
  container.style.display = 'flex';

  let html = `
    <button class="pagination-btn" id="prev-page" ${state.page === 0 ? 'disabled' : ''} onclick="changePage(${state.page - 1})">‹</button>
  `;
  for (let i = 0; i < totalPages; i++) {
    if (i === 0 || i === totalPages - 1 || Math.abs(i - state.page) <= 1) {
      html += `<button class="pagination-btn ${i === state.page ? 'active' : ''}" onclick="changePage(${i})">${i + 1}</button>`;
    } else if (Math.abs(i - state.page) === 2) {
      html += `<span class="pagination-dots">…</span>`;
    }
  }
  html += `<button class="pagination-btn" id="next-page" ${state.page >= totalPages - 1 ? 'disabled' : ''} onclick="changePage(${state.page + 1})">›</button>`;
  container.innerHTML = html;
}

window.changePage = (page) => {
  state.page = page;
  applyClientFilters();
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

function renderActiveFilters() {
  const container = document.getElementById('active-filters');
  const tags = [];
  if (state.name) tags.push({ label: `Tìm: "${state.name}"`, key: 'name' });
  if (state.selectedCategoryName) tags.push({ label: state.selectedCategoryName, key: 'category' });
  if (state.selectedBrandName) tags.push({ label: state.selectedBrandName, key: 'brand' });
  if (state.minPrice || state.maxPrice) {
    const label = `${state.minPrice ? formatCurrency(state.minPrice) : '0'} — ${state.maxPrice ? formatCurrency(state.maxPrice) : '∞'}`;
    tags.push({ label, key: 'price' });
  }
  container.innerHTML = tags.map(t => `
    <div class="active-filter-tag">
      ${escHtml(t.label)}
      <button onclick="removeFilter('${t.key}')" aria-label="Xóa bộ lọc" style="display:inline-flex;align-items:center;padding:0;background:none;border:none;cursor:pointer;color:inherit">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>
  `).join('');
}

window.removeFilter = (key) => {
  switch(key) {
    case 'name':
      state.name = '';
      document.getElementById('search-input').value = '';
      document.getElementById('sidebar-search').value = '';
      break;
    case 'category':
      state.selectedCategoryName = '';
      document.querySelectorAll('input[name="category"]').forEach(r => r.checked = false);
      document.getElementById('clear-category').style.display = 'none';
      break;
    case 'brand':
      state.selectedBrandName = '';
      document.querySelectorAll('input[name="brand"]').forEach(r => r.checked = false);
      document.getElementById('clear-brand').style.display = 'none';
      break;
    case 'price':
      state.minPrice = null;
      state.maxPrice = null;
      document.getElementById('min-price').value = '';
      document.getElementById('max-price').value = '';
      break;
  }
  state.page = 0;
  applyClientFilters();
  renderActiveFilters();
};

// ─── FILTERS INIT ──────────────────────────────
function initFilters() {
  // Search
  let timer;
  const searchHandler = (val) => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      state.name = val.trim();
      state.page = 0;
      loadProducts();
      renderActiveFilters();
    }, 500);
  };

  document.getElementById('search-input')?.addEventListener('input', e => searchHandler(e.target.value));
  document.getElementById('sidebar-search')?.addEventListener('input', e => {
    searchHandler(e.target.value);
    document.getElementById('search-input').value = e.target.value;
  });

  // Price
  document.getElementById('apply-price')?.addEventListener('click', () => {
    const min = parseFloat(document.getElementById('min-price').value);
    const max = parseFloat(document.getElementById('max-price').value);
    state.minPrice = isNaN(min) ? null : min;
    state.maxPrice = isNaN(max) ? null : max;
    state.page = 0;
    applyClientFilters();
    renderActiveFilters();
  });

  // Clear category
  document.getElementById('clear-category')?.addEventListener('click', () => {
    removeFilter('category');
  });
  document.getElementById('clear-brand')?.addEventListener('click', () => {
    removeFilter('brand');
  });

  // Clear all
  document.getElementById('clear-all-filters')?.addEventListener('click', () => {
    ['name','category','brand','price'].forEach(removeFilter);
  });

  document.getElementById('clear-search-btn')?.addEventListener('click', () => {
    ['name','category','brand','price'].forEach(removeFilter);
  });

  document.getElementById('retry-btn')?.addEventListener('click', loadProducts);
}

function initSort() {
  document.getElementById('sort-select')?.addEventListener('change', e => {
    state.sortBy = e.target.value;
    state.page = 0;
    applyClientFilters();
  });
}

// ─── HELPERS ───────────────────────────────────
function showSkeleton(show) {
  document.getElementById('skeleton-grid').style.display = show ? 'grid' : 'none';
}

function hideProductStates() {
  document.getElementById('product-grid').style.display  = 'none';
  document.getElementById('product-empty').style.display = 'none';
  document.getElementById('product-error').style.display = 'none';
}

function showError(msg) {
  document.getElementById('product-error').style.display = 'flex';
  document.getElementById('error-desc').textContent = msg;
}

function escHtml(str) {
  return String(str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ─── SHARED NAV FUNCTIONS ──────────────────────
function initTheme() {
  const saved = localStorage.getItem('ls_theme') || 'light';
  document.documentElement.setAttribute('data-theme', saved);
  document.getElementById('theme-toggle')?.addEventListener('click', () => {
    const t = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', t);
    localStorage.setItem('ls_theme', t);
  });
}

function initNavbar() {
  const searchInput = document.getElementById('search-input');
  searchInput?.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      state.name = searchInput.value.trim();
      state.page = 0;
      loadProducts();
    }
  });
}

function updateCartBadge() {
  const badge = document.getElementById('cart-count');
  if (!badge) return;
  const count = cartService.getTotalCount();
  badge.textContent = count > 99 ? '99+' : count;
  badge.style.display = count > 0 ? 'flex' : 'none';
  window.addEventListener('cart:updated', () => {
    const c = cartService.getTotalCount();
    badge.textContent = c > 99 ? '99+' : c;
    badge.style.display = c > 0 ? 'flex' : 'none';
  });
}

function renderAuthArea() {
  const area = document.getElementById('auth-area');
  if (!area) return;
  if (authService.isLoggedIn()) {
    const name = authService.getUsername() || 'User';
    area.innerHTML = `
      <a href="/pages/my-orders.html" class="btn btn-ghost btn-sm">${name}</a>
      <button class="btn btn-ghost btn-sm" onclick="(() => { import('../services/auth.service.js').then(m => m.authService.logout()); location.reload(); })()">Đăng xuất</button>
    `;
  } else {
    area.innerHTML = `
      <a href="/pages/login.html" class="btn btn-ghost btn-sm">Đăng nhập</a>
      <a href="/pages/register.html" class="btn btn-primary btn-sm">Đăng ký</a>
    `;
  }
}
