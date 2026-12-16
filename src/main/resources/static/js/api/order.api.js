/**
 * HuyCom - Order API Module
 */
const OrderAPI = {
  /**
   * Create an order (Checkout)
   * @param {object} orderData - { shippingAddress, phoneNumber, items: [{ productId, quantity }] }
   */
  async checkout(orderData) {
    return await FetchUtil.post('/orders/checkout', orderData);
  },

  /**
   * Get orders of the currently logged in customer
   */
  async getMyOrders() {
    return await FetchUtil.get('/orders/my-orders');
  },

  /**
   * Get order details by ID
   * @param {number|string} id
   */
  async getOrderById(id) {
    return await FetchUtil.get(`/orders/${id}`);
  },

  /**
   * Cancel an order (Customer)
   * @param {number|string} id
   * @param {string} [cancelReason]
   */
  async cancelOrder(id, cancelReason) {
    const body = cancelReason ? { cancelReason } : {};
    return await FetchUtil.put(`/orders/${id}/cancel`, body);
  },

  /**
   * Update order status (Admin)
   */
  async updateOrderStatus(id, status) {
    return await FetchUtil.put(`/orders/${id}/status?status=${encodeURIComponent(status)}`);
  },

  /**
   * Get paginated & filtered orders (Admin)
   */
  async getAdminOrders({ keyword = '', status = '', page = 0, size = 10 } = {}) {
    const params = new URLSearchParams();
    if (keyword) params.append('keyword', keyword);
    if (status && status !== 'ALL') params.append('status', status);
    params.append('page', page);
    params.append('size', size);
    return await FetchUtil.get(`/orders/admin?${params.toString()}`);
  },

  /**
   * Get all orders (Admin legacy)
   */
  async getAllOrders() {
    return await FetchUtil.get('/orders/admin/all');
  }
};

window.OrderAPI = OrderAPI;
