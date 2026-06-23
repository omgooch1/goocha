import { useState } from 'react';
import { SeedData } from '../data/seed';
import FeedbackForm from './FeedbackForm';

export default function ContactsSection() {
  const [tab, setTab] = useState('feedback');
  const c = SeedData.contacts;

  return (
    <>
      <div>
        <h2 className="footer__title">Связаться с нами</h2>

        <div className="form-tabs">
          <button
            type="button"
            className={`form-tab${tab === 'feedback' ? ' form-tab--active' : ''}`}
            onClick={() => setTab('feedback')}
          >
            Обратная связь
          </button>
          <button
            type="button"
            className={`form-tab${tab === 'rental' ? ' form-tab--active' : ''}`}
            onClick={() => setTab('rental')}
          >
            Заявка на аренду
          </button>
        </div>

        <div className={`form-panel${tab === 'feedback' ? ' form-panel--active' : ''}`}>
          <FeedbackForm />
        </div>

        <div className={`form-panel${tab === 'rental' ? ' form-panel--active' : ''}`}>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9375rem', marginBottom: 16 }}>
            Выберите позицию в каталоге и нажмите «Оставить заявку», либо позвоните нам напрямую.
          </p>
          <a href="#catalog" className="btn btn--primary btn--full">
            Перейти к каталогу
          </a>
        </div>
      </div>

      <div>
        <h2 className="footer__title">Контакты</h2>
        <ul className="contact-list">
          <li>
            <span className="contact-list__icon">📞</span>
            <div>
              <a href={`tel:${c.phone.replace(/\D/g, '')}`}>{c.phone}</a>
              <br />
              <a href={`tel:${c.phoneAlt.replace(/\D/g, '')}`}>{c.phoneAlt}</a>
            </div>
          </li>
          <li>
            <span className="contact-list__icon">✉️</span>
            <a href={`mailto:${c.email}`}>{c.email}</a>
          </li>
          <li>
            <span className="contact-list__icon">📍</span>
            <span>{c.address}</span>
          </li>
          <li>
            <span className="contact-list__icon">🕐</span>
            <span>{c.hours}</span>
          </li>
          <li>
            <span className="contact-list__icon">💬</span>
            <span>Telegram: {c.telegram}</span>
          </li>
        </ul>
        <div className="map-container">
          <iframe
            src={`https://yandex.ru/map-widget/v1/?ll=${c.mapLon}%2C${c.mapLat}&z=15&pt=${c.mapLon}%2C${c.mapLat}%2Cpm2rdm`}
            width="100%"
            height="100%"
            frameBorder="0"
            allowFullScreen
            title="Карта — ABZAKOVO24"
            loading="lazy"
          />
        </div>
      </div>
    </>
  );
}
