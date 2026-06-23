import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { api } from '../api/client';
import Header from '../components/Header';
import { useToast } from '../context/ToastContext';
import { useAdminData } from '../hooks/useAdminData';
import { formatPrice, statusLabel } from '../utils/format';

const TABS = [
  { id: 'applications', label: 'Заявки' },
  { id: 'feedback', label: 'Обратная связь' },
  { id: 'catalog', label: 'Каталог' },
  { id: 'settings', label: 'Настройки' },
];

function CatalogEditModal({ item, onClose, onSave }) {
  const [form, setForm] = useState({
    name: '',
    pricePerDay: 0,
    deposit: 0,
    available: 0,
    description: '',
  });

  useEffect(() => {
    if (item) {
      setForm({
        name: item.name,
        pricePerDay: item.pricePerDay,
        deposit: item.deposit,
        available: item.available,
        description: item.description,
      });
    }
  }, [item]);

  if (!item) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onSave(item.id, {
      name: form.name.trim(),
      pricePerDay: Number(form.pricePerDay),
      deposit: Number(form.deposit),
      available: Number(form.available),
      description: form.description.trim(),
    });
    onClose();
  };

  return (
    <AnimatePresence>
      <motion.div
        className="modal-overlay modal-overlay--open"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <motion.div
          className="modal"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.96 }}
        >
          <div className="modal__header">
            <h2 className="modal__title">Редактировать позицию</h2>
            <button className="modal__close" type="button" onClick={onClose}>
              ×
            </button>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Название</label>
              <input
                className="form-input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Цена/сутки (₽)</label>
                <input
                  className="form-input"
                  type="number"
                  min="0"
                  value={form.pricePerDay}
                  onChange={(e) => setForm({ ...form, pricePerDay: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Залог (₽)</label>
                <input
                  className="form-input"
                  type="number"
                  min="0"
                  value={form.deposit}
                  onChange={(e) => setForm({ ...form, deposit: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="form-group">
              <label>Остаток (шт.)</label>
              <input
                className="form-input"
                type="number"
                min="0"
                value={form.available}
                onChange={(e) => setForm({ ...form, available: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Описание</label>
              <textarea
                className="form-textarea"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
            <button className="btn btn--primary btn--full" type="submit">
              Сохранить
            </button>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

export default function AdminPage() {
  const { show } = useToast();
  const [tab, setTab] = useState('applications');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [sessionChecked, setSessionChecked] = useState(false);

  const [authenticated, setAuthenticated] = useState(false);
  const { data, loading, refresh, login, logout } = useAdminData(authenticated);

  useEffect(() => {
    api.adminGetData()
      .then(() => setAuthenticated(true))
      .catch(() => setAuthenticated(false))
      .finally(() => setSessionChecked(true));
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError('');
    try {
      await login(password);
      setAuthenticated(true);
      setPassword('');
      show('Вход выполнен', 'success');
    } catch {
      setLoginError('Неверный пароль');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setAuthenticated(false);
    show('Вы вышли из системы', 'success');
  };

  const handleStatus = async (id, status) => {
    try {
      await api.adminUpdateApplication(id, status);
      await refresh();
      show('Статус обновлён', 'success');
    } catch (err) {
      show(err.message, 'error');
    }
  };

  const handleSaveCatalog = async (itemId, updates) => {
    try {
      await api.adminUpdateCatalog(itemId, updates);
      await refresh();
      show('Позиция обновлена', 'success');
    } catch (err) {
      show(err.message, 'error');
    }
  };

  const handleResetCatalog = async () => {
    if (!confirm('Сбросить каталог к начальным данным?')) return;
    try {
      await api.adminResetCatalog();
      await refresh();
      show('Каталог сброшен', 'success');
    } catch (err) {
      show(err.message, 'error');
    }
  };

  const handleTestTelegram = async () => {
    try {
      const result = await api.adminTestTelegram();
      show(
        result.ok ? 'Telegram работает!' : 'Ошибка отправки — проверьте env на Vercel',
        result.ok ? 'success' : 'error'
      );
    } catch (err) {
      show(err.message, 'error');
    }
  };

  if (!sessionChecked) {
    return (
      <>
        <Header adminLabel="Админ-панель" />
        <main className="section">
          <div className="container container--narrow">
            <p className="admin-empty">Проверка сессии…</p>
          </div>
        </main>
      </>
    );
  }

  if (!authenticated) {
    return (
      <>
        <Header adminLabel="Админ-панель" />
        <main className="section">
          <div className="container container--narrow">
            <div className="admin-login">
              <h1 className="section__title">Вход в админ-панель</h1>
              <p className="section__desc" style={{ marginBottom: 24 }}>
                Пароль задаётся в переменной <code>ADMIN_PASSWORD</code> на Vercel.
              </p>
              <form className="admin-login__form" onSubmit={handleLogin}>
                <div className="form-group">
                  <label htmlFor="admin-password">Пароль</label>
                  <input
                    className="form-input"
                    type="password"
                    id="admin-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoFocus
                  />
                </div>
                {loginError && (
                  <p
                    className="form-error"
                    style={{ display: 'block', color: 'var(--color-error)', marginBottom: 12 }}
                  >
                    {loginError}
                  </p>
                )}
                <button className="btn btn--primary btn--full" type="submit" disabled={loggingIn}>
                  {loggingIn ? 'Вход…' : 'Войти'}
                </button>
              </form>
            </div>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Header adminLabel="Админ-панель" />
      <main className="section">
        <div className="container container--narrow">
          <div className="admin-toolbar">
            <div className="admin-tabs">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`admin-tab${tab === t.id ? ' admin-tab--active' : ''}`}
                  onClick={() => setTab(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                className="btn btn--outline btn--sm"
                type="button"
                onClick={refresh}
                disabled={loading}
              >
                {loading ? '…' : 'Обновить'}
              </button>
              <button className="btn btn--outline btn--sm" type="button" onClick={handleLogout}>
                Выйти
              </button>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              {tab === 'applications' && (
                <div className="admin-panel admin-panel--active">
                  <h2 className="footer__title">Заявки на аренду</h2>
                  {!data.applications.length ? (
                    <p className="admin-empty">Заявок пока нет</p>
                  ) : (
                    <div className="admin-list">
                      {data.applications.map((app) => (
                        <article key={app.id} className="admin-card">
                          <div className="admin-card__header">
                            <strong>{app.itemName}</strong>
                            <span className={`admin-badge admin-badge--${app.status}`}>
                              {statusLabel[app.status] || app.status}
                            </span>
                          </div>
                          <p>
                            {app.name} · {app.phone} · {app.email}
                          </p>
                          <p>
                            {app.dateFrom} — {app.dateTo} ({app.days || '?'} сут.) ·{' '}
                            {formatPrice(app.totalPrice || 0)} ₽
                          </p>
                          {app.comment && <p className="admin-card__comment">{app.comment}</p>}
                          <p className="admin-card__meta">
                            {new Date(app.createdAt).toLocaleString('ru-RU')} · ID:{' '}
                            {app.id.slice(0, 8)}
                          </p>
                          {app.status === 'new' && (
                            <div className="admin-card__actions">
                              <button
                                className="btn btn--sm btn--primary"
                                type="button"
                                onClick={() => handleStatus(app.id, 'done')}
                              >
                                Обработано
                              </button>
                              <button
                                className="btn btn--sm btn--outline"
                                type="button"
                                onClick={() => handleStatus(app.id, 'cancelled')}
                              >
                                Отменить
                              </button>
                            </div>
                          )}
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {tab === 'feedback' && (
                <div className="admin-panel admin-panel--active">
                  <h2 className="footer__title">Обратная связь</h2>
                  {!data.feedback.length ? (
                    <p className="admin-empty">Сообщений пока нет</p>
                  ) : (
                    <div className="admin-list">
                      {data.feedback.map((fb) => (
                        <article key={fb.id} className="admin-card">
                          <strong>
                            {fb.name} · {fb.email}
                          </strong>
                          <p>{fb.message}</p>
                          <p className="admin-card__meta">
                            {new Date(fb.createdAt).toLocaleString('ru-RU')}
                          </p>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {tab === 'catalog' && (
                <div className="admin-panel admin-panel--active">
                  <div className="admin-toolbar" style={{ marginBottom: 20 }}>
                    <h2 className="footer__title" style={{ margin: 0 }}>
                      Каталог
                    </h2>
                    <button
                      className="btn btn--outline btn--sm"
                      type="button"
                      onClick={handleResetCatalog}
                    >
                      Сбросить
                    </button>
                  </div>
                  <div className="admin-table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th></th>
                          <th>Название</th>
                          <th>Цена/сутки</th>
                          <th>Остаток</th>
                          <th></th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.catalog.map((item) => (
                          <tr key={item.id}>
                            <td>
                              <img src={item.image} alt="" className="admin-table__img" />
                            </td>
                            <td>{item.name}</td>
                            <td>{formatPrice(item.pricePerDay)} ₽</td>
                            <td>{item.available}</td>
                            <td>
                              <button
                                className="btn btn--sm btn--outline"
                                type="button"
                                onClick={() => setEditItem(item)}
                              >
                                Изменить
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {tab === 'settings' && (
                <div className="admin-panel admin-panel--active">
                  <h2 className="footer__title">Настройки</h2>
                  <div className="rules-highlight" style={{ marginBottom: 24 }}>
                    Telegram-токен и Chat ID задаются в Environment Variables на Vercel (
                    <code>TELEGRAM_BOT_TOKEN</code>, <code>TELEGRAM_CHAT_ID</code>). Пароль
                    админки — <code>ADMIN_PASSWORD</code>.
                  </div>
                  <button className="btn btn--primary" type="button" onClick={handleTestTelegram}>
                    Тест Telegram
                  </button>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {editItem && (
        <CatalogEditModal
          item={editItem}
          onClose={() => setEditItem(null)}
          onSave={handleSaveCatalog}
        />
      )}
    </>
  );
}
