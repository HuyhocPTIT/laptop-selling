/**
 * ============================================================
 * PROFILE PAGE — JavaScript
 * ============================================================
 */

import { authService } from '../services/auth.service.js';
import { cartService } from '../services/cart.service.js';
import { userApi }     from '../api/user.api.js';
import { toast }       from '../services/toast.service.js';

document.addEventListener('DOMContentLoaded', async () => {
  if (!authService.requireAuth('/pages/profile.html')) return;

  initTheme();

  const username = authService.getUsername() || 'User';
  const role = authService.getRole() || 'CUSTOMER';

  document.getElementById('profile-username').textContent = username;
  document.getElementById('profile-avatar').textContent = username.charAt(0).toUpperCase();

  const roleEl = document.getElementById('profile-role');
  roleEl.textContent = role;
  if (role.includes('ADMIN')) {
    roleEl.className = 'badge badge-accent badge-no-dot';
    document.getElementById('admin-panel-link').style.display = 'block';
  }

  // Load User details from /api/users/me
  await loadUserProfile();

  // Form submit
  initProfileForm();

  document.getElementById('btn-profile-logout')?.addEventListener('click', () => {
    authService.logout();
    cartService.clearCart();
    toast.success('Đã đăng xuất', 'Hẹn gặp lại bạn!');
    setTimeout(() => { window.location.href = '/index.html'; }, 800);
  });
});

async function loadUserProfile() {
  try {
    const profile = await userApi.getCurrentUser();
    if (profile) {
      if (profile.fullName) document.getElementById('profile-fullname').value = profile.fullName;
      if (profile.email) document.getElementById('profile-email').value = profile.email;
      if (profile.phone) document.getElementById('profile-phone').value = profile.phone;
      if (profile.address) document.getElementById('profile-address').value = profile.address;
    }
  } catch (err) {
    console.warn('[Profile] Could not fetch user profile:', err);
  }
}

function initProfileForm() {
  const form = document.getElementById('profile-form');
  const btn = document.getElementById('btn-save-profile');

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fullName = document.getElementById('profile-fullname').value.trim();
    const email    = document.getElementById('profile-email').value.trim();
    const phone    = document.getElementById('profile-phone').value.trim();
    const address  = document.getElementById('profile-address').value.trim();

    btn.disabled = true;
    btn.textContent = 'Đang lưu...';

    try {
      await userApi.updateCurrentUser({ fullName, email, phone, address });
      toast.success('Cập nhật thành công!', 'Thông tin cá nhân đã được lưu.');
    } catch (err) {
      toast.apiError(err);
    } finally {
      btn.disabled = false;
      btn.textContent = 'Cập nhật thông tin';
    }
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
