const { getDb, setDb, jsonResponse, methodNotAllowed } = require('./_lib/kv');
const { formatFeedbackMessage, sendTelegram, randomId } = require('./_lib/helpers');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const { name, email, message } = body || {};

    if (!name?.trim() || !email?.trim() || !message?.trim()) {
      return jsonResponse(res, 400, { error: 'Missing required fields' });
    }

    if (message.trim().length < 10) {
      return jsonResponse(res, 400, { error: 'Message too short' });
    }

    const entry = {
      id: randomId(),
      type: 'feedback',
      name: name.trim(),
      email: email.trim(),
      message: message.trim(),
      createdAt: new Date().toISOString(),
    };

    const db = await getDb();
    db.feedback.unshift(entry);
    await setDb(db);

    const tgResult = await sendTelegram(formatFeedbackMessage(entry));

    jsonResponse(res, 201, {
      entry,
      telegram: tgResult.ok ? 'sent' : tgResult.reason || 'failed',
    });
  } catch (error) {
    console.error('[feedback]', error);
    jsonResponse(res, 500, { error: 'Internal server error' });
  }
};
