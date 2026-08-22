/**
 * ============================================================
 * ADMIN PRODUCT FORM — JavaScript (Add / Edit)
 * ============================================================
 */

import { authService }  from '../../services/auth.service.js';
import { productApi }   from '../../api/product.api.js';
import { categoryApi }  from '../../api/category.api.js';
import { brandApi }     from '../../api/brand.api.js';
import { toast }        from '../../services/toast.service.js';

let editingId = null;

document.addEventListener('DOMContentLoaded', async () => {
  if (!authService.requireAdmin()) return;

  initAdminNav();
  initTheme();

  const username = authService.getUsername() || 'Admin';
  const el = document.getElementById('sidebar-username');
  if (el) el.textContent = username;
  const av = document.getElementById('sidebar-avatar');
  if (av) av.textContent = username.charAt(0).toUpperCase();

  document.getElementById('sidebar-logout')?.addEventListener('click', () => {
    authService.logout();
    location.href = '/pages/login.html';
  });

  // Detect edit mode
  const params = new URLSearchParams(window.location.search);
  editingId = params.get('id') ? parseInt(params.get('id')) : null;

  if (editingId) {
    document.getElementById('form-title').textContent = 'Chỉnh sửa sản phẩm';
    document.getElementById('page-title').textContent = 'Chỉnh sửa sản phẩm';
    document.getElementById('breadcrumb-current').textContent = 'Chỉnh sửa';
  }

  // Load categories and brands for selects
  await Promise.all([
    loadCategories(),
    loadBrands(),
    editingId ? loadProductData(editingId) : Promise.resolve(),
  ]);

  initForm();
});

async function loadCategories() {
  const select = document.getElementById('product-category');
  try {
    const cats = await categoryApi.getAll();
    cats.forEach(c => {
      const opt = document.createElement('option');
      opt.value = c.id;
      opt.textContent = c.name;
      select.appendChild(opt);
    });
  } catch (e) { console.warn('Cannot load categories'); }
}

async function loadBrands() {
  const select = document.getElementById('product-brand');
  try {
    const brands = await brandApi.getAll();
    brands.forEach(b => {
      const opt = document.createElement('option');
      opt.value = b.id;
      opt.textContent = b.name;
      select.appendChild(opt);
    });
  } catch (e) { console.warn('Cannot load brands'); }
}

async function loadProductData(id) {
  document.getElementById('form-loading').style.display = 'flex';
  document.getElementById('product-form').style.display = 'none';
  try {
    const p = await productApi.getById(id);
    fillForm(p);
  } catch (err) {
    toast.apiError(err);
  } finally {
    document.getElementById('form-loading').style.display = 'none';
    document.getElementById('product-form').style.display = 'block';
  }
}

function fillForm(p) {
  const set = (id, val) => { const el = document.getElementById(id); if (el) el.value = val ?? ''; };

  set('product-name',        p.name);
  set('product-thumbnail',   p.thumbnailUrl);
  set('product-description', p.description);
  set('product-price',       p.basePrice);
  set('product-stock',       p.stockQuantity);
  set('product-status',      p.status || 'ACTIVE');

  // Category & Brand: match by name or id
  const catSelect = document.getElementById('product-category');
  const brdSelect = document.getElementById('product-brand');
  [...catSelect.options].forEach(o => { if (o.textContent === p.categoryName) o.selected = true; });
  [...brdSelect.options].forEach(o => { if (o.textContent === p.brandName) o.selected = true; });

  // Specs
  const spec = p.productSpec || {};
  set('spec-cpu',        spec.cpu);
  set('spec-gpu',        spec.gpu);
  set('spec-ram',        spec.ram);
  set('spec-ssd',        spec.ssd);
  set('spec-screen',     spec.screenSize);
  set('spec-resolution', spec.resolution);
  set('spec-battery',    spec.battery);
  set('spec-weight',     spec.weight);
  set('spec-os',         spec.operatingSystem);
}

function initForm() {
  const form = document.getElementById('product-form');
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearErrors();

    const name       = document.getElementById('product-name').value.trim();
    const price      = parseFloat(document.getElementById('product-price').value);
    const stock      = parseInt(document.getElementById('product-stock').value);
    const categoryId = parseInt(document.getElementById('product-category').value);
    const brandId    = parseInt(document.getElementById('product-brand').value);

    let valid = true;
    if (!name) { showErr('name-error', 'Vui lòng nhập tên sản phẩm'); valid = false; }
    if (isNaN(price) || price < 0) { showErr('price-error', 'Vui lòng nhập giá hợp lệ'); valid = false; }
    if (isNaN(stock) || stock < 0) { showErr('stock-error', 'Vui lòng nhập số lượng hợp lệ'); valid = false; }
    if (!categoryId) { showErr('category-error', 'Vui lòng chọn danh mục'); valid = false; }
    if (!brandId)    { showErr('brand-error',    'Vui lòng chọn thương hiệu'); valid = false; }
    if (!valid) return;

    const payload = {
      name,
      thumbnailUrl: document.getElementById('product-thumbnail').value.trim() || null,
      description:  document.getElementById('product-description').value.trim() || null,
      basePrice:    price,
      stockQuantity: stock,
      status:       document.getElementById('product-status').value,
      categoryId,
      brandId,
      productSpec: {
        cpu:             document.getElementById('spec-cpu').value.trim() || null,
        gpu:             document.getElementById('spec-gpu').value.trim() || null,
        ram:             parseFloat(document.getElementById('spec-ram').value) || null,
        ssd:             parseFloat(document.getElementById('spec-ssd').value) || null,
        screenSize:      parseFloat(document.getElementById('spec-screen').value) || null,
        resolution:      document.getElementById('spec-resolution').value.trim() || null,
        battery:         parseFloat(document.getElementById('spec-battery').value) || null,
        weight:          parseFloat(document.getElementById('spec-weight').value) || null,
        operatingSystem: document.getElementById('spec-os').value.trim() || null,
      },
    };

    setLoading(true);
    try {
      if (editingId) {
        await productApi.update(editingId, payload);
        toast.success('Cập nhật thành công!', `Sản phẩm "${name}" đã được cập nhật.`);
      } else {
        await productApi.create(payload);
        toast.success('Thêm sản phẩm thành công!', `Sản phẩm "${name}" đã được tạo.`);
      }
      setTimeout(() => { window.location.href = '/admin/products.html'; }, 1200);
    } catch (err) {
      setLoading(false);
      toast.apiError(err);
    }
  });
}

// ─── HELPERS ─────────────────────────────────
function setLoading(loading) {
  const btn = document.getElementById('submit-btn');
  btn.disabled = loading;
  btn.textContent = loading ? 'Đang lưu...' : 'Lưu sản phẩm';
}

function showErr(id, msg) {
  const el = document.getElementById(id);
  if (el) { 
    el.style.display = 'inline-flex';
    el.style.alignItems = 'center';
    el.style.gap = '4px';
    el.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg> ${escHtml(msg)}`; 
  }
}

function clearErrors() {
  ['name-error','price-error','stock-error','category-error','brand-error'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  });
}

function initAdminNav() {
  const sidebar = document.getElementById('admin-sidebar');
  const toggle  = document.getElementById('sidebar-toggle');
  const overlay = document.getElementById('sidebar-overlay');
  toggle?.addEventListener('click', () => {
    sidebar?.classList.toggle('open');
    if (overlay) overlay.style.display = sidebar?.classList.contains('open') ? 'block' : 'none';
  });
  overlay?.addEventListener('click', () => {
    sidebar?.classList.remove('open');
    if (overlay) overlay.style.display = 'none';
  });
}

function initTheme() {
  const saved = localStorage.getItem('ls_theme') || 'light';
  document.documentElement.setAttribute('data-theme', saved);
  document.getElementById('theme-toggle')?.addEventListener('click', () => {
    const t = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', t);
    localStorage.setItem('ls_theme', t);
  });
}
