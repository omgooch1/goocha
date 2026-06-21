/**
 * Формы заявок, обратной связи, Telegram и калькулятор.
 */
const Forms = {
  modalEl: null,
  rentalFormEl: null,
  feedbackFormEl: null,
  selectedItem: null,

  init() {
    this.modalEl = document.getElementById('rental-modal');
    this.rentalFormEl = document.getElementById('rental-form');
    this.feedbackFormEl = document.getElementById('feedback-form');

    this.bindFormTabs();
    this.bindRentalForm();
    this.bindFeedbackForm();
    this.bindModalClose();
    this.renderContacts();
    this.renderMap();
  },

  bindFormTabs() {
    const tabs = document.querySelectorAll('[data-form-tab]');
    const panels = document.querySelectorAll('[data-form-panel]');

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.dataset.formTab;
        tabs.forEach((t) => t.classList.toggle('form-tab--active', t === tab));
        panels.forEach((p) =>
          p.classList.toggle('form-panel--active', p.dataset.formPanel === target)
        );
      });
    });
  },

  bindRentalForm() {
    this.rentalFormEl?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!this.validateRentalForm()) return;

      const formData = new FormData(this.rentalFormEl);
      const dateFrom = formData.get('dateFrom');
      const dateTo = formData.get('dateTo');
      const calc = Calculator.calcFull(
        this.selectedItem.pricePerDay,
        this.selectedItem.deposit,
        dateFrom,
        dateTo
      );

      const payload = {
        itemId: this.selectedItem?.id,
        itemName: this.selectedItem?.name,
        name: formData.get('name').trim(),
        phone: formData.get('phone').trim(),
        email: formData.get('email').trim(),
        dateFrom,
        dateTo,
        days: calc.days,
        pricePerDay: this.selectedItem.pricePerDay,
        totalPrice: calc.rentalTotal,
        deposit: this.selectedItem.deposit,
        grandTotal: calc.grandTotal,
        comment: formData.get('comment')?.trim() || '',
      };

      const entry = Storage.addApplication(payload);

      if (!entry) {
        Toast.show('Не удалось сохранить заявку. Проверьте память браузера.', 'error');
        return;
      }

      if (this.selectedItem?.available > 0) {
        Storage.decrementStock(this.selectedItem.id);
        Catalog.render();
      }

      const tgResult = await Telegram.notifyRental({ ...entry, ...payload });

      this.closeRentalModal();
      this.rentalFormEl.reset();

      if (tgResult.ok) {
        Toast.show(`Заявка №${entry.id.slice(0, 8)} отправлена менеджеру!`, 'success');
      } else if (Telegram.isConfigured()) {
        Toast.show(`Заявка сохранена (№${entry.id.slice(0, 8)}), но Telegram недоступен`, 'error');
      } else {
        Toast.show(`Заявка №${entry.id.slice(0, 8)} сохранена. Мы свяжемся с вами!`, 'success');
      }
    });
  },

  bindFeedbackForm() {
    this.feedbackFormEl?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!this.validateFeedbackForm()) return;

      const formData = new FormData(this.feedbackFormEl);
      const payload = {
        name: formData.get('name').trim(),
        email: formData.get('email').trim(),
        message: formData.get('message').trim(),
      };

      const entry = Storage.addFeedback(payload);

      if (!entry) {
        Toast.show('Не удалось сохранить сообщение.', 'error');
        return;
      }

      const tgResult = await Telegram.notifyFeedback({ ...entry, ...payload });
      this.feedbackFormEl.reset();

      if (tgResult.ok) {
        Toast.show('Сообщение отправлено менеджеру!', 'success');
      } else {
        Toast.show('Сообщение сохранено. Спасибо за обратную связь!', 'success');
      }
    });
  },

  bindModalClose() {
    this.modalEl?.addEventListener('click', (e) => {
      if (e.target === this.modalEl || e.target.closest('[data-modal-close]')) {
        this.closeRentalModal();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this.closeRentalModal();
    });
  },

  openRentalModal(item) {
    this.selectedItem = item;
    const infoEl = document.getElementById('modal-item-info');
    if (infoEl) {
      infoEl.innerHTML = `
        <div class="modal__item-row">
          <img class="modal__item-img" src="${item.image}" alt="${item.name}" loading="lazy">
          <div>
            <strong>${item.name}</strong><br>
            ${Catalog.formatPrice(item.pricePerDay)} ₽/сутки · Залог ${Catalog.formatPrice(item.deposit)} ₽
          </div>
        </div>
      `;
    }

    const dateFrom = this.rentalFormEl?.querySelector('[name="dateFrom"]');
    const dateTo = this.rentalFormEl?.querySelector('[name="dateTo"]');
    const today = new Date().toISOString().split('T')[0];
    if (dateFrom) dateFrom.min = today;
    if (dateTo) dateTo.min = today;

    Calculator.update(item);
    this.modalEl?.classList.add('modal-overlay--open');
    document.body.style.overflow = 'hidden';
  },

  closeRentalModal() {
    this.modalEl?.classList.remove('modal-overlay--open');
    document.body.style.overflow = '';
    this.selectedItem = null;
    this.clearErrors(this.rentalFormEl);
  },

  validateRentalForm() {
    this.clearErrors(this.rentalFormEl);
    let valid = true;

    const fields = {
      name: { required: true, min: 2, label: 'Имя' },
      phone: { required: true, pattern: /^[\d\s+\-()]{10,}$/, label: 'Телефон' },
      email: { required: true, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, label: 'Email' },
      dateFrom: { required: true, label: 'Дата начала' },
      dateTo: { required: true, label: 'Дата окончания' },
    };

    const formData = new FormData(this.rentalFormEl);

    for (const [name, rules] of Object.entries(fields)) {
      const value = (formData.get(name) || '').trim();
      const group = this.rentalFormEl.querySelector(`[name="${name}"]`)?.closest('.form-group');

      if (rules.required && !value) {
        this.setError(group, 'Обязательное поле');
        valid = false;
        continue;
      }

      if (rules.min && value.length < rules.min) {
        this.setError(group, `Минимум ${rules.min} символа`);
        valid = false;
      }

      if (rules.pattern && !rules.pattern.test(value)) {
        this.setError(group, `Некорректный формат: ${rules.label}`);
        valid = false;
      }
    }

    const dateFrom = formData.get('dateFrom');
    const dateTo = formData.get('dateTo');
    if (dateFrom && dateTo && dateTo < dateFrom) {
      const group = this.rentalFormEl.querySelector('[name="dateTo"]')?.closest('.form-group');
      this.setError(group, 'Дата окончания не может быть раньше начала');
      valid = false;
    }

    return valid;
  },

  validateFeedbackForm() {
    this.clearErrors(this.feedbackFormEl);
    let valid = true;

    const name = this.feedbackFormEl.querySelector('[name="name"]');
    const email = this.feedbackFormEl.querySelector('[name="email"]');
    const message = this.feedbackFormEl.querySelector('[name="message"]');

    if (!name.value.trim()) {
      this.setError(name.closest('.form-group'), 'Укажите имя');
      valid = false;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
      this.setError(email.closest('.form-group'), 'Некорректный email');
      valid = false;
    }

    if (message.value.trim().length < 10) {
      this.setError(message.closest('.form-group'), 'Сообщение — минимум 10 символов');
      valid = false;
    }

    return valid;
  },

  setError(group, message) {
    if (!group) return;
    group.classList.add('form-group--error');
    const errEl = group.querySelector('.form-error');
    if (errEl) errEl.textContent = message;
  },

  clearErrors(form) {
    form?.querySelectorAll('.form-group--error').forEach((g) => {
      g.classList.remove('form-group--error');
    });
  },

  renderContacts() {
    const el = document.getElementById('contacts-list');
    if (!el) return;

    const c = SeedData.contacts;
    el.innerHTML = `
      <li>
        <span class="contact-list__icon">📞</span>
        <div>
          <a href="tel:${c.phone.replace(/\D/g, '')}">${c.phone}</a><br>
          <a href="tel:${c.phoneAlt.replace(/\D/g, '')}">${c.phoneAlt}</a>
        </div>
      </li>
      <li>
        <span class="contact-list__icon">✉️</span>
        <a href="mailto:${c.email}">${c.email}</a>
      </li>
      <li>
        <span class="contact-list__icon">📍</span>
        <span>${c.address}</span>
      </li>
      <li>
        <span class="contact-list__icon">🕐</span>
        <span>${c.hours}</span>
      </li>
      <li>
        <span class="contact-list__icon">💬</span>
        <span>Telegram: ${c.telegram}</span>
      </li>
    `;
  },

  renderMap() {
    const el = document.getElementById('yandex-map');
    if (!el) return;

    const { mapLon, mapLat } = SeedData.contacts;
    el.innerHTML = `
      <iframe
        src="https://yandex.ru/map-widget/v1/?ll=${mapLon}%2C${mapLat}&z=15&pt=${mapLon}%2C${mapLat}%2Cpm2rdm"
        width="100%"
        height="100%"
        frameborder="0"
        allowfullscreen
        title="Карта — ABZAKOVO24"
        loading="lazy"
      ></iframe>
    `;
  },
};

const Toast = {
  container: null,

  init() {
    this.container = document.createElement('div');
    this.container.className = 'toast-container';
    document.body.appendChild(this.container);
  },

  show(message, type = 'success') {
    if (!this.container) this.init();

    const toast = document.createElement('div');
    toast.className = `toast toast--${type}`;
    toast.textContent = message;
    this.container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  },
};
