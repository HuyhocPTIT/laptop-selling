/**
 * ============================================================
 * BRAND API
 * GET  /api/brands  (public)
 * POST /api/brands  (ADMIN)
 * ============================================================
 */
import { http } from '../utils/fetch.util.js';

export const brandApi = {
  getAll() { return http.get('/brands', {}, { auth: false }); },
  create(data) { return http.post('/brands', data); },
};
