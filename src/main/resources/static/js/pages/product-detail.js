/**
 * LaptopPro - Product Detail Page Logic
 */

let currentProduct = null;
let currentQuantity = 1;
let selectedRating = 5;

document.addEventListener('DOMContentLoaded', () => {
  const params = FormatUtil.getQueryParams();
  const productId = params.get('id');

  if (!productId) {
    if (window.Toast) window.Toast.error('Không tìm thấy mã sản phẩm');
    window.location.href = '/pages/products.html';
    return;
  }

  initTabs();
  initQuantityControls();
  initPurchaseActions();
  initReviewRatingPicker();
  initReviewForm();
  
  loadProductDetails(productId);
  loadProductReviews(productId);
});

/**
 * Fetch and display product data
 */
async function loadProductDetails(id) {
  try {
    const product = await ProductAPI.getProductById(id);
    if (product) {
      currentProduct = product;
      renderProduct(product);
      return;
    }
    throw new Error('Sản phẩm không tồn tại');
  } catch (error) {
    console.warn('Could not load product from API, using demo fallback:', error);
    renderDemoDetail(id);
  }
}

function renderProduct(p) {
  currentProduct = p;
  const brand = p.brandName || (p.brand ? p.brand.name : 'LAPTOP PRO');
  const price = Number(p.basePrice !== undefined && p.basePrice !== null ? p.basePrice : p.price) || 0;
  const image = p.thumbnailUrl || p.imageUrl || CONFIG.DEFAULT_PLACEHOLDER_IMAGE;

  // Breadcrumbs & Title
  document.title = `${p.name} - LaptopPro`;
  const bcTitle = document.getElementById('breadcrumb-title');
  if (bcTitle) bcTitle.textContent = p.name;
  
  const bcCat = document.getElementById('breadcrumb-category');
  if (bcCat) bcCat.textContent = p.categoryName || brand;

  // Header tags
  const brandTag = document.getElementById('product-brand-tag');
  if (brandTag) brandTag.textContent = brand;

  const skuEl = document.getElementById('product-sku');
  if (skuEl) skuEl.textContent = `MÃ SP: LP-${p.id}`;

  const nameEl = document.getElementById('product-name');
  if (nameEl) nameEl.textContent = p.name;

  const shortDesc = document.getElementById('product-short-desc');
  if (shortDesc) shortDesc.textContent = p.description || 'Sản phẩm cao cấp hiệu năng đỉnh cao, thiết kế tối giản, tản nhiệt buồng hơi vượt trội và màn hình chuẩn màu chuyên nghiệp.';

  // Image & Gallery
  const mainImg = document.getElementById('main-product-image');
  if (mainImg) {
    mainImg.src = image;
    mainImg.onerror = () => { mainImg.src = CONFIG.DEFAULT_PLACEHOLDER_IMAGE; };
  }

  const thumb1 = document.getElementById('thumb-1');
  if (thumb1) thumb1.src = image;

  // Price
  const priceEl = document.getElementById('product-price');
  if (priceEl) priceEl.textContent = FormatUtil.formatVND(price);

  const origPriceEl = document.getElementById('product-original-price');
  if (origPriceEl) origPriceEl.textContent = FormatUtil.formatVND(price * 1.1);

  // Stock badge
  const stockBadge = document.getElementById('stock-badge');
  if (stockBadge) {
    if (p.stockQuantity !== undefined && p.stockQuantity <= 0) {
      stockBadge.className = 'px-3 py-1 rounded-full text-xs font-bold bg-red-500/10 text-red-600 border border-red-500/20';
      stockBadge.textContent = 'Hết hàng tạm thời';
    } else {
      stockBadge.className = 'px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-600 border border-emerald-500/20';
      stockBadge.textContent = 'Còn hàng sẵn sàng giao';
    }
  }

  // Highlight Specs
  const spec = p.productSpec || {};
  setElText('spec-cpu', spec.cpu || 'Intel Core / AMD Ryzen thế hệ mới');
  setElText('spec-gpu', spec.gpu || 'NVIDIA GeForce RTX 40 Series');
  setElText('spec-ram', spec.ram ? `${spec.ram} GB High-Speed` : '16 GB DDR5');
  setElText('spec-ssd', spec.ssd ? (spec.ssd >= 1000 ? `${spec.ssd/1000} TB PCIe 4.0` : `${spec.ssd} GB PCIe 4.0`) : '512 GB NVMe SSD');
  setElText('spec-screen', spec.screenSize || '15.6" 2.5K 165Hz 100% DCI-P3 Anti-Glare');

  // Tab 1: Full Description
  const fullDesc = document.getElementById('full-description-text');
  if (fullDesc) {
    fullDesc.innerHTML = `
      <p class="text-base leading-relaxed text-on-surface">
        ${FormatUtil.escapeHtml(p.description || 'Trải nghiệm đỉnh cao công nghệ cùng chiếc laptop chuẩn Pro.')}
      </p>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 p-6 rounded-2xl bg-surface-container-low border border-subtle">
        <div class="flex items-start gap-3">
          <span class="material-symbols-outlined text-electric-blue text-2xl">bolt</span>
          <div>
            <h4 class="font-bold text-sm text-on-surface mb-1">Hiệu năng siêu tốc</h4>
            <p class="text-xs text-outline-variant">Tối ưu hoàn hảo cho cả tác vụ nặng, chơi game 4K và biên tập video đa luồng.</p>
          </div>
        </div>
        <div class="flex items-start gap-3">
          <span class="material-symbols-outlined text-neon-purple text-2xl">display_settings</span>
          <div>
            <h4 class="font-bold text-sm text-on-surface mb-1">Màn hình chuẩn màu điện ảnh</h4>
            <p class="text-xs text-outline-variant">Độ chuẩn màu xuất sắc, tần số quét cao mang đến trải nghiệm thị giác mượt mà.</p>
          </div>
        </div>
      </div>
    `;
  }

  // Tab 2: Full Specs Table
  const tableBody = document.getElementById('full-specs-table-body');
  if (tableBody) {
    tableBody.innerHTML = `
      <tr class="bg-surface-container-low"><td class="p-3 font-semibold text-outline w-1/3">Thương hiệu</td><td class="p-3 font-bold">${FormatUtil.escapeHtml(brand)}</td></tr>
      <tr><td class="p-3 font-semibold text-outline">Vi xử lý (CPU)</td><td class="p-3">${FormatUtil.escapeHtml(spec.cpu || 'Intel Core / AMD Ryzen')}</td></tr>
      <tr class="bg-surface-container-low"><td class="p-3 font-semibold text-outline">Card đồ họa (GPU)</td><td class="p-3">${FormatUtil.escapeHtml(spec.gpu || 'NVIDIA RTX Series')}</td></tr>
      <tr><td class="p-3 font-semibold text-outline">RAM</td><td class="p-3">${spec.ram ? spec.ram + ' GB DDR5' : '16 GB'}</td></tr>
      <tr class="bg-surface-container-low"><td class="p-3 font-semibold text-outline">Ổ cứng SSD</td><td class="p-3">${spec.ssd ? (spec.ssd >= 1000 ? spec.ssd/1000 + ' TB' : spec.ssd + ' GB') : '512 GB'}</td></tr>
      <tr><td class="p-3 font-semibold text-outline">Màn hình</td><td class="p-3">${FormatUtil.escapeHtml(spec.screenSize || '15.6 inch IPS 100% sRGB')}</td></tr>
      <tr class="bg-surface-container-low"><td class="p-3 font-semibold text-outline">Dung lượng Pin</td><td class="p-3">${FormatUtil.escapeHtml(spec.battery || '4-Cell 80Whr')}</td></tr>
      <tr><td class="p-3 font-semibold text-outline">Trọng lượng</td><td class="p-3">${spec.weight ? spec.weight + ' kg' : '1.8 kg'}</td></tr>
      <tr class="bg-surface-container-low"><td class="p-3 font-semibold text-outline">Tình trạng máy</td><td class="p-3 text-emerald-600 font-bold">Mới 100% Nguyên Seal</td></tr>
    `;
  }
}

function setElText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

/**
 * Quantity controls
 */
function initQuantityControls() {
  const btnMinus = document.getElementById('btn-qty-minus');
  const btnPlus = document.getElementById('btn-qty-plus');
  const display = document.getElementById('qty-display');

  if (btnMinus && btnPlus && display) {
    btnMinus.addEventListener('click', () => {
      if (currentQuantity > 1) {
        currentQuantity--;
        display.textContent = currentQuantity;
      }
    });

    btnPlus.addEventListener('click', () => {
      currentQuantity++;
      display.textContent = currentQuantity;
    });
  }
}

/**
 * Add to cart and Buy now buttons
 */
function initPurchaseActions() {
  const btnAdd = document.getElementById('btn-add-to-cart');
  const btnBuy = document.getElementById('btn-buy-now');

  if (btnAdd) {
    btnAdd.addEventListener('click', () => {
      if (!currentProduct) return;
      CartService.addToCart(currentProduct, currentQuantity);
    });
  }

  if (btnBuy) {
    btnBuy.addEventListener('click', () => {
      if (!currentProduct) return;
      CartService.addToCart(currentProduct, currentQuantity);
      window.location.href = '/pages/checkout.html';
    });
  }
}

/**
 * Tab switching logic
 */
function initTabs() {
  const tabs = [
    { btn: 'tab-btn-desc', pane: 'tab-content-desc' },
    { btn: 'tab-btn-specs', pane: 'tab-content-specs' },
    { btn: 'tab-btn-reviews', pane: 'tab-content-reviews' }
  ];

  tabs.forEach(t => {
    const btn = document.getElementById(t.btn);
    if (!btn) return;

    btn.addEventListener('click', () => {
      tabs.forEach(item => {
        const b = document.getElementById(item.btn);
        const p = document.getElementById(item.pane);
        if (b && p) {
          b.className = 'tab-btn pb-3 border-b-2 border-transparent text-outline hover:text-on-surface font-bold text-base font-[\'Outfit\'] transition-all';
          p.classList.add('hidden');
        }
      });

      btn.className = 'tab-btn pb-3 border-b-2 border-electric-blue text-electric-blue font-bold text-base font-[\'Outfit\'] transition-all';
      const activePane = document.getElementById(t.pane);
      if (activePane) activePane.classList.remove('hidden');
    });
  });
}

/**
 * Review Star Picker
 */
function initReviewRatingPicker() {
  const starsContainer = document.getElementById('rating-stars-picker');
  if (!starsContainer) return;

  const stars = starsContainer.querySelectorAll('.star');
  stars.forEach(star => {
    star.addEventListener('click', () => {
      selectedRating = Number(star.getAttribute('data-rating'));
      updateStarDisplay(stars, selectedRating);
    });
  });
}

function updateStarDisplay(stars, rating) {
  stars.forEach(s => {
    const r = Number(s.getAttribute('data-rating'));
    if (r <= rating) {
      s.classList.add('fill', 'text-amber-400');
      s.classList.remove('text-outline-variant');
    } else {
      s.classList.remove('fill', 'text-amber-400');
      s.classList.add('text-outline-variant');
    }
  });
}

/**
 * Review Form Submission
 */
function initReviewForm() {
  const form = document.getElementById('form-submit-review');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (!AuthService.isAuthenticated()) {
      Toast.warning('Vui lòng đăng nhập để gửi đánh giá sản phẩm');
      setTimeout(() => { window.location.href = '/pages/login.html'; }, 1500);
      return;
    }

    const comment = document.getElementById('review-comment').value.trim();
    if (!comment) {
      Toast.error('Vui lòng nhập nhận xét của bạn');
      return;
    }

    try {
      await ReviewAPI.createReview({
        productId: currentProduct.id,
        rating: selectedRating,
        comment: comment
      });

      Toast.success('Cảm ơn bạn đã gửi đánh giá!');
      document.getElementById('review-comment').value = '';
      loadProductReviews(currentProduct.id);
    } catch (err) {
      Toast.error(err.message || 'Không thể gửi đánh giá');
    }
  });
}

/**
 * Load Reviews from API
 */
async function loadProductReviews(productId) {
  const container = document.getElementById('reviews-list-container');
  const countBadge = document.getElementById('reviews-count-badge');
  if (!container) return;

  try {
    const reviews = await ReviewAPI.getReviewsByProduct(productId);
    const list = Array.isArray(reviews) ? reviews : [];

    if (countBadge) countBadge.textContent = list.length;

    if (list.length === 0) {
      container.innerHTML = `
        <div class="p-8 text-center bg-surface-container-low rounded-2xl border border-subtle">
          <span class="material-symbols-outlined text-4xl text-outline mb-2">rate_review</span>
          <p class="text-sm font-semibold">Chưa có đánh giá nào cho sản phẩm này.</p>
          <p class="text-xs text-outline mt-1">Hãy là người đầu tiên trải nghiệm và chia sẻ nhận xét nhé!</p>
        </div>
      `;
      return;
    }

    container.innerHTML = list.map(r => `
      <div class="p-4 rounded-xl bg-surface-container-lowest border border-subtle flex flex-col gap-2">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2">
            <div class="w-8 h-8 rounded-full bg-electric-blue/20 text-electric-blue font-bold text-xs flex items-center justify-center">
              ${FormatUtil.escapeHtml((r.username || 'U').charAt(0).toUpperCase())}
            </div>
            <div>
              <p class="text-xs font-bold text-on-surface">${FormatUtil.escapeHtml(r.username || 'Khách hàng')}</p>
              <p class="text-[10px] text-outline">${FormatUtil.formatDate(r.createdAt || new Date())}</p>
            </div>
          </div>
          
          <div class="flex items-center text-amber-400 text-xs">
            ${Array.from({ length: 5 }, (_, i) => `
              <span class="material-symbols-outlined text-sm ${i < (r.rating || 5) ? 'fill' : 'text-outline-variant'}">star</span>
            `).join('')}
          </div>
        </div>

        <p class="text-xs sm:text-sm text-on-surface-variant leading-relaxed">
          ${FormatUtil.escapeHtml(r.comment)}
        </p>
      </div>
    `).join('');
  } catch (err) {
    container.innerHTML = `
      <div class="p-4 text-center text-xs text-outline">
        Chưa có đánh giá.
      </div>
    `;
  }
}

/**
 * Fallback demo product detail
 */
function renderDemoDetail(id) {
  const demo = {
    id: id,
    name: 'ASUS ROG Zephyrus G14 OLED Gaming Laptop (2026)',
    brandName: 'ASUS ROG',
    categoryName: 'Laptop Gaming',
    basePrice: 49990000,
    stockQuantity: 10,
    thumbnailUrl: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=800&q=80',
    description: 'Cỗ máy chơi game mỏng nhẹ và mạnh mẽ hàng đầu thế giới với màn hình ROG Nebula OLED 3K 120Hz, vi xử lý AMD Ryzen 9 8945HS và card đồ họa NVIDIA RTX 4070.',
    productSpec: {
      cpu: 'AMD Ryzen 9 8945HS (8 Cores, 16 Threads, up to 5.2GHz)',
      gpu: 'NVIDIA GeForce RTX 4070 8GB GDDR6 (TGP 90W)',
      ram: 32,
      ssd: 1000,
      screenSize: '14.0" 3K (2880 x 1800) OLED 120Hz 0.2ms 100% DCI-P3',
      battery: '73WHrs, 4S1P, 4-cell Li-ion',
      weight: 1.5
    }
  };

  renderProduct(demo);
}
