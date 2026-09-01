/**
 * LaptopPro - Home Page Logic
 */
document.addEventListener('DOMContentLoaded', () => {
  initSearchHandler();
  loadTrendingProducts();
  loadNavCategories();
});

/**
 * Handle search bar in header
 */
function initSearchHandler() {
  const searchInput = document.getElementById('header-search-input');
  if (!searchInput) return;

  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const keyword = searchInput.value.trim();
      if (keyword) {
        window.location.href = `/pages/products.html?name=${encodeURIComponent(keyword)}`;
      }
    }
  });
}

/**
 * Fetch and render trending products
 */
async function loadTrendingProducts() {
  const container = document.getElementById('trending-products-grid');
  if (!container) return;

  try {
    const response = await ProductAPI.getProducts({ page: 0, size: 8 });
    const products = (response && response.content) ? response.content : (Array.isArray(response) ? response : []);

    if (products.length > 0) {
      renderProducts(products, container);
    } else {
      // Use premium demo products if database has no products yet
      renderDemoProducts(container);
    }
  } catch (error) {
    console.warn('Could not load products from API, rendering fallback demo products:', error);
    renderDemoProducts(container);
  }
}

/**
 * Render product list into container
 */
function renderProducts(products, container) {
  container.innerHTML = products.map((product, idx) => {
    const isHot = idx % 2 === 0;
    const badgeText = isHot ? 'BÁN CHẠY' : 'MỚI';
    const badgeColor = isHot 
      ? 'bg-electric-blue/10 text-electric-blue border-electric-blue/20' 
      : 'bg-neon-purple/10 text-neon-purple border-neon-purple/20';

    const brandName = product.brandName || (product.brand ? product.brand.name : 'LAPTOP PRO');
    const imageSrc = product.thumbnailUrl || product.imageUrl || CONFIG.DEFAULT_PLACEHOLDER_IMAGE;
    const price = Number(product.basePrice !== undefined && product.basePrice !== null ? product.basePrice : product.price) || 0;
    const priceFormatted = FormatUtil.formatVND(price);
    const oldPriceFormatted = FormatUtil.formatVND(price > 0 ? price * 1.08 : 0);

    return `
      <div class="bg-surface rounded-2xl p-4 sm:p-5 border border-subtle ambient-shadow group relative flex flex-col h-full card-hover">
        
        <!-- Top Badge -->
        <div class="absolute top-4 left-4 z-10">
          <span class="inline-flex items-center px-2.5 py-1 rounded-md text-[10px] font-extrabold uppercase border tracking-wider backdrop-blur-sm ${badgeColor}">
            ${badgeText}
          </span>
        </div>

        <!-- Product Image -->
        <div class="w-full aspect-[4/3] bg-surface-light rounded-xl mb-4 flex items-center justify-center overflow-hidden relative cursor-pointer" onclick="window.location.href='/pages/product-detail.html?id=${product.id}'">
          <img 
            src="${FormatUtil.escapeHtml(imageSrc)}" 
            alt="${FormatUtil.escapeHtml(product.name)}" 
            class="object-contain w-full h-full p-4 transition-transform duration-500 group-hover:scale-110"
            onerror="this.src='${CONFIG.DEFAULT_PLACEHOLDER_IMAGE}'"
          >
          
          <!-- Quick Add to Cart FAB -->
          <button 
            type="button"
            title="Thêm vào giỏ hàng"
            onclick="event.stopPropagation(); CartService.addToCart(${JSON.stringify(product).replace(/"/g, '&quot;')}, 1);"
            class="absolute bottom-3 right-3 w-10 h-10 rounded-full bg-white dark:bg-surface-dark shadow-lg flex items-center justify-center text-on-surface opacity-0 group-hover:opacity-100 transform translate-y-3 group-hover:translate-y-0 transition-all duration-300 hover:bg-electric-blue hover:text-white border border-subtle"
          >
            <span class="material-symbols-outlined text-xl">add_shopping_cart</span>
          </button>
        </div>

        <!-- Product Info -->
        <div class="flex flex-col flex-grow">
          <div class="flex items-center justify-between gap-2 mb-1">
            <span class="text-[11px] font-bold text-outline uppercase tracking-wider">${FormatUtil.escapeHtml(brandName)}</span>
            <div class="flex items-center text-amber-400 text-xs">
              <span class="material-symbols-outlined text-sm fill">star</span>
              <span class="font-bold text-on-surface ml-0.5 text-xs">4.9</span>
            </div>
          </div>

          <a href="/pages/product-detail.html?id=${product.id}" class="font-bold text-sm sm:text-base text-on-surface hover:text-electric-blue transition-colors line-clamp-2 mb-3">
            ${FormatUtil.escapeHtml(product.name)}
          </a>

          <!-- Price & Action -->
          <div class="mt-auto pt-3 border-t border-subtle flex items-center justify-between">
            <div>
              ${price > 0 ? `<p class="text-xs text-outline line-through">${oldPriceFormatted}</p>` : ''}
              <p class="text-base sm:text-lg font-extrabold text-electric-blue font-['Outfit']">${priceFormatted}</p>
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

/**
 * Fallback demo products when database is empty
 */
function renderDemoProducts(container) {
  const demoProducts = [
    {
      id: 1,
      name: 'ASUS ROG Zephyrus G14 OLED RTX 4070',
      brandName: 'ASUS ROG',
      price: 49990000,
      imageUrl: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=600&q=80'
    },
    {
      id: 2,
      name: 'Dell XPS 15 9530 Creator Edition i9 32GB',
      brandName: 'DELL',
      price: 54990000,
      imageUrl: 'https://images.unsplash.com/photo-1593642702821-c8da6771f0c6?auto=format&fit=crop&w=600&q=80'
    },
    {
      id: 3,
      name: 'Lenovo Legion Pro 7i Gen 9 RTX 4080',
      brandName: 'LENOVO',
      price: 64990000,
      imageUrl: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=600&q=80'
    },
    {
      id: 4,
      name: 'Apple MacBook Pro 14 M3 Max 36GB / 1TB',
      brandName: 'APPLE',
      price: 79990000,
      imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=600&q=80'
    },
    {
      id: 5,
      name: 'Razer Blade 16 Dual Mini-LED RTX 4090',
      brandName: 'RAZER',
      price: 99990000,
      imageUrl: 'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?auto=format&fit=crop&w=600&q=80'
    },
    {
      id: 6,
      name: 'HP Omen Transcend 14 OLED Ultra 7',
      brandName: 'HP',
      price: 39990000,
      imageUrl: 'https://images.unsplash.com/photo-1544731612-de292439cc67?auto=format&fit=crop&w=600&q=80'
    },
    {
      id: 7,
      name: 'MSI Stealth 16 AI Studio OLED RTX 4070',
      brandName: 'MSI',
      price: 52990000,
      imageUrl: 'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=600&q=80'
    },
    {
      id: 8,
      name: 'Acer Predator Helios 16 Neo RTX 4060',
      brandName: 'ACER',
      price: 34990000,
      imageUrl: 'https://images.unsplash.com/photo-1587614382346-4ec70e388b28?auto=format&fit=crop&w=600&q=80'
    }
  ];

  renderProducts(demoProducts, container);
}

/**
 * Load categories into navbar dynamically if categories API has custom records
 */
async function loadNavCategories() {
  try {
    const categories = await CategoryAPI.getAllCategories();
    if (categories && categories.length > 0) {
      const navContainer = document.getElementById('nav-categories-list');
      if (!navContainer) return;
      
      let html = `<a class="font-semibold text-sm text-on-surface-variant hover:text-electric-blue transition-colors" href="/pages/products.html">Tất cả sản phẩm</a>`;
      categories.slice(0, 5).forEach(cat => {
        html += `<a class="font-semibold text-sm text-on-surface-variant hover:text-electric-blue transition-colors" href="/pages/products.html?categoryId=${cat.id}">${FormatUtil.escapeHtml(cat.name)}</a>`;
      });
      navContainer.innerHTML = html;
    }
  } catch (err) {
    // Keep default categories in HTML
  }
}
