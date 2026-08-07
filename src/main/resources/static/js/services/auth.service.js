/**
 * ============================================================
 * AUTH SERVICE
 * Quản lý JWT token, thông tin user, quyền truy cập
 * ============================================================
 */

const TOKEN_KEY = 'ls_access_token';
const USER_KEY  = 'ls_current_user';

export const authService = {
  /**
   * Lưu token sau khi đăng nhập
   * @param {string} token
   */
  setToken(token) {
    localStorage.setItem(TOKEN_KEY, token);
  },

  /**
   * Lấy JWT token
   * @returns {string|null}
   */
  getToken() {
    return localStorage.getItem(TOKEN_KEY);
  },

  /**
   * Lưu thông tin user hiện tại
   * @param {Object} user
   */
  setUser(user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },

  /**
   * Lấy thông tin user hiện tại
   * @returns {Object|null}
   */
  getUser() {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  /**
   * Kiểm tra đã đăng nhập chưa
   * @returns {boolean}
   */
  isLoggedIn() {
    const token = this.getToken();
    if (!token) return false;
    // Kiểm tra token có hết hạn chưa
    return !this.isTokenExpired(token);
  },

  /**
   * Decode JWT payload
   * @param {string} token
   * @returns {Object|null}
   */
  decodeToken(token) {
    try {
      const payload = token.split('.')[1];
      return JSON.parse(atob(payload));
    } catch {
      return null;
    }
  },

  /**
   * Kiểm tra token đã hết hạn chưa
   * @param {string} token
   * @returns {boolean}
   */
  isTokenExpired(token) {
    const payload = this.decodeToken(token);
    if (!payload?.exp) return true;
    // exp là Unix timestamp (seconds)
    return Date.now() / 1000 > payload.exp;
  },

  /**
   * Lấy username từ token
   * @returns {string|null}
   */
  getUsername() {
    const token = this.getToken();
    if (!token) return null;
    const payload = this.decodeToken(token);
    return payload?.sub || null;
  },

  /**
   * Lấy role từ token
   * @returns {string|null} "ROLE_ADMIN" | "ROLE_CUSTOMER"
   */
  getRole() {
    const user = this.getUser();
    if (user?.role && user.role !== 'CUSTOMER') return user.role;

    const token = this.getToken();
    if (!token) return null;
    const payload = this.decodeToken(token);
    const roles = payload?.roles || payload?.role || payload?.authorities || [];
    if (Array.isArray(roles)) return roles[0] || null;
    return user?.role || roles || null;
  },

  /**
   * Kiểm tra có phải ADMIN không
   * @returns {boolean}
   */
  isAdmin() {
    const role = this.getRole();
    return role?.includes('ADMIN') || false;
  },

  /**
   * Kiểm tra có phải CUSTOMER không
   */
  isCustomer() {
    const role = this.getRole();
    return role?.includes('CUSTOMER') || false;
  },

  /**
   * Đăng xuất: xóa token và user
   */
  logout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },

  /**
   * Bảo vệ trang: nếu chưa đăng nhập thì redirect về login
   * @param {string} redirectTo - URL sau khi đăng nhập
   */
  requireAuth(redirectTo = null) {
    if (!this.isLoggedIn()) {
      const current = redirectTo || window.location.href;
      window.location.href = `/pages/login.html?redirect=${encodeURIComponent(current)}`;
      return false;
    }
    return true;
  },

  /**
   * Bảo vệ trang Admin: chỉ cho phép ADMIN
   */
  requireAdmin() {
    if (!this.isLoggedIn()) {
      window.location.href = '/pages/login.html?reason=unauthorized';
      return false;
    }
    if (!this.isAdmin()) {
      window.location.href = '/pages/403.html';
      return false;
    }
    return true;
  },

  /**
   * Redirect về trang phù hợp nếu đã đăng nhập
   */
  redirectIfLoggedIn(target = '/index.html') {
    if (this.isLoggedIn()) {
      window.location.href = target;
    }
  },
};
