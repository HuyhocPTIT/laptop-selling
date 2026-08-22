/**
 * ============================================================
 * CHECKOUT PAGE — JavaScript
 * ============================================================
 */

import { orderApi }    from '../api/order.api.js';
import { paymentApi }  from '../api/payment.api.js';
import { authService } from '../services/auth.service.js';
import { cartService } from '../services/cart.service.js';
import { toast }       from '../services/toast.service.js';
import { formatCurrency } from '../utils/format.util.js';

document.addEventListener('DOMContentLoaded', () => {
  // Require auth
  if (!authService.requireAuth('/pages/checkout.html')) return;

  initTheme();
  renderAuthArea();

  const cart = cartService.getCart();
  if (cart.length === 0) {
    toast.warning('Giỏ hàng trống!', 'Vui lòng chọn sản phẩm trước khi thanh toán.');
    window.location.href = '/pages/products.html';
    return;
  }

  renderCheckoutSummary(cart);
  initPaymentOptionToggle();
  initCheckoutForm();
});

function renderCheckoutSummary(cart) {
  const container = document.getElementById('checkout-items-list');
  container.innerHTML = cart.map(item => `
    <div class="flex items-center justify-between gap-3 text-sm">
      <div class="flex items-center gap-2" style="min-width:0">
        <div style="width:32px;height:32px;border-radius:var(--border-radius-sm);overflow:hidden;background:var(--surface-sunken);flex-shrink:0">
          ${item.thumbnailUrl 
            ? `<img src="${escHtml(item.thumbnailUrl)}" style="width:100%;height:100%;object-fit:cover" onerror="this.src='/assets/images/placeholder-laptop.svg'">` 
            : `<img src="/assets/images/placeholder-laptop.svg" style="width:100%;height:100%;object-fit:cover">`}
        </div>
        <div class="truncate font-medium">${escHtml(item.name)} <span class="text-xs text-muted">x${item.quantity}</span></div>
      </div>
      <div class="font-semibold flex-shrink-0" style="color:var(--color-accent)">${formatCurrency(item.price * item.quantity)}</div>
    </div>
  `).join('');

  const total = cartService.getTotalAmount();
  document.getElementById('checkout-subtotal').textContent = formatCurrency(total);
  document.getElementById('checkout-total').textContent = formatCurrency(total);
}

function initPaymentOptionToggle() {
  const options = document.querySelectorAll('.payment-option');
  options.forEach(opt => {
    opt.querySelector('input').addEventListener('change', () => {
      options.forEach(o => o.classList.remove('active'));
      opt.classList.add('active');
    });
  });
}

function initCheckoutForm() {
  const form = document.getElementById('checkout-form');
  const btn = document.getElementById('btn-place-order');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const address = document.getElementById('shipping-address').value.trim();
    const phone = document.getElementById('phone-number').value.trim();
    const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked').value;

    let valid = true;
    if (!address) {
      showError('address-error', 'Vui lòng nhập địa chỉ giao hàng');
      valid = false;
    } else {
      hideError('address-error');
    }

    if (!phone || !/^(0[3-9][0-9]{8})$/.test(phone.replace(/\s/g, ''))) {
      showError('phone-error', 'Vui lòng nhập số điện thoại hợp lệ (VD: 0901234567)');
      valid = false;
    } else {
      hideError('phone-error');
    }

    if (!valid) return;

    btn.disabled = true;
    btn.textContent = 'Đang xử lý đơn hàng...';

    try {
      const orderDTO = cartService.toOrderRequest(address, phone);
      const order = await orderApi.checkout(orderDTO);

      // Clear cart
      cartService.clearCart();

      if (paymentMethod === 'VNPAY') {
        toast.info('Đang chuyển hướng sang VNPay...', 'Vui lòng chờ trong giây lát.');
        try {
          const res = await paymentApi.createVnpayUrl(order.id);
          if (res && res.paymentUrl) {
            window.location.href = res.paymentUrl;
            return;
          }
        } catch (payErr) {
          toast.error('Lỗi VNPay', 'Không thể khởi tạo cổng thanh toán VNPay. Chuyển đến trang chi tiết đơn hàng.');
        }
      } else {
        toast.success('Đặt hàng thành công!', `Đơn hàng #${order.id} đã được khởi tạo.`);
      }

      setTimeout(() => {
        window.location.href = `/pages/order-detail.html?id=${order.id}`;
      }, 1200);

    } catch (err) {
      btn.disabled = false;
      btn.textContent = 'Xác nhận đặt hàng';
      toast.apiError(err);
    }
  });
}

function showError(id, msg) {
  const el = document.getElementById(id);
  if (el) { el.style.display = 'block'; el.textContent = msg; }
}

function hideError(id) {
  const el = document.getElementById(id);
  if (el) { el.style.display = 'none'; }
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
    const name = authService.getUsername() || 'User';
    area.innerHTML = `<span class="text-sm font-semibold text-primary">${escHtml(name)}</span>`;
  }
}

function escHtml(str) {
  return String(str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
