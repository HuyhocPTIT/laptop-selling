/**
 * LaptopPro - Payment API Module (VNPay Integration)
 */
const PaymentAPI = {
  /**
   * Generate VNPay payment gateway redirect URL
   * @param {number|string} orderId
   */
  async createVnpayUrl(orderId) {
    return await FetchUtil.get(`/payment/create-vnpay-url/${orderId}`);
  },

  /**
   * Verify VNPay return params
   * @param {object} paramsMap - query params from VNPay callback
   */
  async verifyVnpayReturn(paramsMap) {
    const query = new URLSearchParams(paramsMap).toString();
    return await FetchUtil.get(`/payment/vnpay-return?${query}`);
  }
};

window.PaymentAPI = PaymentAPI;
