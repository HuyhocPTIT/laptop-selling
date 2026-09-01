/**
 * LaptopPro - High-Tech Glowing Toast Notification Service
 */
class ToastService {
  constructor() {
    this.container = null;
    this.init();
  }

  init() {
    if (document.getElementById('laptoppro-toast-container')) return;
    this.container = document.createElement('div');
    this.container.id = 'laptoppro-toast-container';
    this.container.className = 'fixed top-24 right-5 z-[9999] flex flex-col gap-3 pointer-events-none max-w-sm w-full';
    document.body.appendChild(this.container);
  }

  show({ title, message, type = 'info', duration = 3500 }) {
    if (!this.container) this.init();

    const toast = document.createElement('div');
    toast.className = `pointer-events-auto transform translate-x-full opacity-0 transition-all duration-300 ease-out flex items-start gap-3 p-4 rounded-xl shadow-xl border backdrop-blur-md ${this._getTypeStyles(type)}`;

    const icon = this._getIcon(type);

    toast.innerHTML = `
      <span class="material-symbols-outlined text-2xl flex-shrink-0">${icon}</span>
      <div class="flex-grow">
        ${title ? `<div class="font-bold text-sm font-['Outfit'] mb-0.5">${title}</div>` : ''}
        <div class="text-sm font-['Inter'] opacity-90">${message}</div>
      </div>
      <button class="text-current opacity-60 hover:opacity-100 transition-opacity p-1" onclick="this.parentElement.remove()">
        <span class="material-symbols-outlined text-base">close</span>
      </button>
    `;

    this.container.appendChild(toast);

    // Trigger animation in
    requestAnimationFrame(() => {
      toast.classList.remove('translate-x-full', 'opacity-0');
      toast.classList.add('translate-x-0', 'opacity-100');
    });

    // Auto dismiss
    setTimeout(() => {
      toast.classList.remove('translate-x-0', 'opacity-100');
      toast.classList.add('translate-x-full', 'opacity-0');
      setTimeout(() => toast.remove(), 300);
    }, duration);
  }

  _getTypeStyles(type) {
    switch (type) {
      case 'success':
        return 'bg-emerald-950/90 text-emerald-200 border-emerald-500/30 shadow-[0_0_20px_rgba(16,185,129,0.2)]';
      case 'error':
        return 'bg-red-950/90 text-red-200 border-red-500/30 shadow-[0_0_20px_rgba(239,68,68,0.2)]';
      case 'warning':
        return 'bg-amber-950/90 text-amber-200 border-amber-500/30 shadow-[0_0_20px_rgba(245,158,11,0.2)]';
      case 'info':
      default:
        return 'bg-slate-900/90 text-cyan-200 border-cyan-500/30 shadow-[0_0_20px_rgba(6,182,212,0.2)]';
    }
  }

  _getIcon(type) {
    switch (type) {
      case 'success': return 'check_circle';
      case 'error': return 'error';
      case 'warning': return 'warning';
      case 'info':
      default: return 'info';
    }
  }

  success(message, title = 'Thành công') {
    this.show({ title, message, type: 'success' });
  }

  error(message, title = 'Lỗi') {
    this.show({ title, message, type: 'error' });
  }

  warning(message, title = 'Cảnh báo') {
    this.show({ title, message, type: 'warning' });
  }

  info(message, title = 'Thông báo') {
    this.show({ title, message, type: 'info' });
  }
}

window.Toast = new ToastService();
