import { Link } from 'react-router-dom';

export default function Footer({ simple }) {
  if (simple) {
    return (
      <footer className="footer">
        <div className="container">
          <div className="footer__bottom">
            <p>
              © 2025 ABZAKOVO24 — <Link to="/">На главную</Link> ·{' '}
              <Link to="/#contacts">Контакты</Link>
            </p>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="footer" id="contacts">
      <div className="container">
        <div className="footer__grid">{/* filled by HomePage */}</div>
        <div className="footer__bottom">
          <p>
            © 2025 ABZAKOVO24 — Аренда горнолыжного снаряжения в Абзаково ·{' '}
            <Link to="/admin">Админ</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
