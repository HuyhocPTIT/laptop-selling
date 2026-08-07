/**
 * ============================================================
 * REVIEW API
 * GET  /api/reviews/product/{productId}  (public)
 * POST /api/reviews                       (CUSTOMER/ADMIN)
 * ============================================================
 */
import { http } from '../utils/fetch.util.js';

export const reviewApi = {
  /**
   * Lấy reviews theo sản phẩm
   * @param {number} productId
   * @returns {Promise<ReviewResponseDTO[]>}
   */
  getByProduct(productId) {
    return http.get(`/reviews/product/${productId}`, {}, { auth: false });
  },

  /**
   * Tạo review
   * @param {{ productId, rating, comment }} data
   * @returns {Promise<ReviewResponseDTO>}
   */
  create(data) {
    return http.post('/reviews', data);
  },
};
