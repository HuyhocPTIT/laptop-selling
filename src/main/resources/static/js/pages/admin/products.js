/**
 * HuyCom - Admin Products List Logic
 */

let filterState = {
  name: '',
  categoryId: null,
  brandId: null,
  page: 0,
  size: 10,
  totalPages: 1
};

document.addEventListener('DOMContentLoaded', () => {
  if (!AuthService.isAuthenticated()) {
    window.location.href = '/pages/login.html?redirect=/admin/products.html';
    return;
  }

  loadFilters();
  initFilterEvents();
  loadProducts();
});

async function loadFilters() {
  try {
    const [categories, brands] = await Promise.all([
      CategoryAPI.getAllCategories().catch(() => []),
      BrandAPI.getAllBrands().catch(() => [])
    ]);

    const catSelect = document.getElementById('admin-category-filter');
    if (catSelect && Array.isArray(categories)) {
      categories.forEach(c => {
        catSelect.innerHTML += `<option value="${c.id}">${FormatUtil.escapeHtml(c.name)}</option>`;
      });
    }

    const brandSelect = document.getElementById('admin-brand-filter');
    if (brandSelect && Array.isArray(brands)) {
      brands.forEach(b => {
        brandSelect.innerHTML += `<option value="${b.id}">${FormatUtil.escapeHtml(b.name)}</option>`;
      });
    }
  } catch (e) {
    console.warn(e);
  }
}

function initFilterEvents() {
  const searchInput = document.getElementById('admin-product-search');
  if (searchInput) {
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        filterState.name = searchInput.value.trim();
        filterState.page = 0;
        loadProducts();
      }
    });
  }

  const catSelect = document.getElementById('admin-category-filter');
  if (catSelect) {
    catSelect.addEventListener('change', (e) => {
      filterState.categoryId = e.target.value ? Number(e.target.value) : null;
      filterState.page = 0;
      loadProducts();
    });
  }

  const brandSelect = document.getElementById('admin-brand-filter');
  if (brandSelect) {
    brandSelect.addEventListener('change', (e) => {
      filterState.brandId = e.target.value ? Number(e.target.value) : null;
      filterState.page = 0;
      loadProducts();
    });
  }
}

async function loadProducts() {
  const tbody = document.getElementById('admin-products-tbody');
  if (!tbody) return;

  try {
    const response = await ProductAPI.getProducts({
      name: filterState.name || undefined,
      categoryId: filterState.categoryId || undefined,
      brandId: filterState.brandId || undefined,
      page: filterState.page,
      size: filterState.size
    });

    const products = response && response.content ? response.content : (Array.isArray(response) ? response : []);
    filterState.totalPages = response && response.totalPages ? response.totalPages : 1;

    if (products.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" class="p-8 text-center text-xs text-outline">
            Không tìm thấy sản phẩm nào phù hợp.
          </td>
        </tr>
      `;
      renderPagination();
      return;
    }

    tbody.innerHTML = products.map(p => {
      const price = Number(p.basePrice !== undefined && p.basePrice !== null ? p.basePrice : p.price) || 0;
      const image = p.thumbnailUrl || p.imageUrl || CONFIG.DEFAULT_PLACEHOLDER_IMAGE;
      const spec = p.productSpec || {};
      const specsSummary = [
        spec.cpu,
        spec.gpu,
        spec.ram ? `${spec.ram}GB RAM` : '',
        spec.ssd ? `${spec.ssd >= 1000 ? (spec.ssd/1000) + 'TB' : spec.ssd + 'GB'}` : ''
      ].filter(Boolean).join(' • ') || 'N/A';

      const stock = p.stockQuantity !== undefined ? p.stockQuantity : 10;
      const stockBadge = stock > 0 
        ? `<span class="font-bold text-emerald-600">${stock} máy</span>` 
        : `<span class="font-bold text-red-600">Hết hàng</span>`;

      return `
        <tr class="hover:bg-surface-container-low transition-colors">
          <td class="p-4">
            <div class="flex items-center gap-3">
              <div class="w-12 h-12 rounded-2xl bg-lux-studio flex items-center justify-center p-1.5 flex-shrink-0 border border-subtle">
                <img src="${FormatUtil.escapeHtml(image)}" alt="${FormatUtil.escapeHtml(p.name)}" class="w-full h-full object-contain rounded-lg" onerror="this.src='${CONFIG.DEFAULT_PLACEHOLDER_IMAGE}'">
              </div>
              <div>
                <a href="/pages/product-detail.html?id=${p.id}" class="font-bold text-on-surface hover:text-electric-blue transition-colors line-clamp-1">
                  ${FormatUtil.escapeHtml(p.name)}
                </a>
                <span class="text-[11px] text-outline">ID: #${p.id}</span>
              </div>
            </div>
          </td>
          <td class="p-4">
            <span class="font-bold text-xs block text-on-surface">${FormatUtil.escapeHtml(p.brandName || 'LAPTOP PRO')}</span>
            <span class="text-xs text-outline">${FormatUtil.escapeHtml(p.categoryName || 'Mặc định')}</span>
          </td>
          <td class="p-4 text-xs text-on-surface-variant max-w-xs truncate">
            ${FormatUtil.escapeHtml(specsSummary)}
          </td>
          <td class="p-4 font-mono font-semibold text-lux-ink tabular-nums">
            ${FormatUtil.formatVND(price)}
          </td>
          <td class="p-4 text-xs">
            ${stockBadge}
          </td>
          <td class="p-4 text-right space-x-1">
            <a href="/admin/product-form.html?id=${p.id}" class="p-2 text-lux-muted hover:text-lux-ink hover:bg-lux-studio rounded-full transition-colors inline-block cursor-pointer" title="Sửa">
              <span class="material-symbols-outlined text-base">edit</span>
            </a>
            <button type="button" onclick="handleDeleteProduct(${p.id}, '${FormatUtil.escapeHtml(p.name)}')" class="p-2 text-lux-muted hover:text-red-500 hover:bg-red-500/10 rounded-full transition-colors inline-block cursor-pointer" title="Xóa">
              <span class="material-symbols-outlined text-base">delete</span>
            </button>
          </td>
        </tr>
      `;
    }).join('');

    renderPagination();
  } catch (err) {
    console.error('Error loading admin products:', err);
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="p-6 text-center text-xs text-red-500">
          Không thể tải dữ liệu sản phẩm (${err.message}).
        </td>
      </tr>
    `;
  }
}

function renderPagination() {
  const container = document.getElementById('admin-products-pagination');
  if (!container || filterState.totalPages <= 1) {
    if (container) container.innerHTML = '';
    return;
  }

  let html = `<div class="flex items-center gap-1">`;
  for (let i = 0; i < filterState.totalPages; i++) {
    const active = i === filterState.page;
    html += `
      <button 
        onclick="changeAdminPage(${i})" 
        class="w-8 h-8 rounded-lg text-xs font-bold transition-all ${active ? 'bg-electric-blue text-white shadow-sm' : 'text-on-surface hover:bg-surface-container border border-subtle'}"
      >
        ${i + 1}
      </button>
    `;
  }
  html += `</div>`;
  container.innerHTML = html;
}

window.changeAdminPage = function(page) {
  filterState.page = page;
  loadProducts();
};

window.handleDeleteProduct = async function(id, name) {
  if (!confirm(`Bạn có chắc chắn muốn xóa sản phẩm "${name}" không?`)) return;

  try {
    await ProductAPI.deleteProduct(id);
    Toast.success(`Đã xóa sản phẩm "${name}" thành công!`);
    loadProducts();
  } catch (err) {
    Toast.error(err.message || 'Không thể xóa sản phẩm này');
  }
};
