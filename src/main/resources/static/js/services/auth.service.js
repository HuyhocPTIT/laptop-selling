/**
 * HuyCom - Authentication Service
 */
const AuthService = {
  getToken() {
    return localStorage.getItem(CONFIG.STORAGE_KEYS.TOKEN);
  },

  setToken(token) {
    localStorage.setItem(CONFIG.STORAGE_KEYS.TOKEN, token);
  },

  /**
   * Decode JWT payload and check if token is expired
   * @param {string} token
   * @returns {boolean} true if expired or invalid, false otherwise
   */
  isTokenExpired(token) {
    if (!token) return true;
    try {
      const parts = token.split('.');
      if (parts.length !== 3) return true;

      const payloadBase64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(payloadBase64)
          .split('')
          .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      const payload = JSON.parse(jsonPayload);

      if (!payload || !payload.exp) return false;
      // payload.exp is in seconds, Date.now() is in milliseconds
      return (payload.exp * 1000) <= Date.now();
    } catch (e) {
      console.warn('Invalid JWT token:', e);
      return true;
    }
  },

  getUser() {
    if (!this.isAuthenticated()) return null;
    const userStr = localStorage.getItem(CONFIG.STORAGE_KEYS.USER);
    if (!userStr) return null;
    try {
      return JSON.parse(userStr);
    } catch {
      return null;
    }
  },

  setUser(user) {
    localStorage.setItem(CONFIG.STORAGE_KEYS.USER, JSON.stringify(user));
  },

  isAuthenticated() {
    const token = this.getToken();
    if (!token) return false;

    if (this.isTokenExpired(token)) {
      this.clearSession();
      return false;
    }
    return true;
  },

  isAdmin() {
    const user = this.getUser();
    if (!user) return false;
    const role = (user.roleName || user.role || '').toUpperCase();
    return role.includes('ADMIN');
  },

  clearSession() {
    localStorage.removeItem(CONFIG.STORAGE_KEYS.TOKEN);
    localStorage.removeItem(CONFIG.STORAGE_KEYS.USER);
    if (typeof this.updateNavbar === 'function') {
      this.updateNavbar();
    }
  },

  async login(username, password) {
    const response = await FetchUtil.post('/auth/login', { username, password });
    const token = response && (response.accessToken || response.token);
    if (token) {
      this.setToken(token);
      // Fetch user profile immediately
      try {
        const profile = await FetchUtil.get('/users/me');
        this.setUser(profile);
      } catch (err) {
        console.warn('Could not fetch user profile after login:', err);
      }
      this.updateNavbar();
      return response;
    }
    throw new Error('Đăng nhập không thành công, không nhận được token');
  },

  async register(userData) {
    return await FetchUtil.post('/auth/register', userData);
  },

  async fetchCurrentUser() {
    if (!this.isAuthenticated()) return null;
    try {
      const profile = await FetchUtil.get('/users/me');
      this.setUser(profile);
      this.updateNavbar();
      return profile;
    } catch (err) {
      console.warn('Failed to refresh user info:', err);
      return null;
    }
  },

  logout() {
    this.clearSession();
    window.location.href = '/pages/login.html';
  },

  /**
   * Automatically update the Navbar user account section
   */
  updateNavbar() {
    const container = document.getElementById('navbar-user-actions');
    if (!container) return;

    if (this.isAuthenticated()) {
      const user = this.getUser() || { fullName: 'Tài khoản', username: 'User' };
      const displayName = user.fullName || user.username || 'Khách hàng';
      const isAdmin = this.isAdmin();

      container.innerHTML = `
        <div class="flex items-center gap-2">
          ${isAdmin ? `
            <a href="/admin/index.html" class="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-champagne-50 dark:bg-champagne-500/15 text-champagne-600 dark:text-champagne-400 border border-champagne-500/30 text-xs font-semibold hover:bg-champagne-500 hover:text-white transition-colors cursor-pointer" title="Bảng quản trị hệ thống">
              <span class="material-symbols-outlined text-base">admin_panel_settings</span>
              <span class="hidden lg:inline">Admin</span>
            </a>
          ` : ''}

          <div class="relative group" id="user-menu-dropdown">
            <button id="user-menu-btn" class="flex items-center gap-1.5 h-9 px-3 bg-lux-studio hover:border-champagne-500/40 rounded-full transition-colors border border-subtle cursor-pointer select-none">
              <span class="material-symbols-outlined text-lux-accent text-lg">account_circle</span>
              <span class="text-xs font-semibold max-w-[110px] truncate text-lux-ink">${FormatUtil.escapeHtml(displayName)}</span>
              <span class="material-symbols-outlined text-sm text-lux-muted transition-transform group-hover:rotate-180">expand_more</span>
            </button>
            
            <!-- Continuous hover wrapper with pt-2 to bridge the mouse gap -->
            <div class="absolute right-0 top-full pt-2 w-56 hidden group-hover:block transition-all z-50">
              <div class="bg-lux-card border border-subtle rounded-2xl shadow-2xl py-2 backdrop-blur-xl">
                <div class="px-4 py-2.5 border-b border-subtle">
                  <div class="flex items-center justify-between">
                    <p class="text-[10px] font-mono uppercase font-semibold text-lux-muted tracking-wider">Tài khoản</p>
                    ${isAdmin ? `<span class="px-1.5 py-0.5 rounded-full text-[9px] font-mono font-bold bg-champagne-50 dark:bg-champagne-500/15 text-champagne-600 dark:text-champagne-400">ADMIN</span>` : ''}
                  </div>
                  <p class="text-xs font-semibold text-lux-ink truncate mt-0.5">${FormatUtil.escapeHtml(user.email || user.username)}</p>
                </div>
                
                <div class="py-1">
                  ${isAdmin ? `
                    <a href="/admin/index.html" class="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-lux-accent hover:bg-lux-studio transition-colors cursor-pointer">
                      <span class="material-symbols-outlined text-base">dashboard</span>
                      <span>Bảng Quản trị Admin</span>
                    </a>
                  ` : ''}
                  
                  <a href="/pages/profile.html" class="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-lux-ink hover:bg-lux-studio transition-colors cursor-pointer">
                    <span class="material-symbols-outlined text-base text-lux-muted">person</span>
                    <span>Hồ sơ cá nhân</span>
                  </a>

                  <a href="/pages/my-orders.html" class="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-lux-ink hover:bg-lux-studio transition-colors cursor-pointer">
                    <span class="material-symbols-outlined text-base text-lux-muted">inventory_2</span>
                    <span>Đơn hàng của tôi</span>
                  </a>
                </div>

                <div class="pt-1 border-t border-subtle">
                  <button onclick="AuthService.logout()" class="w-full text-left flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-error hover:bg-red-500/10 transition-colors cursor-pointer">
                    <span class="material-symbols-outlined text-base">logout</span>
                    <span>Đăng xuất</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
    } else {
      container.innerHTML = `
        <a href="/pages/login.html" class="inline-flex items-center gap-1.5 h-9 px-4 rounded-full btn-primary text-xs font-semibold transition-colors cursor-pointer">
          <span class="material-symbols-outlined text-base">login</span>
          <span>Đăng nhập</span>
        </a>
      `;
    }
  }
};

window.AuthService = AuthService;
document.addEventListener('DOMContentLoaded', () => {
  AuthService.updateNavbar();
  if (AuthService.isAuthenticated() && !AuthService.getUser()) {
    AuthService.fetchCurrentUser();
  }
});
