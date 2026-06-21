/**
 * Рендеринг и фильтрация каталога.
 */
const Catalog = {
  gridEl: null,
  filtersEl: null,
  sortEl: null,

  categoryLabels: Object.fromEntries(
    SeedData.categories.filter((c) => c.id !== 'all').map((c) => [c.id, c.label])
  ),

  init() {
    this.gridEl = document.getElementById('catalog-grid');
    this.filtersEl = document.getElementById('catalog-filters');
    this.sortEl = document.getElementById('catalog-sort');

    if (!this.gridEl) return;

    this.renderFilters();
    this.bindEvents();
    this.render();
  },

  renderFilters() {
    if (!this.filtersEl) return;

    const prefs = Storage.getPreferences();

    this.filtersEl.innerHTML = SeedData.categories
      .map(
        (cat) => `
        <button
          class="filter-btn${prefs.category === cat.id ? ' filter-btn--active' : ''}"
          data-category="${cat.id}"
          type="button"
        >${cat.label}</button>
      `
      )
      .join('');

    if (this.sortEl) {
      this.sortEl.value = prefs.sort;
    }
  },

  bindEvents() {
    this.filtersEl?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-category]');
      if (!btn) return;

      Storage.setPreferences({ category: btn.dataset.category });
      this.renderFilters();
      this.render();
    });

    this.sortEl?.addEventListener('change', () => {
      Storage.setPreferences({ sort: this.sortEl.value });
      this.render();
    });

    this.gridEl?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-rent]');
      if (!btn) return;

      const item = Storage.getCatalog().find((i) => i.id === btn.dataset.rent);
      if (item) {
        if (item.available <= 0) {
          Toast.show('К сожалению, этой позиции сейчас нет в наличии', 'error');
          return;
        }
        Forms.openRentalModal(item);
      }
    });
  },

  getFilteredItems() {
    const prefs = Storage.getPreferences();
    let items = [...Storage.getCatalog()];

    if (prefs.category && prefs.category !== 'all') {
      items = items.filter((i) => i.category === prefs.category);
    }

    switch (prefs.sort) {
      case 'price-asc':
        items.sort((a, b) => a.pricePerDay - b.pricePerDay);
        break;
      case 'price-desc':
        items.sort((a, b) => b.pricePerDay - a.pricePerDay);
        break;
      case 'name-asc':
        items.sort((a, b) => a.name.localeCompare(b.name, 'ru'));
        break;
      default:
        break;
    }

    return items;
  },

  formatPrice(value) {
    return new Intl.NumberFormat('ru-RU').format(value);
  },

  renderImage(item) {
    const isUrl = typeof item.image === 'string' && (item.image.includes('/') || item.image.includes('.'));
    if (isUrl) {
      return `<img class="catalog-card__img" src="${item.image}" alt="${item.name}" loading="lazy">`;
    }
    return `<div class="catalog-card__icon">${item.image}</div>`;
  },

  render() {
    const items = this.getFilteredItems();

    if (items.length === 0) {
      this.gridEl.innerHTML = `<div class="catalog-empty"><p>В этой категории пока нет позиций.</p></div>`;
      return;
    }

    this.gridEl.innerHTML = items
      .map((item) => {
        const outOfStock = item.available <= 0;
        const stockClass = item.available <= 5 && !outOfStock ? ' catalog-card__stock--low' : '';
        const stockText = outOfStock
          ? 'Нет в наличии'
          : item.available <= 5
            ? `Осталось ${item.available} шт.`
            : `В наличии: ${item.available} шт.`;

        return `
          <article class="catalog-card${outOfStock ? ' catalog-card--disabled' : ''}" data-id="${item.id}">
            ${this.renderImage(item)}
            <div class="catalog-card__category">${this.categoryLabels[item.category] || item.category}</div>
            <h3 class="catalog-card__name">${item.name}</h3>
            <p class="catalog-card__desc">${item.description}</p>
            <div class="catalog-card__meta">
              <div>
                <div class="catalog-card__price">
                  ${this.formatPrice(item.pricePerDay)} ₽
                  <small>/ сутки</small>
                </div>
                <div class="catalog-card__deposit">Залог: ${this.formatPrice(item.deposit)} ₽</div>
              </div>
              <div>
                <div class="catalog-card__stock${stockClass}${outOfStock ? ' catalog-card__stock--out' : ''}">${stockText}</div>
                <button class="btn btn--primary btn--sm" data-rent="${item.id}" type="button" style="margin-top:8px"${outOfStock ? ' disabled' : ''}>
                  ${outOfStock ? 'Недоступно' : 'Оставить заявку'}
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  },
};
