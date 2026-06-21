/**
 * Панель администратора ABZAKOVO24.
 */
const Admin = {
  currentTab: 'applications',

  init() {
    if (!document.body.dataset.admin) return;

    this.loginEl = document.getElementById('admin-login');
    this.panelEl = document.getElementById('admin-panel');

    if (Storage.isAdminAuthenticated()) {
      this.showPanel();
    } else {
      this.bindLogin();
    }
  },

  bindLogin() {
    document.getElementById('login-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const pin = document.getElementById('admin-pin').value;
      const errEl = document.getElementById('login-error');

      if (Storage.verifyAdminPin(pin)) {
        Storage.setAdminSession();
        errEl.textContent = '';
        this.showPanel();
      } else {
        errEl.textContent = 'Неверный PIN-код';
      }
    });
  },

  showPanel() {
    this.loginEl.hidden = true;
    this.panelEl.hidden = false;
    this.bindTabs();
    this.bindSettings();
    this.bindCatalog();
    this.bindLogout();
    this.render();
  },

  bindTabs() {
    document.querySelectorAll('[data-admin-tab]').forEach((tab) => {
      tab.addEventListener('click', () => {
        this.currentTab = tab.dataset.adminTab;
        document.querySelectorAll('[data-admin-tab]').forEach((t) =>
          t.classList.toggle('admin-tab--active', t === tab)
        );
        document.querySelectorAll('[data-admin-panel]').forEach((p) =>
          p.classList.toggle('admin-panel--active', p.dataset.adminPanel === this.currentTab)
        );
        this.render();
      });
    });
  },

  bindLogout() {
    document.getElementById('admin-logout')?.addEventListener('click', () => {
      Storage.clearAdminSession();
      location.reload();
    });
  },

  bindSettings() {
    const form = document.getElementById('settings-form');
    if (!form) return;

    const config = Storage.getConfig();
    form.telegramBotToken.value = config.telegramBotToken || '';
    form.telegramChatId.value = config.telegramChatId || '';
    form.adminPin.value = config.adminPin || '';
    form.notifyEmail.value = config.notifyEmail || '';

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      Storage.setConfig({
        telegramBotToken: form.telegramBotToken.value.trim(),
        telegramChatId: form.telegramChatId.value.trim(),
        adminPin: form.adminPin.value.trim() || '2468',
        notifyEmail: form.notifyEmail.value.trim(),
      });
      Toast.show('Настройки сохранены', 'success');
    });

    document.getElementById('test-telegram')?.addEventListener('click', async () => {
      const result = await Telegram.send('✅ Тестовое сообщение от ABZAKOVO24 Admin');
      Toast.show(result.ok ? 'Telegram работает!' : 'Ошибка отправки — проверьте токен и Chat ID', result.ok ? 'success' : 'error');
    });
  },

  bindCatalog() {
    document.getElementById('catalog-edit-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const form = e.target;

      Storage.updateCatalogItem(form.itemId.value, {
        name: form.name.value.trim(),
        pricePerDay: Number(form.pricePerDay.value),
        deposit: Number(form.deposit.value),
        available: Number(form.available.value),
        description: form.description.value.trim(),
      });

      Toast.show('Позиция обновлена', 'success');
      document.getElementById('catalog-edit-modal')?.classList.remove('modal-overlay--open');
      this.renderCatalog();
    });

    document.getElementById('catalog-admin-list')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-edit]');
      if (btn) this.openEditModal(btn.dataset.edit);
    });

    document.getElementById('reset-catalog')?.addEventListener('click', () => {
      if (confirm('Сбросить каталог к начальным данным?')) {
        Storage.setCatalog(SeedData.catalog);
        Storage.setVersion(DATA_VERSION);
        Toast.show('Каталог сброшен', 'success');
        this.renderCatalog();
      }
    });
  },

  render() {
    if (this.currentTab === 'applications') this.renderApplications();
    if (this.currentTab === 'feedback') this.renderFeedback();
    if (this.currentTab === 'catalog') this.renderCatalog();
  },

  renderApplications() {
    const el = document.getElementById('applications-list');
    if (!el) return;

    const apps = Storage.getApplications();

    if (!apps.length) {
      el.innerHTML = '<p class="admin-empty">Заявок пока нет</p>';
      return;
    }

    el.innerHTML = apps
      .map(
        (app) => `
        <article class="admin-card">
          <div class="admin-card__header">
            <strong>${app.itemName}</strong>
            <span class="admin-badge admin-badge--${app.status}">${this.statusLabel(app.status)}</span>
          </div>
          <p>${app.name} · ${app.phone} · ${app.email}</p>
          <p>${app.dateFrom} — ${app.dateTo} (${app.days || '?'} сут.) · ${Catalog.formatPrice(app.totalPrice || 0)} ₽</p>
          ${app.comment ? `<p class="admin-card__comment">${app.comment}</p>` : ''}
          <p class="admin-card__meta">${new Date(app.createdAt).toLocaleString('ru-RU')} · ID: ${app.id.slice(0, 8)}</p>
          <div class="admin-card__actions">
            ${app.status === 'new' ? `<button class="btn btn--sm btn--primary" data-action="done" data-id="${app.id}">Обработано</button>` : ''}
            ${app.status === 'new' ? `<button class="btn btn--sm btn--outline" data-action="cancel" data-id="${app.id}">Отменить</button>` : ''}
          </div>
        </article>
      `
      )
      .join('');

    el.querySelectorAll('[data-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const status = btn.dataset.action === 'done' ? 'done' : 'cancelled';
        Storage.updateApplicationStatus(btn.dataset.id, status);
        this.renderApplications();
        Toast.show('Статус обновлён', 'success');
      });
    });
  },

  renderFeedback() {
    const el = document.getElementById('feedback-list');
    if (!el) return;

    const items = Storage.getFeedback();

    if (!items.length) {
      el.innerHTML = '<p class="admin-empty">Сообщений пока нет</p>';
      return;
    }

    el.innerHTML = items
      .map(
        (fb) => `
        <article class="admin-card">
          <strong>${fb.name}</strong> · ${fb.email}
          <p>${fb.message}</p>
          <p class="admin-card__meta">${new Date(fb.createdAt).toLocaleString('ru-RU')}</p>
        </article>
      `
      )
      .join('');
  },

  renderCatalog() {
    const el = document.getElementById('catalog-admin-list');
    const select = document.getElementById('edit-item-select');
    if (!el) return;

    const catalog = Storage.getCatalog();

    el.innerHTML = catalog
      .map(
        (item) => `
        <tr>
          <td><img src="${item.image}" alt="" class="admin-table__img"></td>
          <td>${item.name}</td>
          <td>${Catalog.formatPrice(item.pricePerDay)} ₽</td>
          <td>${item.available}</td>
          <td><button class="btn btn--sm btn--outline" data-edit="${item.id}">Изменить</button></td>
        </tr>
      `
      )
      .join('');

    if (select) {
      select.innerHTML = catalog.map((i) => `<option value="${i.id}">${i.name}</option>`).join('');
    }
  },

  openEditModal(id) {
    const item = Storage.getCatalog().find((i) => i.id === id);
    if (!item) return;

    const form = document.getElementById('catalog-edit-form');
    form.itemId.value = item.id;
    form.name.value = item.name;
    form.pricePerDay.value = item.pricePerDay;
    form.deposit.value = item.deposit;
    form.available.value = item.available;
    form.description.value = item.description;

    document.getElementById('catalog-edit-modal')?.classList.add('modal-overlay--open');
  },

  statusLabel(status) {
    return { new: 'Новая', done: 'Обработана', cancelled: 'Отменена' }[status] || status;
  },
};

document.addEventListener('DOMContentLoaded', () => {
  initializeStorage();
  Toast.init();
  Admin.init();

  document.getElementById('catalog-edit-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'catalog-edit-modal' || e.target.closest('[data-modal-close]')) {
      e.currentTarget.classList.remove('modal-overlay--open');
    }
  });

  document.getElementById('open-edit-modal')?.addEventListener('click', () => {
    const id = document.getElementById('edit-item-select')?.value;
    if (id) Admin.openEditModal(id);
  });
});
