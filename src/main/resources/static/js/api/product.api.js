/**
 * HuyCom - Product API Module
 */
const ProductAPI = {
  /**
   * Filter and paginate products
   * @param {object} params - { name, categoryId, brandId, minPrice, maxPrice, page, size }
   */
  async getProducts(params = {}) {
    const query = new URLSearchParams();
    if (params.name) query.append('name', params.name);
    if (params.categoryId) query.append('categoryId', params.categoryId);
    if (params.brandId) query.append('brandId', params.brandId);
    if (params.minPrice !== undefined && params.minPrice !== null && params.minPrice !== '') query.append('minPrice', params.minPrice);
    if (params.maxPrice !== undefined && params.maxPrice !== null && params.maxPrice !== '') query.append('maxPrice', params.maxPrice);
    if (params.inStock !== undefined && params.inStock !== null) query.append('inStock', params.inStock);
    if (params.sortBy) query.append('sortBy', params.sortBy);
    if (params.page !== undefined) query.append('page', params.page);
    if (params.size !== undefined) query.append('size', params.size);

    const queryString = query.toString();
    const endpoint = `/products${queryString ? '?' + queryString : ''}`;
    return await FetchUtil.get(endpoint);
  },

  /**
   * Get product details by ID
   * @param {number|string} id
   */
  async getProductById(id) {
    return await FetchUtil.get(`/products/${id}`);
  },

  /**
   * Create new product (Admin)
   */
  async createProduct(productData) {
    return await FetchUtil.post('/products', productData);
  },

  /**
   * Update existing product (Admin)
   */
  async updateProduct(id, productData) {
    return await FetchUtil.put(`/products/${id}`, productData);
  },

  /**
   * Delete product (Admin)
   */
  async deleteProduct(id) {
    return await FetchUtil.delete(`/products/${id}`);
  }
};

window.ProductAPI = ProductAPI;
