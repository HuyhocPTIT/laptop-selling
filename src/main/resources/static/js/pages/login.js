/**
 * HuyCom - Login & Registration Page Logic
 */

document.addEventListener('DOMContentLoaded', () => {
  initTabs();
  initPasswordToggles();
  initLoginForm();
  initRegisterForm();
  initForgotPasswordModal();

  // If already authenticated, redirect to home or redirect url
  const redirectUrl = FormatUtil.getQueryParams().get('redirect') || '/';
  if (AuthService.isAuthenticated()) {
    window.location.href = redirectUrl;
  }
});

function initTabs() {
  const btnLogin = document.getElementById('tab-btn-login');
  const btnRegister = document.getElementById('tab-btn-register');
  const formLogin = document.getElementById('form-login');
  const formRegister = document.getElementById('form-register');
  const errorAlert = document.getElementById('auth-error-alert');

  const showLogin = () => {
    btnLogin.className = "py-2 rounded-full font-semibold text-xs bg-lux-card text-lux-ink shadow-sm transition-all cursor-pointer";
    btnRegister.className = "py-2 rounded-full font-medium text-xs text-lux-muted hover:text-lux-ink transition-all cursor-pointer";
    formLogin.classList.remove('hidden');
    formRegister.classList.add('hidden');
    if (errorAlert) errorAlert.classList.add('hidden');
  };

  const showRegister = () => {
    btnRegister.className = "py-2 rounded-full font-semibold text-xs bg-lux-card text-lux-ink shadow-sm transition-all cursor-pointer";
    btnLogin.className = "py-2 rounded-full font-medium text-xs text-lux-muted hover:text-lux-ink transition-all cursor-pointer";
    formRegister.classList.remove('hidden');
    formLogin.classList.add('hidden');
    if (errorAlert) errorAlert.classList.add('hidden');
  };

  if (btnLogin && btnRegister) {
    btnLogin.addEventListener('click', showLogin);
    btnRegister.addEventListener('click', showRegister);
  }

  // Check URL parameter
  const tab = FormatUtil.getQueryParams().get('tab');
  if (tab === 'register') {
    showRegister();
  }
}

function initPasswordToggles() {
  document.querySelectorAll('.btn-toggle-pwd').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-target');
      const input = document.getElementById(targetId);
      if (!input) return;

      const icon = btn.querySelector('.material-symbols-outlined');
      if (input.type === 'password') {
        input.type = 'text';
        if (icon) icon.textContent = 'visibility_off';
      } else {
        input.type = 'password';
        if (icon) icon.textContent = 'visibility';
      }
    });
  });
}

function showError(msg) {
  const alert = document.getElementById('auth-error-alert');
  const text = document.getElementById('auth-error-msg');
  if (alert && text) {
    text.textContent = msg;
    alert.classList.remove('hidden');
  }
}

function hideError() {
  const alert = document.getElementById('auth-error-alert');
  if (alert) alert.classList.add('hidden');
}

function initLoginForm() {
  const form = document.getElementById('form-login');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideError();

    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value;

    if (!username || !password) {
      showError('Vui lòng nhập tên đăng nhập và mật khẩu');
      return;
    }

    const btn = document.getElementById('btn-login-submit');
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = '<span class="material-symbols-outlined animate-spin">progress_activity</span> <span>ĐANG XÁC THỰC...</span>';
    }

    try {
      await AuthService.login(username, password);
      Toast.success('Đăng nhập thành công! Chào mừng bạn trở lại.');

      const redirect = FormatUtil.getQueryParams().get('redirect') || '/';
      setTimeout(() => {
        window.location.href = redirect;
      }, 600);
    } catch (err) {
      showError(err.message || 'Tài khoản hoặc mật khẩu không chính xác');
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = '<span>ĐĂNG NHẬP NGAY</span><span class="material-symbols-outlined text-lg">login</span>';
      }
    }
  });
}

function initRegisterForm() {
  const form = document.getElementById('form-register');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideError();

    const username = document.getElementById('reg-username').value.trim();
    const fullName = document.getElementById('reg-fullname').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const phone = document.getElementById('reg-phone').value.trim();
    const address = document.getElementById('reg-address').value.trim();
    const password = document.getElementById('reg-password').value;
    const confirmPassword = document.getElementById('reg-confirm-password').value;

    if (password !== confirmPassword) {
      showError('Mật khẩu xác nhận không trùng khớp');
      return;
    }

    if (password.length < 6) {
      showError('Mật khẩu phải có tối thiểu 6 ký tự');
      return;
    }

    const btn = document.getElementById('btn-register-submit');
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = '<span class="material-symbols-outlined animate-spin">progress_activity</span> <span>ĐANG TẠO TÀI KHOẢN...</span>';
    }

    try {
      await AuthService.register({
        username,
        fullName,
        email,
        phone,
        address,
        password
      });

      Toast.success('Đăng ký tài khoản thành công! Tự động đăng nhập...');

      // Auto login right away
      await AuthService.login(username, password);
      const redirect = FormatUtil.getQueryParams().get('redirect') || '/';
      setTimeout(() => {
        window.location.href = redirect;
      }, 800);

    } catch (err) {
      showError(err.message || 'Đăng ký không thành công. Vui lòng kiểm tra lại thông tin.');
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = '<span>TẠO TÀI KHOẢN MỚI</span><span class="material-symbols-outlined text-lg">person_add</span>';
      }
    }
  });
}

function initForgotPasswordModal() {
  const modal = document.getElementById('forgot-pwd-modal');
  const openBtn = document.getElementById('btn-open-forgot-modal');
  const closeBtn = document.getElementById('btn-close-forgot-modal');
  const step1Form = document.getElementById('form-forgot-step1');
  const step2Form = document.getElementById('form-forgot-step2');
  const backBtn = document.getElementById('btn-back-step1');
  const alertBox = document.getElementById('forgot-alert');

  if (!modal || !openBtn) return;

  let currentEmail = '';

  const showAlert = (msg, isError = true) => {
    if (!alertBox) return;
    alertBox.textContent = msg;
    alertBox.className = isError
      ? 'mb-4 p-3 rounded-xl text-xs font-semibold bg-red-500/10 border border-red-500/30 text-red-600'
      : 'mb-4 p-3 rounded-xl text-xs font-semibold bg-emerald-500/10 border border-emerald-500/30 text-emerald-600';
    alertBox.classList.remove('hidden');
  };

  const resetModalState = () => {
    if (alertBox) alertBox.classList.add('hidden');
    if (step1Form) {
      step1Form.classList.remove('hidden');
      step1Form.reset();
    }
    if (step2Form) {
      step2Form.classList.add('hidden');
      step2Form.reset();
    }
  };

  openBtn.addEventListener('click', (e) => {
    e.preventDefault();
    resetModalState();
    modal.classList.remove('hidden');
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', () => modal.classList.add('hidden'));
  }

  if (backBtn) {
    backBtn.addEventListener('click', () => {
      if (alertBox) alertBox.classList.add('hidden');
      step2Form.classList.add('hidden');
      step1Form.classList.remove('hidden');
    });
  }

  if (step1Form) {
    step1Form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('forgot-email').value.trim();
      if (!email) return;

      const btn = document.getElementById('btn-send-otp');
      if (btn) btn.disabled = true;

      try {
        const res = await AuthAPI.forgotPassword(email);
        currentEmail = email;
        step1Form.classList.add('hidden');
        step2Form.classList.remove('hidden');
        const otpHint = res && res.devOtp ? ` (Mã OTP thử nghiệm: ${res.devOtp})` : '';
        showAlert((res?.message || 'Đã gửi mã OTP.') + otpHint, false);
      } catch (err) {
        showAlert(err.message || 'Không thể gửi yêu cầu khôi phục mật khẩu', true);
      } finally {
        if (btn) btn.disabled = false;
      }
    });
  }

  if (step2Form) {
    step2Form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const otp = document.getElementById('reset-otp').value.trim();
      const newPassword = document.getElementById('reset-new-password').value;
      const confirmPassword = document.getElementById('reset-confirm-password').value;

      if (newPassword !== confirmPassword) {
        showAlert('Mật khẩu xác nhận không trùng khớp!', true);
        return;
      }

      const btn = document.getElementById('btn-reset-pwd');
      if (btn) btn.disabled = true;

      try {
        const res = await AuthAPI.resetPassword({
          email: currentEmail,
          otp,
          newPassword
        });
        Toast.success(res?.message || 'Đặt lại mật khẩu thành công!');
        modal.classList.add('hidden');
      } catch (err) {
        showAlert(err.message || 'Mã OTP không hợp lệ hoặc đã hết hạn', true);
      } finally {
        if (btn) btn.disabled = false;
      }
    });
  }
}
