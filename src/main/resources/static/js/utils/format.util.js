/**
 * LaptopPro - Formatting Utilities
 */
const FormatUtil = {
  /**
   * Format number as Vietnamese Dong (VNĐ)
   * @param {number|string} amount
   * @returns {string} e.g. "25.990.000 ₫"
   */
  formatVND(amount) {
    if (amount === null || amount === undefined || isNaN(amount)) return '0 ₫';
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(Number(amount));
  },

  /**
   * Format ISO Date string to Vietnamese readable date
   * @param {string} dateString
   * @returns {string} e.g. "29/08/2026 22:30"
   */
  formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return new Intl.DateTimeFormat('vi-VN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  },

  /**
   * Truncate string with ellipsis
   * @param {string} str
   * @param {number} maxLen
   */
  truncate(str, maxLen = 60) {
    if (!str) return '';
    return str.length > maxLen ? str.substring(0, maxLen) + '...' : str;
  },

  /**
   * Parse query parameters from current URL
   * @returns {URLSearchParams}
   */
  getQueryParams() {
    return new URLSearchParams(window.location.search);
  },

  /**
   * Escape HTML to prevent XSS in template literals
   * @param {string} unsafe
   * @returns {string}
   */
  escapeHtml(unsafe) {
    if (unsafe === null || unsafe === undefined) return '';
    return String(unsafe)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
};

window.FormatUtil = FormatUtil;
