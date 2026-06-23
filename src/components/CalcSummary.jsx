import { calcFull, pluralDays } from '../utils/calculator';
import { formatPrice } from '../utils/format';

export default function CalcSummary({ item, dateFrom, dateTo }) {
  if (!item) return null;

  const calc = calcFull(item.pricePerDay, item.deposit, dateFrom, dateTo);

  if (!calc.days) {
    return (
      <div className="calc-summary" aria-live="polite">
        <span className="calc-summary__hint">Укажите даты для расчёта</span>
      </div>
    );
  }

  return (
    <div className="calc-summary" aria-live="polite">
      <div className="calc-summary__row">
        <span>Срок аренды</span>
        <strong>
          {calc.days} {pluralDays(calc.days)}
        </strong>
      </div>
      <div className="calc-summary__row">
        <span>Стоимость аренды</span>
        <strong>{formatPrice(calc.rentalTotal)} ₽</strong>
      </div>
      <div className="calc-summary__row">
        <span>Залог (при получении)</span>
        <strong>{formatPrice(calc.deposit)} ₽</strong>
      </div>
      <div className="calc-summary__row calc-summary__row--total">
        <span>Итого к оплате</span>
        <strong>{formatPrice(calc.grandTotal)} ₽</strong>
      </div>
    </div>
  );
}
