const crypto = require('crypto');

function calcDays(dateFrom, dateTo) {
  if (!dateFrom || !dateTo) return 0;
  const start = new Date(dateFrom);
  const end = new Date(dateTo);
  if (end < start) return 0;
  const diff = end - start;
  return Math.max(1, Math.ceil(diff / (1000 * 60 * 60 * 24)) + 1);
}

function calcFull(pricePerDay, deposit, dateFrom, dateTo) {
  const days = calcDays(dateFrom, dateTo);
  const rentalTotal = pricePerDay * days;
  return { days, rentalTotal, deposit, grandTotal: rentalTotal + deposit };
}

function formatPrice(value) {
  return new Intl.NumberFormat('ru-RU').format(value);
}

function formatRentalMessage(entry) {
  const days = entry.days || calcDays(entry.dateFrom, entry.dateTo);
  const total = entry.totalPrice || entry.pricePerDay * days;

  return [
    '🎿 <b>Новая заявка на аренду</b>',
    '',
    `<b>Снаряжение:</b> ${entry.itemName}`,
    `<b>Клиент:</b> ${entry.name}`,
    `<b>Телефон:</b> ${entry.phone}`,
    `<b>Email:</b> ${entry.email}`,
    `<b>Период:</b> ${entry.dateFrom} — ${entry.dateTo} (${days} сут.)`,
    `<b>Аренда:</b> ${formatPrice(total)} ₽`,
    `<b>Залог:</b> ${formatPrice(entry.deposit || 0)} ₽`,
    entry.comment ? `<b>Комментарий:</b> ${entry.comment}` : '',
    `<b>ID:</b> ${entry.id.slice(0, 8)}`,
  ]
    .filter(Boolean)
    .join('\n');
}

function formatFeedbackMessage(entry) {
  return [
    '💬 <b>Обратная связь</b>',
    '',
    `<b>Имя:</b> ${entry.name}`,
    `<b>Email:</b> ${entry.email}`,
    `<b>Сообщение:</b> ${entry.message}`,
    `<b>ID:</b> ${entry.id.slice(0, 8)}`,
  ].join('\n');
}

async function sendTelegram(text) {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();

  if (!token || !chatId) return { ok: false, reason: 'not_configured' };

  const url = `https://api.telegram.org/bot${token}/sendMessage`;

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'HTML' }),
    });
    const data = await response.json();
    return { ok: data.ok, data };
  } catch (error) {
    console.error('[Telegram]', error);
    return { ok: false, reason: 'network_error' };
  }
}

function randomId() {
  return crypto.randomUUID();
}

module.exports = {
  calcDays,
  calcFull,
  formatPrice,
  formatRentalMessage,
  formatFeedbackMessage,
  sendTelegram,
  randomId,
};
