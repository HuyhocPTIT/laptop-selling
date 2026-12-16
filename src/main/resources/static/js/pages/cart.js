/**
 * HuyCom - Shopping Cart Page Logic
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
      <div class="studio-card p-5 flex flex-col sm:flex-row gap-5 items-start sm:items-center relative group">
        
        <!-- Image -->
        <div class="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-lux-studio border border-subtle flex-shrink-0 flex items-center justify-center p-2.5 cursor-pointer" onclick="window.location.href='/pages/product-detail.html?id=${item.id}'">
          <img 
            src="${FormatUtil.escapeHtml(item.imageUrl)}" 
            alt="${FormatUtil.escapeHtml(item.name)}" 
            class="object-contain w-full h-full rounded-lg transition-transform duration-300 group-hover:scale-105"
            onerror="this.src='${CONFIG.DEFAULT_PLACEHOLDER_IMAGE}'"
          >
        </div>

        <!-- Info -->
        <div class="flex-grow flex flex-col justify-between w-full pr-8">
          <div>
            <span class="text-[10px] font-mono text-lux-muted uppercase tracking-[0.16em] block mb-1">${FormatUtil.escapeHtml(item.brandName || 'HUYCOM')}</span>
            <a href="/pages/product-detail.html?id=${item.id}" class="font-semibold text-sm sm:text-base text-lux-ink hover:text-lux-accent transition-colors line-clamp-1 cursor-pointer">
              ${FormatUtil.escapeHtml(item.name)}
            </a>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-4 mt-4">
            <div>
              <span class="text-[11px] text-lux-muted block sm:hidden">Đơn giá</span>
              <span class="font-mono font-medium text-sm text-lux-muted tabular-nums">${FormatUtil.formatVND(item.price)}</span>
            </div>

            <!-- Qty controls -->
            <div class="flex items-center border border-subtle rounded-full h-9 bg-lux-studio px-1.5">
              <button 
                type="button"
                onclick="CartService.updateQuantity(${item.id}, ${item.quantity - 1})"
                class="w-7 h-7 rounded-full flex items-center justify-center text-lux-muted hover:text-lux-ink font-semibold text-sm transition-colors cursor-pointer"
                title="Giảm"
              >−</button>
              <span class="w-8 text-center font-mono font-semibold text-xs tabular-nums">${item.quantity}</span>
              <button 
                type="button"
                onclick="CartService.updateQuantity(${item.id}, ${item.quantity + 1})"
                class="w-7 h-7 rounded-full flex items-center justify-center text-lux-muted hover:text-lux-ink font-semibold text-sm transition-colors cursor-pointer"
                title="Tăng"
              >+</button>
            </div>

            <div class="text-right">
              <span class="text-[10px] font-mono uppercase text-lux-muted block">Thành tiền</span>
              <span class="font-mono font-semibold text-sm sm:text-base text-lux-ink tabular-nums">${FormatUtil.formatVND(itemTotal)}</span>
            </div>
          </div>
        </div>

        <!-- Remove Button -->
        <button 
          type="button"
          onclick="CartService.removeFromCart(${item.id})"
          class="absolute top-4 right-4 text-lux-muted hover:text-error p-1.5 rounded-full hover:bg-red-500/10 transition-colors cursor-pointer"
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
