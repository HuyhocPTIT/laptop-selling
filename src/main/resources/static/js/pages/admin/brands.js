/**
 * ============================================================
 * ADMIN BRANDS — JavaScript
 * ============================================================
 */

import { authService } from '../../services/auth.service.js';
import { brandApi }    from '../../api/brand.api.js';
import { toast }       from '../../services/toast.service.js';

document.addEventListener('DOMContentLoaded', async () => {
  if (!authService.requireAdmin()) return;

  initAdminNav();
  initTheme();

  const username = authService.getUsername() || 'Admin';
  const el = document.getElementById('sidebar-username');
  if (el) el.textContent = username;

  document.getElementById('sidebar-logout')?.addEventListener('click', () => {
    authService.logout();
    location.href = '/pages/login.html';
  });

  await loadBrands();
  initModal();
});

async function loadBrands() {
  const tbody = document.getElementById('brands-tbody');
  try {
    const brands = await brandApi.getAll();
    document.getElementById('brand-count-desc').textContent = `Tổng cộng ${brands.length} thương hiệu`;

    if (!brands || brands.length === 0) {
      tbody.innerHTML = '<tr><td colspan="3" class="text-center text-muted">Chưa có thương hiệu nào</td></tr>';
      return;
    }

    tbody.innerHTML = brands.map(b => `
      <tr>
        <td class="font-mono text-xs text-muted">#${b.id}</td>
        <td class="font-semibold text-sm">${escHtml(b.name)}</td>
        <td class="text-sm text-secondary">${escHtml(b.description || '—')}</td>
      </tr>
    `).join('');
  } catch (err) {
    toast.apiError(err);
  }
}

function initModal() {
  const modal = document.getElementById('create-brand-modal');
  const openBtn = document.getElementById('btn-open-create-brand');
  const closeBtn = document.getElementById('close-brand-modal');
  const cancelBtn = document.getElementById('cancel-brand-modal');
  const form = document.getElementById('create-brand-form');

  openBtn.addEventListener('click', () => modal.classList.add('active'));
  closeBtn.addEventListener('click', () => modal.classList.remove('active'));
  cancelBtn.addEventListener('click', () => modal.classList.remove('active'));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('brand-name').value.trim();
    const description = document.getElementById('brand-description').value.trim();

    if (!name) return;

    const submitBtn = document.getElementById('submit-brand-btn');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Đang lưu...';

    try {
      await brandApi.create({ name, description });
      modal.classList.remove('active');
      toast.success('Đã thêm thương hiệu!', `Thương hiệu "${name}" đã được tạo.`);
      document.getElementById('brand-name').value = '';
      document.getElementById('brand-description').value = '';
      await loadBrands();
    } catch (err) {
      toast.apiError(err);
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Lưu thương hiệu';
    }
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

function escHtml(str) {
  return String(str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
