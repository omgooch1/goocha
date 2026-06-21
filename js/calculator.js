/**
 * Калькулятор стоимости аренды.
 */
const Calculator = {
  calcDays(dateFrom, dateTo) {
    if (!dateFrom || !dateTo) return 0;
    const start = new Date(dateFrom);
    const end = new Date(dateTo);
    if (end < start) return 0;
    const diff = end - start;
    return Math.max(1, Math.ceil(diff / (1000 * 60 * 60 * 24)) + 1);
  },

  calcRental(pricePerDay, dateFrom, dateTo) {
    const days = this.calcDays(dateFrom, dateTo);
    return {
      days,
      rentalTotal: pricePerDay * days,
      deposit: 0,
      grandTotal: pricePerDay * days,
    };
  },

  calcFull(pricePerDay, deposit, dateFrom, dateTo) {
    const days = this.calcDays(dateFrom, dateTo);
    const rentalTotal = pricePerDay * days;
    return {
      days,
      rentalTotal,
      deposit,
      grandTotal: rentalTotal + deposit,
    };
  },

  formatSummary(calc, formatPrice) {
    if (!calc.days) {
      return '<span class="calc-summary__hint">Укажите даты для расчёта</span>';
    }

    return `
      <div class="calc-summary__row">
        <span>Срок аренды</span>
        <strong>${calc.days} ${this.pluralDays(calc.days)}</strong>
      </div>
      <div class="calc-summary__row">
        <span>Стоимость аренды</span>
        <strong>${formatPrice(calc.rentalTotal)} ₽</strong>
      </div>
      <div class="calc-summary__row">
        <span>Залог (при получении)</span>
        <strong>${formatPrice(calc.deposit)} ₽</strong>
      </div>
      <div class="calc-summary__row calc-summary__row--total">
        <span>Итого к оплате</span>
        <strong>${formatPrice(calc.grandTotal)} ₽</strong>
      </div>
    `;
  },

  pluralDays(n) {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod100 >= 11 && mod100 <= 19) return 'суток';
    if (mod10 === 1) return 'сутки';
    if (mod10 >= 2 && mod10 <= 4) return 'суток';
    return 'суток';
  },

  init() {
    this.summaryEl = document.getElementById('calc-summary');
    this.formEl = document.getElementById('rental-form');

    if (!this.formEl || !this.summaryEl) return;

    this.formEl.addEventListener('change', () => this.update());
    this.formEl.addEventListener('input', (e) => {
      if (e.target.name === 'dateFrom' || e.target.name === 'dateTo') {
        this.update();
      }
    });
  },

  update(item) {
    if (!this.summaryEl) return;

    const currentItem = item || Forms.selectedItem;
    if (!currentItem) return;

    const dateFrom = this.formEl.querySelector('[name="dateFrom"]')?.value;
    const dateTo = this.formEl.querySelector('[name="dateTo"]')?.value;
    const calc = this.calcFull(currentItem.pricePerDay, currentItem.deposit, dateFrom, dateTo);

    this.summaryEl.innerHTML = this.formatSummary(calc, Catalog.formatPrice.bind(Catalog));
  },
};
