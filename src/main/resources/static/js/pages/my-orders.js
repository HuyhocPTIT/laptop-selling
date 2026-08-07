/**
 * ============================================================
 * MY ORDERS PAGE — JavaScript
 * ============================================================
 */

import { orderApi }     from '../api/order.api.js';
import { paymentApi }   from '../api/payment.api.js';
import { authService }  from '../services/auth.service.js';
import { toast }        from '../services/toast.service.js';
import { formatCurrency, formatDateTime, formatOrderStatus } from '../utils/format.util.js';

document.addEventListener('DOMContentLoaded', async () => {
  // Guard
  if (!authService.requireAuth()) return;

  initTheme();

  document.getElementById('logout-btn')?.addEventListener('click', () => {
    authService.logout();
    window.location.href = '/pages/login.html';
  });

  await loadOrders();

  document.getElementById('orders-retry')?.addEventListener('click', loadOrders);
});

async function loadOrders() {
  showState('loading');
  try {
    const orders = await orderApi.getMyOrders();
    if (!orders || orders.length === 0) {
      showState('empty');
      return;
    }
    renderOrders(orders);
    showState('list');
  } catch (err) {
    showState('error');
    document.getElementById('orders-error-msg').textContent = err.message;
    toast.apiError(err);
  }
}

function renderOrders(orders) {
  const tbody = document.getElementById('orders-tbody');
  tbody.innerHTML = orders.map(order => {
    const status   = formatOrderStatus(order.status);
    const itemCount = order.orderDetails?.length || 0;
    return `
      <tr>
        <td><span class="font-semibold text-sm">#${order.id}</span></td>
        <td class="text-sm text-secondary">${formatDateTime(order.orderDate || order.createdAt)}</td>
        <td class="text-sm">${itemCount} sản phẩm</td>
        <td class="font-semibold" style="color:var(--color-accent)">${formatCurrency(order.totalAmount)}</td>
        <td><span class="badge ${status.class}">${status.label}</span></td>
        <td>
          ${order.status === 'PENDING' ? `
            <button class="btn btn-primary btn-xs btn-pay" data-order-id="${order.id}">
              Thanh toán VNPay
            </button>
          ` : '<span class="text-muted text-xs">—</span>'}
        </td>
        <td>
          <a href="/pages/order-detail.html?id=${order.id}" class="btn btn-ghost btn-xs">
            Chi tiết
          </a>
        </td>
      </tr>`;
  }).join('');

  // VNPay payment
  tbody.querySelectorAll('.btn-pay').forEach(btn => {
    btn.addEventListener('click', async () => {
      const orderId = parseInt(btn.dataset.orderId);
      btn.disabled = true;
      btn.textContent = 'Đang xử lý...';
      try {
        const result = await paymentApi.createVnpayUrl(orderId);
        if (result?.paymentUrl) {
          window.location.href = result.paymentUrl;
        } else {
          toast.error('Không tạo được URL thanh toán', 'Vui lòng thử lại.');
          btn.disabled = false;
          btn.textContent = 'Thanh toán VNPay';
        }
      } catch (err) {
        toast.apiError(err);
        btn.disabled = false;
        btn.textContent = 'Thanh toán VNPay';
      }
    });
  });
}

function showState(state) {
  document.getElementById('orders-loading').style.display  = state === 'loading' ? 'flex' : 'none';
  document.getElementById('orders-error').style.display   = state === 'error'   ? 'flex' : 'none';
  document.getElementById('orders-empty').style.display   = state === 'empty'   ? 'flex' : 'none';
  document.getElementById('orders-container').style.display = state === 'list' ? 'block' : 'none';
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
