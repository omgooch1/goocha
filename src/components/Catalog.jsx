import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SeedData } from '../data/seed';
import { formatPrice, getPreferences, setPreferences } from '../utils/format';

const categoryLabels = Object.fromEntries(
  SeedData.categories.filter((c) => c.id !== 'all').map((c) => [c.id, c.label])
);

export default function Catalog({ items, loading, onRent }) {
  const [prefs, setPrefsState] = useState(getPreferences);

  const updatePrefs = (updates) => {
    const next = { ...prefs, ...updates };
    setPrefsState(next);
    setPreferences(next);
  };

  const filtered = useMemo(() => {
    let list = [...items];
    if (prefs.category && prefs.category !== 'all') {
      list = list.filter((i) => i.category === prefs.category);
    }
    switch (prefs.sort) {
      case 'price-asc':
        list.sort((a, b) => a.pricePerDay - b.pricePerDay);
        break;
      case 'price-desc':
        list.sort((a, b) => b.pricePerDay - a.pricePerDay);
        break;
      case 'name-asc':
        list.sort((a, b) => a.name.localeCompare(b.name, 'ru'));
        break;
      default:
        break;
    }
    return list;
  }, [items, prefs]);

  if (loading) {
    return (
      <section className="section" id="catalog">
        <div className="container">
          <p className="catalog-empty">Загрузка каталога…</p>
        </div>
      </section>
    );
  }

  return (
    <section className="section" id="catalog">
      <div className="container">
        <div className="section__header">
          <p className="section__label">Каталог</p>
          <h2 className="section__title">Ассортимент и цены</h2>
          <p className="section__desc">
            Актуальный прайс на аренду горнолыжного снаряжения. Нажмите «Оставить заявку» для
            бронирования.
          </p>
        </div>

        <div className="catalog-controls">
          <div className="catalog-filters" role="group" aria-label="Фильтр по категориям">
            {SeedData.categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`filter-btn${prefs.category === cat.id ? ' filter-btn--active' : ''}`}
                onClick={() => updatePrefs({ category: cat.id })}
              >
                {cat.label}
              </button>
            ))}
          </div>
          <div className="catalog-sort">
            <label htmlFor="catalog-sort">Сортировка:</label>
            <select
              id="catalog-sort"
              value={prefs.sort}
              onChange={(e) => updatePrefs({ sort: e.target.value })}
            >
              <option value="price-asc">Цена ↑</option>
              <option value="price-desc">Цена ↓</option>
              <option value="name-asc">По названию</option>
            </select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="catalog-empty">
            <p>В этой категории пока нет позиций.</p>
          </div>
        ) : (
          <motion.div
            className="catalog-grid"
            layout
            variants={{
              hidden: {},
              show: { transition: { staggerChildren: 0.05 } },
            }}
            initial="hidden"
            animate="show"
          >
            <AnimatePresence mode="popLayout">
              {filtered.map((item) => {
                const outOfStock = item.available <= 0;
                const stockClass =
                  item.available <= 5 && !outOfStock ? ' catalog-card__stock--low' : '';
                const stockText = outOfStock
                  ? 'Нет в наличии'
                  : item.available <= 5
                    ? `Осталось ${item.available} шт.`
                    : `В наличии: ${item.available} шт.`;

                return (
                  <motion.article
                    key={item.id}
                    className={`catalog-card${outOfStock ? ' catalog-card--disabled' : ''}`}
                    layout
                    variants={{
                      hidden: { opacity: 0, y: 16 },
                      show: { opacity: 1, y: 0 },
                      exit: { opacity: 0, scale: 0.95 },
                    }}
                    exit="exit"
                  >
                    <img
                      className="catalog-card__img"
                      src={item.image}
                      alt={item.name}
                      loading="lazy"
                    />
                    <div className="catalog-card__category">
                      {categoryLabels[item.category] || item.category}
                    </div>
                    <h3 className="catalog-card__name">{item.name}</h3>
                    <p className="catalog-card__desc">{item.description}</p>
                    <div className="catalog-card__meta">
                      <div>
                        <div className="catalog-card__price">
                          {formatPrice(item.pricePerDay)} ₽<small>/ сутки</small>
                        </div>
                        <div className="catalog-card__deposit">
                          Залог: {formatPrice(item.deposit)} ₽
                        </div>
                      </div>
                      <div>
                        <div
                          className={`catalog-card__stock${stockClass}${outOfStock ? ' catalog-card__stock--out' : ''}`}
                        >
                          {stockText}
                        </div>
                        <button
                          className="btn btn--primary btn--sm"
                          type="button"
                          style={{ marginTop: 8 }}
                          disabled={outOfStock}
                          onClick={() => onRent(item)}
                        >
                          {outOfStock ? 'Недоступно' : 'Оставить заявку'}
                        </button>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </section>
  );
}
