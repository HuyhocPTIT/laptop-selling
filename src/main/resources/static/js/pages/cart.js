/**
 * ============================================================
 * CART PAGE — JavaScript
 * ============================================================
 */

import { cartService } from '../services/cart.service.js';
import { authService } from '../services/auth.service.js';
import { toast }       from '../services/toast.service.js';
import { formatCurrency } from '../utils/format.util.js';

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  renderAuthArea();
  renderCart();

  // Listen for cart changes
  window.addEventListener('cart:updated', renderCart);

  document.getElementById('clear-cart-btn')?.addEventListener('click', () => {
    if (cartService.isEmpty()) return;
    if (confirm('Bạn có chắc muốn xóa toàn bộ giỏ hàng?')) {
      cartService.clearCart();
      toast.info('Đã xóa giỏ hàng', 'Giỏ hàng của bạn đã được làm trống.');
    }
  });
});

function renderCart() {
  const cart      = cartService.getCart();
  const container = document.getElementById('cart-items-container');
  const summary   = document.getElementById('order-summary');
  const countEl   = document.getElementById('cart-item-count');

  countEl.textContent = `${cart.length} sản phẩm`;

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="empty-state" style="padding:var(--space-16) var(--space-8)">
        <svg class="empty-state__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/>
        </svg>
        <h3 class="empty-state__title">Giỏ hàng trống</h3>
        <p class="empty-state__description">Bạn chưa có sản phẩm nào trong giỏ hàng</p>
        <a href="/pages/products.html" class="btn btn-primary">Tiếp tục mua sắm</a>
      </div>`;
    summary.style.display = 'none';
    return;
  }

  // Render items
  container.innerHTML = cart.map(item => `
    <div class="cart-item" data-id="${item.productId}">
      <div class="cart-item-image">
        ${item.thumbnailUrl
          ? `<img src="${escHtml(item.thumbnailUrl)}" alt="${escHtml(item.name)}" onerror="this.src='/assets/images/placeholder-laptop.svg'">`
          : `<img src="/assets/images/placeholder-laptop.svg" alt="${escHtml(item.name)}">`}
      </div>
      <div class="cart-item-info">
        <div class="cart-item-brand">${escHtml(item.brandName || '')}</div>
        <a href="/pages/product-detail.html?id=${item.productId}" class="cart-item-name" style="text-decoration:none;color:inherit">${escHtml(item.name)}</a>
        <div class="cart-item-price">${formatCurrency(item.price)}</div>
      </div>
      <div class="qty-control">
        <button class="qty-btn" data-action="decrease" data-id="${item.productId}" ${item.quantity <= 1 ? 'disabled' : ''}>−</button>
        <span class="qty-value">${item.quantity}</span>
        <button class="qty-btn" data-action="increase" data-id="${item.productId}" ${item.quantity >= item.stock ? 'disabled' : ''}>+</button>
      </div>
      <div class="cart-item-subtotal">${formatCurrency(item.price * item.quantity)}</div>
      <button class="btn btn-ghost btn-icon-sm" data-action="remove" data-id="${item.productId}" title="Xóa" style="color:var(--color-error);flex-shrink:0">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
      </button>
    </div>
  `).join('');

  // Event delegation
  container.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const productId = parseInt(btn.dataset.id);
    const action    = btn.dataset.action;

    if (action === 'remove') {
      cartService.removeItem(productId);
      toast.info('Đã xóa', 'Sản phẩm đã được xóa khỏi giỏ hàng.');
    } else if (action === 'increase') {
      const item = cartService.getCart().find(i => i.productId === productId);
      if (item) cartService.updateQuantity(productId, item.quantity + 1);
    } else if (action === 'decrease') {
      const item = cartService.getCart().find(i => i.productId === productId);
      if (item) cartService.updateQuantity(productId, item.quantity - 1);
    }
  }, { once: false });

  // Summary
  summary.style.display = 'block';
  const total = cartService.getTotalAmount();
  const count = cartService.getTotalCount();

  document.getElementById('summary-count').textContent    = count;
  document.getElementById('summary-subtotal').textContent = formatCurrency(total);
  document.getElementById('summary-total').textContent    = formatCurrency(total);

  // Login notice
  const notice = document.getElementById('login-notice');
  if (notice) notice.style.display = authService.isLoggedIn() ? 'none' : 'flex';

  // Checkout btn: require login
  const checkoutBtn = document.getElementById('checkout-btn');
  if (checkoutBtn && !authService.isLoggedIn()) {
    checkoutBtn.href = '/pages/login.html?redirect=' + encodeURIComponent('/pages/checkout.html');
  }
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

function renderAuthArea() {
  const area = document.getElementById('auth-area');
  if (!area) return;
  if (authService.isLoggedIn()) {
    area.innerHTML = `
      <a href="/pages/my-orders.html" class="btn btn-ghost btn-sm">Đơn hàng</a>
      <button onclick="import('../services/auth.service.js').then(m => { m.authService.logout(); location.href='/index.html'; })" class="btn btn-ghost btn-sm">Đăng xuất</button>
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
