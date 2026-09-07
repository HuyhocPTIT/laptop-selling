/**
 * LaptopPro - Brand API Module
 */
const BrandAPI = {
  async getAllBrands() {
    return await FetchUtil.get('/brands');
  },

  async getBrandsWithCount() {
    return await FetchUtil.get('/brands/with-count');
  },

  async getBrandById(id) {
    return await FetchUtil.get(`/brands/${id}`);
  },

  async createBrand(brandData) {
    return await FetchUtil.post('/brands', brandData);
  },

  async updateBrand(id, brandData) {
    return await FetchUtil.put(`/brands/${id}`, brandData);
  },

  async deleteBrand(id) {
    return await FetchUtil.delete(`/brands/${id}`);
  }
};

window.BrandAPI = BrandAPI;
