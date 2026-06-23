import { motion } from 'framer-motion';

const features = [
  {
    icon: '⚡',
    title: 'Быстрое оформление',
    text: 'Заявка за 2 минуты — подготовим снаряжение к вашему приезду',
  },
  {
    icon: '🛡️',
    title: 'Проверенное снаряжение',
    text: 'Регулярное обслуживание креплений, заточка кантов, дезинфекция ботинок',
  },
  {
    icon: '💰',
    title: 'Выгодные комплекты',
    text: 'Готовые наборы «Лыжник» и «Сноубордист» со скидкой 15%',
  },
  {
    icon: '📍',
    title: 'У подножия склона',
    text: 'Удобное расположение — заберите снаряжение и сразу на трассу',
  },
];

export default function Features() {
  return (
    <section className="section section--alt">
      <div className="container">
        <motion.div
          className="features-grid"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-80px' }}
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: 0.1 } },
          }}
        >
          {features.map((f) => (
            <motion.div
              key={f.title}
              className="feature-card"
              variants={{
                hidden: { opacity: 0, y: 20 },
                show: { opacity: 1, y: 0 },
              }}
            >
              <div className="feature-card__icon">{f.icon}</div>
              <h3 className="feature-card__title">{f.title}</h3>
              <p className="feature-card__text">{f.text}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
