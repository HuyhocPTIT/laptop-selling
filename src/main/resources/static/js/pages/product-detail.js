/**
 * ============================================================
 * PRODUCT DETAIL PAGE — JavaScript
 * ============================================================
 */

import { productApi } from '../api/product.api.js';
import { reviewApi }  from '../api/review.api.js';
import { authService } from '../services/auth.service.js';
import { cartService } from '../services/cart.service.js';
import { toast }       from '../services/toast.service.js';
import { formatCurrency, formatProductStatus, formatDateTime, renderStars } from '../utils/format.util.js';

let currentProduct = null;
let currentQuantity = 1;

document.addEventListener('DOMContentLoaded', async () => {
  initTheme();
  updateCartBadge();
  renderAuthArea();

  const params = new URLSearchParams(window.location.search);
  const productId = parseInt(params.get('id'));

  if (!productId || isNaN(productId)) {
    showError('Mã sản phẩm không hợp lệ.');
    return;
  }

  await loadProductDetail(productId);
  await loadReviews(productId);
  initReviewForm(productId);
});

async function loadProductDetail(id) {
  try {
    const product = await productApi.getById(id);
    currentProduct = product;
    renderDetail(product);
  } catch (err) {
    showError(err.message || 'Không thể tải sản phẩm.');
  }
}

function renderDetail(p) {
  document.getElementById('product-loading').style.display = 'none';
  document.getElementById('product-detail-content').style.display = 'block';

  document.title = `${p.name} — LaptopHub`;
  document.getElementById('breadcrumb-title').textContent = p.name;

  document.getElementById('detail-title').textContent = p.name;
  document.getElementById('detail-brand').textContent = p.brandName || 'LAPTOP';
  document.getElementById('detail-price').textContent = formatCurrency(p.basePrice);
  document.getElementById('detail-description').textContent = p.description || 'Chưa có mô tả chi tiết.';

  const status = formatProductStatus(p.status);
  const statusEl = document.getElementById('detail-status');
  statusEl.textContent = status.label;
  statusEl.className = `badge ${status.class} badge-no-dot`;

  const stockEl = document.getElementById('detail-stock');
  if (p.stockQuantity > 0) {
    stockEl.textContent = `Còn ${p.stockQuantity} sản phẩm trong kho`;
    stockEl.style.color = 'var(--color-success)';
  } else {
    stockEl.textContent = 'Hết hàng';
    stockEl.style.color = 'var(--color-error)';
  }

  const imgEl = document.getElementById('detail-image');
  if (p.thumbnailUrl) {
    imgEl.src = p.thumbnailUrl;
    imgEl.alt = p.name;
  } else {
    imgEl.src = '../assets/images/placeholder-laptop.svg';
  }

  // Quantity control setup
  const qtyVal = document.getElementById('qty-val');
  const qtyMinus = document.getElementById('qty-minus');
  const qtyPlus = document.getElementById('qty-plus');
  const addBtn = document.getElementById('btn-add-cart-detail');

  if (p.stockQuantity <= 0) {
    addBtn.disabled = true;
    addBtn.textContent = 'Hết hàng';
    qtyPlus.disabled = true;
    qtyMinus.disabled = true;
  } else {
    qtyPlus.addEventListener('click', () => {
      if (currentQuantity < p.stockQuantity) {
        currentQuantity++;
        qtyVal.textContent = currentQuantity;
        qtyMinus.disabled = currentQuantity <= 1;
      }
    });

    qtyMinus.addEventListener('click', () => {
      if (currentQuantity > 1) {
        currentQuantity--;
        qtyVal.textContent = currentQuantity;
        qtyMinus.disabled = currentQuantity <= 1;
      }
    });

    addBtn.addEventListener('click', () => {
      const result = cartService.addItem({
        productId: p.id,
        name: p.name,
        price: p.basePrice,
        thumbnailUrl: p.thumbnailUrl || '',
        brandName: p.brandName || '',
        stock: p.stockQuantity,
        quantity: currentQuantity,
      });

      if (result.success) {
        toast.success('Đã thêm vào giỏ hàng!', `${currentQuantity}x ${p.name}`);
      } else {
        toast.warning('Không thể thêm', result.message);
      }
    });
  }

  // Specs Table
  const specs = p.productSpec || {};
  const specRows = [
    { label: 'Vi xử lý (CPU)', val: specs.cpu },
    { label: 'Card đồ họa (GPU)', val: specs.gpu },
    { label: 'Bộ nhớ RAM', val: specs.ram ? `${specs.ram} GB` : null },
    { label: 'Ổ cứng SSD', val: specs.ssd ? `${specs.ssd} GB` : null },
    { label: 'Kích thước màn hình', val: specs.screenSize ? `${specs.screenSize} inch` : null },
    { label: 'Độ phân giải', val: specs.resolution },
    { label: 'Dung lượng Pin', val: specs.battery ? `${specs.battery} Wh` : null },
    { label: 'Trọng lượng', val: specs.weight ? `${specs.weight} kg` : null },
    { label: 'Hệ điều hành', val: specs.operatingSystem },
    { label: 'Thương hiệu', val: p.brandName },
    { label: 'Danh mục', val: p.categoryName },
  ].filter(item => item.val != null && item.val !== '');

  const tbody = document.querySelector('#specs-table tbody');
  if (specRows.length > 0) {
    tbody.innerHTML = specRows.map(row => `
      <tr>
        <td>${escHtml(row.label)}</td>
        <td>${escHtml(row.val)}</td>
      </tr>
    `).join('');
  } else {
    tbody.innerHTML = '<tr><td colspan="2" class="text-center text-muted">Chưa có thông số kỹ thuật</td></tr>';
  }
}

async function loadReviews(productId) {
  const container = document.getElementById('reviews-list');
  try {
    const reviews = await reviewApi.getByProduct(productId);
    if (!reviews || reviews.length === 0) {
      container.innerHTML = '<p class="text-muted text-sm my-4">Chưa có đánh giá nào cho sản phẩm này.</p>';
      return;
    }

    container.innerHTML = reviews.map(r => `
      <div class="review-item">
        <div class="flex items-center justify-between mb-1">
          <div class="font-semibold text-sm">${escHtml(r.username || 'Khách hàng')}</div>
          <div class="text-xs text-muted">${formatDateTime(r.createdAt)}</div>
        </div>
        <div class="mb-2">${renderStars(r.rating || 5)}</div>
        <p class="text-sm text-secondary">${escHtml(r.comment)}</p>
      </div>
    `).join('');
  } catch (err) {
    container.innerHTML = '<p class="text-muted text-sm my-4">Không thể tải đánh giá.</p>';
  }
}

function initReviewForm(productId) {
  const addBox = document.getElementById('add-review-box');
  const loginNotice = document.getElementById('login-to-review');
  const form = document.getElementById('review-form');

  if (authService.isLoggedIn()) {
    addBox.style.display = 'block';
    loginNotice.style.display = 'none';

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const rating = parseInt(document.getElementById('review-rating').value);
      const comment = document.getElementById('review-comment').value.trim();

      if (!comment) return;

      const submitBtn = document.getElementById('btn-submit-review');
      submitBtn.disabled = true;
      submitBtn.textContent = 'Đang gửi...';

      try {
        await reviewApi.create({ productId, rating, comment });
        toast.success('Đã gửi đánh giá!', 'Cảm ơn bạn đã nhận xét sản phẩm.');
        document.getElementById('review-comment').value = '';
        await loadReviews(productId);
      } catch (err) {
        toast.apiError(err);
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Gửi đánh giá';
      }
    });
  } else {
    addBox.style.display = 'none';
    loginNotice.style.display = 'flex';
  }
}

function showError(msg) {
  document.getElementById('product-loading').style.display = 'none';
  document.getElementById('product-error').style.display = 'flex';
  document.getElementById('error-msg').textContent = msg;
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
      <a href="/pages/my-orders.html" class="btn btn-ghost btn-sm">${escHtml(name)}</a>
      <button onclick="import('../services/auth.service.js').then(m => { m.authService.logout(); location.reload(); })" class="btn btn-ghost btn-sm">Đăng xuất</button>
    `;
  } else {
    area.innerHTML = `
      <a href="/pages/login.html" class="btn btn-ghost btn-sm">Đăng nhập</a>
      <a href="/pages/register.html" class="btn btn-primary btn-sm">Đăng ký</a>
    `;
  }
}

function escHtml(str) {
  return String(str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
