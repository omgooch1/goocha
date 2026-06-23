const { jsonResponse, methodNotAllowed } = require('../_lib/kv');
const { clearSessionCookie } = require('../_lib/auth');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);

  res.setHeader('Set-Cookie', clearSessionCookie());
  jsonResponse(res, 200, { ok: true });
};
