import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.12 },
  },
};

const item = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

export default function Hero({ tag, title, subtitle, actions, compact }) {
  return (
    <section className="hero" style={compact ? { padding: '56px 0 64px' } : undefined}>
      <motion.div
        className="container hero__content"
        variants={container}
        initial="hidden"
        animate="show"
      >
        {tag && (
          <motion.span className="hero__tag" variants={item}>
            {tag}
          </motion.span>
        )}
        <motion.h1 className="hero__title" variants={item}>
          {title}
        </motion.h1>
        {subtitle && (
          <motion.p className="hero__text" variants={item}>
            {subtitle}
          </motion.p>
        )}
        {actions && (
          <motion.div className="hero__actions" variants={item}>
            {actions}
          </motion.div>
        )}
      </motion.div>
    </section>
  );
}

export function HomeHero() {
  return (
    <Hero
      tag="Абзаково · Горнолыжный сезон 2025/26"
      title={
        <>
          Аренда снаряжения
          <br />
          <span>ABZAKOVO24</span>
        </>
      }
      subtitle="Лыжи, сноуборды, ботинки и полные комплекты — всё для комфортного отдыха на склонах. Актуальные цены, быстрая заявка онлайн."
      actions={
        <>
          <a href="#catalog" className="btn btn--primary">
            Смотреть ассортимент
          </a>
          <Link to="/rules" className="btn btn--outline">
            Правила аренды
          </Link>
        </>
      }
    />
  );
}
