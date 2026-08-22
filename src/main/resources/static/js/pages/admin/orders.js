/**
 * ============================================================
 * ADMIN ORDERS — JavaScript
 * ============================================================
 */

import { authService }  from '../../services/auth.service.js';
import { orderApi }     from '../../api/order.api.js';
import { toast }        from '../../services/toast.service.js';
import { formatCurrency, formatDateTime, formatOrderStatus } from '../../utils/format.util.js';

document.addEventListener('DOMContentLoaded', async () => {
  if (!authService.requireAdmin()) return;

  initAdminNav();
  initTheme();

  const username = authService.getUsername() || 'Admin';
  const el = document.getElementById('sidebar-username');
  if (el) el.textContent = username;

  document.getElementById('sidebar-logout')?.addEventListener('click', () => {
    authService.logout();
    location.href = '/pages/login.html';
  });

  await loadOrders();
});

async function loadOrders() {
  const tbody = document.getElementById('admin-orders-tbody');
  try {
    const orders = await orderApi.getAllOrdersForAdmin();
    document.getElementById('order-count-desc').textContent = `Tổng cộng ${orders.length} đơn hàng`;

    if (!orders || orders.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted">Chưa có đơn hàng nào</td></tr>';
      return;
    }

    tbody.innerHTML = orders.map(o => {
      const status = formatOrderStatus(o.status);
      return `
        <tr>
          <td class="font-bold text-sm">#${o.id}</td>
          <td class="text-sm text-secondary">${formatDateTime(o.orderDate || o.createdAt)}</td>
          <td class="text-sm">${escHtml(o.shippingAddress || '—')}</td>
          <td class="text-sm">${escHtml(o.phoneNumber || '—')}</td>
          <td class="font-semibold text-sm" style="color:var(--color-accent)">${formatCurrency(o.totalAmount)}</td>
          <td><span class="badge ${status.class}">${status.label}</span></td>
          <td>
            <select class="select select-sm status-select" data-id="${o.id}" style="padding:4px 8px;font-size:12px">
              <option value="PENDING" ${o.status === 'PENDING' ? 'selected' : ''}>Chờ xử lý</option>
              <option value="PAID" ${o.status === 'PAID' ? 'selected' : ''}>Đã thanh toán</option>
              <option value="SHIPPED" ${o.status === 'SHIPPED' ? 'selected' : ''}>Đang giao</option>
              <option value="COMPLETED" ${o.status === 'COMPLETED' ? 'selected' : ''}>Hoàn thành</option>
              <option value="CANCELLED" ${o.status === 'CANCELLED' ? 'selected' : ''}>Đã hủy</option>
            </select>
          </td>
        </tr>
      `;
    }).join('');

    // Attach status change listener
    tbody.querySelectorAll('.status-select').forEach(select => {
      select.addEventListener('change', async (e) => {
        const orderId = parseInt(select.dataset.id);
        const newStatus = select.value;
        try {
          await orderApi.updateStatus(orderId, newStatus);
          toast.success('Đã cập nhật trạng thái!', `Đơn hàng #${orderId} -> ${newStatus}`);
          await loadOrders();
        } catch (err) {
          toast.apiError(err);
          await loadOrders();
        }
      });
    });

  } catch (err) {
    toast.apiError(err);
  }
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

function escHtml(str) {
  return String(str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
