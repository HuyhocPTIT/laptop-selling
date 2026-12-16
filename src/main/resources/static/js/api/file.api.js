/**
 * HuyCom - File Upload API Module
 */
const FileAPI = {
  /**
   * Upload an image/file to the server
   * @param {File} file - Browser File object
   * @returns {Promise<{success: boolean, message: string, fileUrl: string}>}
   */
  async uploadImage(file) {
    const formData = new FormData();
    formData.append('file', file);
    return await FetchUtil.upload('/files/upload', formData);
  },

  async deleteImage(fileUrl) {
    return await FetchUtil.delete(`/files?fileUrl=${encodeURIComponent(fileUrl)}`);
  }
};

window.FileAPI = FileAPI;
