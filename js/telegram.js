/**
 * Отправка уведомлений в Telegram.
 * Внимание: токен бота в браузере — только для MVP/демо.
 * В production используйте серверный прокси.
 */
const Telegram = {
  isConfigured() {
    const { telegramBotToken, telegramChatId } = Storage.getConfig();
    return Boolean(telegramBotToken?.trim() && telegramChatId?.trim());
  },

  async send(text) {
    if (!this.isConfigured()) return { ok: false, reason: 'not_configured' };

    const { telegramBotToken, telegramChatId } = Storage.getConfig();
    const url = `https://api.telegram.org/bot${telegramBotToken.trim()}/sendMessage`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: telegramChatId.trim(),
          text,
          parse_mode: 'HTML',
        }),
      });

      const data = await response.json();
      return { ok: data.ok, data };
    } catch (error) {
      console.error('[Telegram]', error);
      return { ok: false, reason: 'network_error', error };
    }
  },

  formatRentalApplication(entry) {
    const days = Calculator.calcDays(entry.dateFrom, entry.dateTo);
    const total = entry.totalPrice || (entry.pricePerDay * days);

    return [
      '🎿 <b>Новая заявка на аренду</b>',
      '',
      `<b>Снаряжение:</b> ${entry.itemName}`,
      `<b>Клиент:</b> ${entry.name}`,
      `<b>Телефон:</b> ${entry.phone}`,
      `<b>Email:</b> ${entry.email}`,
      `<b>Период:</b> ${entry.dateFrom} — ${entry.dateTo} (${days} сут.)`,
      `<b>Аренда:</b> ${Catalog.formatPrice(total)} ₽`,
      `<b>Залог:</b> ${Catalog.formatPrice(entry.deposit || 0)} ₽`,
      entry.comment ? `<b>Комментарий:</b> ${entry.comment}` : '',
      `<b>ID:</b> ${entry.id.slice(0, 8)}`,
    ]
      .filter(Boolean)
      .join('\n');
  },

  formatFeedback(entry) {
    return [
      '💬 <b>Обратная связь</b>',
      '',
      `<b>Имя:</b> ${entry.name}`,
      `<b>Email:</b> ${entry.email}`,
      `<b>Сообщение:</b> ${entry.message}`,
      `<b>ID:</b> ${entry.id.slice(0, 8)}`,
    ].join('\n');
  },

  async notifyRental(entry) {
    return this.send(this.formatRentalApplication(entry));
  },

  async notifyFeedback(entry) {
    return this.send(this.formatFeedback(entry));
  },
};
