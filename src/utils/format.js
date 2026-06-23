export function formatPrice(value) {
  return new Intl.NumberFormat('ru-RU').format(value);
}

export const PREFS_KEY = 'abz24_preferences';

export function getPreferences() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* ignore */
  }
  return { category: 'all', sort: 'price-asc' };
}

export function setPreferences(prefs) {
  const current = getPreferences();
  localStorage.setItem(PREFS_KEY, JSON.stringify({ ...current, ...prefs }));
}

export const statusLabel = {
  new: 'Новая',
  done: 'Обработана',
  cancelled: 'Отменена',
};
