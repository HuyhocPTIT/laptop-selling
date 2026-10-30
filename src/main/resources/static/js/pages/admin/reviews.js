/**
 * HuyCom - Admin Review Moderation Logic
 */

let currentPage = 0;
const pageSize = 10;
let totalPages = 1;

document.addEventListener('DOMContentLoaded', () => {
  if (!AuthService.isAdmin()) {
    Toast.error('Bạn cần quyền Quản trị viên để truy cập trang này');
    setTimeout(() => {
      window.location.href = '/pages/login.html?redirect=/admin/reviews.html';
    }, 1200);
    return;
  }

  const ratingSelect = document.getElementById('filter-rating');
  if (ratingSelect) {
    ratingSelect.addEventListener('change', () => {
      currentPage = 0;
      loadReviews();
    });
  }

  loadReviews();
});

async function loadReviews() {
  const tbody = document.getElementById('reviews-table-body');
  if (!tbody) return;

  const rating = document.getElementById('filter-rating')?.value || '';

  tbody.innerHTML = `
    <tr>
      <td colspan="7" class="p-8 text-center text-xs text-outline">
        <div class="flex items-center justify-center gap-2">
          <span class="material-symbols-outlined animate-spin text-electric-blue">progress_activity</span>
          <span>Đang tải danh sách đánh giá...</span>
        </div>
      </td>
    </tr>
  `;

  try {
    const pageData = await AdminAPI.getReviews({
      rating,
      page: currentPage,
      size: pageSize
    });

    const content = pageData?.content || [];
    totalPages = pageData?.totalPages || 1;
    const totalElements = pageData?.totalElements || 0;

    const countElem = document.getElementById('total-reviews-count');
    if (countElem) {
      countElem.textContent = `Tổng số: ${totalElements} đánh giá`;
    }

    if (content.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" class="p-8 text-center text-xs text-outline">
            Chưa có đánh giá nào phù hợp với bộ lọc.
          </td>
        </tr>
      `;
      renderPagination(0, 0);
      return;
    }

    tbody.innerHTML = content.map(r => {
      const starsCount = Math.round(r.rating || 5);
      const starsHtml = '⭐'.repeat(Math.max(1, Math.min(5, starsCount)));

      return `
        <tr class="hover:bg-surface-container-low transition-colors">
          <td class="p-3.5 font-bold text-outline text-xs">#${r.id}</td>

          <td class="p-3.5">
            <div class="flex items-center gap-2">
              <div class="w-7 h-7 rounded-full bg-surface-container-high flex items-center justify-center text-xs font-bold text-electric-blue flex-shrink-0">
                ${(r.username || 'U').charAt(0).toUpperCase()}
              </div>
              <span class="font-bold text-xs text-on-surface">@${FormatUtil.escapeHtml(r.username || 'Khách')}</span>
            </div>
          </td>

          <td class="p-3.5">
            <a href="/pages/product-detail.html?id=${r.productId}" target="_blank" class="font-semibold text-xs text-electric-blue hover:underline line-clamp-1 max-w-[180px]" title="${FormatUtil.escapeHtml(r.productName || '')}">
              ${FormatUtil.escapeHtml(r.productName || 'Laptop')}
            </a>
          </td>

          <td class="p-3.5 whitespace-nowrap">
            <span class="text-xs" title="${r.rating} sao">${starsHtml}</span>
            <span class="text-[11px] font-bold text-amber-600 ml-1">(${r.rating}★)</span>
          </td>

          <td class="p-3.5">
            <p class="text-xs text-on-surface leading-relaxed max-w-[280px] break-words">
              ${FormatUtil.escapeHtml(r.comment || 'Không có bình luận')}
            </p>
          </td>

          <td class="p-3.5 text-xs text-outline whitespace-nowrap">
            ${FormatUtil.formatDate(r.createdAt || new Date())}
          </td>

          <td class="p-3.5 text-right">
            <button onclick="handleDeleteReview(${r.id})" title="Xóa đánh giá này" class="p-1.5 rounded-lg bg-surface-container hover:bg-red-500/10 hover:text-red-500 text-outline transition-colors inline-flex items-center">
              <span class="material-symbols-outlined text-base">delete</span>
            </button>
          </td>
        </tr>
      `;
    }).join('');

    renderPagination(totalElements, totalPages);
  } catch (err) {
    console.error('Error fetching reviews:', err);
    tbody.innerHTML = `
      <tr>
        <td colspan="7" class="p-6 text-center text-xs text-red-500">
          Không thể tải dữ liệu đánh giá: ${err.message || 'Lỗi server'}
        </td>
      </tr>
    `;
  }
}

function renderPagination(totalElements, pages) {
  const container = document.getElementById('pagination-container');
  if (!container) return;

  if (pages <= 1) {
    container.innerHTML = `<span class="text-xs text-outline">Hiển thị tất cả kết quả</span>`;
    return;
  }

  container.innerHTML = `
    <span class="text-xs text-outline">
      Trang <strong>${currentPage + 1}</strong> / <strong>${pages}</strong>
    </span>
    <div class="flex items-center gap-1.5">
      <button onclick="changePage(${currentPage - 1})" ${currentPage === 0 ? 'disabled' : ''} class="px-3 py-1.5 rounded-lg border border-subtle text-xs font-semibold hover:bg-surface-container disabled:opacity-40 disabled:cursor-not-allowed transition-all">
        Trước
      </button>
      <button onclick="changePage(${currentPage + 1})" ${currentPage >= pages - 1 ? 'disabled' : ''} class="px-3 py-1.5 rounded-lg border border-subtle text-xs font-semibold hover:bg-surface-container disabled:opacity-40 disabled:cursor-not-allowed transition-all">
        Sau
      </button>
    </div>
  `;
}

window.changePage = function(page) {
  if (page < 0 || page >= totalPages) return;
  currentPage = page;
  loadReviews();
};

window.handleDeleteReview = async function(id) {
  if (!confirm('Bạn có chắc chắn muốn xóa vĩnh viễn đánh giá này không?')) return;

  try {
    const res = await AdminAPI.deleteReview(id);
    Toast.success(res.message || 'Đã xóa đánh giá thành công!');
    loadReviews();
  } catch (err) {
    Toast.error(err.message || 'Không thể xóa đánh giá');
  }
};
