/**
 * ============================================================
 * LOGIN PAGE — JavaScript
 * ============================================================
 */

import { authApi }     from '../api/auth.api.js';
import { authService } from '../services/auth.service.js';
import { toast }       from '../services/toast.service.js';

document.addEventListener('DOMContentLoaded', () => {
  initTheme();

  // Redirect if already logged in
  if (authService.isLoggedIn()) {
    window.location.href = getRedirectUrl();
    return;
  }

  // Check URL params
  const params = new URLSearchParams(window.location.search);
  if (params.get('reason') === 'unauthorized') {
    showError('Phiên đăng nhập đã hết hạn hoặc bạn không có quyền truy cập. Vui lòng đăng nhập lại.');
  }

  initForm();
  initTogglePassword();
  initDemoFill();
});

function getRedirectUrl() {
  const params = new URLSearchParams(window.location.search);
  const redirect = params.get('redirect');
  if (redirect) {
    try {
      const url = new URL(decodeURIComponent(redirect));
      if (url.origin === window.location.origin) return url.href;
    } catch {
      if (redirect.startsWith('/')) return redirect;
    }
  }
  return '/index.html';
}

function initForm() {
  const form = document.getElementById('login-form');
  const btn  = document.getElementById('btn-login');

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideError();

    const username = document.getElementById('username')?.value.trim();
    const password = document.getElementById('password')?.value;

    if (!username) {
      showError('Vui lòng nhập tên đăng nhập.');
      document.getElementById('username')?.focus();
      return;
    }
    if (!password) {
      showError('Vui lòng nhập mật khẩu.');
      document.getElementById('password')?.focus();
      return;
    }

    btn.disabled = true;
    btn.textContent = 'Đang đăng nhập...';

    try {
      await authApi.login({ username, password });
      toast.success('Đăng nhập thành công!', `Xin chào, ${username}`);

      setTimeout(() => {
        window.location.href = getRedirectUrl();
      }, 500);

    } catch (err) {
      btn.disabled = false;
      btn.textContent = 'Đăng nhập';

      const status = err?.status;
      if (status === 401 || status === 400) {
        showError('Tên đăng nhập hoặc mật khẩu không chính xác.');
      } else if (status === 0) {
        showError('Không thể kết nối đến máy chủ. Vui lòng kiểm tra mạng.');
      } else {
        showError(err?.message || 'Đã có lỗi xảy ra. Vui lòng thử lại sau.');
      }
    }
  });

  ['username', 'password'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', hideError);
  });
}

function initTogglePassword() {
  const toggle = document.getElementById('toggle-password');
  const input  = document.getElementById('password');

  toggle?.addEventListener('click', () => {
    const isPassword = input.type === 'password';
    input.type = isPassword ? 'text' : 'password';
    toggle.innerHTML = isPassword
      ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`
      : `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`;
  });
}

function initDemoFill() {
  document.getElementById('fill-admin')?.addEventListener('click', () => {
    document.getElementById('username').value = 'admin';
    document.getElementById('password').value = 'admin123';
    hideError();
  });

  document.getElementById('fill-customer')?.addEventListener('click', () => {
    document.getElementById('username').value = 'customer';
    document.getElementById('password').value = 'customer123';
    hideError();
  });
}

function showError(msg) {
  const el = document.getElementById('login-error');
  const text = document.getElementById('login-error-text');
  if (el && text) {
    text.textContent = msg;
    el.style.display = 'flex';
  }
}

function hideError() {
  const el = document.getElementById('login-error');
  if (el) el.style.display = 'none';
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
