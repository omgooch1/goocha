const { getDb, jsonResponse, methodNotAllowed } = require('../_lib/kv');
const { requireAuth } = require('../_lib/auth');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') return methodNotAllowed(res, ['GET']);
  if (!requireAuth(req, res)) return;

  try {
    const db = await getDb();
    jsonResponse(res, 200, {
      catalog: db.catalog,
      applications: db.applications,
      feedback: db.feedback,
    });
  } catch (error) {
    console.error('[admin/data]', error);
    jsonResponse(res, 500, { error: 'Internal server error' });
  }
};
