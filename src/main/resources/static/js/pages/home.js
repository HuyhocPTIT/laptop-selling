/**
 * HuyCom - Home Page Logic (Minimal Luxury — Apple Studio)
 */
document.addEventListener('DOMContentLoaded', () => {
  initSearchHandler();
  initMobileNav();
  loadTrendingProducts();
});

function initSearchHandler() {
  const searchInput = document.getElementById('header-search-input');
  const mobileSearch = document.getElementById('mobile-header-search');

  const bindEnter = (inputEl) => {
    if (!inputEl) return;
    inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const keyword = inputEl.value.trim();
        if (keyword) {
          window.location.href = `/pages/products.html?name=${encodeURIComponent(keyword)}`;
        }
      }
    });
  };

  bindEnter(searchInput);
  bindEnter(mobileSearch);
}

function initMobileNav() {
  const toggleBtn = document.getElementById('mobile-nav-toggle');
  const drawer = document.getElementById('mobile-nav-drawer');
  if (!toggleBtn || !drawer) return;

  toggleBtn.addEventListener('click', () => {
    drawer.classList.toggle('hidden');
  });
}

async function loadTrendingProducts() {
  const container = document.getElementById('trending-products-grid');
  if (!container) return;

  try {
    const response = await ProductAPI.getProducts({ page: 0, size: 8 });
    const products = (response && response.content) ? response.content : (Array.isArray(response) ? response : []);

    if (products.length > 0) {
      renderProducts(products, container);
    } else {
      renderDemoProducts(container);
    }
  } catch (error) {
    console.warn('Could not load products from API, rendering fallback demo products:', error);
    renderDemoProducts(container);
  }
}

function buildCompactSpecLine(product) {
  const s = product.productSpec;
  if (!s) return 'Chính hãng nguyên seal • Bảo hành 24T';
  const parts = [];
  if (s.cpu) parts.push(s.cpu);
  if (s.gpu) parts.push(s.gpu);
  if (s.ram) parts.push(`${s.ram}GB`);
  if (s.ssd) parts.push(s.ssd >= 1000 ? `${s.ssd / 1000}TB` : `${s.ssd}GB`);
  return parts.length > 0 ? parts.join(' · ') : 'Cấu hình cao cấp chính hãng';
}

function renderProducts(products, container) {
  container.innerHTML = products.map((product) => {
    const brandName = product.brandName || (product.brand ? product.brand.name : 'HUYCOM');
    const imageSrc = product.thumbnailUrl || product.imageUrl || CONFIG.DEFAULT_PLACEHOLDER_IMAGE;
    const price = Number(product.basePrice !== undefined && product.basePrice !== null ? product.basePrice : product.price) || 0;
    const priceFormatted = FormatUtil.formatVND(price);
    const specLine = buildCompactSpecLine(product);
    const safeProductAttr = JSON.stringify(product).replace(/"/g, '&quot;');

    return `
      <article class="group flex flex-col h-full">
        <!-- Minimal Studio Photo Stage -->
        <div
          class="relative w-full aspect-[4/3] rounded-3xl bg-lux-studio border border-subtle group-hover:border-champagne-500/40 p-6 flex items-center justify-center overflow-hidden mb-4 transition-colors cursor-pointer"
          onclick="window.location.href='/pages/product-detail.html?id=${product.id}'"
        >
          <img
            src="${FormatUtil.escapeHtml(imageSrc)}"
            alt="${FormatUtil.escapeHtml(product.name)}"
            class="w-full h-full object-contain rounded-xl group-hover:scale-[1.04] transition-transform duration-500"
            onerror="this.src='${CONFIG.DEFAULT_PLACEHOLDER_IMAGE}'"
          >

          <!-- Quiet Quick Add Button -->
          <button
            type="button"
            title="Thêm vào giỏ hàng"
            aria-label="Thêm ${FormatUtil.escapeHtml(product.name)} vào giỏ hàng"
            onclick="event.stopPropagation(); CartService.addToCart(${safeProductAttr}, 1);"
            class="absolute bottom-3.5 right-3.5 w-9 h-9 rounded-full bg-lux-card/95 border border-subtle text-lux-ink hover:bg-lux-ink hover:text-lux-canvas shadow-sm flex items-center justify-center transition-colors cursor-pointer"
          >
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
          </button>
        </div>

        <!-- Minimal Typography Hierarchy -->
        <div class="flex flex-col flex-grow px-1">
          <div class="flex items-center justify-between gap-2 mb-1">
            <span class="text-[10px] font-mono uppercase tracking-[0.18em] text-lux-muted">${FormatUtil.escapeHtml(brandName)}</span>
            ${product.reviewCount > 0 ? `
              <span class="inline-flex items-center gap-1 text-[11px] font-mono text-lux-muted">
                <svg class="w-3 h-3 text-champagne-500 fill-champagne-500" viewBox="0 0 24 24" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
                <span class="tabular-nums">${Number(product.averageRating || 0).toFixed(1)}</span>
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
            <span class="text-sm sm:text-[15px] font-mono font-semibold text-lux-ink tabular-nums">${priceFormatted}</span>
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

function renderDemoProducts(container) {
  const demoProducts = [
    {
      id: 1,
      name: 'Apple MacBook Pro 14 M3 Max 36GB / 1TB',
      brandName: 'APPLE',
      price: 79990000,
      imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=600&q=80',
      productSpec: { cpu: 'Apple M3 Max', gpu: '30-Core GPU', ram: 36, ssd: 1000 }
    },
    {
      id: 2,
      name: 'Dell XPS 15 9530 Creator Edition OLED',
      brandName: 'DELL',
      price: 54990000,
      imageUrl: 'https://images.unsplash.com/photo-1593642702821-c8da6771f0c6?auto=format&fit=crop&w=600&q=80',
      productSpec: { cpu: 'Core i9-13900H', gpu: 'RTX 4060', ram: 32, ssd: 1000 }
    },
    {
      id: 3,
      name: 'ASUS ROG Zephyrus G14 OLED RTX 4070',
      brandName: 'ASUS ROG',
      price: 49990000,
      imageUrl: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=600&q=80',
      productSpec: { cpu: 'Ryzen 9 8945HS', gpu: 'RTX 4070', ram: 32, ssd: 1000 }
    },
    {
      id: 4,
      name: 'Apple MacBook Air 15 M3 16GB / 512GB',
      brandName: 'APPLE',
      price: 38990000,
      imageUrl: 'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=600&q=80',
      productSpec: { cpu: 'Apple M3', gpu: '10-Core GPU', ram: 16, ssd: 512 }
    },
    {
      id: 5,
      name: 'Lenovo Legion Pro 7i Gen 9 RTX 4080',
      brandName: 'LENOVO',
      price: 64990000,
      imageUrl: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=600&q=80',
      productSpec: { cpu: 'Core i9-14900HX', gpu: 'RTX 4080', ram: 32, ssd: 1000 }
    },
    {
      id: 6,
      name: 'Razer Blade 16 Dual Mini-LED RTX 4090',
      brandName: 'RAZER',
      price: 99990000,
      imageUrl: 'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?auto=format&fit=crop&w=600&q=80',
      productSpec: { cpu: 'Core i9-14900HX', gpu: 'RTX 4090', ram: 64, ssd: 2000 }
    },
    {
      id: 7,
      name: 'HP Omen Transcend 14 OLED Ultra 7',
      brandName: 'HP',
      price: 39990000,
      imageUrl: 'https://images.unsplash.com/photo-1544731612-de292439cc67?auto=format&fit=crop&w=600&q=80',
      productSpec: { cpu: 'Core Ultra 7', gpu: 'RTX 4060', ram: 16, ssd: 1000 }
    },
    {
      id: 8,
      name: 'MSI Stealth 16 AI Studio OLED',
      brandName: 'MSI',
      price: 52990000,
      imageUrl: 'https://images.unsplash.com/photo-1587614382346-4ec70e388b28?auto=format&fit=crop&w=600&q=80',
      productSpec: { cpu: 'Core Ultra 9', gpu: 'RTX 4070', ram: 32, ssd: 1000 }
    }
  ];

  renderProducts(demoProducts, container);
}


