/**
 * HuyCom - Product Detail Page Logic
 */

let currentProduct = null;
let currentQuantity = 1;
let selectedRating = 5;
let loadedReviewsList = [];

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
  document.title = `${p.name} - HuyCom`;
  const bcTitle = document.getElementById('breadcrumb-title');
  if (bcTitle) bcTitle.textContent = p.name;
  
  const bcCat = document.getElementById('breadcrumb-category');
  if (bcCat) bcCat.textContent = p.categoryName || brand;

  // Header tags
  const brandTag = document.getElementById('product-brand-tag');
  if (brandTag) brandTag.textContent = brand;

  const skuEl = document.getElementById('product-sku');
  if (skuEl) skuEl.textContent = `MÃ SP: LP-${p.id}`;

  const ratingSummary = document.getElementById('product-rating-summary');
  const avgRatingEl = document.getElementById('product-avg-rating');
  const reviewCountEl = document.getElementById('product-review-count');
  if (ratingSummary && avgRatingEl && reviewCountEl) {
    const count = Number(p.reviewCount || 0);
    const avg = Number(p.averageRating || 0);
    if (count > 0) {
      avgRatingEl.textContent = avg.toFixed(1);
      reviewCountEl.textContent = `(${count} đánh giá)`;
      ratingSummary.classList.remove('hidden');
      ratingSummary.classList.add('inline-flex');
    } else {
      ratingSummary.classList.add('hidden');
      ratingSummary.classList.remove('inline-flex');
    }
  }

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
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 p-6 rounded-3xl bg-lux-studio border border-subtle">
        <div class="flex items-start gap-3">
          <span class="material-symbols-outlined text-lux-accent text-2xl">bolt</span>
          <div>
            <h4 class="font-semibold text-sm text-lux-ink mb-1">Hiệu năng thuần khiết</h4>
            <p class="text-xs text-lux-muted leading-relaxed">Tối ưu hoàn hảo cho tác vụ nặng, biên tập video đa luồng và xử lý đồ họa mượt mà.</p>
          </div>
        </div>
        <div class="flex items-start gap-3">
          <span class="material-symbols-outlined text-lux-accent text-2xl">display_settings</span>
          <div>
            <h4 class="font-semibold text-sm text-lux-ink mb-1">Màn hình chuẩn màu phòng thu</h4>
            <p class="text-xs text-lux-muted leading-relaxed">Độ chuẩn màu sắc xuất sắc, tần số quét cao mang đến trải nghiệm thị giác tinh tế.</p>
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
          b.className = 'tab-btn pb-3.5 border-b-2 border-transparent text-lux-muted hover:text-lux-ink font-semibold text-sm sm:text-base transition-colors cursor-pointer' + (item.btn === 'tab-btn-reviews' ? ' flex items-center gap-2' : '');
          p.classList.add('hidden');
        }
      });

      btn.className = 'tab-btn pb-3.5 border-b-2 border-lux-ink text-lux-ink font-semibold text-sm sm:text-base transition-colors cursor-pointer' + (t.btn === 'tab-btn-reviews' ? ' flex items-center gap-2' : '');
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
      await Promise.all([
        loadProductReviews(currentProduct.id),
        loadProductDetails(currentProduct.id)
      ]);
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
    loadedReviewsList = list;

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

    const currentUser = AuthService.getUser();
    const isAdmin = AuthService.isAdmin();

    container.innerHTML = list.map(r => {
      const canModify = currentUser && (currentUser.username === r.username || isAdmin);
      return `
      <div class="p-5 rounded-2xl bg-lux-card border border-subtle flex flex-col gap-2.5" id="review-card-${r.id}">
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2.5">
            <div class="w-8 h-8 rounded-full bg-lux-studio border border-subtle text-lux-ink font-mono font-semibold text-xs flex items-center justify-center">
              ${FormatUtil.escapeHtml((r.username || 'U').charAt(0).toUpperCase())}
            </div>
            <div>
              <p class="text-xs font-semibold text-lux-ink">${FormatUtil.escapeHtml(r.username || 'Khách hàng')}</p>
              <p class="text-[10px] font-mono text-lux-muted">${FormatUtil.formatDate(r.createdAt || new Date())}</p>
            </div>
          </div>
          
          <div class="flex items-center gap-3">
            <div class="flex items-center text-champagne-500 text-xs">
              ${Array.from({ length: 5 }, (_, i) => `
                <span class="material-symbols-outlined text-sm ${i < (r.rating || 5) ? 'fill' : 'text-outline-variant'}">star</span>
              `).join('')}
            </div>
            ${canModify ? `
              <div class="flex items-center gap-1">
                <button type="button" onclick="handleEditReview(${r.id})" class="p-1.5 rounded-full text-lux-muted hover:text-lux-ink hover:bg-lux-studio transition-colors cursor-pointer" title="Sửa đánh giá">
                  <span class="material-symbols-outlined text-base">edit</span>
                </button>
                <button type="button" onclick="handleDeleteOwnReview(${r.id})" class="p-1.5 rounded-full text-lux-muted hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer" title="Xóa đánh giá">
                  <span class="material-symbols-outlined text-base">delete</span>
                </button>
              </div>
            ` : ''}
          </div>
        </div>

        <p class="text-xs sm:text-sm text-lux-muted leading-relaxed">
          ${FormatUtil.escapeHtml(r.comment)}
        </p>
      </div>
    `;
    }).join('');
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

window.handleEditReview = async function(reviewId) {
  const review = loadedReviewsList.find(item => item.id === reviewId);
  if (!review) return;

  const newRatingStr = prompt('Nhập số sao mới (1 - 5):', review.rating || 5);
  if (newRatingStr === null) return;
  const newRating = Number(newRatingStr);
  if (isNaN(newRating) || newRating < 1 || newRating > 5) {
    Toast.error('Số sao phải nằm trong khoảng từ 1 đến 5!');
    return;
  }

  const newComment = prompt('Nhập nội dung đánh giá mới:', review.comment || '');
  if (newComment === null) return;
  if (!newComment.trim()) {
    Toast.error('Nội dung đánh giá không được để trống!');
    return;
  }

  try {
    await ReviewAPI.updateReview(reviewId, {
      productId: currentProduct.id,
      rating: newRating,
      comment: newComment.trim()
    });
    Toast.success('Đã cập nhật đánh giá!');
    await Promise.all([
      loadProductReviews(currentProduct.id),
      loadProductDetails(currentProduct.id)
    ]);
  } catch (err) {
    Toast.error(err.message || 'Không thể cập nhật đánh giá');
  }
};

window.handleDeleteOwnReview = async function(reviewId) {
  if (!confirm('Bạn có chắc chắn muốn xóa đánh giá này không?')) return;

  try {
    await ReviewAPI.deleteReview(reviewId);
    Toast.success('Đã xóa đánh giá thành công!');
    await Promise.all([
      loadProductReviews(currentProduct.id),
      loadProductDetails(currentProduct.id)
    ]);
  } catch (err) {
    Toast.error(err.message || 'Không thể xóa đánh giá');
  }
};
