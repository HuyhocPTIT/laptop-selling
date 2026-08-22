/**
 * ============================================================
 * USER API
 * GET /api/users/me
 * PUT /api/users/me
 * ============================================================
 */

import { http } from '../utils/fetch.util.js';

export const userApi = {
  /**
   * Lấy thông tin tài khoản hiện tại
   * @returns {Promise<UserProfileResponseDTO>}
   */
  getCurrentUser() {
    return http.get('/users/me', {}, { auth: true });
  },

  /**
   * Cập nhật thông tin tài khoản
   * @param {{ fullName, email, phone, address }} data
   * @returns {Promise<UserProfileResponseDTO>}
   */
  updateCurrentUser(data) {
    return http.put('/users/me', data, { auth: true });
  },
};
