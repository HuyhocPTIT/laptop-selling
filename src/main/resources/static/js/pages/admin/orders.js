/**
 * HuyCom - Admin Orders Management Logic (Server-side Pagination & Search)
 */

let orderState = {
  keyword: '',
  status: 'ALL',
  page: 0,
  size: 10,
  totalPages: 1,
  totalElements: 0,
  orders: []
};

let searchDebounceTimer = null;

document.addEventListener('DOMContentLoaded', () => {
  if (!AuthService.isAuthenticated()) {
    window.location.href = '/pages/login.html?redirect=/admin/orders.html';
    return;
  }

  loadOrders();

  const searchInput = document.getElementById('admin-order-search');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      clearTimeout(searchDebounceTimer);
      searchDebounceTimer = setTimeout(() => {
        orderState.keyword = e.target.value.trim();
        orderState.page = 0;
        loadOrders();
      }, 350);
    });
  }

  const filterSelect = document.getElementById('admin-order-status-filter');
  if (filterSelect) {
    filterSelect.addEventListener('change', (e) => {
      orderState.status = e.target.value;
      orderState.page = 0;
      loadOrders();
    });
  }
});

async function loadOrders() {
  const tbody = document.getElementById('admin-orders-tbody');
  if (!tbody) return;

  try {
    const res = await OrderAPI.getAdminOrders({
      keyword: orderState.keyword,
      status: orderState.status,
      page: orderState.page,
      size: orderState.size
    });

    if (res && Array.isArray(res.content)) {
      orderState.orders = res.content;
      orderState.totalPages = res.totalPages || 1;
      orderState.totalElements = res.totalElements || res.content.length;
    } else if (Array.isArray(res)) {
      orderState.orders = res;
      orderState.totalPages = 1;
      orderState.totalElements = res.length;
    } else {
      orderState.orders = [];
      orderState.totalPages = 1;
      orderState.totalElements = 0;
    }

    renderOrdersTable();
    renderPagination();
  } catch (err) {
    console.warn('Error loading admin orders:', err);
    tbody.innerHTML = `
      <tr>
        <td colspan="8" class="p-8 text-center text-xs text-red-500">
          Không thể tải dữ liệu đơn hàng (${err.message}).
        </td>
      </tr>
    `;
  }
}

function renderOrdersTable() {
  const tbody = document.getElementById('admin-orders-tbody');
  if (!tbody) return;

  if (orderState.orders.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="8" class="p-8 text-center text-xs text-outline">
          Không có đơn hàng nào phù hợp với bộ lọc.
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = orderState.orders.map(o => {
    const currentStatus = (o.status || 'PENDING').toUpperCase();
    const isLocked = currentStatus === 'CANCELLED' || currentStatus === 'FAILED';
    const paymentMethod = (o.paymentMethod || 'COD').toUpperCase();
    const payBadge = paymentMethod === 'VNPAY'
      ? '<span class="px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-500/10 text-blue-600">VNPAY</span>'
      : '<span class="px-2 py-0.5 rounded-md text-[10px] font-bold bg-surface-container text-on-surface-variant">COD</span>';

    return `
      <tr class="hover:bg-surface-container-low transition-colors">
        <td class="p-4 font-bold text-electric-blue font-['Outfit']">#LP-${o.id}</td>
        <td class="p-4">
          <p class="font-bold text-on-surface">${FormatUtil.escapeHtml(o.username || 'Khách hàng')}</p>
          <p class="text-xs text-outline">${FormatUtil.escapeHtml(o.phoneNumber || 'N/A')}</p>
        </td>
        <td class="p-4 text-xs text-on-surface-variant max-w-xs truncate" title="${FormatUtil.escapeHtml(o.shippingAddress || '')}">
          ${FormatUtil.escapeHtml(o.shippingAddress || 'N/A')}
        </td>
        <td class="p-4">${payBadge}</td>
        <td class="p-4 font-bold text-on-surface font-['Outfit']">${FormatUtil.formatVND(o.totalAmount)}</td>
        <td class="p-4 text-xs text-outline">${FormatUtil.formatDate(o.orderDate || new Date())}</td>
        <td class="p-4">
          <select 
            ${isLocked ? 'disabled title="Đơn đã hủy/thất bại không thể đổi trạng thái"' : ''}
            onchange="handleUpdateOrderStatus(${o.id}, this.value)"
            class="px-2.5 py-1 text-xs font-bold rounded-lg border border-subtle bg-surface-container-low focus:border-electric-blue outline-none ${isLocked ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}"
          >
            <option value="PENDING" ${currentStatus === 'PENDING' ? 'selected' : ''}>PENDING</option>
            <option value="PAID" ${currentStatus === 'PAID' ? 'selected' : ''}>PAID</option>
            <option value="SHIPPED" ${currentStatus === 'SHIPPED' ? 'selected' : ''}>SHIPPED</option>
            <option value="DELIVERED" ${currentStatus === 'DELIVERED' ? 'selected' : ''}>DELIVERED</option>
            <option value="CANCELLED" ${currentStatus === 'CANCELLED' ? 'selected' : ''}>CANCELLED</option>
            <option value="FAILED" ${currentStatus === 'FAILED' ? 'selected' : ''}>FAILED</option>
          </select>
        </td>
        <td class="p-4 text-right">
          <a href="/pages/order-detail.html?id=${o.id}" class="px-3 py-1.5 rounded-lg bg-surface-container hover:bg-electric-blue hover:text-white text-xs font-semibold transition-all inline-flex items-center gap-1">
            <span>Xem</span>
            <span class="material-symbols-outlined text-sm">visibility</span>
          </a>
        </td>
      </tr>
    `;
  }).join('');
}

function renderPagination() {
  const container = document.getElementById('admin-orders-pagination');
  if (!container) return;

  const start = orderState.totalElements === 0 ? 0 : orderState.page * orderState.size + 1;
  const end = Math.min((orderState.page + 1) * orderState.size, orderState.totalElements);

  let buttons = '';
  if (orderState.totalPages > 1) {
    buttons += `
      <button onclick="changeOrderPage(${orderState.page - 1})" ${orderState.page === 0 ? 'disabled' : ''}
        class="px-3 py-1.5 rounded-lg border border-subtle ${orderState.page === 0 ? 'opacity-40 cursor-not-allowed' : 'hover:bg-surface-container'}">
        Trước
      </button>
    `;
    for (let i = 0; i < orderState.totalPages; i++) {
      buttons += `
        <button onclick="changeOrderPage(${i})"
          class="w-8 h-8 rounded-lg font-bold ${i === orderState.page ? 'bg-electric-blue text-white' : 'border border-subtle hover:bg-surface-container'}">
          ${i + 1}
        </button>
      `;
    }
    buttons += `
      <button onclick="changeOrderPage(${orderState.page + 1})" ${orderState.page >= orderState.totalPages - 1 ? 'disabled' : ''}
        class="px-3 py-1.5 rounded-lg border border-subtle ${orderState.page >= orderState.totalPages - 1 ? 'opacity-40 cursor-not-allowed' : 'hover:bg-surface-container'}">
        Sau
      </button>
    `;
  }

  container.innerHTML = `
    <span>Hiển thị ${start}–${end} trên tổng số ${orderState.totalElements} đơn hàng</span>
    <div class="flex items-center gap-1">${buttons}</div>
  `;
}

window.changeOrderPage = function(newPage) {
  if (newPage < 0 || newPage >= orderState.totalPages) return;
  orderState.page = newPage;
  loadOrders();
};

window.handleUpdateOrderStatus = async function(orderId, newStatus) {
  try {
    await OrderAPI.updateOrderStatus(orderId, newStatus);
    Toast.success(`Đã cập nhật đơn hàng #LP-${orderId} sang trạng thái "${newStatus}"!`);
    await loadOrders();
  } catch (err) {
    Toast.error(err.message || 'Không thể cập nhật trạng thái đơn hàng');
    loadOrders();
  }
};
