/**
 * ============================================================
 * PROFILE PAGE — JavaScript
 * ============================================================
 */

import { authService } from '../services/auth.service.js';
import { cartService } from '../services/cart.service.js';
import { toast }       from '../services/toast.service.js';

document.addEventListener('DOMContentLoaded', () => {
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

  document.getElementById('btn-profile-logout').addEventListener('click', () => {
    authService.logout();
    cartService.clearCart();
    toast.success('Đã đăng xuất', 'Hẹn gặp lại bạn!');
    setTimeout(() => { window.location.href = '/index.html'; }, 800);
  });
});

function initTheme() {
  const saved = localStorage.getItem('ls_theme') || 'light';
  document.documentElement.setAttribute('data-theme', saved);
  document.getElementById('theme-toggle')?.addEventListener('click', () => {
    const t = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', t);
    localStorage.setItem('ls_theme', t);
  });
}
