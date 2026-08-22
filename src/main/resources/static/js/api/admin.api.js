/**
 * ============================================================
 * ADMIN API
 * GET /api/admin/statistics
 * ============================================================
 */

import { http } from '../utils/fetch.util.js';

export const adminApi = {
  /**
   * Lấy thống kê tổng quan hệ thống (Tổng đơn hàng, Doanh thu, User, Sản phẩm)
   * @returns {Promise<{ totalOrders: number, totalRevenue: number, totalUsers: number, totalProducts: number }>}
   */
  getDashboardStats() {
    return http.get('/admin/statistics', {}, { auth: true });
  },
};
