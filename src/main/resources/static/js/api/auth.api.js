/**
 * ============================================================
 * AUTH API
 * POST /api/auth/register
 * POST /api/auth/login
 * ============================================================
 */

import { http } from '../utils/fetch.util.js';
import { authService } from '../services/auth.service.js';

export const authApi = {
  /**
   * Đăng ký tài khoản
   * @param {{ username, password, email, fullName, phone, address }} data
   * @returns {Promise<string>} success message
   */
  register(data) {
    return http.post('/auth/register', data, { auth: false });
  },

  /**
   * Đăng nhập
   * @param {{ username, password }} data
   * @returns {Promise<{ accessToken: string }>}
   */
  async login(data) {
    const response = await http.post('/auth/login', data, { auth: false });
    if (response?.accessToken) {
      authService.setToken(response.accessToken);
      // Decode và lưu thông tin user
      const payload = authService.decodeToken(response.accessToken);
      if (payload) {
        const detectedRole = payload.roles?.[0] || payload.role || (payload.sub?.toLowerCase() === 'admin' ? 'ROLE_ADMIN' : 'CUSTOMER');
        authService.setUser({
          username: payload.sub,
          role: detectedRole,
        });
      }
    }
    return response;
  },

  /**
   * Đăng xuất
   */
  logout() {
    authService.logout();
    window.location.href = '/pages/login.html';
  },
};
