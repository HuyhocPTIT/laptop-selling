/**
 * HuyCom - My Orders Page Logic
 */

let allOrders = [];
let currentFilter = 'ALL';

document.addEventListener('DOMContentLoaded', () => {
  if (!AuthService.isAuthenticated()) {
    Toast.warning('Vui lòng đăng nhập để xem đơn hàng của bạn');
    setTimeout(() => {
      window.location.href = '/pages/login.html?redirect=/pages/my-orders.html';
    }, 1000);
    return;
  }

  initFilterButtons();
  loadOrders();
});

function initFilterButtons() {
  const buttons = document.querySelectorAll('.status-filter-btn');
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      currentFilter = btn.getAttribute('data-status');

      buttons.forEach(b => {
        b.className = 'status-filter-btn px-4 py-1.5 rounded-full text-xs font-medium text-lux-muted hover:text-lux-ink transition-all cursor-pointer';
      });

      btn.className = 'status-filter-btn px-4 py-1.5 rounded-full text-xs font-semibold bg-lux-ink text-lux-canvas transition-all cursor-pointer';
      filterAndRenderOrders();
    });
  });
}

async function loadOrders() {
  const container = document.getElementById('orders-list-container');
  if (!container) return;

  try {
    const orders = await OrderAPI.getMyOrders();
    allOrders = Array.isArray(orders) ? orders : [];
    filterAndRenderOrders();
  } catch (err) {
    console.warn('Error fetching my orders, using demo if empty:', err);
    container.innerHTML = `
      <div class="py-16 text-center bg-surface-container-lowest rounded-3xl border border-subtle p-8">
        <span class="material-symbols-outlined text-5xl text-outline mb-2">inventory_2</span>
        <h3 class="text-lg font-bold font-['Outfit'] mb-1">Chưa có đơn hàng nào</h3>
        <p class="text-xs text-outline mb-6">Bạn chưa có đơn đặt hàng nào trong tài khoản.</p>
        <a href="/pages/products.html" class="btn-primary px-6 py-2.5 rounded-xl font-bold text-xs">
          MUA SẮM NGAY
        </a>
      </div>
    `;
  }
}

function filterAndRenderOrders() {
  const container = document.getElementById('orders-list-container');
  if (!container) return;

  let filtered = allOrders;
  if (currentFilter !== 'ALL') {
    filtered = allOrders.filter(o => (o.status || '').toUpperCase() === currentFilter);
  }

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="py-16 text-center bg-surface-container-lowest rounded-3xl border border-subtle p-8">
        <span class="material-symbols-outlined text-5xl text-outline mb-2">inbox</span>
        <h3 class="text-lg font-bold font-['Outfit'] mb-1">Không tìm thấy đơn hàng</h3>
        <p class="text-xs text-outline">Không có đơn hàng nào với trạng thái này.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map(order => {
    const status = (order.status || 'PENDING').toUpperCase();
    let statusBadge = '';

    if (status === 'PAID') {
      statusBadge = '<span class="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">ĐÃ THANH TOÁN (PAID)</span>';
    } else if (status === 'PENDING') {
      statusBadge = '<span class="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-600 border border-amber-500/20">ĐANG XỬ LÝ (PENDING)</span>';
    } else if (status === 'SHIPPED') {
      statusBadge = '<span class="px-3 py-1 rounded-full text-xs font-bold bg-blue-500/10 text-blue-600 border border-blue-500/20">ĐANG VẬN CHUYỂN</span>';
    } else if (status === 'DELIVERED') {
      statusBadge = '<span class="px-3 py-1 rounded-full text-xs font-bold bg-purple-500/10 text-purple-600 border border-purple-500/20">ĐÃ GIAO HÀNG</span>';
    } else {
      statusBadge = `<span class="px-3 py-1 rounded-full text-xs font-bold bg-red-500/10 text-red-600 border border-red-500/20">${status}</span>`;
    }

    const items = order.items || [];
    const firstItem = items[0] || {};
    const itemCount = items.reduce((sum, item) => sum + (item.quantity || 1), 0);
    const thumbImg = firstItem.thumbnailUrl 
      ? `<img src="${FormatUtil.escapeHtml(firstItem.thumbnailUrl)}" alt="${FormatUtil.escapeHtml(firstItem.productName || '')}" class="w-full h-full object-contain rounded-lg" onerror="this.onerror=null;this.parentElement.innerHTML='<span class=\\'material-symbols-outlined text-2xl text-electric-blue\\'>laptop_mac</span>';">`
      : `<span class="material-symbols-outlined text-2xl text-electric-blue">laptop_mac</span>`;

    const isCancelable = status === 'PENDING';
    const cancelReasonHtml = (status === 'CANCELLED' && order.cancelReason)
      ? `<div class="mt-2 text-xs text-red-500 bg-red-500/10 px-3 py-1.5 rounded-lg border border-red-500/20"><strong>Lý do hủy:</strong> ${FormatUtil.escapeHtml(order.cancelReason)}</div>`
      : '';

    return `
      <div class="studio-card studio-card-hover p-6 transition-all">
        
        <!-- Header -->
        <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-subtle pb-4 mb-4">
          <div>
            <div class="flex flex-wrap items-center gap-2.5">
              <span class="font-mono font-semibold text-sm sm:text-base text-lux-ink">Đơn hàng #LP-${order.id}</span>
              ${statusBadge}
            </div>
            <p class="text-xs font-mono text-lux-muted mt-1">Đặt ngày: ${FormatUtil.formatDate(order.orderDate || new Date())}</p>
            ${cancelReasonHtml}
          </div>

          <div class="text-left sm:text-right">
            <span class="text-[11px] text-lux-muted block">Tổng giá trị</span>
            <span class="font-mono text-lg sm:text-xl font-bold text-lux-ink tabular-nums">${FormatUtil.formatVND(order.totalAmount)}</span>
          </div>
        </div>

        <!-- Body items preview -->
        <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-2xl bg-lux-studio flex items-center justify-center p-1.5 flex-shrink-0 overflow-hidden border border-subtle">
              ${thumbImg}
            </div>
            <div>
              <p class="font-semibold text-sm text-lux-ink">${FormatUtil.escapeHtml(firstItem.productName || 'Sản phẩm HuyCom')} ${items.length > 1 ? `và +${items.length - 1} sản phẩm khác` : ''}</p>
              <p class="text-xs text-lux-muted mt-0.5">Số lượng: ${itemCount} thiết bị · ${FormatUtil.escapeHtml(order.shippingAddress || '')}</p>
            </div>
          </div>

          <div class="flex items-center gap-2 w-full sm:w-auto">
            ${isCancelable ? `
              <button type="button" onclick="handleCancelOrder(${order.id})" class="flex-1 sm:flex-initial px-4 py-2 rounded-full border border-red-500/30 text-red-500 hover:bg-red-500 hover:text-white font-semibold text-xs transition-colors flex items-center justify-center gap-1 cursor-pointer">
                <span>Hủy đơn</span>
              </button>
            ` : ''}
            <a href="/pages/order-detail.html?id=${order.id}" class="flex-1 sm:flex-initial px-5 py-2 rounded-full btn-secondary text-xs text-center cursor-pointer">
              Chi tiết →
            </a>
          </div>
        </div>

      </div>
    `;
  }).join('');
}

window.handleCancelOrder = async function(orderId) {
  const reason = prompt('Vui lòng nhập lý do hủy đơn hàng (hoặc để trống):', 'Tôi đổi ý không muốn mua nữa');
  if (reason === null) return; // User bấm Cancel prompt

  try {
    await OrderAPI.cancelOrder(orderId, reason.trim() || 'Người mua hủy đơn');
    Toast.success('Hủy đơn hàng thành công');
    await loadOrders();
  } catch (err) {
    Toast.error(err.message || 'Không thể hủy đơn hàng');
  }
};
