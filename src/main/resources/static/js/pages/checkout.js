/**
 * HuyCom - Checkout Page Logic
 */

document.addEventListener('DOMContentLoaded', () => {
  // Check auth
  if (!AuthService.isAuthenticated()) {
    Toast.warning('Vui lòng đăng nhập để hoàn tất thanh toán đơn hàng');
    setTimeout(() => {
      window.location.href = '/pages/login.html?redirect=/pages/checkout.html';
    }, 1200);
    return;
  }

  // Check cart
  const cart = CartService.getCart();
  if (!cart || cart.length === 0) {
    Toast.warning('Giỏ hàng trống! Vui lòng chọn sản phẩm trước khi thanh toán');
    setTimeout(() => {
      window.location.href = '/pages/products.html';
    }, 1200);
    return;
  }

  prefillUserData();
  renderCheckoutSummary();
  initPaymentMethodSelector();
  initCheckoutForm();
});

/**
 * Pre-fill user profile info if available
 */
async function prefillUserData() {
  let user = AuthService.getUser();
  if (!user) {
    user = await AuthService.fetchCurrentUser();
  }

  if (user) {
    const fullNameInput = document.getElementById('customer-fullname');
    if (fullNameInput && user.fullName) fullNameInput.value = user.fullName;

    const phoneInput = document.getElementById('customer-phone');
    if (phoneInput && user.phone) phoneInput.value = user.phone;

    const emailInput = document.getElementById('customer-email');
    if (emailInput && user.email) emailInput.value = user.email;

    const addressInput = document.getElementById('customer-address');
    if (addressInput && user.address) addressInput.value = user.address;
  }
}

/**
 * Render items in Checkout summary box
 */
function renderCheckoutSummary() {
  const cart = CartService.getCart();
  const listContainer = document.getElementById('checkout-items-list');
  const countEl = document.getElementById('checkout-cart-count');
  const subtotalEl = document.getElementById('checkout-subtotal');
  const totalEl = document.getElementById('checkout-total');

  const count = CartService.getCartCount();
  const total = CartService.getCartTotal();

  if (countEl) countEl.textContent = `${count} sản phẩm`;
  if (subtotalEl) subtotalEl.textContent = FormatUtil.formatVND(total);
  if (totalEl) totalEl.textContent = FormatUtil.formatVND(total);

  if (!listContainer) return;

  listContainer.innerHTML = cart.map(item => `
    <div class="flex items-center gap-3 pt-3.5 first:pt-0">
      <div class="w-12 h-12 rounded-xl bg-lux-card border border-subtle flex items-center justify-center p-1.5 flex-shrink-0">
        <img 
          src="${FormatUtil.escapeHtml(item.imageUrl)}" 
          alt="${FormatUtil.escapeHtml(item.name)}" 
          class="w-full h-full object-contain rounded"
          onerror="this.src='${CONFIG.DEFAULT_PLACEHOLDER_IMAGE}'"
        >
      </div>
      <div class="flex-grow min-w-0">
        <p class="text-xs font-semibold text-lux-ink truncate">${FormatUtil.escapeHtml(item.name)}</p>
        <p class="text-[11px] font-mono text-lux-muted">SL: ${item.quantity}</p>
      </div>
      <div class="text-right flex-shrink-0">
        <p class="text-xs font-mono font-semibold text-lux-ink tabular-nums">${FormatUtil.formatVND((item.price || 0) * item.quantity)}</p>
      </div>
    </div>
  `).join('');
}

/**
 * Visual highlight for active payment method radio
 */
function initPaymentMethodSelector() {
  const radios = document.querySelectorAll('input[name="paymentMethod"]');
  radios.forEach(radio => {
    radio.addEventListener('change', () => {
      document.querySelectorAll('.payment-method-card').forEach(card => {
        card.classList.remove('border-2', 'border-lux-ink', 'bg-lux-studio/70');
        card.classList.add('border', 'border-subtle');
      });

      const parent = radio.closest('.payment-method-card');
      if (parent) {
        parent.classList.remove('border', 'border-subtle');
        parent.classList.add('border-2', 'border-lux-ink', 'bg-lux-studio/70');
      }
    });
  });
}

/**
 * Handle form submission
 */
function initCheckoutForm() {
  const form = document.getElementById('checkout-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const cart = CartService.getCart();
    if (!cart || cart.length === 0) {
      Toast.error('Giỏ hàng trống!');
      return;
    }

    const shippingAddress = document.getElementById('customer-address').value.trim();
    const phoneNumber = document.getElementById('customer-phone').value.trim();
    const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked')?.value || 'COD';

    if (!shippingAddress || !phoneNumber) {
      Toast.error('Vui lòng điền đầy đủ địa chỉ và số điện thoại nhận hàng');
      return;
    }

    const btnSubmit = document.getElementById('btn-submit-order');
    const btnText = document.getElementById('btn-submit-text');

    if (btnSubmit) btnSubmit.disabled = true;
    if (btnText) btnText.textContent = 'ĐANG XỬ LÝ ĐƠN HÀNG...';

    try {
      const orderPayload = {
        shippingAddress: shippingAddress,
        phoneNumber: phoneNumber,
        paymentMethod: paymentMethod,
        items: cart.map(item => ({
          productId: Number(item.id),
          quantity: Number(item.quantity)
        }))
      };

      const orderResponse = await OrderAPI.checkout(orderPayload);
      const orderId = orderResponse.id;

      if (paymentMethod === 'VNPAY') {
        Toast.info('Đang chuyển hướng tới cổng thanh toán VNPay...');
        try {
          const vnpayData = await PaymentAPI.createVnpayUrl(orderId);
          if (vnpayData && vnpayData.paymentUrl) {
            // Clear cart before redirecting
            CartService.clearCart();
            window.location.href = vnpayData.paymentUrl;
            return;
          }
        } catch (paymentErr) {
          console.error('VNPay error:', paymentErr);
          Toast.error('Không thể tạo liên kết VNPay, chuyển về kết quả đơn hàng');
          CartService.clearCart();
          window.location.href = `/pages/order-success.html?orderId=${orderId}`;
          return;
        }
      }

      // COD Payment
      CartService.clearCart();
      Toast.success('Đặt hàng thành công!');
      setTimeout(() => {
        window.location.href = `/pages/order-success.html?orderId=${orderId}`;
      }, 500);

    } catch (err) {
      Toast.error(err.message || 'Đặt hàng thất bại. Vui lòng thử lại.');
      if (btnSubmit) btnSubmit.disabled = false;
      if (btnText) btnText.textContent = 'ĐẶT HÀNG NGAY';
    }
  });
}
