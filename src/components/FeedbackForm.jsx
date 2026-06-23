import { useState } from 'react';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';

export default function FeedbackForm() {
  const { show } = useToast();
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Укажите имя';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = 'Некорректный email';
    if (form.message.trim().length < 10) next.message = 'Сообщение — минимум 10 символов';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const result = await api.submitFeedback(form);
      setForm({ name: '', email: '', message: '' });
      if (result.telegram === 'sent') {
        show('Сообщение отправлено менеджеру!', 'success');
      } else {
        show('Сообщение сохранено. Спасибо за обратную связь!', 'success');
      }
    } catch (err) {
      show(err.message || 'Не удалось отправить сообщение', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className={`form-group${errors.name ? ' form-group--error' : ''}`}>
        <label htmlFor="fb-name">
          Ваше имя <span className="required">*</span>
        </label>
        <input
          className="form-input"
          id="fb-name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          autoComplete="name"
          required
        />
        {errors.name && <span className="form-error">{errors.name}</span>}
      </div>
      <div className={`form-group${errors.email ? ' form-group--error' : ''}`}>
        <label htmlFor="fb-email">
          Email <span className="required">*</span>
        </label>
        <input
          className="form-input"
          id="fb-email"
          type="email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          autoComplete="email"
          required
        />
        {errors.email && <span className="form-error">{errors.email}</span>}
      </div>
      <div className={`form-group${errors.message ? ' form-group--error' : ''}`}>
        <label htmlFor="fb-message">
          Сообщение <span className="required">*</span>
        </label>
        <textarea
          className="form-textarea"
          id="fb-message"
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          required
        />
        {errors.message && <span className="form-error">{errors.message}</span>}
      </div>
      <button className="btn btn--primary btn--full" type="submit" disabled={submitting}>
        {submitting ? 'Отправка…' : 'Отправить сообщение'}
      </button>
    </form>
  );
}
