/**
 * LaptopPro - Shopping Cart Page Logic
 */

document.addEventListener('DOMContentLoaded', () => {
  renderCart();

  window.addEventListener('cart:updated', () => {
    renderCart();
  });

  const btnCheckout = document.getElementById('btn-go-to-checkout');
  if (btnCheckout) {
    btnCheckout.addEventListener('click', () => {
      const cart = CartService.getCart();
      if (!cart || cart.length === 0) {
        Toast.warning('Giỏ hàng của bạn đang trống!');
        return;
      }
      window.location.href = '/pages/checkout.html';
    });
  }
});

function renderCart() {
  const cart = CartService.getCart();
  const emptyState = document.getElementById('empty-cart-state');
  const cartLayout = document.getElementById('cart-content-layout');
  const itemsContainer = document.getElementById('cart-items-container');

  if (!emptyState || !cartLayout || !itemsContainer) return;

  if (cart.length === 0) {
    emptyState.classList.remove('hidden');
    emptyState.classList.add('flex');
    cartLayout.classList.add('hidden');
    return;
  }

  emptyState.classList.add('hidden');
  emptyState.classList.remove('flex');
  cartLayout.classList.remove('hidden');

  // Render items
  itemsContainer.innerHTML = cart.map(item => {
    const itemTotal = (item.price || 0) * (item.quantity || 1);
    return `
      <div class="bg-surface-container-lowest rounded-2xl p-4 sm:p-5 border border-subtle ambient-shadow flex flex-col sm:flex-row gap-5 items-start sm:items-center relative group">
        
        <!-- Image -->
        <div class="w-24 h-24 sm:w-28 sm:h-28 rounded-xl bg-surface-light flex-shrink-0 flex items-center justify-center p-2 cursor-pointer" onclick="window.location.href='/pages/product-detail.html?id=${item.id}'">
          <img 
            src="${FormatUtil.escapeHtml(item.imageUrl)}" 
            alt="${FormatUtil.escapeHtml(item.name)}" 
            class="object-contain w-full h-full mix-blend-multiply transition-transform group-hover:scale-105"
            onerror="this.src='${CONFIG.DEFAULT_PLACEHOLDER_IMAGE}'"
          >
        </div>

        <!-- Info -->
        <div class="flex-grow flex flex-col justify-between w-full">
          <div>
            <span class="text-[10px] font-bold text-outline uppercase tracking-wider block mb-0.5">${FormatUtil.escapeHtml(item.brandName || 'LAPTOP')}</span>
            <a href="/pages/product-detail.html?id=${item.id}" class="font-bold text-sm sm:text-base text-on-surface hover:text-electric-blue transition-colors line-clamp-1">
              ${FormatUtil.escapeHtml(item.name)}
            </a>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-3 mt-4">
            <div>
              <span class="text-xs text-outline block sm:hidden">Đơn giá:</span>
              <span class="font-bold text-sm sm:text-base text-electric-blue font-['Outfit']">${FormatUtil.formatVND(item.price)}</span>
            </div>

            <!-- Qty controls -->
            <div class="flex items-center border border-subtle rounded-xl h-9 bg-surface-container-low px-1">
              <button 
                onclick="CartService.updateQuantity(${item.id}, ${item.quantity - 1})"
                class="w-7 h-7 flex items-center justify-center text-outline hover:text-electric-blue font-bold text-sm transition-colors"
                title="Giảm"
              >-</button>
              <span class="w-8 text-center font-bold text-xs">${item.quantity}</span>
              <button 
                onclick="CartService.updateQuantity(${item.id}, ${item.quantity + 1})"
                class="w-7 h-7 flex items-center justify-center text-outline hover:text-electric-blue font-bold text-sm transition-colors"
                title="Tăng"
              >+</button>
            </div>

            <div class="text-right">
              <span class="text-[10px] text-outline block">Thành tiền:</span>
              <span class="font-bold text-sm sm:text-base text-on-surface font-['Outfit']">${FormatUtil.formatVND(itemTotal)}</span>
            </div>
          </div>
        </div>

        <!-- Remove Button -->
        <button 
          onclick="CartService.removeFromCart(${item.id})"
          class="absolute top-3 right-3 text-outline hover:text-error p-1.5 rounded-full hover:bg-error-container/40 transition-colors"
          title="Xóa khỏi giỏ"
        >
          <span class="material-symbols-outlined text-lg">delete</span>
        </button>

      </div>
    `;
  }).join('');

  // Update Summary Box
  const count = CartService.getCartCount();
  const total = CartService.getCartTotal();

  const countEl = document.getElementById('cart-summary-item-count');
  if (countEl) countEl.textContent = `Tạm tính (${count} sản phẩm)`;

  const subtotalEl = document.getElementById('cart-summary-subtotal');
  if (subtotalEl) subtotalEl.textContent = FormatUtil.formatVND(total);

  const totalEl = document.getElementById('cart-summary-total');
  if (totalEl) totalEl.textContent = FormatUtil.formatVND(total);
}
