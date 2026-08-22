/**
 * ============================================================
 * TOAST SERVICE
 * Hệ thống thông báo Toast toàn cục
 * Hỗ trợ: success, error, warning, info
 * ============================================================
 */

const TOAST_DURATION = 4000; // ms

class ToastService {
  constructor() {
    this._container = null;
    this._init();
  }

  /**
   * Khởi tạo container
   */
  _init() {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this._createContainer());
    } else {
      this._createContainer();
    }
  }

  _createContainer() {
    if (this._container) return;
    this._container = document.createElement('div');
    this._container.className = 'toast-container';
    this._container.setAttribute('aria-live', 'polite');
    this._container.setAttribute('aria-atomic', 'false');
    document.body.appendChild(this._container);
  }

  /**
   * Hiển thị toast
   * @param {Object} options
   * @param {string} options.type - 'success' | 'error' | 'warning' | 'info'
   * @param {string} options.title
   * @param {string} [options.message]
   * @param {number} [options.duration]
   */
  show({ type = 'info', title, message = '', duration = TOAST_DURATION }) {
    if (!this._container) this._createContainer();

    const icons = {
      success: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>`,
      error:   `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`,
      warning: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
      info:    `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`,
    };

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.style.setProperty('--toast-duration', `${duration}ms`);
    toast.setAttribute('role', 'alert');

    toast.innerHTML = `
      <div class="toast-icon" aria-hidden="true">${icons[type] || icons.info}</div>
      <div class="toast-content">
        <div class="toast-title">${title}</div>
        ${message ? `<div class="toast-message">${message}</div>` : ''}
      </div>
      <button class="toast-close" aria-label="Đóng thông báo">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    `;

    // Close button handler
    toast.querySelector('.toast-close').addEventListener('click', () => {
      this._dismiss(toast);
    });

    this._container.appendChild(toast);

    // Auto dismiss sau duration
    const timer = setTimeout(() => this._dismiss(toast), duration);

    // Pause on hover
    toast.addEventListener('mouseenter', () => clearTimeout(timer));
    toast.addEventListener('mouseleave', () => {
      setTimeout(() => this._dismiss(toast), 1500);
    });

    return toast;
  }

  /**
   * Ẩn toast với animation
   */
  _dismiss(toast) {
    if (!toast || toast.classList.contains('hiding')) return;
    toast.classList.add('hiding');
    toast.addEventListener('animationend', () => {
      toast.remove();
    });
  }

  /**
   * Shorthand methods
   */
  success(title, message = '') {
    return this.show({ type: 'success', title, message });
  }

  error(title, message = '') {
    return this.show({ type: 'error', title, message, duration: 6000 });
  }

  warning(title, message = '') {
    return this.show({ type: 'warning', title, message, duration: 5000 });
  }

  info(title, message = '') {
    return this.show({ type: 'info', title, message });
  }

  /**
   * Hiển thị lỗi từ API Error
   * @param {Error} error
   */
  apiError(error) {
    const message = error?.message || 'Có lỗi không xác định xảy ra.';
    if (error?.status === 0) {
      return this.error('Mất kết nối', 'Vui lòng kiểm tra kết nối mạng của bạn.');
    }
    if (error?.status >= 500) {
      return this.error('Lỗi server', 'Hệ thống đang gặp sự cố. Vui lòng thử lại sau.');
    }
    return this.error('Có lỗi xảy ra', message);
  }

  /**
   * Xóa tất cả toast
   */
  clearAll() {
    if (!this._container) return;
    [...this._container.children].forEach(toast => this._dismiss(toast));
  }
}

// Singleton
export const toast = new ToastService();
