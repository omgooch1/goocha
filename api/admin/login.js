const { jsonResponse, methodNotAllowed } = require('../_lib/kv');
const { createSessionCookie, verifyPassword } = require('../_lib/auth');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const password = body?.password || '';

    if (!verifyPassword(password)) {
      return jsonResponse(res, 401, { error: 'Invalid password' });
    }

    res.setHeader('Set-Cookie', createSessionCookie());
    jsonResponse(res, 200, { ok: true });
  } catch (error) {
    console.error('[admin/login]', error);
    jsonResponse(res, 500, { error: 'Internal server error' });
  }
};
