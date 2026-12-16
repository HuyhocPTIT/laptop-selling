/**
 * HuyCom - Product Catalog Page Logic (Minimal Luxury — Apple Studio)
 */

let state = {
  name: '',
  categoryId: null,
  brandId: null,
  minPrice: null,
  maxPrice: null,
  sortBy: 'featured',
  page: 0,
  size: 9,
  totalPages: 1,
  totalElements: 0,
  categories: [],
  brands: [],
  products: []
};

document.addEventListener('DOMContentLoaded', () => {
  parseUrlParams();
  initEventListeners();
  loadFiltersData();
  fetchProducts();
});

function parseUrlParams() {
  const params = FormatUtil.getQueryParams();
  state.name = params.get('name') || '';
  state.categoryId = params.get('categoryId') ? Number(params.get('categoryId')) : null;
  state.brandId = params.get('brandId') ? Number(params.get('brandId')) : null;
  state.minPrice = params.get('minPrice') ? Number(params.get('minPrice')) : null;
  state.maxPrice = params.get('maxPrice') ? Number(params.get('maxPrice')) : null;
  state.page = params.get('page') ? Number(params.get('page')) : 0;

  const categoryKeyword = params.get('category');
  const titleEl = document.getElementById('page-category-title');
  if (categoryKeyword) {
    if (categoryKeyword === 'gaming') {
      state.name = 'Gaming';
      if (titleEl) titleEl.textContent = 'Laptop Gaming & RTX Performance';
    } else if (categoryKeyword === 'macbook') {
      state.name = 'MacBook';
      if (titleEl) titleEl.textContent = 'Apple MacBook Air & Pro';
    } else if (categoryKeyword === 'office') {
      state.name = 'XPS';
      if (titleEl) titleEl.textContent = 'Ultrabook Mỏng nhẹ & Doanh nhân';
    } else if (categoryKeyword === 'creator') {
      state.name = 'Pro';
      if (titleEl) titleEl.textContent = 'Workstation & Đồ họa AI';
    }
  }

  const nameInput = document.getElementById('filter-name');
  if (nameInput && state.name) nameInput.value = state.name;

  const minInput = document.getElementById('filter-min-price');
  if (minInput && state.minPrice) minInput.value = state.minPrice;

  const maxInput = document.getElementById('filter-max-price');
  if (maxInput && state.maxPrice) maxInput.value = state.maxPrice;
}

function initEventListeners() {
  const headerSearch = document.getElementById('header-search-input');
  if (headerSearch) {
    headerSearch.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        state.name = headerSearch.value.trim();
        const filterName = document.getElementById('filter-name');
        if (filterName) filterName.value = state.name;
        state.page = 0;
        fetchProducts();
      }
    });
  }

  const mobileNavToggle = document.getElementById('mobile-nav-toggle');
  const mobileNavDrawer = document.getElementById('mobile-nav-drawer');
  if (mobileNavToggle && mobileNavDrawer) {
    mobileNavToggle.addEventListener('click', () => mobileNavDrawer.classList.toggle('hidden'));
  }

  const filterName = document.getElementById('filter-name');
  if (filterName) {
    filterName.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        state.name = filterName.value.trim();
        state.page = 0;
        fetchProducts();
      }
    });
  }

  const btnApplyPrice = document.getElementById('btn-apply-price');
  if (btnApplyPrice) {
    btnApplyPrice.addEventListener('click', () => {
      const min = document.getElementById('filter-min-price').value;
      const max = document.getElementById('filter-max-price').value;
      state.minPrice = min ? Number(min) : null;
      state.maxPrice = max ? Number(max) : null;
      state.page = 0;
      syncPricePresetButtons();
      fetchProducts();
    });
  }

  document.querySelectorAll('.price-preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const preset = btn.getAttribute('data-price-preset');
      let nextMin = null;
      let nextMax = null;

      if (preset === 'under25') { nextMin = null; nextMax = 25000000; }
      else if (preset === '25to45') { nextMin = 25000000; nextMax = 45000000; }
      else if (preset === 'over45') { nextMin = 45000000; nextMax = null; }

      if (state.minPrice === nextMin && state.maxPrice === nextMax) {
        state.minPrice = null;
        state.maxPrice = null;
      } else {
        state.minPrice = nextMin;
        state.maxPrice = nextMax;
      }

      const minInput = document.getElementById('filter-min-price');
      const maxInput = document.getElementById('filter-max-price');
      if (minInput) minInput.value = state.minPrice || '';
      if (maxInput) maxInput.value = state.maxPrice || '';

      state.page = 0;
      syncPricePresetButtons();
      fetchProducts();
    });
  });

  const btnReset = document.getElementById('btn-reset-filters');
  if (btnReset) {
    btnReset.addEventListener('click', () => {
      state.name = '';
      state.categoryId = null;
      state.brandId = null;
      state.minPrice = null;
      state.maxPrice = null;
      state.page = 0;

      const filterNameEl = document.getElementById('filter-name');
      const minEl = document.getElementById('filter-min-price');
      const maxEl = document.getElementById('filter-max-price');
      if (filterNameEl) filterNameEl.value = '';
      if (minEl) minEl.value = '';
      if (maxEl) maxEl.value = '';
      if (headerSearch) headerSearch.value = '';

      const titleEl = document.getElementById('page-category-title');
      if (titleEl) titleEl.textContent = 'Tất cả Laptop Chính Hãng';

      renderCategoryFilters();
      renderBrandFilters();
      syncPricePresetButtons();
      if (window.NavbarService) window.NavbarService.setActiveCategory(null);
      fetchProducts();
    });
  }

  const sortSelect = document.getElementById('sort-select');
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      state.sortBy = e.target.value;
      state.page = 0;
      fetchProducts();
    });
  }

  const btnMobileFilter = document.getElementById('btn-mobile-filter');
  const mobileModal = document.getElementById('mobile-filter-modal');
  const btnCloseMobile = document.getElementById('btn-close-mobile-filter');
  const btnApplyMobile = document.getElementById('btn-apply-mobile-filter');

  if (btnMobileFilter && mobileModal) {
    btnMobileFilter.addEventListener('click', () => mobileModal.classList.remove('hidden'));
  }
  if (btnCloseMobile && mobileModal) {
    btnCloseMobile.addEventListener('click', () => mobileModal.classList.add('hidden'));
  }
  if (mobileModal) {
    mobileModal.addEventListener('click', (e) => {
      if (e.target === mobileModal) mobileModal.classList.add('hidden');
    });
  }
  if (btnApplyMobile && mobileModal) {
    btnApplyMobile.addEventListener('click', () => {
      mobileModal.classList.add('hidden');
      fetchProducts();
    });
  }
}

function syncPricePresetButtons() {
  document.querySelectorAll('.price-preset-btn').forEach(btn => {
    const preset = btn.getAttribute('data-price-preset');
    const isActive =
      (preset === 'under25' && state.minPrice === null && state.maxPrice === 25000000) ||
      (preset === '25to45' && state.minPrice === 25000000 && state.maxPrice === 45000000) ||
      (preset === 'over45' && state.minPrice === 45000000 && state.maxPrice === null);

    btn.classList.toggle('bg-lux-card', isActive);
    btn.classList.toggle('text-lux-ink', isActive);
    btn.classList.toggle('shadow-sm', isActive);
    btn.classList.toggle('text-lux-muted', !isActive);
  });
}

async function loadFiltersData() {
  try {
    const [categories, brands] = await Promise.all([
      CategoryAPI.getAllCategories().catch(() => []),
      BrandAPI.getAllBrands().catch(() => [])
    ]);

    state.categories = Array.isArray(categories) ? categories : [];
    state.brands = Array.isArray(brands) ? brands : [];

    renderCategoryFilters();
    renderBrandFilters();
    updateActiveFilterTags();
  } catch (err) {
    console.warn('Error loading filter meta data:', err);
  }
}

function renderCategoryFilters() {
  const container = document.getElementById('filter-categories-container');
  const mobileContainer = document.getElementById('mobile-filter-categories-container');
  if (!container) return;

  const buildHtml = (prefix) => {
    let html = `
      <label class="flex items-center gap-2.5 px-3 py-2 rounded-full cursor-pointer transition-colors ${state.categoryId === null ? 'bg-lux-card text-lux-ink font-semibold shadow-sm' : 'text-lux-muted hover:text-lux-ink'}">
        <input type="radio" name="category-radio-${prefix}" value="" ${state.categoryId === null ? 'checked' : ''} class="w-3.5 h-3.5 text-lux-ink border-outline-variant focus:ring-0">
        <span class="text-xs">Tất cả danh mục</span>
      </label>
    `;

    state.categories.forEach(cat => {
      const isChecked = state.categoryId === cat.id;
      html += `
        <label class="flex items-center gap-2.5 px-3 py-2 rounded-full cursor-pointer transition-colors ${isChecked ? 'bg-lux-card text-lux-ink font-semibold shadow-sm' : 'text-lux-muted hover:text-lux-ink'}">
          <input type="radio" name="category-radio-${prefix}" value="${cat.id}" ${isChecked ? 'checked' : ''} class="w-3.5 h-3.5 text-lux-ink border-outline-variant focus:ring-0">
          <span class="text-xs">${FormatUtil.escapeHtml(cat.name)}</span>
        </label>
      `;
    });
    return html;
  };

  container.innerHTML = buildHtml('desktop');
  if (mobileContainer) mobileContainer.innerHTML = buildHtml('mobile');

  document.querySelectorAll('input[name^="category-radio-"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
      const val = e.target.value;
      state.categoryId = val ? Number(val) : null;
      state.page = 0;
      renderCategoryFilters();
      if (window.NavbarService) window.NavbarService.setActiveCategory(state.categoryId);
      fetchProducts();
    });
  });
}

function renderBrandFilters() {
  const container = document.getElementById('filter-brands-container');
  const mobileContainer = document.getElementById('mobile-filter-brands-container');
  if (!container) return;

  const defaultBrands = state.brands.length > 0 ? state.brands : [
    { id: 1, name: 'APPLE' },
    { id: 2, name: 'DELL' },
    { id: 3, name: 'ASUS' },
    { id: 4, name: 'LENOVO' },
    { id: 5, name: 'HP' },
    { id: 6, name: 'MSI' },
    { id: 7, name: 'ACER' },
    { id: 8, name: 'RAZER' }
  ];

  const html = defaultBrands.map(b => {
    const isSelected = state.brandId === b.id;
    const activeClass = isSelected
      ? 'bg-lux-ink text-lux-canvas border-lux-ink'
      : 'bg-lux-card text-lux-ink border-subtle hover:border-champagne-500/50';
    return `
      <button
        type="button"
        data-brand-id="${b.id}"
        class="brand-pill px-3 py-1.5 rounded-full border text-[11px] font-mono font-medium transition-colors cursor-pointer ${activeClass}"
      >
        ${FormatUtil.escapeHtml(b.name)}
      </button>
    `;
  }).join('');

  container.innerHTML = html;
  if (mobileContainer) mobileContainer.innerHTML = html;

  document.querySelectorAll('.brand-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      const brandId = Number(btn.getAttribute('data-brand-id'));
      state.brandId = state.brandId === brandId ? null : brandId;
      state.page = 0;
      renderBrandFilters();
      fetchProducts();
    });
  });
}

async function fetchProducts() {
  const gridContainer = document.getElementById('products-grid-container');
  const countDisplay = document.getElementById('page-result-count');

  if (gridContainer) {
    gridContainer.innerHTML = `
      <div class="h-[390px] skeleton"></div>
      <div class="h-[390px] skeleton"></div>
      <div class="h-[390px] skeleton"></div>
    `;
  }

  try {
    const response = await ProductAPI.getProducts({
      name: state.name || undefined,
      categoryId: state.categoryId || undefined,
      brandId: state.brandId || undefined,
      minPrice: state.minPrice || undefined,
      maxPrice: state.maxPrice || undefined,
      sortBy: state.sortBy || 'featured',
      page: state.page,
      size: state.size
    });

    if (response && response.content) {
      state.products = response.content;
      state.totalPages = response.totalPages || 1;
      state.totalElements = response.totalElements || state.products.length;
    } else if (Array.isArray(response)) {
      state.products = response;
      state.totalPages = 1;
      state.totalElements = response.length;
    } else {
      state.products = [];
      state.totalPages = 1;
      state.totalElements = 0;
    }

    updateActiveFilterTags();
    sortAndRenderProducts();
    renderPagination();

    if (countDisplay) {
      countDisplay.textContent = `Hiển thị ${state.products.length} trên tổng số ${state.totalElements} cấu hình`;
    }
  } catch (error) {
    console.warn('API get products returned error, showing demo products:', error);
    loadDemoProducts();
  }
}

function sortAndRenderProducts() {
  let list = [...state.products];
  if (state.sortBy === 'price_asc') {
    list.sort((a, b) => (Number(a.basePrice || a.price) || 0) - (Number(b.basePrice || b.price) || 0));
  } else if (state.sortBy === 'price_desc') {
    list.sort((a, b) => (Number(b.basePrice || b.price) || 0) - (Number(a.basePrice || a.price) || 0));
  } else if (state.sortBy === 'newest') {
    list.sort((a, b) => (b.id || 0) - (a.id || 0));
  }
  renderProductGrid(list);
}

function formatSpecSummary(product) {
  const s = product.productSpec;
  if (!s) return product.description ? FormatUtil.truncate(product.description, 48) : 'Chính hãng nguyên seal';
  const parts = [];
  if (s.cpu) parts.push(s.cpu);
  if (s.gpu) parts.push(s.gpu);
  if (s.ram) parts.push(`${s.ram}GB`);
  if (s.ssd) parts.push(s.ssd >= 1000 ? `${s.ssd / 1000}TB` : `${s.ssd}GB`);
  return parts.length > 0 ? parts.join(' · ') : 'Chính hãng nguyên seal';
}

function renderProductGrid(products) {
  const container = document.getElementById('products-grid-container');
  if (!container) return;

  if (products.length === 0) {
    container.innerHTML = `
      <div class="col-span-full rounded-3xl bg-lux-studio border border-subtle py-16 px-6 flex flex-col items-center justify-center text-center">
        <svg class="w-10 h-10 text-lux-muted mb-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
          <circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
        <h3 class="text-lg font-semibold text-lux-ink mb-1">Không tìm thấy mẫu máy phù hợp</h3>
        <p class="text-xs text-lux-muted mb-5 max-w-sm">Hãy thử điều chỉnh khoảng giá, thương hiệu hoặc xóa bộ lọc hiện tại.</p>
        <button type="button" onclick="document.getElementById('btn-reset-filters').click()" class="btn-primary px-6 py-2.5 rounded-full text-xs cursor-pointer">
          Xóa tất cả bộ lọc
        </button>
      </div>
    `;
    return;
  }

  container.innerHTML = products.map((product) => {
    const price = Number(product.basePrice !== undefined ? product.basePrice : product.price) || 0;
    const formattedPrice = FormatUtil.formatVND(price);
    const imageUrl = product.thumbnailUrl || product.imageUrl || CONFIG.DEFAULT_PLACEHOLDER_IMAGE;
    const brandName = product.brandName || (product.brand ? product.brand.name : 'HUYCOM');
    const specLine = formatSpecSummary(product);
    const inStock = product.stockQuantity === undefined || product.stockQuantity === null || product.stockQuantity > 0;
    const safeProductAttr = JSON.stringify(product).replace(/"/g, '&quot;');

    return `
      <article class="group flex flex-col h-full">
        <div
          class="relative w-full aspect-[4/3] rounded-3xl bg-lux-studio border border-subtle group-hover:border-champagne-500/40 p-6 flex items-center justify-center overflow-hidden mb-4 transition-colors cursor-pointer"
          onclick="window.location.href='/pages/product-detail.html?id=${product.id}'"
        >
          <span class="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-lux-card/90 border border-subtle text-[10px] font-mono ${inStock ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'}">
            <span class="w-1.5 h-1.5 rounded-full ${inStock ? 'bg-emerald-500' : 'bg-red-500'}"></span>
            ${inStock ? 'Sẵn hàng' : 'Hết hàng'}
          </span>

          <img
            src="${FormatUtil.escapeHtml(imageUrl)}"
            alt="${FormatUtil.escapeHtml(product.name)}"
            class="w-full h-full object-contain rounded-xl group-hover:scale-[1.04] transition-transform duration-500"
            onerror="this.src='${CONFIG.DEFAULT_PLACEHOLDER_IMAGE}'"
          >

          <button
            type="button"
            title="Thêm vào giỏ"
            aria-label="Thêm ${FormatUtil.escapeHtml(product.name)} vào giỏ hàng"
            onclick="event.stopPropagation(); CartService.addToCart(${safeProductAttr}, 1);"
            class="absolute bottom-3.5 right-3.5 w-9 h-9 rounded-full bg-lux-card/95 border border-subtle text-lux-ink hover:bg-lux-ink hover:text-lux-canvas shadow-sm flex items-center justify-center transition-colors cursor-pointer"
          >
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
          </button>
        </div>

        <div class="flex flex-col flex-grow px-1">
          <div class="flex items-center justify-between gap-2 mb-1">
            <span class="text-[10px] font-mono uppercase tracking-[0.18em] text-lux-muted">${FormatUtil.escapeHtml(brandName)}</span>
            ${product.reviewCount > 0 ? `
              <span class="inline-flex items-center gap-1 text-[11px] font-mono text-lux-muted">
                <svg class="w-3 h-3 text-champagne-500 fill-champagne-500" viewBox="0 0 24 24" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
                <span class="tabular-nums">${Number(product.averageRating || 0).toFixed(1)}</span>
                <span>(${product.reviewCount})</span>
              </span>
            ` : ''}
          </div>

          <a
            href="/pages/product-detail.html?id=${product.id}"
            class="text-[15px] font-semibold text-lux-ink group-hover:text-lux-accent transition-colors line-clamp-2 leading-snug mb-1.5 cursor-pointer"
          >
            ${FormatUtil.escapeHtml(product.name)}
          </a>

          <p class="text-[11px] font-mono text-lux-muted truncate mb-3.5">${FormatUtil.escapeHtml(specLine)}</p>

          <div class="mt-auto pt-3 border-t border-subtle flex items-center justify-between gap-2">
            <span class="text-sm sm:text-[15px] font-mono font-semibold text-lux-ink tabular-nums">${formattedPrice}</span>
            <a
              href="/pages/product-detail.html?id=${product.id}"
              class="text-xs font-semibold text-lux-accent hover:underline underline-offset-4 cursor-pointer"
            >
              Chi tiết
            </a>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

function updateActiveFilterTags() {
  const bar = document.getElementById('active-filters-bar');
  const tagsContainer = document.getElementById('active-filter-tags');
  if (!bar || !tagsContainer) return;

  const tags = [];
  if (state.name) tags.push({ label: `Tìm: "${state.name}"`, key: 'name' });
  if (state.categoryId) {
    const cat = state.categories.find(c => c.id === state.categoryId);
    tags.push({ label: `Danh mục: ${cat ? cat.name : state.categoryId}`, key: 'categoryId' });
  }
  if (state.brandId) {
    const brand = state.brands.find(b => b.id === state.brandId);
    tags.push({ label: `Hãng: ${brand ? brand.name : state.brandId}`, key: 'brandId' });
  }
  if (state.minPrice || state.maxPrice) {
    tags.push({
      label: `Giá: ${state.minPrice ? FormatUtil.formatVND(state.minPrice) : '0'} – ${state.maxPrice ? FormatUtil.formatVND(state.maxPrice) : '∞'}`,
      key: 'price'
    });
  }

  if (tags.length > 0) {
    bar.classList.remove('hidden');
    bar.classList.add('flex');
    tagsContainer.innerHTML = tags.map(t => `
      <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-champagne-50 dark:bg-champagne-500/15 text-champagne-600 dark:text-champagne-400 text-xs font-medium border border-champagne-500/25">
        ${FormatUtil.escapeHtml(t.label)}
        <button type="button" onclick="removeFilter('${t.key}')" aria-label="Bỏ bộ lọc" class="hover:text-red-500 transition-colors cursor-pointer inline-flex items-center">
          <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </span>
    `).join('');
  } else {
    bar.classList.remove('flex');
    bar.classList.add('hidden');
  }
}

window.removeFilter = function(key) {
  if (key === 'name') {
    state.name = '';
    const filterNameEl = document.getElementById('filter-name');
    const headerSearchEl = document.getElementById('header-search-input');
    if (filterNameEl) filterNameEl.value = '';
    if (headerSearchEl) headerSearchEl.value = '';
  }
  if (key === 'categoryId') {
    state.categoryId = null;
    renderCategoryFilters();
    if (window.NavbarService) window.NavbarService.setActiveCategory(null);
  }
  if (key === 'brandId') {
    state.brandId = null;
    renderBrandFilters();
  }
  if (key === 'price') {
    state.minPrice = null;
    state.maxPrice = null;
    const minEl = document.getElementById('filter-min-price');
    const maxEl = document.getElementById('filter-max-price');
    if (minEl) minEl.value = '';
    if (maxEl) maxEl.value = '';
    syncPricePresetButtons();
  }
  state.page = 0;
  fetchProducts();
};

function renderPagination() {
  const container = document.getElementById('pagination-container');
  if (!container || state.totalPages <= 1) {
    if (container) container.innerHTML = '';
    return;
  }

  let html = `<nav class="inline-flex items-center gap-1.5 bg-lux-studio border border-subtle rounded-full p-1.5" aria-label="Phân trang">`;

  const prevDisabled = state.page === 0;
  html += `
    <button
      type="button"
      onclick="changePage(${state.page - 1})"
      ${prevDisabled ? 'disabled' : ''}
      class="w-9 h-9 rounded-full flex items-center justify-center ${prevDisabled ? 'opacity-35 cursor-not-allowed text-lux-muted' : 'text-lux-ink hover:bg-lux-card cursor-pointer'} transition-colors"
      aria-label="Trang trước"
    >
      <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polyline points="15 18 9 12 15 6"></polyline></svg>
    </button>
  `;

  for (let i = 0; i < state.totalPages; i++) {
    const isActive = i === state.page;
    html += `
      <button
        type="button"
        onclick="changePage(${i})"
        class="w-9 h-9 rounded-full flex items-center justify-center font-mono font-semibold text-xs transition-colors cursor-pointer ${isActive ? 'bg-lux-ink text-lux-canvas' : 'text-lux-muted hover:text-lux-ink hover:bg-lux-card'}"
      >
        ${i + 1}
      </button>
    `;
  }

  const nextDisabled = state.page >= state.totalPages - 1;
  html += `
    <button
      type="button"
      onclick="changePage(${state.page + 1})"
      ${nextDisabled ? 'disabled' : ''}
      class="w-9 h-9 rounded-full flex items-center justify-center ${nextDisabled ? 'opacity-35 cursor-not-allowed text-lux-muted' : 'text-lux-ink hover:bg-lux-card cursor-pointer'} transition-colors"
      aria-label="Trang sau"
    >
      <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polyline points="9 18 15 12 9 6"></polyline></svg>
    </button>
  `;

  html += `</nav>`;
  container.innerHTML = html;
}

window.changePage = function(newPage) {
  if (newPage < 0 || newPage >= state.totalPages) return;
  state.page = newPage;
  fetchProducts();
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

function loadDemoProducts() {
  const demoList = [
    { id: 1, name: 'Apple MacBook Pro 14" M3 Max 36GB / 1TB', basePrice: 79990000, brandName: 'APPLE', stockQuantity: 6, thumbnailUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=600&q=80', productSpec: { cpu: 'Apple M3 Max', gpu: '30-Core GPU', ram: 36, ssd: 1000 } },
    { id: 2, name: 'Dell XPS 15 9530 Creator Edition i9 32GB', basePrice: 54990000, brandName: 'DELL', stockQuantity: 4, thumbnailUrl: 'https://images.unsplash.com/photo-1593642702821-c8da6771f0c6?auto=format&fit=crop&w=600&q=80', productSpec: { cpu: 'Core i9-13900H', gpu: 'RTX 4060', ram: 32, ssd: 1000 } },
    { id: 3, name: 'ASUS ROG Zephyrus G14 OLED RTX 4070', basePrice: 49990000, brandName: 'ASUS ROG', stockQuantity: 5, thumbnailUrl: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=600&q=80', productSpec: { cpu: 'Ryzen 9 8945HS', gpu: 'RTX 4070', ram: 32, ssd: 1000 } },
    { id: 4, name: 'Apple MacBook Air 15" M3 16GB / 512GB', basePrice: 38990000, brandName: 'APPLE', stockQuantity: 9, thumbnailUrl: 'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=600&q=80', productSpec: { cpu: 'Apple M3', gpu: '10-Core GPU', ram: 16, ssd: 512 } },
    { id: 5, name: 'Lenovo Legion Pro 7i Gen 9 RTX 4080', basePrice: 64990000, brandName: 'LENOVO', stockQuantity: 3, thumbnailUrl: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=600&q=80', productSpec: { cpu: 'Core i9-14900HX', gpu: 'RTX 4080', ram: 32, ssd: 1000 } },
    { id: 6, name: 'Razer Blade 16 Dual Mini-LED RTX 4090', basePrice: 99990000, brandName: 'RAZER', stockQuantity: 2, thumbnailUrl: 'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?auto=format&fit=crop&w=600&q=80', productSpec: { cpu: 'Core i9-14900HX', gpu: 'RTX 4090', ram: 64, ssd: 2000 } }
  ];

  state.products = demoList;
  state.totalElements = demoList.length;
  state.totalPages = 1;
  updateActiveFilterTags();
  sortAndRenderProducts();
  renderPagination();

  const countDisplay = document.getElementById('page-result-count');
  if (countDisplay) countDisplay.textContent = `Hiển thị ${demoList.length} cấu hình mẫu`;
}
