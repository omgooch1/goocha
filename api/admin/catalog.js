const { getDb, setDb, jsonResponse, methodNotAllowed, createEmptyDb } = require('../_lib/kv');
const { requireAuth } = require('../_lib/auth');

module.exports = async function handler(req, res) {
  if (req.method !== 'PUT') return methodNotAllowed(res, ['PUT']);
  if (!requireAuth(req, res)) return;

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;

    if (body?.reset) {
      const db = await getDb();
      const fresh = createEmptyDb();
      await setDb({ ...fresh, applications: db.applications, feedback: db.feedback });
      return jsonResponse(res, 200, { catalog: fresh.catalog });
    }

    const { itemId, updates } = body || {};
    if (!itemId || !updates) {
      return jsonResponse(res, 400, { error: 'Missing itemId or updates' });
    }

    const db = await getDb();
    const index = db.catalog.findIndex((i) => i.id === itemId);
    if (index === -1) return jsonResponse(res, 404, { error: 'Item not found' });

    db.catalog[index] = {
      ...db.catalog[index],
      ...updates,
      id: itemId,
    };

    await setDb(db);
    jsonResponse(res, 200, { item: db.catalog[index] });
  } catch (error) {
    console.error('[admin/catalog]', error);
    jsonResponse(res, 500, { error: 'Internal server error' });
  }
};
