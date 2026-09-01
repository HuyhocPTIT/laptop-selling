/**
 * LaptopPro - Admin Dashboard Logic
 */

document.addEventListener('DOMContentLoaded', () => {
  if (!AuthService.isAuthenticated()) {
    window.location.href = '/pages/login.html?redirect=/admin/index.html';
    return;
  }

  loadStats();
  loadRecentOrders();
});

async function loadStats() {
  try {
    const stats = await AdminAPI.getDashboardStats();
    if (stats) {
      document.getElementById('stat-revenue').textContent = FormatUtil.formatVND(stats.totalRevenue || 0);
      document.getElementById('stat-orders').textContent = stats.totalOrders || 0;
      document.getElementById('stat-users').textContent = stats.totalUsers || 0;
      document.getElementById('stat-products').textContent = stats.totalProducts || 0;
    }
  } catch (err) {
    console.warn('Could not load admin stats:', err);
  }
}

async function loadRecentOrders() {
  const tbody = document.getElementById('admin-recent-orders-body');
  if (!tbody) return;

  try {
    const orders = await OrderAPI.getAllOrders();
    const list = Array.isArray(orders) ? orders.slice(0, 8) : [];

    if (list.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" class="p-8 text-center text-xs text-outline">
            Chưa có đơn hàng nào trong hệ thống.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = list.map(o => {
      const status = (o.status || 'PENDING').toUpperCase();
      let badge = '';
      if (status === 'PAID') {
        badge = '<span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">PAID</span>';
      } else if (status === 'PENDING') {
        badge = '<span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500/10 text-amber-600 border border-amber-500/20">PENDING</span>';
      } else if (status === 'SHIPPED') {
        badge = '<span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-500/10 text-blue-600 border border-blue-500/20">SHIPPED</span>';
      } else {
        badge = `<span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-purple-500/10 text-purple-600 border border-purple-500/20">${status}</span>`;
      }

      return `
        <tr class="hover:bg-surface-container-low transition-colors">
          <td class="p-3.5 font-bold text-electric-blue font-['Outfit']">#LP-${o.id}</td>
          <td class="p-3.5 font-semibold text-on-surface">
            ${FormatUtil.escapeHtml(o.username || 'Khách hàng')}
            <span class="block text-[11px] text-outline">${FormatUtil.escapeHtml(o.phoneNumber || '')}</span>
          </td>
          <td class="p-3.5 text-xs text-outline">${FormatUtil.formatDate(o.orderDate || new Date())}</td>
          <td class="p-3.5 font-bold text-on-surface font-['Outfit']">${FormatUtil.formatVND(o.totalAmount)}</td>
          <td class="p-3.5">${badge}</td>
          <td class="p-3.5 text-right">
            <a href="/pages/order-detail.html?id=${o.id}" class="px-3 py-1.5 rounded-lg bg-surface-container hover:bg-electric-blue hover:text-white text-xs font-semibold transition-all inline-flex items-center gap-1">
              <span>Xem</span>
              <span class="material-symbols-outlined text-sm">visibility</span>
            </a>
          </td>
        </tr>
      `;
    }).join('');
  } catch (err) {
    console.warn('Error loading recent orders:', err);
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="p-4 text-center text-xs text-outline">
          Không thể tải dữ liệu đơn hàng.
        </td>
      </tr>
    `;
  }
}
