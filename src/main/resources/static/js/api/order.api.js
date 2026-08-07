/**
 * ============================================================
 * ORDER API
 * POST /api/orders/checkout              (CUSTOMER/ADMIN)
 * GET  /api/orders/my-orders             (CUSTOMER/ADMIN)
 * GET  /api/orders/{id}                  (CUSTOMER/ADMIN)
 * PUT  /api/orders/{id}/status           (ADMIN)
 * ============================================================
 */
import { http } from '../utils/fetch.util.js';

export const orderApi = {
  /**
   * Đặt hàng
   * @param {{ shippingAddress, phoneNumber, items: [{productId, quantity}] }} data
   */
  checkout(data) {
    return http.post('/orders/checkout', data);
  },

  /**
   * Lấy lịch sử đơn hàng của tôi
   * @returns {Promise<OrderResponseDTO[]>}
   */
  getMyOrders() {
    return http.get('/orders/my-orders');
  },

  /**
   * Lấy chi tiết đơn hàng
   * @param {number} id
   */
  getById(id) {
    return http.get(`/orders/${id}`);
  },

  /**
   * Cập nhật trạng thái đơn hàng (ADMIN)
   * @param {number} id
   * @param {string} status - PENDING | PAID | SHIPPED | COMPLETED | CANCELLED
   */
  updateStatus(id, status) {
    return http.put(`/orders/${id}/status`, null, {
      headers: {},
    }).catch(() => {
      // PUT với query param, không có body
      return fetch(
        `${(await import('../config/api.config.js')).default.BASE_URL}/orders/${id}/status?status=${status}`,
        {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${(await import('../services/auth.service.js')).authService.getToken()}`,
          },
        }
      ).then(r => r.json());
    });
  },
};
