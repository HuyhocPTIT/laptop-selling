/**
 * ============================================================
 * HOME PAGE — JavaScript
 * - Load products từ API
 * - Brand filter
 * - Auth area rendering
 * - Theme toggle
 * - Cart badge
 * - Navbar search
 * ============================================================
 */

import { productApi } from '../api/product.api.js';
import { brandApi }   from '../api/brand.api.js';
import { authService }  from '../services/auth.service.js';
import { cartService }  from '../services/cart.service.js';
import { toast }        from '../services/toast.service.js';
import { formatCurrency, formatProductStatus } from '../utils/format.util.js';

// ─── STATE ────────────────────────────────────
let currentBrandName = '';
let currentPage = 0;
const PAGE_SIZE = 8;

// ─── INIT ─────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  initTheme();
  initNavbar();
  updateCartBadge();
  renderAuthArea();

  await Promise.all([
    loadBrands(),
    loadProducts(),
  ]);
});

// ─── THEME ────────────────────────────────────
function initTheme() {
  const saved = localStorage.getItem('ls_theme') || 'light';
  document.documentElement.setAttribute('data-theme', saved);
  updateThemeIcon(saved);

  document.getElementById('theme-toggle')?.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('ls_theme', next);
    updateThemeIcon(next);
  });
}

function updateThemeIcon(theme) {
  const light = document.getElementById('theme-icon-light');
  const dark  = document.getElementById('theme-icon-dark');
  if (!light || !dark) return;
  if (theme === 'dark') {
    light.style.display = 'none';
    dark.style.display = 'block';
  } else {
    light.style.display = 'block';
    dark.style.display = 'none';
  }
}

// ─── NAVBAR ───────────────────────────────────
function initNavbar() {
  // Mobile menu
  const mobileBtn  = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');

  mobileBtn?.addEventListener('click', () => {
    mobileMenu?.classList.toggle('open');
  });

  // Close mobile menu on outside click
  document.addEventListener('click', (e) => {
    if (!mobileMenu?.contains(e.target) && !mobileBtn?.contains(e.target)) {
      mobileMenu?.classList.remove('open');
    }
  });

  // Navbar search
  const searchInput = document.getElementById('navbar-search-input');
  let searchTimer;
  searchInput?.addEventListener('input', (e) => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      const q = e.target.value.trim();
      if (q) {
        window.location.href = `/pages/products.html?name=${encodeURIComponent(q)}`;
      }
    }, 600);
  });

  searchInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const q = e.target.value.trim();
      window.location.href = `/pages/products.html?name=${encodeURIComponent(q)}`;
    }
  });
}

// ─── AUTH AREA ────────────────────────────────
function renderAuthArea() {
  const area = document.getElementById('auth-area');
  if (!area) return;

  if (authService.isLoggedIn()) {
    const username = authService.getUsername() || 'User';
    const isAdmin  = authService.isAdmin();

    area.innerHTML = `
      <div class="dropdown">
        <button class="btn btn-ghost btn-sm" id="user-menu-btn" aria-expanded="false">
          <div class="avatar avatar-sm">${username.charAt(0).toUpperCase()}</div>
          <span class="truncate" style="max-width:100px">${username}</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 9 6 6 6-6"/></svg>
        </button>
        <div class="dropdown-menu" id="user-dropdown">
          ${isAdmin ? `
            <a href="/admin/index.html" class="dropdown-item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
              Admin Panel
            </a>
            <div class="dropdown-divider"></div>
          ` : ''}
          <a href="/pages/my-orders.html" class="dropdown-item">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
            Đơn hàng của tôi
          </a>
          <a href="/pages/profile.html" class="dropdown-item">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
            Hồ sơ
          </a>
          <div class="dropdown-divider"></div>
          <button class="dropdown-item danger" id="logout-btn">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
            Đăng xuất
          </button>
        </div>
      </div>
    `;

    // Dropdown toggle
    document.getElementById('user-menu-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const dropdown = document.getElementById('user-dropdown');
      dropdown?.classList.toggle('open');
    });

    document.addEventListener('click', () => {
      document.getElementById('user-dropdown')?.classList.remove('open');
    });

    // Logout
    document.getElementById('logout-btn')?.addEventListener('click', () => {
      authService.logout();
      cartService.clearCart();
      toast.success('Đã đăng xuất', 'Hẹn gặp lại bạn!');
      setTimeout(() => window.location.reload(), 1000);
    });

  } else {
    area.innerHTML = `
      <a href="/pages/login.html" class="btn btn-ghost btn-sm" id="btn-login">Đăng nhập</a>
      <a href="/pages/register.html" class="btn btn-primary btn-sm" id="btn-register">Đăng ký</a>
    `;
  }
}

// ─── CART BADGE ───────────────────────────────
function updateCartBadge() {
  const badge = document.getElementById('cart-count');
  if (!badge) return;

  const count = cartService.getTotalCount();
  if (count > 0) {
    badge.textContent = count > 99 ? '99+' : count;
    badge.style.display = 'flex';
  } else {
    badge.style.display = 'none';
  }

  // Listen for cart updates
  window.addEventListener('cart:updated', () => {
    const newCount = cartService.getTotalCount();
    badge.textContent = newCount > 99 ? '99+' : newCount;
    badge.style.display = newCount > 0 ? 'flex' : 'none';
    if (newCount > 0) badge.classList.add('bump');
    setTimeout(() => badge.classList.remove('bump'), 400);
  });
}

// ─── BRANDS ───────────────────────────────────
async function loadBrands() {
  const bar    = document.getElementById('brand-filter-bar');
  const loader = document.getElementById('brand-loader');

  try {
    const brands = await brandApi.getAll();
    loader?.remove();

    brands.forEach(brand => {
      const chip = document.createElement('button');
      chip.className = 'filter-chip';
      chip.dataset.brand = brand.name;
      chip.textContent = brand.name;
      chip.addEventListener('click', () => onBrandFilter(brand.name, chip));
      bar.appendChild(chip);
    });
  } catch (err) {
    loader?.remove();
    console.warn('[Home] Could not load brands:', err.message);
  }
}

function onBrandFilter(brandName, clickedChip) {
  document.querySelectorAll('#brand-filter-bar .filter-chip').forEach(c => c.classList.remove('active'));
  clickedChip.classList.add('active');
  currentBrandName = brandName;
  currentPage = 0;
  loadProducts();
}

// ─── PRODUCTS ─────────────────────────────────
async function loadProducts() {
  const skeleton = document.getElementById('product-grid-skeleton');
  const grid     = document.getElementById('product-grid');
  const empty    = document.getElementById('product-empty');
  const errorEl  = document.getElementById('product-error');

  // Show skeleton, hide others
  skeleton.style.display = 'grid';
  grid.style.display     = 'none';
  empty.style.display    = 'none';
  errorEl.style.display  = 'none';

  try {
    const params = {
      page: currentPage,
      size: PAGE_SIZE,
    };

    // NOTE: Backend chưa hỗ trợ filter theo brand từ API
    // Hiện filter brand client-side sau khi lấy về
    const data = await productApi.getAll(params);
    const products = data?.content || [];

    // Filter theo brand nếu có
    const filtered = currentBrandName
      ? products.filter(p => p.brandName?.toLowerCase() === currentBrandName.toLowerCase())
      : products;

    skeleton.style.display = 'none';

    if (filtered.length === 0) {
      empty.style.display = 'flex';
      return;
    }

    grid.style.display = 'grid';
    grid.innerHTML = filtered.map(renderProductCard).join('');

    // Add to cart handlers
    grid.querySelectorAll('.btn-add-cart').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const productId   = parseInt(btn.dataset.id);
        const name        = btn.dataset.name;
        const price       = parseFloat(btn.dataset.price);
        const thumbnail   = btn.dataset.thumbnail;
        const brand       = btn.dataset.brand;
        const stock       = parseInt(btn.dataset.stock);

        const result = cartService.addItem({
          productId, name, price, thumbnailUrl: thumbnail, brandName: brand, stock, quantity: 1,
        });

        if (result.success) {
          toast.success('Đã thêm vào giỏ!', name);
        } else {
          toast.warning('Không thể thêm', result.message);
        }
      });
    });

  } catch (err) {
    skeleton.style.display  = 'none';
    errorEl.style.display   = 'flex';
    document.getElementById('product-error-msg').textContent = err.message;

    document.getElementById('product-retry-btn')?.addEventListener('click', loadProducts, { once: true });
    toast.apiError(err);
  }
}

// ─── PRODUCT CARD RENDER ──────────────────────
function renderProductCard(product) {
  const price      = formatCurrency(product.basePrice);
  const status     = formatProductStatus(product.status);
  const spec       = product.productSpec;
  const isOutStock = product.stockQuantity === 0;

  const specTags = spec ? [
    spec.cpu      ? `CPU: ${spec.cpu}` : null,
    spec.ram      ? `RAM ${spec.ram}GB` : null,
    spec.ssd      ? `SSD ${spec.ssd}GB` : null,
    spec.screenSize ? `${spec.screenSize}"` : null,
  ].filter(Boolean) : [];

  const hasValidImage = product.thumbnailUrl && (product.thumbnailUrl.startsWith('http://') || product.thumbnailUrl.startsWith('https://') || product.thumbnailUrl.startsWith('/'));

  const thumbnailHtml = hasValidImage
    ? `<img src="${escHtml(product.thumbnailUrl)}" alt="${escHtml(product.name)}" loading="lazy" onerror="this.src='/assets/images/placeholder-laptop.svg'">`
    : `<img src="/assets/images/placeholder-laptop.svg" alt="${escHtml(product.name)}" loading="lazy">`;

  return `
    <article class="product-card card-clickable" onclick="window.location='/pages/product-detail.html?id=${product.id}'" role="button" tabindex="0" aria-label="${escHtml(product.name)}">
      <div class="product-card__image">
        ${thumbnailHtml}
        <div class="product-card__badge">
          <span class="badge ${status.class} badge-no-dot">${status.label}</span>
        </div>
      </div>
      <div class="product-card__body">
        <div class="product-card__brand">${escHtml(product.brandName || 'Unknown')}</div>
        <h3 class="product-card__name">${escHtml(product.name)}</h3>
        ${specTags.length ? `
          <div class="product-card__spec">
            ${specTags.map(t => `<span class="product-card__spec-tag">${escHtml(t)}</span>`).join('')}
          </div>
        ` : ''}
        <div class="product-card__price">${price}</div>
        <div style="font-size:var(--font-size-xs);color:${product.stockQuantity > 0 ? 'var(--color-success)' : 'var(--color-error)'}">
          ${product.stockQuantity > 0 ? `Còn ${product.stockQuantity} sản phẩm` : 'Hết hàng'}
        </div>
      </div>
      <div class="product-card__footer">
        <button class="btn btn-primary btn-sm flex-1 btn-add-cart"
          data-id="${product.id}"
          data-name="${escHtml(product.name)}"
          data-price="${product.basePrice}"
          data-thumbnail="${escHtml(product.thumbnailUrl || '')}"
          data-brand="${escHtml(product.brandName || '')}"
          data-stock="${product.stockQuantity}"
          ${isOutStock ? 'disabled' : ''}
          onclick="event.stopPropagation()">
          ${isOutStock ? 'Hết hàng' : 'Thêm vào giỏ'}
        </button>
      </div>
    </article>
  `;
}

// ─── UTILS ────────────────────────────────────
function escHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
