const { getDb, jsonResponse, methodNotAllowed } = require('./_lib/kv');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') return methodNotAllowed(res, ['GET']);

  try {
    const db = await getDb();
    jsonResponse(res, 200, { catalog: db.catalog });
  } catch (error) {
    console.error('[catalog]', error);
    jsonResponse(res, 500, { error: 'Internal server error' });
  }
};
