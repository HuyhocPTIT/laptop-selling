(() => {
  'use strict';

  const storageKey = 'huycom_theme';
  const root = document.documentElement;
  let theme = 'light';
  try {
    theme = localStorage.getItem(storageKey) === 'dark' ? 'dark' : 'light';
  } catch (_) { /* Theme switching also works when storage is unavailable. */ }

  function applyTheme(value) {
    theme = value;
    root.classList.toggle('dark', theme === 'dark');
    root.classList.toggle('light', theme === 'light');
    root.style.colorScheme = theme;
    document.querySelectorAll('[data-theme-toggle]').forEach(button => {
      const label = theme === 'dark' ? 'Bật giao diện sáng' : 'Bật giao diện tối';
      button.setAttribute('aria-label', label);
      button.setAttribute('title', label);
      button.setAttribute('aria-pressed', String(theme === 'dark'));
      button.querySelector('span').textContent = theme === 'dark' ? 'light_mode' : 'dark_mode';
    });
  }

  // Apply the saved preference before the page renders.
  applyTheme(theme);
  document.addEventListener('DOMContentLoaded', () => {
    const actions = document.getElementById('navbar-user-actions');
    const logo = document.querySelector('.glass-header a[href="/"]');
    const container = actions?.parentElement || logo?.parentElement || document.querySelector('main > header');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'theme-toggle';
    button.setAttribute('data-theme-toggle', '');
    button.innerHTML = '<span class="material-symbols-outlined" aria-hidden="true"></span>';
    if (container) {
      if (actions) container.insertBefore(button, actions);
      else container.appendChild(button);
    } else {
      button.classList.add('theme-toggle-floating');
      document.body.appendChild(button);
    }
    applyTheme(theme);
    button.addEventListener('click', () => {
      applyTheme(theme === 'dark' ? 'light' : 'dark');
      try { localStorage.setItem(storageKey, theme); } catch (_) { /* Optional persistence. */ }
    });
  });
  window.addEventListener('storage', event => {
    if (event.key === storageKey || event.key === null) {
      applyTheme(event.newValue === 'dark' ? 'dark' : 'light');
    }
  });
})();
