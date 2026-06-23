const { getDb, setDb, jsonResponse, methodNotAllowed } = require('./_lib/kv');
const { calcFull, formatRentalMessage, sendTelegram, randomId } = require('./_lib/helpers');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const { itemId, name, phone, email, dateFrom, dateTo, comment } = body || {};

    if (!itemId || !name?.trim() || !phone?.trim() || !email?.trim() || !dateFrom || !dateTo) {
      return jsonResponse(res, 400, { error: 'Missing required fields' });
    }

    const db = await getDb();
    const item = db.catalog.find((i) => i.id === itemId);

    if (!item) return jsonResponse(res, 404, { error: 'Item not found' });
    if (item.available <= 0) return jsonResponse(res, 409, { error: 'Out of stock' });

    const calc = calcFull(item.pricePerDay, item.deposit, dateFrom, dateTo);

    const entry = {
      id: randomId(),
      type: 'rental',
      status: 'new',
      itemId: item.id,
      itemName: item.name,
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      dateFrom,
      dateTo,
      days: calc.days,
      pricePerDay: item.pricePerDay,
      totalPrice: calc.rentalTotal,
      deposit: item.deposit,
      grandTotal: calc.grandTotal,
      comment: comment?.trim() || '',
      createdAt: new Date().toISOString(),
    };

    item.available -= 1;
    db.applications.unshift(entry);
    await setDb(db);

    const tgResult = await sendTelegram(formatRentalMessage(entry));

    jsonResponse(res, 201, {
      entry,
      telegram: tgResult.ok ? 'sent' : tgResult.reason || 'failed',
    });
  } catch (error) {
    console.error('[applications]', error);
    jsonResponse(res, 500, { error: 'Internal server error' });
  }
};
