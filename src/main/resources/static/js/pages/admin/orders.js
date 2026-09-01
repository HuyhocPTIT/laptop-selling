/**
 * LaptopPro - Admin Orders Management Logic
 */

let allAdminOrders = [];

document.addEventListener('DOMContentLoaded', () => {
  if (!AuthService.isAuthenticated()) {
    window.location.href = '/pages/login.html?redirect=/admin/orders.html';
    return;
  }

  loadOrders();

  const filterSelect = document.getElementById('admin-order-status-filter');
  if (filterSelect) {
    filterSelect.addEventListener('change', () => {
      renderOrdersTable();
    });
  }
});

async function loadOrders() {
  const tbody = document.getElementById('admin-orders-tbody');
  if (!tbody) return;

  try {
    const orders = await OrderAPI.getAllOrders();
    allAdminOrders = Array.isArray(orders) ? orders : [];
    renderOrdersTable();
  } catch (err) {
    console.warn('Error loading admin orders:', err);
    tbody.innerHTML = `
      <tr>
        <td colspan="7" class="p-8 text-center text-xs text-red-500">
          Không thể tải dữ liệu đơn hàng (${err.message}).
        </td>
      </tr>
    `;
  }
}

function renderOrdersTable() {
  const tbody = document.getElementById('admin-orders-tbody');
  if (!tbody) return;

  const filterVal = document.getElementById('admin-order-status-filter')?.value || 'ALL';
  let list = allAdminOrders;

  if (filterVal !== 'ALL') {
    list = allAdminOrders.filter(o => (o.status || '').toUpperCase() === filterVal);
  }

  if (list.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" class="p-8 text-center text-xs text-outline">
          Không có đơn hàng nào phù hợp với bộ lọc.
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = list.map(o => {
    const currentStatus = (o.status || 'PENDING').toUpperCase();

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
        <td class="p-4 font-bold text-on-surface font-['Outfit']">${FormatUtil.formatVND(o.totalAmount)}</td>
        <td class="p-4 text-xs text-outline">${FormatUtil.formatDate(o.orderDate || new Date())}</td>
        <td class="p-4">
          <select 
            onchange="handleUpdateOrderStatus(${o.id}, this.value)"
            class="px-2.5 py-1 text-xs font-bold rounded-lg border border-subtle bg-surface-container-low focus:border-electric-blue outline-none cursor-pointer"
          >
            <option value="PENDING" ${currentStatus === 'PENDING' ? 'selected' : ''}>PENDING</option>
            <option value="PAID" ${currentStatus === 'PAID' ? 'selected' : ''}>PAID</option>
            <option value="SHIPPED" ${currentStatus === 'SHIPPED' ? 'selected' : ''}>SHIPPED</option>
            <option value="DELIVERED" ${currentStatus === 'DELIVERED' ? 'selected' : ''}>DELIVERED</option>
            <option value="CANCELLED" ${currentStatus === 'CANCELLED' ? 'selected' : ''}>CANCELLED</option>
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

window.handleUpdateOrderStatus = async function(orderId, newStatus) {
  try {
    await OrderAPI.updateOrderStatus(orderId, newStatus);
    Toast.success(`Đã cập nhật đơn hàng #LP-${orderId} sang trạng thái "${newStatus}"!`);
    // Update local list
    const found = allAdminOrders.find(o => o.id === orderId);
    if (found) found.status = newStatus;
  } catch (err) {
    Toast.error(err.message || 'Không thể cập nhật trạng thái đơn hàng');
    loadOrders(); // reload
  }
};
