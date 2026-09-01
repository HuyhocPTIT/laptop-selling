/**
 * LaptopPro - Login & Registration Page Logic
 */

document.addEventListener('DOMContentLoaded', () => {
  initTabs();
  initPasswordToggles();
  initLoginForm();
  initRegisterForm();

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
    btnLogin.className = "flex-1 pb-3 font-bold text-sm text-electric-blue border-b-2 border-electric-blue transition-colors font-['Outfit']";
    btnRegister.className = "flex-1 pb-3 font-bold text-sm text-outline hover:text-electric-blue transition-colors font-['Outfit']";
    formLogin.classList.remove('hidden');
    formRegister.classList.add('hidden');
    if (errorAlert) errorAlert.classList.add('hidden');
  };

  const showRegister = () => {
    btnRegister.className = "flex-1 pb-3 font-bold text-sm text-electric-blue border-b-2 border-electric-blue transition-colors font-['Outfit']";
    btnLogin.className = "flex-1 pb-3 font-bold text-sm text-outline hover:text-electric-blue transition-colors font-['Outfit']";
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
