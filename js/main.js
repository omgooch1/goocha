/**
 * Точка входа ABZAKOVO24.
 */
document.addEventListener('DOMContentLoaded', () => {
  initializeStorage();
  SWRegister.init();
  Toast.init();
  Forms.init();
  Catalog.init();
  Calculator.init();
  initNavigation();
  highlightActiveNav();
});

function initNavigation() {
  const toggle = document.querySelector('.nav__toggle');
  const nav = document.querySelector('.nav');

  toggle?.addEventListener('click', () => {
    nav?.classList.toggle('nav--open');
    toggle.setAttribute('aria-expanded', nav?.classList.contains('nav--open'));
  });

  nav?.querySelectorAll('.nav__link').forEach((link) => {
    link.addEventListener('click', () => nav?.classList.remove('nav--open'));
  });
}

function highlightActiveNav() {
  const page = document.body.dataset.page;
  if (!page) return;

  document.querySelectorAll('.nav__link').forEach((link) => {
    if (link.dataset.nav === page) {
      link.classList.add('nav__link--active');
    }
  });
}
