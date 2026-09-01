/**
 * LaptopPro - Admin API Module
 */
const AdminAPI = {
  /**
   * Get overall dashboard statistics (totalOrders, totalRevenue, totalUsers, totalProducts)
   */
  async getDashboardStats() {
    return await FetchUtil.get('/admin/statistics');
  }
};

window.AdminAPI = AdminAPI;
