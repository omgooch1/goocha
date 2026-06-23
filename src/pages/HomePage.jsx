import { useState } from 'react';
import { Link } from 'react-router-dom';
import Catalog from '../components/Catalog';
import ContactsSection from '../components/ContactsSection';
import Features from '../components/Features';
import { HomeHero } from '../components/Hero';
import Header from '../components/Header';
import RentalModal from '../components/RentalModal';
import { useCatalog } from '../hooks/useCatalog';

export default function HomePage() {
  const { catalog, loading, refresh } = useCatalog();
  const [rentItem, setRentItem] = useState(null);

  return (
    <>
      <Header />
      <main>
        <HomeHero />
        <Features />
        <Catalog
          items={catalog}
          loading={loading}
          onRent={(item) => setRentItem(item)}
        />
      </main>
      <footer className="footer" id="contacts">
        <div className="container">
          <div className="footer__grid">
            <ContactsSection />
          </div>
          <div className="footer__bottom">
            <p>
              © 2025 ABZAKOVO24 — Аренда горнолыжного снаряжения в Абзаково ·{' '}
              <Link to="/admin">Админ</Link>
            </p>
          </div>
        </div>
      </footer>
      <RentalModal
        item={rentItem}
        open={Boolean(rentItem)}
        onClose={() => setRentItem(null)}
        onSuccess={refresh}
      />
    </>
  );
}
