/**
 * HuyCom - Auth API Module
 */
const AuthAPI = {
  async register(data) {
    return await FetchUtil.post('/auth/register', data);
  },

  async login(data) {
    return await FetchUtil.post('/auth/login', data);
  },

  async getCurrentUser() {
    return await FetchUtil.get('/users/me');
  },

  async updateProfile(data) {
    return await FetchUtil.put('/users/me', data);
  },

  async changePassword(data) {
    return await FetchUtil.post('/auth/change-password', data);
  },

  async forgotPassword(email) {
    return await FetchUtil.post('/auth/forgot-password', { email });
  },

  async resetPassword(data) {
    return await FetchUtil.post('/auth/reset-password', data);
  }
};

window.AuthAPI = AuthAPI;
