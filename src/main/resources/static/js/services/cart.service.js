/**
 * LaptopPro - Shopping Cart Service
 */
const CartService = {
  getCart() {
    const cartStr = localStorage.getItem(CONFIG.STORAGE_KEYS.CART);
    if (!cartStr) return [];
    try {
      return JSON.parse(cartStr);
    } catch {
      return [];
    }
  },

  saveCart(cart) {
    localStorage.setItem(CONFIG.STORAGE_KEYS.CART, JSON.stringify(cart));
    this.updateCartBadge();
    window.dispatchEvent(new CustomEvent('cart:updated', { detail: { cart } }));
  },

  /**
   * Add a product to cart
   * @param {object} product - { id, name, price, imageUrl, brand, stock }
   * @param {number} quantity - defaults to 1
   */
  addToCart(product, quantity = 1) {
    if (!product || !product.id) {
      if (window.Toast) window.Toast.error('Thông tin sản phẩm không hợp lệ');
      return;
    }

    const cart = this.getCart();
    const existingIndex = cart.findIndex(item => item.id === product.id);

    if (existingIndex > -1) {
      cart[existingIndex].quantity += quantity;
    } else {
      cart.push({
        id: product.id,
        name: product.name,
        price: Number(product.price !== undefined && product.price !== null ? product.price : product.basePrice) || 0,
        imageUrl: product.imageUrl || product.thumbnailUrl || CONFIG.DEFAULT_PLACEHOLDER_IMAGE,
        brandName: product.brandName || (product.brand ? product.brand.name : ''),
        categoryName: product.categoryName || (product.category ? product.category.name : ''),
        quantity: quantity
      });
    }

    this.saveCart(cart);

    if (window.Toast) {
      window.Toast.success(`Đã thêm "${product.name}" vào giỏ hàng!`);
    }
  },

  updateQuantity(productId, quantity) {
    let cart = this.getCart();
    if (quantity <= 0) {
      cart = cart.filter(item => item.id !== productId);
    } else {
      const item = cart.find(item => item.id === productId);
      if (item) {
        item.quantity = quantity;
      }
    }
    this.saveCart(cart);
  },

  removeFromCart(productId) {
    const cart = this.getCart().filter(item => item.id !== productId);
    this.saveCart(cart);
    if (window.Toast) {
      window.Toast.info('Đã xóa sản phẩm khỏi giỏ hàng');
    }
  },

  clearCart() {
    this.saveCart([]);
  },

  getCartCount() {
    const cart = this.getCart();
    return cart.reduce((total, item) => total + (item.quantity || 0), 0);
  },

  getCartTotal() {
    const cart = this.getCart();
    return cart.reduce((total, item) => total + ((item.price || 0) * (item.quantity || 0)), 0);
  },

  updateCartBadge() {
    const badges = document.querySelectorAll('.cart-badge');
    const count = this.getCartCount();
    badges.forEach(badge => {
      badge.textContent = count;
      if (count > 0) {
        badge.classList.remove('hidden');
      } else {
        badge.classList.add('hidden');
      }
    });
  }
};

window.CartService = CartService;
document.addEventListener('DOMContentLoaded', () => {
  CartService.updateCartBadge();
});
