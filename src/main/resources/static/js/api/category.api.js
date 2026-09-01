/**
 * LaptopPro - Category API Module
 */
const CategoryAPI = {
  async getAllCategories() {
    return await FetchUtil.get('/categories');
  },

  async createCategory(categoryData) {
    return await FetchUtil.post('/categories', categoryData);
  }
};

window.CategoryAPI = CategoryAPI;
