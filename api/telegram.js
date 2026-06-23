const { jsonResponse, methodNotAllowed } = require('./_lib/kv');
const { sendTelegram } = require('./_lib/helpers');
const { requireAuth } = require('./_lib/auth');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);
  if (!requireAuth(req, res)) return;

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const text = body?.text || '✅ Тестовое сообщение от ABZAKOVO24 Admin';
    const result = await sendTelegram(text);
    jsonResponse(res, 200, result);
  } catch (error) {
    console.error('[telegram]', error);
    jsonResponse(res, 500, { error: 'Internal server error' });
  }
};
