/**
 * HuyCom - Admin API Module
 */
const AdminAPI = {
  /**
   * Get overall dashboard statistics (totalOrders, totalRevenue, totalUsers, totalProducts)
   */
  async getDashboardStats() {
    return await FetchUtil.get('/admin/statistics');
  },

  /**
   * Get top selling products by quantity or revenue
   */
  async getTopProducts(limit = 5, sortBy = 'quantity') {
    return await FetchUtil.get(`/admin/reports/top-products?limit=${limit}&sortBy=${sortBy}`);
  },

  /**
   * Get revenue report by period (day, week, month, quarter, year)
   */
  async getRevenueReport(period = 'month', year = null) {
    const params = new URLSearchParams();
    if (period) params.append('period', period);
    if (year) params.append('year', year);
    return await FetchUtil.get(`/admin/reports/revenue?${params.toString()}`);
  },

  /**
   * Seed sample orders for analytics testing
   */
  async seedSampleOrders() {
    return await FetchUtil.post('/admin/reports/seed-sample-orders');
  },

  /**
   * Get monthly revenue statistics for charts (legacy)
   */
  async getRevenueByMonth(year) {
    const query = year ? `?year=${year}` : '';
    return await FetchUtil.get(`/admin/reports/revenue-by-month${query}`);
  },

  /**
   * Get users with pagination & search
   */
  async getUsers({ keyword = '', role = '', page = 0, size = 10, sortBy = 'id', direction = 'desc' } = {}) {
    const params = new URLSearchParams();
    if (keyword) params.append('keyword', keyword);
    if (role) params.append('role', role);
    params.append('page', page);
    params.append('size', size);
    params.append('sortBy', sortBy);
    params.append('direction', direction);
    return await FetchUtil.get(`/admin/users?${params.toString()}`);
  },

  /**
   * Lock / Unlock user account
   */
  async updateUserStatus(id, active) {
    return await FetchUtil.put(`/admin/users/${id}/status?active=${active}`);
  },

  /**
   * Change user role
   */
  async updateUserRole(id, roleName) {
    return await FetchUtil.put(`/admin/users/${id}/role`, { roleName });
  },

  /**
   * Get all reviews with pagination & rating filter
   */
  async getReviews({ rating = '', page = 0, size = 10 } = {}) {
    const params = new URLSearchParams();
    if (rating) params.append('rating', rating);
    params.append('page', page);
    params.append('size', size);
    return await FetchUtil.get(`/admin/reviews?${params.toString()}`);
  },

  /**
   * Delete a review by ID
   */
  async deleteReview(id) {
    return await FetchUtil.delete(`/admin/reviews/${id}`);
  }
};

window.AdminAPI = AdminAPI;
