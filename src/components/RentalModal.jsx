import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';
import { formatPrice } from '../utils/format';
import CalcSummary from './CalcSummary';

const initialForm = {
  name: '',
  phone: '',
  email: '',
  dateFrom: '',
  dateTo: '',
  comment: '',
};

export default function RentalModal({ item, open, onClose, onSuccess }) {
  const { show } = useToast();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      const today = new Date().toISOString().split('T')[0];
      setForm({ ...initialForm, dateFrom: '', dateTo: '' });
      setErrors({});
      document.body.style.overflow = 'hidden';
      const fromEl = document.getElementById('rent-from');
      const toEl = document.getElementById('rent-to');
      if (fromEl) fromEl.min = today;
      if (toEl) toEl.min = today;
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (open) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const setField = (name, value) => setForm((prev) => ({ ...prev, [name]: value }));

  const validate = () => {
    const next = {};
    if (!form.name.trim() || form.name.trim().length < 2) next.name = 'Минимум 2 символа';
    if (!/^[\d\s+\-()]{10,}$/.test(form.phone.trim())) next.phone = 'Некорректный формат: Телефон';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      next.email = 'Некорректный формат: Email';
    if (!form.dateFrom) next.dateFrom = 'Обязательное поле';
    if (!form.dateTo) next.dateTo = 'Обязательное поле';
    if (form.dateFrom && form.dateTo && form.dateTo < form.dateFrom) {
      next.dateTo = 'Дата окончания не может быть раньше начала';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!item || !validate()) return;

    setSubmitting(true);
    try {
      const result = await api.submitApplication({
        itemId: item.id,
        name: form.name,
        phone: form.phone,
        email: form.email,
        dateFrom: form.dateFrom,
        dateTo: form.dateTo,
        comment: form.comment,
      });

      onClose();
      onSuccess?.();

      const shortId = result.entry.id.slice(0, 8);
      if (result.telegram === 'sent') {
        show(`Заявка №${shortId} отправлена менеджеру!`, 'success');
      } else if (result.telegram === 'not_configured') {
        show(`Заявка №${shortId} сохранена. Мы свяжемся с вами!`, 'success');
      } else {
        show(`Заявка сохранена (№${shortId}), но Telegram недоступен`, 'error');
      }
    } catch (err) {
      show(err.message || 'Не удалось отправить заявку', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && item && (
        <motion.div
          className="modal-overlay modal-overlay--open"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            className="modal"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.25 }}
          >
            <div className="modal__header">
              <h2 className="modal__title" id="modal-title">
                Заявка на аренду
              </h2>
              <button className="modal__close" type="button" aria-label="Закрыть" onClick={onClose}>
                ×
              </button>
            </div>

            <div className="modal__item-info">
              <div className="modal__item-row">
                <img className="modal__item-img" src={item.image} alt={item.name} loading="lazy" />
                <div>
                  <strong>{item.name}</strong>
                  <br />
                  {formatPrice(item.pricePerDay)} ₽/сутки · Залог {formatPrice(item.deposit)} ₽
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} noValidate>
              <div className={`form-group${errors.name ? ' form-group--error' : ''}`}>
                <label htmlFor="rent-name">
                  Имя <span className="required">*</span>
                </label>
                <input
                  className="form-input"
                  id="rent-name"
                  value={form.name}
                  onChange={(e) => setField('name', e.target.value)}
                  autoComplete="name"
                  required
                />
                {errors.name && <span className="form-error">{errors.name}</span>}
              </div>

              <div className={`form-group${errors.phone ? ' form-group--error' : ''}`}>
                <label htmlFor="rent-phone">
                  Телефон <span className="required">*</span>
                </label>
                <input
                  className="form-input"
                  id="rent-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setField('phone', e.target.value)}
                  placeholder="+7 (___) ___-__-__"
                  autoComplete="tel"
                  required
                />
                {errors.phone && <span className="form-error">{errors.phone}</span>}
              </div>

              <div className={`form-group${errors.email ? ' form-group--error' : ''}`}>
                <label htmlFor="rent-email">
                  Email <span className="required">*</span>
                </label>
                <input
                  className="form-input"
                  id="rent-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setField('email', e.target.value)}
                  autoComplete="email"
                  required
                />
                {errors.email && <span className="form-error">{errors.email}</span>}
              </div>

              <div className="form-row">
                <div className={`form-group${errors.dateFrom ? ' form-group--error' : ''}`}>
                  <label htmlFor="rent-from">
                    Дата начала <span className="required">*</span>
                  </label>
                  <input
                    className="form-input"
                    id="rent-from"
                    type="date"
                    value={form.dateFrom}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(e) => setField('dateFrom', e.target.value)}
                    required
                  />
                  {errors.dateFrom && <span className="form-error">{errors.dateFrom}</span>}
                </div>
                <div className={`form-group${errors.dateTo ? ' form-group--error' : ''}`}>
                  <label htmlFor="rent-to">
                    Дата окончания <span className="required">*</span>
                  </label>
                  <input
                    className="form-input"
                    id="rent-to"
                    type="date"
                    value={form.dateTo}
                    min={form.dateFrom || new Date().toISOString().split('T')[0]}
                    onChange={(e) => setField('dateTo', e.target.value)}
                    required
                  />
                  {errors.dateTo && <span className="form-error">{errors.dateTo}</span>}
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="rent-comment">Комментарий</label>
                <textarea
                  className="form-textarea"
                  id="rent-comment"
                  value={form.comment}
                  onChange={(e) => setField('comment', e.target.value)}
                  placeholder="Размер ботинок, рост, пожелания…"
                />
              </div>

              <CalcSummary item={item} dateFrom={form.dateFrom} dateTo={form.dateTo} />

              <button className="btn btn--primary btn--full" type="submit" disabled={submitting}>
                {submitting ? 'Отправка…' : 'Отправить заявку'}
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
