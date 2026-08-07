/**
 * ============================================================
 * REGISTER PAGE — JavaScript
 * - Validation đầy đủ tất cả fields
 * - API register call
 * - Redirect về login sau khi thành công
 * ============================================================
 */

import { authApi }  from '../api/auth.api.js';
import { authService } from '../services/auth.service.js';
import { toast }    from '../services/toast.service.js';

document.addEventListener('DOMContentLoaded', () => {
  if (authService.isLoggedIn()) {
    window.location.href = '/index.html';
    return;
  }
  initForm();
});

function initForm() {
  const form = document.getElementById('register-form');
  const fields = ['username', 'fullName', 'email', 'password', 'confirmPassword', 'phone'];

  // Clear error on input
  fields.forEach(id => {
    document.getElementById(id)?.addEventListener('input', () => clearFieldError(id));
  });

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideErrors();

    const username        = document.getElementById('username').value.trim();
    const fullName        = document.getElementById('fullName').value.trim();
    const email           = document.getElementById('email').value.trim();
    const password        = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const phone           = document.getElementById('phone').value.trim();
    const address         = document.getElementById('address').value.trim();

    // ── Validation ──
    let valid = true;

    if (!username || username.length < 3 || username.length > 50) {
      showFieldError('username', 'Tên đăng nhập phải từ 3–50 ký tự');
      valid = false;
    } else if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      showFieldError('username', 'Chỉ được dùng chữ cái, số và dấu gạch dưới');
      valid = false;
    }

    if (!fullName) {
      showFieldError('fullName', 'Vui lòng nhập họ và tên');
      valid = false;
    }

    if (!email) {
      showFieldError('email', 'Vui lòng nhập email');
      valid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showFieldError('email', 'Định dạng email không hợp lệ');
      valid = false;
    }

    if (!password || password.length < 6) {
      showFieldError('password', 'Mật khẩu phải có ít nhất 6 ký tự');
      valid = false;
    }

    if (password !== confirmPassword) {
      showFieldError('confirmPassword', 'Mật khẩu xác nhận không khớp');
      valid = false;
    }

    if (!phone) {
      showFieldError('phone', 'Vui lòng nhập số điện thoại');
      valid = false;
    } else if (!/^(0[3-9][0-9]{8})$/.test(phone.replace(/\s/g, ''))) {
      showFieldError('phone', 'Số điện thoại không hợp lệ (VD: 0901234567)');
      valid = false;
    }

    if (!valid) return;

    // ── Submit ──
    setLoading(true);

    try {
      await authApi.register({ username, fullName, email, password, phone, address });

      // Show success
      document.getElementById('success-banner').style.display = 'block';
      document.getElementById('register-form').style.display = 'none';

      toast.success('Đăng ký thành công!', `Chào mừng ${fullName} đến với LaptopHub!`);

      setTimeout(() => {
        window.location.href = `/pages/login.html`;
      }, 2000);

    } catch (err) {
      setLoading(false);

      if (err?.status === 400) {
        const message = err?.message || '';
        if (message.toLowerCase().includes('username')) {
          showFieldError('username', 'Tên đăng nhập đã được sử dụng');
        } else if (message.toLowerCase().includes('email')) {
          showFieldError('email', 'Email này đã được đăng ký');
        } else {
          showBannerError(message || 'Thông tin đăng ký không hợp lệ.');
        }
      } else {
        showBannerError(err?.message || 'Đã xảy ra lỗi. Vui lòng thử lại.');
      }
    }
  });
}

// ─── HELPERS ──────────────────────────────────
function setLoading(isLoading) {
  const btn = document.getElementById('register-btn');
  if (!btn) return;
  btn.disabled = isLoading;
  btn.textContent = isLoading ? 'Đang xử lý...' : 'Tạo tài khoản';
}

function showFieldError(fieldId, message) {
  const input = document.getElementById(fieldId);
  const error = document.getElementById(`${fieldId}-error`);
  if (input) input.classList.add('error');
  if (error) { error.style.display = 'flex'; error.innerHTML = `⚠ ${message}`; }
}

function clearFieldError(fieldId) {
  const input = document.getElementById(fieldId);
  const error = document.getElementById(`${fieldId}-error`);
  if (input) input.classList.remove('error');
  if (error) error.style.display = 'none';
}

function showBannerError(msg) {
  const banner = document.getElementById('error-banner');
  const text   = document.getElementById('error-text');
  if (banner && text) { text.textContent = msg; banner.style.display = 'flex'; }
}

function hideErrors() {
  document.getElementById('error-banner').style.display = 'none';
  ['username','fullName','email','password','confirmPassword','phone'].forEach(id => clearFieldError(id));
}
