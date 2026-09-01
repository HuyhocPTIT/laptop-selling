/**
 * LaptopPro - Product Catalog Page Logic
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

  // Header category keyword mapping
  const categoryKeyword = params.get('category');
  if (categoryKeyword) {
    if (categoryKeyword === 'gaming') state.name = 'Gaming';
    if (categoryKeyword === 'macbook') state.name = 'MacBook';
    if (categoryKeyword === 'office') state.name = 'XPS';
    if (categoryKeyword === 'creator') state.name = 'Pro';
  }

  // Populate filter inputs if provided
  const nameInput = document.getElementById('filter-name');
  if (nameInput && state.name) nameInput.value = state.name;

  const minInput = document.getElementById('filter-min-price');
  if (minInput && state.minPrice) minInput.value = state.minPrice;

  const maxInput = document.getElementById('filter-max-price');
  if (maxInput && state.maxPrice) maxInput.value = state.maxPrice;
}

function initEventListeners() {
  // Header search
  const headerSearch = document.getElementById('header-search-input');
  if (headerSearch) {
    headerSearch.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        state.name = headerSearch.value.trim();
        state.page = 0;
        fetchProducts();
      }
    });
  }

  // Filter name input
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

  // Apply price button
  const btnApplyPrice = document.getElementById('btn-apply-price');
  if (btnApplyPrice) {
    btnApplyPrice.addEventListener('click', () => {
      const min = document.getElementById('filter-min-price').value;
      const max = document.getElementById('filter-max-price').value;
      state.minPrice = min ? Number(min) : null;
      state.maxPrice = max ? Number(max) : null;
      state.page = 0;
      fetchProducts();
    });
  }

  // Reset filters
  const btnReset = document.getElementById('btn-reset-filters');
  if (btnReset) {
    btnReset.addEventListener('click', () => {
      state.name = '';
      state.categoryId = null;
      state.brandId = null;
      state.minPrice = null;
      state.maxPrice = null;
      state.page = 0;

      document.getElementById('filter-name').value = '';
      document.getElementById('filter-min-price').value = '';
      document.getElementById('filter-max-price').value = '';

      // Reset radio/checkboxes
      document.querySelectorAll('input[name="category-radio"]').forEach(el => el.checked = false);
      const allCat = document.getElementById('cat-all');
      if (allCat) allCat.checked = true;

      // Reset brand active classes
      document.querySelectorAll('.brand-pill').forEach(el => {
        el.classList.remove('bg-electric-blue', 'text-white');
        el.classList.add('bg-surface-container-high', 'text-on-surface');
      });

      fetchProducts();
    });
  }

  // Sort dropdown
  const sortSelect = document.getElementById('sort-select');
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      state.sortBy = e.target.value;
      sortAndRenderProducts();
    });
  }

  // Mobile filter modal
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
  if (btnApplyMobile && mobileModal) {
    btnApplyMobile.addEventListener('click', () => {
      mobileModal.classList.add('hidden');
      fetchProducts();
    });
  }
}

/**
 * Load categories and brands into filter UI
 */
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
  } catch (err) {
    console.warn('Error loading filter meta data:', err);
  }
}

function renderCategoryFilters() {
  const container = document.getElementById('filter-categories-container');
  const mobileContainer = document.getElementById('mobile-filter-categories-container');
  if (!container) return;

  let html = `
    <label class="flex items-center gap-2 cursor-pointer group py-1">
      <input type="radio" name="category-radio" id="cat-all" value="" ${state.categoryId === null ? 'checked' : ''} class="w-4 h-4 text-electric-blue border-outline-variant focus:ring-electric-blue">
      <span class="text-xs text-on-surface group-hover:text-electric-blue transition-colors font-medium">Tất cả danh mục</span>
    </label>
  `;

  state.categories.forEach(cat => {
    const isChecked = state.categoryId === cat.id;
    html += `
      <label class="flex items-center gap-2 cursor-pointer group py-1">
        <input type="radio" name="category-radio" value="${cat.id}" ${isChecked ? 'checked' : ''} class="w-4 h-4 text-electric-blue border-outline-variant focus:ring-electric-blue">
        <span class="text-xs text-on-surface group-hover:text-electric-blue transition-colors font-medium ${isChecked ? 'text-electric-blue font-bold' : ''}">
          ${FormatUtil.escapeHtml(cat.name)}
        </span>
      </label>
    `;
  });

  container.innerHTML = html;
  if (mobileContainer) mobileContainer.innerHTML = html;

  // Attach change event
  document.querySelectorAll('input[name="category-radio"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
      const val = e.target.value;
      state.categoryId = val ? Number(val) : null;
      state.page = 0;
      fetchProducts();
    });
  });
}

function renderBrandFilters() {
  const container = document.getElementById('filter-brands-container');
  const mobileContainer = document.getElementById('mobile-filter-brands-container');
  if (!container) return;

  const defaultBrands = state.brands.length > 0 ? state.brands : [
    { id: 1, name: 'ASUS' },
    { id: 2, name: 'APPLE' },
    { id: 3, name: 'DELL' },
    { id: 4, name: 'LENOVO' },
    { id: 5, name: 'HP' },
    { id: 6, name: 'MSI' },
    { id: 7, name: 'ACER' },
    { id: 8, name: 'RAZER' }
  ];

  let html = '';
  defaultBrands.forEach(b => {
    const isSelected = state.brandId === b.id;
    const activeClass = isSelected ? 'bg-electric-blue text-white shadow-md' : 'bg-surface-container-high text-on-surface hover:bg-electric-blue hover:text-white';
    html += `
      <button 
        type="button" 
        data-brand-id="${b.id}"
        class="brand-pill px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${activeClass}"
      >
        ${FormatUtil.escapeHtml(b.name)}
      </button>
    `;
  });

  container.innerHTML = html;
  if (mobileContainer) mobileContainer.innerHTML = html;

  document.querySelectorAll('.brand-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      const brandId = Number(btn.getAttribute('data-brand-id'));
      if (state.brandId === brandId) {
        state.brandId = null; // Toggle off
      } else {
        state.brandId = brandId;
      }
      state.page = 0;
      renderBrandFilters();
      fetchProducts();
    });
  });
}

/**
 * Fetch products from Spring Boot REST API
 */
async function fetchProducts() {
  const gridContainer = document.getElementById('products-grid-container');
  const countDisplay = document.getElementById('page-result-count');
  
  if (gridContainer) {
    gridContainer.innerHTML = `
      <div class="bg-surface-container-lowest rounded-2xl p-5 border border-subtle ambient-shadow flex flex-col h-96 skeleton"></div>
      <div class="bg-surface-container-lowest rounded-2xl p-5 border border-subtle ambient-shadow flex flex-col h-96 skeleton"></div>
      <div class="bg-surface-container-lowest rounded-2xl p-5 border border-subtle ambient-shadow flex flex-col h-96 skeleton"></div>
    `;
  }

  try {
    const response = await ProductAPI.getProducts({
      name: state.name || undefined,
      categoryId: state.categoryId || undefined,
      brandId: state.brandId || undefined,
      minPrice: state.minPrice || undefined,
      maxPrice: state.maxPrice || undefined,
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
      countDisplay.textContent = `Hiển thị ${state.products.length} trên tổng số ${state.totalElements} sản phẩm cao cấp`;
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

function renderProductGrid(products) {
  const container = document.getElementById('products-grid-container');
  if (!container) return;

  if (products.length === 0) {
    container.innerHTML = `
      <div class="col-span-full py-16 flex flex-col items-center justify-center text-center p-8 bg-surface-container-lowest rounded-2xl border border-subtle">
        <span class="material-symbols-outlined text-5xl text-outline mb-3">search_off</span>
        <h3 class="text-lg font-bold font-['Outfit'] mb-1">Không tìm thấy sản phẩm nào</h3>
        <p class="text-xs text-outline mb-4">Hãy thử điều chỉnh bộ lọc hoặc từ khóa tìm kiếm của bạn.</p>
        <button onclick="document.getElementById('btn-reset-filters').click()" class="btn-primary px-5 py-2 rounded-xl text-xs font-bold">
          Xóa tất cả bộ lọc
        </button>
      </div>
    `;
    return;
  }

  container.innerHTML = products.map((product, idx) => {
    const isNew = idx % 2 === 0;
    const badgeText = isNew ? 'MỚI' : 'BÁN CHẠY';
    const badgeStyle = isNew 
      ? 'bg-electric-blue/10 text-electric-blue border-electric-blue/20' 
      : 'bg-neon-purple/10 text-neon-purple border-neon-purple/20';

    const price = Number(product.basePrice !== undefined ? product.basePrice : product.price) || 0;
    const formattedPrice = FormatUtil.formatVND(price);
    const imageUrl = product.thumbnailUrl || product.imageUrl || CONFIG.DEFAULT_PLACEHOLDER_IMAGE;
    const brandName = product.brandName || (product.brand ? product.brand.name : 'LAPTOP PRO');

    // Specs summary line
    let specsText = '';
    if (product.productSpec) {
      const s = product.productSpec;
      const parts = [];
      if (s.cpu) parts.push(s.cpu);
      if (s.gpu) parts.push(s.gpu);
      if (s.ram) parts.push(`${s.ram}GB`);
      if (s.ssd) parts.push(`${s.ssd >= 1000 ? (s.ssd/1000) + 'TB' : s.ssd + 'GB'}`);
      specsText = parts.join(' • ');
    } else {
      specsText = product.description ? FormatUtil.truncate(product.description, 45) : 'Hiệu năng cao cấp chuẩn chính hãng';
    }

    return `
      <div class="group bg-surface-container-lowest rounded-2xl p-5 border border-subtle ambient-shadow card-hover flex flex-col relative overflow-hidden">
        
        <!-- Top Badge -->
        <div class="absolute top-4 left-4 z-10">
          <span class="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase border tracking-wider backdrop-blur-sm ${badgeStyle}">
            ${badgeText}
          </span>
        </div>

        <!-- Image Wrapper -->
        <div class="w-full aspect-[4/3] bg-surface-light rounded-xl mb-4 flex items-center justify-center p-3 relative cursor-pointer" onclick="window.location.href='/pages/product-detail.html?id=${product.id}'">
          <img 
            src="${FormatUtil.escapeHtml(imageUrl)}" 
            alt="${FormatUtil.escapeHtml(product.name)}" 
            class="w-full h-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-500"
            onerror="this.src='${CONFIG.DEFAULT_PLACEHOLDER_IMAGE}'"
          >
          
          <!-- Floating Add to Cart FAB -->
          <button 
            type="button"
            title="Thêm vào giỏ"
            onclick="event.stopPropagation(); CartService.addToCart(${JSON.stringify(product).replace(/"/g, '&quot;')}, 1);"
            class="absolute bottom-3 right-3 w-10 h-10 rounded-full bg-gradient-to-r from-electric-blue to-neon-purple text-white flex items-center justify-center shadow-lg opacity-0 translate-y-3 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 hover:shadow-[0_0_15px_rgba(188,19,254,0.5)] active:scale-95"
          >
            <span class="material-symbols-outlined text-xl">add_shopping_cart</span>
          </button>
        </div>

        <!-- Product Info -->
        <div class="flex flex-col flex-grow">
          <span class="text-[11px] font-bold text-outline uppercase tracking-wider mb-1">${FormatUtil.escapeHtml(brandName)}</span>
          
          <a href="/pages/product-detail.html?id=${product.id}" class="font-bold text-sm sm:text-base text-on-surface hover:text-electric-blue transition-colors line-clamp-2 mb-1">
            ${FormatUtil.escapeHtml(product.name)}
          </a>

          <p class="text-xs text-on-surface-variant line-clamp-1 mb-4 opacity-80">${FormatUtil.escapeHtml(specsText)}</p>

          <!-- Price & Details link -->
          <div class="flex items-center justify-between mt-auto pt-3 border-t border-subtle">
            <div>
              <p class="text-xs text-outline line-through">${FormatUtil.formatVND(price * 1.1)}</p>
              <p class="text-base sm:text-lg font-extrabold text-electric-blue font-['Outfit']">${formattedPrice}</p>
            </div>

            <a href="/pages/product-detail.html?id=${product.id}" class="px-3 py-1.5 rounded-lg bg-surface-container hover:bg-electric-blue hover:text-white text-xs font-semibold transition-all">
              Chi tiết
            </a>
          </div>
        </div>

      </div>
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
      label: `Giá: ${state.minPrice ? FormatUtil.formatVND(state.minPrice) : '0'} - ${state.maxPrice ? FormatUtil.formatVND(state.maxPrice) : '∞'}`, 
      key: 'price' 
    });
  }

  if (tags.length > 0) {
    bar.classList.remove('hidden');
    bar.classList.add('flex');
    tagsContainer.innerHTML = tags.map(t => `
      <span class="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-electric-blue/10 text-electric-blue text-xs font-semibold border border-electric-blue/20">
        ${FormatUtil.escapeHtml(t.label)}
        <button onclick="removeFilter('${t.key}')" class="hover:text-red-500 transition-colors">
          <span class="material-symbols-outlined text-sm">close</span>
        </button>
      </span>
    `).join('');
  } else {
    bar.classList.remove('flex');
    bar.classList.add('hidden');
  }
}

window.removeFilter = function(key) {
  if (key === 'name') state.name = '';
  if (key === 'categoryId') state.categoryId = null;
  if (key === 'brandId') state.brandId = null;
  if (key === 'price') {
    state.minPrice = null;
    state.maxPrice = null;
    document.getElementById('filter-min-price').value = '';
    document.getElementById('filter-max-price').value = '';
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

  let html = `<nav class="flex items-center gap-1">`;

  // Previous
  const prevDisabled = state.page === 0;
  html += `
    <button 
      onclick="changePage(${state.page - 1})" 
      ${prevDisabled ? 'disabled' : ''} 
      class="w-9 h-9 rounded-xl flex items-center justify-center border border-subtle ${prevDisabled ? 'opacity-40 cursor-not-allowed text-outline' : 'text-on-surface hover:bg-surface-container hover:text-electric-blue'} transition-colors"
      title="Trang trước"
    >
      <span class="material-symbols-outlined text-base">chevron_left</span>
    </button>
  `;

  // Pages
  for (let i = 0; i < state.totalPages; i++) {
    const isActive = i === state.page;
    html += `
      <button 
        onclick="changePage(${i})" 
        class="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs transition-all ${isActive ? 'bg-electric-blue text-white shadow-md' : 'text-on-surface border border-subtle hover:bg-surface-container'}"
      >
        ${i + 1}
      </button>
    `;
  }

  // Next
  const nextDisabled = state.page >= state.totalPages - 1;
  html += `
    <button 
      onclick="changePage(${state.page + 1})" 
      ${nextDisabled ? 'disabled' : ''} 
      class="w-9 h-9 rounded-xl flex items-center justify-center border border-subtle ${nextDisabled ? 'opacity-40 cursor-not-allowed text-outline' : 'text-on-surface hover:bg-surface-container hover:text-electric-blue'} transition-colors"
      title="Trang sau"
    >
      <span class="material-symbols-outlined text-base">chevron_right</span>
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
    {
      id: 1,
      name: 'ASUS ROG Zephyrus G14 OLED RTX 4070',
      basePrice: 49990000,
      brandName: 'ASUS ROG',
      thumbnailUrl: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=600&q=80',
      productSpec: { cpu: 'Ryzen 9 8945HS', gpu: 'RTX 4070 8GB', ram: 32, ssd: 1000 }
    },
    {
      id: 2,
      name: 'Dell XPS 15 9530 Creator Edition i9 32GB',
      basePrice: 54990000,
      brandName: 'DELL',
      thumbnailUrl: 'https://images.unsplash.com/photo-1593642702821-c8da6771f0c6?auto=format&fit=crop&w=600&q=80',
      productSpec: { cpu: 'Core i9-13900H', gpu: 'RTX 4060 8GB', ram: 32, ssd: 1000 }
    },
    {
      id: 3,
      name: 'Lenovo Legion Pro 7i Gen 9 RTX 4080',
      basePrice: 64990000,
      brandName: 'LENOVO',
      thumbnailUrl: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=600&q=80',
      productSpec: { cpu: 'Core i9-14900HX', gpu: 'RTX 4080 12GB', ram: 32, ssd: 1000 }
    },
    {
      id: 4,
      name: 'Apple MacBook Pro 14" M3 Max 36GB / 1TB',
      basePrice: 79990000,
      brandName: 'APPLE',
      thumbnailUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=600&q=80',
      productSpec: { cpu: 'Apple M3 Max', gpu: '30-Core GPU', ram: 36, ssd: 1000 }
    },
    {
      id: 5,
      name: 'Apple MacBook Air 15" M3 16GB / 512GB',
      basePrice: 38990000,
      brandName: 'APPLE',
      thumbnailUrl: 'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=600&q=80',
      productSpec: { cpu: 'Apple M3', gpu: '10-Core GPU', ram: 16, ssd: 512 }
    },
    {
      id: 6,
      name: 'Razer Blade 16 Dual Mini-LED RTX 4090',
      basePrice: 99990000,
      brandName: 'RAZER',
      thumbnailUrl: 'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?auto=format&fit=crop&w=600&q=80',
      productSpec: { cpu: 'Core i9-14900HX', gpu: 'RTX 4090 16GB', ram: 64, ssd: 2000 }
    }
  ];

  state.products = demoList;
  state.totalElements = demoList.length;
  state.totalPages = 1;
  sortAndRenderProducts();
}
