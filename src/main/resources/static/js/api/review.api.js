/**
 * LaptopPro - Review API Module
 */
const ReviewAPI = {
  /**
   * Get reviews for a specific product
   * @param {number|string} productId
   */
  async getReviewsByProduct(productId) {
    return await FetchUtil.get(`/reviews/product/${productId}`);
  },

  /**
   * Create a new review (Authenticated)
   * @param {object} reviewData - { productId, rating, comment }
   */
  async createReview(reviewData) {
    return await FetchUtil.post('/reviews', reviewData);
  }
};

window.ReviewAPI = ReviewAPI;
