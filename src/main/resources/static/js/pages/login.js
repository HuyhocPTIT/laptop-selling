/**
 * ============================================================
 * LOGIN PAGE — JavaScript
 * - Form validation
 * - API login call
 * - Redirect sau login
 * - Show/hide password
 * - Unauthorized banner
 * ============================================================
 */

import { authApi }     from '../api/auth.api.js';
import { authService } from '../services/auth.service.js';
import { toast }       from '../services/toast.service.js';

document.addEventListener('DOMContentLoaded', () => {
  // Nếu đã đăng nhập thì redirect về trang trước đó
  if (authService.isLoggedIn()) {
    const redirect = getRedirectUrl();
    window.location.href = redirect;
    return;
  }

  // Hiện unauthorized banner nếu có
  const params = new URLSearchParams(window.location.search);
  if (params.get('reason') === 'unauthorized') {
    document.getElementById('unauthorized-banner').style.display = 'block';
  }

  initForm();
  initTogglePassword();
});

// ─── REDIRECT URL ─────────────────────────────
function getRedirectUrl() {
  const params = new URLSearchParams(window.location.search);
  const redirect = params.get('redirect');
  if (redirect) {
    try {
      // Chỉ redirect về cùng origin
      const url = new URL(decodeURIComponent(redirect));
      if (url.origin === window.location.origin) return url.href;
    } catch {}
  }
  return '/index.html';
}

// ─── FORM ─────────────────────────────────────
function initForm() {
  const form     = document.getElementById('login-form');
  const loginBtn = document.getElementById('login-btn');

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearErrors();

    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;

    // Validation
    let valid = true;
    if (!username) {
      showFieldError('username', 'Vui lòng nhập tên đăng nhập');
      valid = false;
    }
    if (!password) {
      showFieldError('password', 'Vui lòng nhập mật khẩu');
      valid = false;
    }
    if (!valid) return;

    // Submit
    setLoading(true);

    try {
      await authApi.login({ username, password });

      // Success
      toast.success('Đăng nhập thành công!', `Chào mừng ${username}`);

      // Redirect
      setTimeout(() => {
        const redirect = getRedirectUrl();
        window.location.href = redirect;
      }, 800);

    } catch (err) {
      setLoading(false);

      const status = err?.status;
      if (status === 401 || status === 400) {
        showBannerError('Tên đăng nhập hoặc mật khẩu không chính xác.');
      } else if (status === 0) {
        showBannerError('Mất kết nối. Vui lòng kiểm tra mạng và thử lại.');
      } else {
        showBannerError(err?.message || 'Đã xảy ra lỗi. Vui lòng thử lại sau.');
      }
    }
  });

  // Clear error on input
  ['username', 'password'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', () => {
      clearFieldError(id);
      hideBannerError();
    });
  });
}

// ─── PASSWORD TOGGLE ──────────────────────────
function initTogglePassword() {
  const toggle = document.getElementById('toggle-password');
  const input  = document.getElementById('password');

  toggle?.addEventListener('click', () => {
    const isPassword = input.type === 'password';
    input.type = isPassword ? 'text' : 'password';
    toggle.innerHTML = isPassword
      ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
          <line x1="1" y1="1" x2="23" y2="23"/>
        </svg>`
      : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
        </svg>`;
  });
}

// ─── HELPERS ──────────────────────────────────
function setLoading(isLoading) {
  const btn = document.getElementById('login-btn');
  if (!btn) return;
  btn.disabled = isLoading;
  btn.textContent = isLoading ? 'Đang đăng nhập...' : 'Đăng nhập';
  if (isLoading) btn.classList.add('loading');
  else btn.classList.remove('loading');
}

function showFieldError(fieldId, message) {
  const input = document.getElementById(fieldId);
  const error = document.getElementById(`${fieldId}-error`);
  if (input) input.classList.add('error');
  if (error) {
    error.style.display = 'flex';
    error.innerHTML = `⚠ ${message}`;
  }
}

function clearFieldError(fieldId) {
  const input = document.getElementById(fieldId);
  const error = document.getElementById(`${fieldId}-error`);
  if (input) input.classList.remove('error');
  if (error) error.style.display = 'none';
}

function clearErrors() {
  ['username', 'password'].forEach(id => clearFieldError(id));
  hideBannerError();
}

function showBannerError(msg) {
  const banner = document.getElementById('error-banner');
  const text   = document.getElementById('error-text');
  if (banner && text) {
    text.textContent = msg;
    banner.style.display = 'flex';
  }
}

function hideBannerError() {
  const banner = document.getElementById('error-banner');
  if (banner) banner.style.display = 'none';
  const unBanner = document.getElementById('unauthorized-banner');
  if (unBanner) unBanner.style.display = 'none';
}
