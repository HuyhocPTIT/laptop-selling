/**
 * ============================================================
 * ADMIN CATEGORIES — JavaScript
 * ============================================================
 */

import { authService } from '../../services/auth.service.js';
import { categoryApi } from '../../api/category.api.js';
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

  await loadCategories();
  initModal();
});

async function loadCategories() {
  const tbody = document.getElementById('categories-tbody');
  try {
    const cats = await categoryApi.getAll();
    document.getElementById('cat-count-desc').textContent = `Tổng cộng ${cats.length} danh mục`;

    if (!cats || cats.length === 0) {
      tbody.innerHTML = '<tr><td colspan="3" class="text-center text-muted">Chưa có danh mục nào</td></tr>';
      return;
    }

    tbody.innerHTML = cats.map(c => `
      <tr>
        <td class="font-mono text-xs text-muted">#${c.id}</td>
        <td class="font-semibold text-sm">${escHtml(c.name)}</td>
        <td class="text-sm text-secondary">${escHtml(c.description || '—')}</td>
      </tr>
    `).join('');
  } catch (err) {
    toast.apiError(err);
  }
}

function initModal() {
  const modal = document.getElementById('create-cat-modal');
  const openBtn = document.getElementById('btn-open-create-cat');
  const closeBtn = document.getElementById('close-cat-modal');
  const cancelBtn = document.getElementById('cancel-cat-modal');
  const form = document.getElementById('create-cat-form');

  openBtn.addEventListener('click', () => modal.classList.add('active'));
  closeBtn.addEventListener('click', () => modal.classList.remove('active'));
  cancelBtn.addEventListener('click', () => modal.classList.remove('active'));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('cat-name').value.trim();
    const description = document.getElementById('cat-description').value.trim();

    if (!name) return;

    const submitBtn = document.getElementById('submit-cat-btn');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Đang lưu...';

    try {
      await categoryApi.create({ name, description });
      modal.classList.remove('active');
      toast.success('Đã thêm danh mục!', `Danh mục "${name}" đã được tạo.`);
      document.getElementById('cat-name').value = '';
      document.getElementById('cat-description').value = '';
      await loadCategories();
    } catch (err) {
      toast.apiError(err);
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Lưu danh mục';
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
