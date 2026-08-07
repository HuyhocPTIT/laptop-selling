/**
 * ============================================================
 * CATEGORY API
 * GET  /api/categories  (public)
 * POST /api/categories  (ADMIN)
 * ============================================================
 */
import { http } from '../utils/fetch.util.js';

export const categoryApi = {
  getAll() { return http.get('/categories', {}, { auth: false }); },
  create(data) { return http.post('/categories', data); },
};
