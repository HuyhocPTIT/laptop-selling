/**
 * ============================================================
 * PRODUCT API
 * GET    /api/products            (public, paginated, search)
 * GET    /api/products/{id}       (public)
 * POST   /api/products            (ADMIN)
 * PUT    /api/products/{id}       (ADMIN)
 * DELETE /api/products/{id}       (ADMIN)
 * ============================================================
 */

import { http } from '../utils/fetch.util.js';

export const productApi = {
  /**
   * Lấy danh sách sản phẩm (có phân trang, tìm kiếm)
   * @param {Object} params - { name, page, size }
   * @returns {Promise<Page<ProductResponseDTO>>}
   */
  getAll(params = {}) {
    return http.get('/products', {
      page: params.page ?? 0,
      size: params.size ?? 12,
      name: params.name || undefined,
    }, { auth: false });
  },

  /**
   * Lấy chi tiết sản phẩm
   * @param {number} id
   * @returns {Promise<ProductResponseDTO>}
   */
  getById(id) {
    return http.get(`/products/${id}`, {}, { auth: false });
  },

  /**
   * Tạo sản phẩm mới (ADMIN)
   * @param {Object} data - ProductRequestDTO
   * @returns {Promise<ProductResponseDTO>}
   */
  create(data) {
    return http.post('/products', data);
  },

  /**
   * Cập nhật sản phẩm (ADMIN)
   * @param {number} id
   * @param {Object} data - ProductRequestDTO
   * @returns {Promise<ProductResponseDTO>}
   */
  update(id, data) {
    return http.put(`/products/${id}`, data);
  },

  /**
   * Xóa sản phẩm (ADMIN)
   * @param {number} id
   * @returns {Promise<null>}
   */
  delete(id) {
    return http.delete(`/products/${id}`);
  },
};
