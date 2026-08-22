/**
 * ============================================================
 * FORMAT UTILITIES
 * Currency, Date, Number, Status formatting
 * ============================================================
 */

/**
 * Format số tiền VNĐ
 * @param {number} amount
 * @returns {string} VD: "35.000.000 ₫"
 */
export function formatCurrency(amount) {
  if (amount == null || isNaN(amount)) return '—';
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    minimumFractionDigits: 0,
  }).format(amount);
}

/**
 * Format ngắn gọn số tiền (VD: 35M₫, 1.5T₫)
 * @param {number} amount
 */
export function formatCurrencyShort(amount) {
  if (amount == null || isNaN(amount)) return '—';
  if (amount >= 1_000_000_000) return `${(amount / 1_000_000_000).toFixed(1)}T ₫`;
  if (amount >= 1_000_000)     return `${(amount / 1_000_000).toFixed(0)}M ₫`;
  if (amount >= 1_000)         return `${(amount / 1_000).toFixed(0)}K ₫`;
  return `${amount} ₫`;
}

/**
 * Format ngày tháng
 * @param {string|Date} date
 * @param {Object} options
 * @returns {string} VD: "05/08/2026"
 */
export function formatDate(date, options = {}) {
  if (!date) return '—';
  const dateObj = date instanceof Date ? date : new Date(date);
  if (isNaN(dateObj.getTime())) return '—';

  const defaultOptions = {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    ...options,
  };

  return new Intl.DateTimeFormat('vi-VN', defaultOptions).format(dateObj);
}

/**
 * Format ngày + giờ
 * @param {string|Date} date
 * @returns {string} VD: "05/08/2026, 22:30"
 */
export function formatDateTime(date) {
  return formatDate(date, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Format thời gian tương đối (VD: "2 giờ trước", "hôm qua")
 * @param {string|Date} date
 * @returns {string}
 */
export function formatRelativeTime(date) {
  if (!date) return '—';
  const now = new Date();
  const dateObj = date instanceof Date ? date : new Date(date);
  const diffMs = now - dateObj;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);

  if (diffSec < 60)   return 'Vừa xong';
  if (diffMin < 60)   return `${diffMin} phút trước`;
  if (diffHour < 24)  return `${diffHour} giờ trước`;
  if (diffDay < 2)    return 'Hôm qua';
  if (diffDay < 7)    return `${diffDay} ngày trước`;
  return formatDate(dateObj);
}

/**
 * Format số
 * @param {number} num
 * @returns {string} VD: "1.500"
 */
export function formatNumber(num) {
  if (num == null || isNaN(num)) return '0';
  return new Intl.NumberFormat('vi-VN').format(num);
}

/**
 * Format trạng thái đơn hàng → hiển thị tiếng Việt
 * @param {string} status
 * @returns {{label: string, class: string}}
 */
export function formatOrderStatus(status) {
  const map = {
    'PENDING':   { label: 'Chờ xử lý',    class: 'badge-pending' },
    'PAID':      { label: 'Đã thanh toán', class: 'badge-paid' },
    'SHIPPED':   { label: 'Đang giao',     class: 'badge-shipped' },
    'COMPLETED': { label: 'Hoàn thành',    class: 'badge-completed' },
    'CANCELLED': { label: 'Đã hủy',        class: 'badge-cancelled' },
    'FAILED':    { label: 'Thất bại',      class: 'badge-failed' },
  };
  return map[status?.toUpperCase()] || { label: status || 'Không rõ', class: 'badge-gray' };
}

/**
 * Format trạng thái sản phẩm
 * @param {string} status
 * @returns {{label: string, class: string}}
 */
export function formatProductStatus(status) {
  const map = {
    'ACTIVE':       { label: 'Đang bán',   class: 'badge-success' },
    'INACTIVE':     { label: 'Ngừng bán',  class: 'badge-gray' },
    'OUT_OF_STOCK': { label: 'Hết hàng',   class: 'badge-error' },
    'COMING_SOON':  { label: 'Sắp về',     class: 'badge-warning' },
  };
  return map[status?.toUpperCase()] || { label: status || 'Không rõ', class: 'badge-gray' };
}

/**
 * Truncate text
 * @param {string} text
 * @param {number} maxLength
 * @returns {string}
 */
export function truncate(text, maxLength = 100) {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength).trim() + '...';
}

/**
 * Viết hoa chữ đầu
 * @param {string} str
 * @returns {string}
 */
export function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

/**
 * Format dung lượng bộ nhớ
 * @param {number} gb
 * @returns {string}
 */
export function formatStorage(gb) {
  if (!gb) return '—';
  if (gb >= 1024) return `${gb / 1024} TB`;
  return `${gb} GB`;
}

/**
 * Tạo stars HTML từ rating sử dụng SVG vector
 * @param {number} rating (0-5)
 * @returns {string} HTML
 */
export function renderStars(rating) {
  const rounded = Math.round(Number(rating) || 0);
  let html = '<div class="stars" style="display:inline-flex;align-items:center;gap:2px" aria-label="' + rounded + ' trên 5 sao">';
  for (let i = 1; i <= 5; i++) {
    const isFilled = i <= rounded;
    html += `
      <svg width="14" height="14" viewBox="0 0 24 24" fill="${isFilled ? '#FBBF24' : 'none'}" stroke="${isFilled ? '#FBBF24' : '#CBD5E1'}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
      </svg>
    `;
  }
  html += '</div>';
  return html;
}

/**
 * Lấy initials từ tên (VD: "Nguyen Van A" → "NA")
 * @param {string} name
 * @returns {string}
 */
export function getInitials(name) {
  if (!name) return '?';
  const parts = name.trim().split(' ').filter(Boolean);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}
