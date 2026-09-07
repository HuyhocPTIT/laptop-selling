/**
 * LaptopPro - Category API Module
 */
const CategoryAPI = {
  async getAllCategories() {
    return await FetchUtil.get('/categories');
  },

  async getCategoriesWithCount() {
    return await FetchUtil.get('/categories/with-count');
  },

  async getCategoryById(id) {
    return await FetchUtil.get(`/categories/${id}`);
  },

  async createCategory(categoryData) {
    return await FetchUtil.post('/categories', categoryData);
  },

  async updateCategory(id, categoryData) {
    return await FetchUtil.put(`/categories/${id}`, categoryData);
  },

  async deleteCategory(id) {
    return await FetchUtil.delete(`/categories/${id}`);
  }
};

window.CategoryAPI = CategoryAPI;
