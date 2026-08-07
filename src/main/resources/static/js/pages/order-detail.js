/**
 * ============================================================
 * ORDER DETAIL PAGE — JavaScript
 * ============================================================
 */

import { orderApi }    from '../api/order.api.js';
import { paymentApi }  from '../api/payment.api.js';
import { authService } from '../services/auth.service.js';
import { toast }       from '../services/toast.service.js';
import { formatCurrency, formatDateTime, formatOrderStatus } from '../utils/format.util.js';

document.addEventListener('DOMContentLoaded', async () => {
  if (!authService.requireAuth()) return;

  initTheme();

  const params = new URLSearchParams(window.location.search);
  const orderId = parseInt(params.get('id'));

  if (!orderId || isNaN(orderId)) {
    showError('Mã đơn hàng không hợp lệ.');
    return;
  }

  await loadOrderDetail(orderId);
});

async function loadOrderDetail(id) {
  try {
    const order = await orderApi.getById(id);
    renderOrder(order);
  } catch (err) {
    showError(err.message || 'Không tìm thấy đơn hàng.');
  }
}

function renderOrder(order) {
  document.getElementById('order-loading').style.display = 'none';
  document.getElementById('order-content').style.display = 'block';

  document.getElementById('order-breadcrumb').textContent = `Đơn hàng #${order.id}`;
  document.getElementById('order-title').textContent = `Đơn hàng #${order.id}`;
  document.getElementById('order-date-desc').textContent = `Ngày đặt hàng: ${formatDateTime(order.orderDate || order.createdAt)}`;

  const status = formatOrderStatus(order.status);
  const badge = document.getElementById('order-status-badge');
  badge.textContent = status.label;
  badge.className = `badge ${status.class}`;

  document.getElementById('order-shipping-address').textContent = order.shippingAddress || '—';
  document.getElementById('order-phone').textContent = order.phoneNumber || '—';

  document.getElementById('order-subtotal').textContent = formatCurrency(order.totalAmount);
  document.getElementById('order-total').textContent = formatCurrency(order.totalAmount);

  // Render Pay Button if pending
  const actionsDiv = document.getElementById('order-actions');
  if (order.status === 'PENDING') {
    actionsDiv.innerHTML = `
      <button class="btn btn-primary btn-pay-now" id="btn-pay-now">
        Thanh toán ngay qua VNPay
      </button>
    `;
    document.getElementById('btn-pay-now').addEventListener('click', async () => {
      const btn = document.getElementById('btn-pay-now');
      btn.disabled = true;
      btn.textContent = 'Đang khởi tạo VNPay...';
      try {
        const res = await paymentApi.createVnpayUrl(order.id);
        if (res && res.paymentUrl) {
          window.location.href = res.paymentUrl;
        } else {
          toast.error('Lỗi VNPay', 'Không thể tạo URL thanh toán.');
          btn.disabled = false;
          btn.textContent = 'Thanh toán ngay qua VNPay';
        }
      } catch (payErr) {
        toast.apiError(payErr);
        btn.disabled = false;
        btn.textContent = 'Thanh toán ngay qua VNPay';
      }
    });
  }

  // Items
  const tbody = document.getElementById('order-items-tbody');
  const details = order.orderDetails || [];
  if (details.length === 0) {
    tbody.innerHTML = '<tr><td colspan="4" class="text-center text-muted">Không có thông tin sản phẩm</td></tr>';
    return;
  }

  tbody.innerHTML = details.map(item => `
    <tr>
      <td>
        <div class="font-semibold text-sm">${escHtml(item.productName || item.product?.name || `Sản phẩm #${item.productId}`)}</div>
      </td>
      <td class="text-sm">${formatCurrency(item.price)}</td>
      <td class="text-sm">${item.quantity}</td>
      <td class="font-semibold text-sm text-right" style="color:var(--color-accent)">
        ${formatCurrency(item.price * item.quantity)}
      </td>
    </tr>
  `).join('');
}

function showError(msg) {
  document.getElementById('order-loading').style.display = 'none';
  document.getElementById('order-error').style.display = 'flex';
  document.getElementById('order-error-msg').textContent = msg;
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

function escHtml(str) {
  return String(str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
