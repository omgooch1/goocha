import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

export default function Header({ adminLabel }) {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const closeNav = () => setOpen(false);

  return (
    <header className="header">
      <div className="container header__inner">
        <Link to="/" className="logo" onClick={closeNav}>
          <span className="logo__icon">🏔️</span>
          ABZAKOVO<span className="logo__badge">24</span>
        </Link>

        {adminLabel && <span className="admin-header-label">{adminLabel}</span>}

        {!adminLabel && (
          <>
            <button
              className="nav__toggle"
              type="button"
              aria-label="Меню"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              ☰
            </button>

            <nav className={`nav${open ? ' nav--open' : ''}`} aria-label="Основная навигация">
              <Link
                to="/#catalog"
                className={`nav__link${location.pathname === '/' ? ' nav__link--active' : ''}`}
                onClick={closeNav}
              >
                Ассортимент
              </Link>
              <Link
                to="/rules"
                className={`nav__link${isActive('/rules') ? ' nav__link--active' : ''}`}
                onClick={closeNav}
              >
                Правила аренды
              </Link>
              <Link to="/#contacts" className="nav__link" onClick={closeNav}>
                Контакты
              </Link>
            </nav>
          </>
        )}
      </div>
    </header>
  );
}
