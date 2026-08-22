/**
 * ============================================================
 * REGISTER PAGE — JavaScript
 * ============================================================
 */

import { authApi }     from '../api/auth.api.js';
import { authService } from '../services/auth.service.js';
import { toast }       from '../services/toast.service.js';

document.addEventListener('DOMContentLoaded', () => {
  initTheme();

  if (authService.isLoggedIn()) {
    window.location.href = '/index.html';
    return;
  }

  initForm();
});

function initForm() {
  const form = document.getElementById('register-form');
  const btn  = document.getElementById('btn-register');

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideError();

    const username = document.getElementById('username')?.value.trim();
    const password = document.getElementById('password')?.value;
    const fullName = document.getElementById('fullName')?.value.trim();
    const email    = document.getElementById('email')?.value.trim();
    const phone    = document.getElementById('phone')?.value.trim();
    const address  = document.getElementById('address')?.value.trim();

    // Validations
    if (!username) {
      showError('Vui lòng nhập tên đăng nhập.');
      document.getElementById('username')?.focus();
      return;
    }
    if (username.length < 3) {
      showError('Tên đăng nhập phải có ít nhất 3 ký tự.');
      document.getElementById('username')?.focus();
      return;
    }
    if (!password || password.length < 6) {
      showError('Mật khẩu phải có ít nhất 6 ký tự.');
      document.getElementById('password')?.focus();
      return;
    }
    if (!fullName) {
      showError('Vui lòng nhập họ và tên.');
      document.getElementById('fullName')?.focus();
      return;
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showError('Vui lòng nhập địa chỉ email hợp lệ.');
      document.getElementById('email')?.focus();
      return;
    }
    if (phone && !/^(0|\+84)[0-9]{9}$/.test(phone.replace(/\s+/g, ''))) {
      showError('Số điện thoại không đúng định dạng Việt Nam.');
      document.getElementById('phone')?.focus();
      return;
    }

    btn.disabled = true;
    btn.textContent = 'Đang xử lý đăng ký...';

    try {
      await authApi.register({ username, password, fullName, email, phone, address });

      const successEl = document.getElementById('register-success');
      if (successEl) successEl.style.display = 'flex';
      toast.success('Đăng ký thành công!', 'Chuyển hướng đến đăng nhập...');

      setTimeout(() => {
        window.location.href = '/pages/login.html';
      }, 1200);

    } catch (err) {
      btn.disabled = false;
      btn.textContent = 'Tạo tài khoản';
      showError(err?.message || 'Đăng ký thất bại. Tên đăng nhập hoặc Email có thể đã tồn tại.');
    }
  });

  ['username', 'password', 'fullName', 'email', 'phone', 'address'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', hideError);
  });
}

function showError(msg) {
  const el = document.getElementById('register-error');
  const text = document.getElementById('register-error-text');
  if (el && text) {
    text.textContent = msg;
    el.style.display = 'flex';
  }
}

function hideError() {
  const el = document.getElementById('register-error');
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
