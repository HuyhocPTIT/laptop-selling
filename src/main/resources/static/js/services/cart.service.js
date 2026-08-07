/**
 * ============================================================
 * CART SERVICE
 * Quản lý giỏ hàng bằng localStorage
 * (Backend chưa có Cart API — MOCK)
 * ============================================================
 */

const CART_KEY = 'ls_cart';

/**
 * @typedef {Object} CartItem
 * @property {number} productId
 * @property {string} name
 * @property {number} price
 * @property {string} thumbnailUrl
 * @property {string} brandName
 * @property {number} quantity
 * @property {number} stock
 */

export const cartService = {
  /**
   * Lấy toàn bộ giỏ hàng
   * @returns {CartItem[]}
   */
  getCart() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  },

  /**
   * Lưu giỏ hàng
   * @param {CartItem[]} items
   */
  saveCart(items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    // Dispatch custom event để các components lắng nghe
    window.dispatchEvent(new CustomEvent('cart:updated', { detail: { items } }));
  },

  /**
   * Thêm sản phẩm vào giỏ
   * @param {CartItem} item
   * @returns {{success: boolean, message: string}}
   */
  addItem(item) {
    const cart = this.getCart();
    const existingIndex = cart.findIndex(i => i.productId === item.productId);

    if (existingIndex >= 0) {
      const newQty = cart[existingIndex].quantity + item.quantity;
      if (newQty > item.stock) {
        return {
          success: false,
          message: `Sản phẩm "${item.name}" chỉ còn ${item.stock} trong kho.`,
        };
      }
      cart[existingIndex].quantity = newQty;
    } else {
      if (item.quantity > item.stock) {
        return {
          success: false,
          message: `Sản phẩm "${item.name}" chỉ còn ${item.stock} trong kho.`,
        };
      }
      cart.push({ ...item });
    }

    this.saveCart(cart);
    return { success: true, message: 'Đã thêm vào giỏ hàng!' };
  },

  /**
   * Cập nhật số lượng sản phẩm
   * @param {number} productId
   * @param {number} quantity
   */
  updateQuantity(productId, quantity) {
    const cart = this.getCart();
    const index = cart.findIndex(i => i.productId === productId);

    if (index < 0) return;

    if (quantity <= 0) {
      this.removeItem(productId);
      return;
    }

    cart[index].quantity = Math.min(quantity, cart[index].stock);
    this.saveCart(cart);
  },

  /**
   * Xóa sản phẩm khỏi giỏ
   * @param {number} productId
   */
  removeItem(productId) {
    const cart = this.getCart().filter(i => i.productId !== productId);
    this.saveCart(cart);
  },

  /**
   * Xóa toàn bộ giỏ hàng
   */
  clearCart() {
    this.saveCart([]);
  },

  /**
   * Đếm tổng số lượng sản phẩm trong giỏ
   * @returns {number}
   */
  getTotalCount() {
    return this.getCart().reduce((sum, item) => sum + item.quantity, 0);
  },

  /**
   * Tính tổng tiền giỏ hàng
   * @returns {number}
   */
  getTotalAmount() {
    return this.getCart().reduce((sum, item) => sum + item.price * item.quantity, 0);
  },

  /**
   * Kiểm tra giỏ có trống không
   * @returns {boolean}
   */
  isEmpty() {
    return this.getCart().length === 0;
  },

  /**
   * Lấy số lượng item trong giỏ theo productId
   * @param {number} productId
   * @returns {number}
   */
  getItemQuantity(productId) {
    const item = this.getCart().find(i => i.productId === productId);
    return item?.quantity || 0;
  },

  /**
   * Convert giỏ hàng sang OrderRequestDTO format cho API
   * @param {string} shippingAddress
   * @param {string} phoneNumber
   * @returns {Object}
   */
  toOrderRequest(shippingAddress, phoneNumber) {
    const cart = this.getCart();
    return {
      shippingAddress,
      phoneNumber,
      items: cart.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
      })),
    };
  },
};
