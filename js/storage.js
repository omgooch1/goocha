/**
 * ABZAKOVO24 — слой работы с localStorage.
 */
const StorageKeys = {
  CATALOG: 'abz24_catalog',
  APPLICATIONS: 'abz24_applications',
  FEEDBACK: 'abz24_feedback',
  PREFERENCES: 'abz24_preferences',
  CONFIG: 'abz24_config',
  ADMIN_SESSION: 'abz24_admin_session',
  VERSION: 'abz24_version',
};

const DATA_VERSION = 3;

const Storage = {
  get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return fallback;
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  },

  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error('[Storage] Ошибка записи:', error);
      return false;
    }
  },

  remove(key) {
    localStorage.removeItem(key);
  },

  pushToArray(key, item) {
    const list = this.get(key, []);
    const entry = {
      ...item,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    list.unshift(entry);
    const saved = this.set(key, list);
    return saved ? entry : null;
  },

  updateInArray(key, id, updates) {
    const list = this.get(key, []);
    const index = list.findIndex((item) => item.id === id);
    if (index === -1) return null;
    list[index] = { ...list[index], ...updates, updatedAt: new Date().toISOString() };
    return this.set(key, list) ? list[index] : null;
  },

  getCatalog() {
    return this.get(StorageKeys.CATALOG, []);
  },

  setCatalog(items) {
    return this.set(StorageKeys.CATALOG, items);
  },

  updateCatalogItem(id, updates) {
    const catalog = this.getCatalog();
    const index = catalog.findIndex((item) => item.id === id);
    if (index === -1) return null;
    catalog[index] = { ...catalog[index], ...updates };
    return this.setCatalog(catalog) ? catalog[index] : null;
  },

  decrementStock(itemId) {
    const item = this.getCatalog().find((i) => i.id === itemId);
    if (!item || item.available <= 0) return false;
    return !!this.updateCatalogItem(itemId, { available: item.available - 1 });
  },

  getApplications() {
    return this.get(StorageKeys.APPLICATIONS, []);
  },

  addApplication(data) {
    return this.pushToArray(StorageKeys.APPLICATIONS, {
      type: 'rental',
      status: 'new',
      ...data,
    });
  },

  updateApplicationStatus(id, status) {
    return this.updateInArray(StorageKeys.APPLICATIONS, id, { status });
  },

  getFeedback() {
    return this.get(StorageKeys.FEEDBACK, []);
  },

  addFeedback(data) {
    return this.pushToArray(StorageKeys.FEEDBACK, {
      type: 'feedback',
      ...data,
    });
  },

  getPreferences() {
    return this.get(StorageKeys.PREFERENCES, {
      category: 'all',
      sort: 'price-asc',
    });
  },

  setPreferences(prefs) {
    const current = this.getPreferences();
    return this.set(StorageKeys.PREFERENCES, { ...current, ...prefs });
  },

  getConfig() {
    return this.get(StorageKeys.CONFIG, {
      telegramBotToken: '',
      telegramChatId: '',
      adminPin: '2468',
      notifyEmail: SeedData?.contacts?.email || '',
    });
  },

  setConfig(updates) {
    const current = this.getConfig();
    return this.set(StorageKeys.CONFIG, { ...current, ...updates });
  },

  getVersion() {
    return Number(localStorage.getItem(StorageKeys.VERSION) || '0');
  },

  setVersion(version) {
    localStorage.setItem(StorageKeys.VERSION, String(version));
  },

  isAdminAuthenticated() {
    const session = this.get(StorageKeys.ADMIN_SESSION);
    if (!session?.expiresAt) return false;
    if (Date.now() > session.expiresAt) {
      this.remove(StorageKeys.ADMIN_SESSION);
      return false;
    }
    return true;
  },

  setAdminSession() {
    return this.set(StorageKeys.ADMIN_SESSION, {
      expiresAt: Date.now() + 4 * 60 * 60 * 1000,
    });
  },

  clearAdminSession() {
    this.remove(StorageKeys.ADMIN_SESSION);
  },

  verifyAdminPin(pin) {
    return String(pin) === String(this.getConfig().adminPin);
  },
};
