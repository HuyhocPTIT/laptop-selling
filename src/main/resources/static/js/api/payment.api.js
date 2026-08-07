/**
 * ============================================================
 * PAYMENT API
 * GET /api/payment/create-vnpay-url/{orderId}  (CUSTOMER/ADMIN)
 * GET /api/payment/vnpay-return                (Public callback)
 * ============================================================
 */
import { http } from '../utils/fetch.util.js';

export const paymentApi = {
  /**
   * Tạo URL thanh toán VNPay
   * @param {number} orderId
   * @returns {Promise<{ paymentUrl: string }>}
   */
  createVnpayUrl(orderId) {
    return http.get(`/payment/create-vnpay-url/${orderId}`);
  },
};
