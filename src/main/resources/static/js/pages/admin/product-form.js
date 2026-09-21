/**
 * HuyCom - Admin Product Create & Edit Form Logic
 */

let editingProductId = null;
let loadedCategories = [];
let loadedBrands = [];

document.addEventListener('DOMContentLoaded', async () => {
  if (!AuthService.isAuthenticated()) {
    window.location.href = '/pages/login.html?redirect=/admin/products.html';
    return;
  }

  await loadSelectOptions();

  const id = FormatUtil.getQueryParams().get('id');
  if (id) {
    editingProductId = Number(id);
    document.getElementById('form-page-title').textContent = `Chỉnh sửa Laptop #LP-${editingProductId}`;
    document.getElementById('btn-save-text').textContent = 'CẬP NHẬT SẢN PHẨM';
    loadProductToEdit(editingProductId);
  }

  initImageUpload();
  initFormSubmit();
});

async function loadSelectOptions() {
  try {
    const [categories, brands] = await Promise.all([
      CategoryAPI.getAllCategories().catch(() => []),
      BrandAPI.getAllBrands().catch(() => [])
    ]);

    loadedCategories = Array.isArray(categories) ? categories : [];
    loadedBrands = Array.isArray(brands) ? brands : [];

    const catDatalist = document.getElementById('category-list-suggestions');
    if (catDatalist) {
      catDatalist.innerHTML = loadedCategories.map(c => `<option value="${FormatUtil.escapeHtml(c.name)}"></option>`).join('');
    }

    const brandDatalist = document.getElementById('brand-list-suggestions');
    if (brandDatalist) {
      brandDatalist.innerHTML = loadedBrands.map(b => `<option value="${FormatUtil.escapeHtml(b.name)}"></option>`).join('');
    }
  } catch (e) {
    console.warn('Lỗi tải danh mục/hãng gợi ý:', e);
  }
}

function updateImagePreview(url) {
  const box = document.getElementById('thumbnail-preview-box');
  const img = document.getElementById('thumbnail-preview-img');
  const txt = document.getElementById('thumbnail-preview-url');

  if (url && url.trim()) {
    img.src = url.trim();
    img.onerror = () => {
      img.src = CONFIG.DEFAULT_PLACEHOLDER_IMAGE;
    };
    txt.textContent = url.trim();
    box.classList.remove('hidden');
    box.classList.add('flex');
  } else {
    box.classList.add('hidden');
    box.classList.remove('flex');
  }
}

function initImageUpload() {
  const thumbnailInput = document.getElementById('p-thumbnail');
  const fileInput = document.getElementById('p-file-input');
  const labelText = document.getElementById('btn-upload-label');

  if (thumbnailInput) {
    thumbnailInput.addEventListener('input', (e) => {
      updateImagePreview(e.target.value);
    });
  }

  if (fileInput) {
    fileInput.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;

      // Validate file size (<= 10MB)
      if (file.size > 10 * 1024 * 1024) {
        Toast.error('Kích thước ảnh tối đa cho phép là 10MB!');
        fileInput.value = '';
        return;
      }

      const originalText = labelText ? labelText.textContent : 'Tải ảnh lên';
      if (labelText) labelText.textContent = 'Đang tải...';

      try {
        const res = await FileAPI.uploadImage(file);
        if (res && res.fileUrl) {
          thumbnailInput.value = res.fileUrl;
          updateImagePreview(res.fileUrl);
          Toast.success('Tải ảnh lên thành công!');
        } else {
          Toast.error(res?.message || 'Không thể lấy URL ảnh đã tải lên');
        }
      } catch (err) {
        Toast.error(err.message || 'Lỗi khi tải ảnh lên máy chủ');
      } finally {
        if (labelText) labelText.textContent = originalText;
        fileInput.value = '';
      }
    });
  }
}

async function loadProductToEdit(id) {
  try {
    const p = await ProductAPI.getProductById(id);
    if (!p) throw new Error('Không tìm thấy sản phẩm');

    document.getElementById('p-name').value = p.name || '';
    document.getElementById('p-price').value = p.basePrice !== undefined && p.basePrice !== null ? p.basePrice : (p.price || '');
    document.getElementById('p-stock').value = p.stockQuantity !== undefined ? p.stockQuantity : 10;
    
    const thumb = p.thumbnailUrl || p.imageUrl || '';
    document.getElementById('p-thumbnail').value = thumb;
    updateImagePreview(thumb);

    document.getElementById('p-desc').value = p.description || '';

    // Set Brand and Category text
    if (p.brandName) {
      document.getElementById('p-brand').value = p.brandName;
    }
    if (p.categoryName) {
      document.getElementById('p-category').value = p.categoryName;
    }

    const spec = p.productSpec || {};
    document.getElementById('spec-cpu').value = spec.cpu || '';
    document.getElementById('spec-gpu').value = spec.gpu || '';
    document.getElementById('spec-ram').value = spec.ram || '';
    document.getElementById('spec-ssd').value = spec.ssd || '';
    document.getElementById('spec-screen').value = spec.screenSize || '';
    document.getElementById('spec-battery').value = spec.battery || '';
  } catch (err) {
    Toast.error('Không thể tải thông tin sản phẩm cần sửa');
  }
}

function initFormSubmit() {
  const form = document.getElementById('product-crud-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('p-name').value.trim();
    const brandName = document.getElementById('p-brand').value.trim();
    const categoryName = document.getElementById('p-category').value.trim();
    const price = Number(document.getElementById('p-price').value);
    const stock = Number(document.getElementById('p-stock').value);
    const thumbnail = document.getElementById('p-thumbnail').value.trim();
    const desc = document.getElementById('p-desc').value.trim();

    const cpu = document.getElementById('spec-cpu').value.trim();
    const gpu = document.getElementById('spec-gpu').value.trim();
    const ram = Number(document.getElementById('spec-ram').value);
    const ssd = Number(document.getElementById('spec-ssd').value);
    const screen = document.getElementById('spec-screen').value.trim();
    const battery = document.getElementById('spec-battery').value.trim();

    if (!name || !brandName || !categoryName || isNaN(price) || isNaN(ram) || isNaN(ssd) || !cpu) {
      Toast.error('Vui lòng điền đầy đủ các thông tin bắt buộc (*)');
      return;
    }

    const payload = {
      name: name,
      brandName: brandName,
      categoryName: categoryName,
      basePrice: price,
      stockQuantity: stock,
      thumbnailUrl: thumbnail || CONFIG.DEFAULT_PLACEHOLDER_IMAGE,
      description: desc,
      productSpec: {
        cpu: cpu,
        gpu: gpu,
        ram: ram,
        ssd: ssd,
        screenSize: screen,
        battery: battery
      }
    };

    const btn = document.getElementById('btn-save-product');
    if (btn) btn.disabled = true;

    try {
      if (editingProductId) {
        await ProductAPI.updateProduct(editingProductId, payload);
        Toast.success('Cập nhật sản phẩm thành công!');
      } else {
        await ProductAPI.createProduct(payload);
        Toast.success('Thêm sản phẩm mới thành công!');
      }

      setTimeout(() => {
        window.location.href = '/admin/products.html';
      }, 600);
    } catch (err) {
      Toast.error(err.message || 'Lỗi khi lưu sản phẩm');
      if (btn) btn.disabled = false;
    }
  });
}
