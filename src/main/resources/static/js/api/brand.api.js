/**
 * LaptopPro - Brand API Module
 */
const BrandAPI = {
  async getAllBrands() {
    return await FetchUtil.get('/brands');
  },

  async createBrand(brandData) {
    return await FetchUtil.post('/brands', brandData);
  }
};

window.BrandAPI = BrandAPI;
