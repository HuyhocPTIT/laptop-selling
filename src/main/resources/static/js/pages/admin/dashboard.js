let revenueChartInstance = null;

document.addEventListener('DOMContentLoaded', () => {
  if (!AuthService.isAdmin()) {
    window.location.href = '/pages/login.html?redirect=/admin/index.html';
    return;
  }

  loadStats();
  loadTopProducts();
  loadRevenueChart();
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

async function loadTopProducts() {
  const tbody = document.getElementById('top-products-body');
  if (!tbody) return;

  const sortSelect = document.getElementById('top-products-sort');
  const sortBy = sortSelect ? sortSelect.value : 'quantity';
  const subtitle = document.getElementById('top-products-subtitle');
  if (subtitle) {
    subtitle.textContent = sortBy === 'revenue' ? 'Xếp hạng theo tổng doanh thu tiền bán' : 'Xếp hạng theo số lượng đã bán';
  }

  try {
    const list = await AdminAPI.getTopProducts(5, sortBy);
    if (!Array.isArray(list) || list.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="3" class="py-6 text-center text-xs text-outline">
            Chưa có sản phẩm nào được bán.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = list.map((item, index) => {
      const thumb = item.thumbnailUrl
        ? `<img src="${FormatUtil.escapeHtml(item.thumbnailUrl)}" class="w-8 h-8 rounded-lg object-contain border border-subtle p-0.5">`
        : `<span class="material-symbols-outlined text-lg text-electric-blue">laptop_mac</span>`;

      const isSortQuantity = sortBy === 'quantity';
      const isSortRevenue = sortBy === 'revenue';

      return `
        <tr class="hover:bg-surface-container-low transition-colors">
          <td class="py-2.5 flex items-center gap-2.5">
            <span class="w-4 text-center font-bold text-xs ${index === 0 ? 'text-amber-500' : 'text-outline'}">#${index + 1}</span>
            <div class="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center flex-shrink-0">
              ${thumb}
            </div>
            <span class="font-semibold text-xs text-on-surface line-clamp-1 max-w-[150px] sm:max-w-[200px]" title="${FormatUtil.escapeHtml(item.productName || '')}">
              ${FormatUtil.escapeHtml(item.productName || 'Sản phẩm')}
            </span>
          </td>
          <td class="py-2.5 text-center font-bold text-xs ${isSortQuantity ? 'text-electric-blue font-extrabold' : 'text-on-surface'} font-['Outfit']">
            ${item.totalSold || 0}
          </td>
          <td class="py-2.5 text-right font-bold text-xs ${isSortRevenue ? 'text-neon-purple font-extrabold' : 'text-on-surface'} font-['Outfit']">
            ${FormatUtil.formatVND(item.totalRevenue || 0)}
          </td>
        </tr>
      `;
    }).join('');
  } catch (err) {
    console.warn('Error loading top products:', err);
    tbody.innerHTML = `
      <tr>
        <td colspan="3" class="py-4 text-center text-xs text-outline">
          Không thể tải dữ liệu top sản phẩm.
        </td>
      </tr>
    `;
  }
}

async function loadRevenueChart() {
  const canvas = document.getElementById('revenue-chart-canvas');
  if (!canvas) return;

  const periodSelect = document.getElementById('revenue-period-select');
  const period = periodSelect ? periodSelect.value : 'month';
  const subtitle = document.getElementById('revenue-period-subtitle');
  const currentYear = new Date().getFullYear();

  if (subtitle) {
    switch (period) {
      case 'day':
        subtitle.textContent = 'Doanh thu 7 ngày gần nhất';
        break;
      case 'week':
        subtitle.textContent = 'Doanh thu 4 tuần gần nhất';
        break;
      case 'quarter':
        subtitle.textContent = `Doanh thu 4 quý (Năm ${currentYear})`;
        break;
      case 'year':
        subtitle.textContent = 'Doanh thu 5 năm gần nhất';
        break;
      case 'month':
      default:
        subtitle.textContent = `Doanh thu theo 12 tháng (Năm ${currentYear})`;
        break;
    }
  }

  try {
    const list = await AdminAPI.getRevenueReport(period, currentYear);
    if (!Array.isArray(list) || list.length === 0) return;

    const labels = list.map(item => item.label);
    const revenues = list.map(item => item.revenue || 0);
    const totalOrders = list.map(item => item.totalOrders || 0);

    const ctx = canvas.getContext('2d');

    // Minimal Luxury Obsidian / Champagne Gold chart gradient
    const isDark = document.documentElement.classList.contains('dark');
    const gradient = ctx.createLinearGradient(0, 0, 0, 220);
    if (isDark) {
      gradient.addColorStop(0, '#D4B46A');
      gradient.addColorStop(1, 'rgba(212, 180, 106, 0.35)');
    } else {
      gradient.addColorStop(0, '#171717');
      gradient.addColorStop(1, '#525252');
    }

    if (revenueChartInstance) {
      revenueChartInstance.destroy();
    }

    revenueChartInstance = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Doanh thu',
          data: revenues,
          backgroundColor: gradient,
          borderRadius: 6,
          borderSkipped: false,
          maxBarThickness: 38
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            backgroundColor: '#171717',
            titleColor: '#ffffff',
            bodyColor: '#e5e5e5',
            padding: 12,
            cornerRadius: 12,
            callbacks: {
              label: function(context) {
                const val = context.raw || 0;
                const idx = context.dataIndex;
                const orders = totalOrders[idx] || 0;
                return [
                  ` Doanh thu: ${FormatUtil.formatVND(val)}`,
                  ` Số đơn hàng: ${orders} đơn`
                ];
              }
            }
          }
        },
        scales: {
          x: {
            grid: {
              display: false
            },
            ticks: {
              font: {
                family: 'JetBrains Mono, monospace',
                size: 11,
                weight: '600'
              },
              color: '#737373'
            }
          },
          y: {
            beginAtZero: true,
            grid: {
              color: 'rgba(115, 115, 115, 0.14)'
            },
            ticks: {
              font: {
                family: 'JetBrains Mono, monospace',
                size: 10
              },
              color: '#737373',
              callback: function(value) {
                if (value >= 1000000000) return (value / 1000000000).toFixed(1) + ' tỷ';
                if (value >= 1000000) return (value / 1000000).toFixed(0) + ' tr';
                if (value >= 1000) return (value / 1000).toFixed(0) + ' k';
                return value;
              }
            }
          }
        }
      }
    });

  } catch (err) {
    console.warn('Error loading revenue chart:', err);
  }
}

window.loadTopProducts = loadTopProducts;
window.loadRevenueChart = loadRevenueChart;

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

async function handleSeedSampleData() {
  if (!confirm('Bạn có muốn tự động tạo hơn 30 đơn hàng mẫu trải dài từ đầu năm đến nay (2024 - 2026) để phục vụ test thống kê không?')) return;

  try {
    Toast.info('Đang nạp dữ liệu đơn hàng mẫu...');
    const res = await AdminAPI.seedSampleOrders();
    Toast.success(res.message || 'Đã nạp dữ liệu đơn hàng mẫu thành công!');
    setTimeout(() => {
      loadStats();
      loadTopProducts();
      loadRevenueChart();
      loadRecentOrders();
    }, 500);
  } catch (err) {
    Toast.error(err.message || 'Không thể tạo dữ liệu mẫu');
  }
}

window.handleSeedSampleData = handleSeedSampleData;
