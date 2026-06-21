/**
 * Регистрация Service Worker и индикатор офлайн-режима.
 */
const SWRegister = {
  init() {
    if (!('serviceWorker' in navigator)) return;

    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('sw.js')
        .catch((err) => console.warn('[SW] Регистрация не удалась:', err));
    });

    this.createOfflineBanner();
    window.addEventListener('online', () => this.setOnline(true));
    window.addEventListener('offline', () => this.setOnline(false));
    this.setOnline(navigator.onLine);
  },

  createOfflineBanner() {
    const banner = document.createElement('div');
    banner.id = 'offline-banner';
    banner.className = 'offline-banner';
    banner.textContent = '⚠️ Нет подключения — сайт работает в офлайн-режиме';
    banner.hidden = true;
    document.body.prepend(banner);
    this.banner = banner;
  },

  setOnline(isOnline) {
    if (!this.banner) return;
    this.banner.hidden = isOnline;
  },
};
