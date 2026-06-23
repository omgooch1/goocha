const { getDb, setDb, jsonResponse, methodNotAllowed } = require('../_lib/kv');
const { requireAuth } = require('../_lib/auth');

module.exports = async function handler(req, res) {
  if (req.method !== 'PATCH') return methodNotAllowed(res, ['PATCH']);
  if (!requireAuth(req, res)) return;

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const { id, status } = body || {};

    if (!id || !['done', 'cancelled'].includes(status)) {
      return jsonResponse(res, 400, { error: 'Invalid id or status' });
    }

    const db = await getDb();
    const appIndex = db.applications.findIndex((a) => a.id === id);
    if (appIndex === -1) return jsonResponse(res, 404, { error: 'Application not found' });

    const app = db.applications[appIndex];
    const prevStatus = app.status;

    if (prevStatus === 'new' && status === 'cancelled') {
      const item = db.catalog.find((i) => i.id === app.itemId);
      if (item) item.available += 1;
    }

    db.applications[appIndex] = {
      ...app,
      status,
      updatedAt: new Date().toISOString(),
    };

    await setDb(db);
    jsonResponse(res, 200, { application: db.applications[appIndex] });
  } catch (error) {
    console.error('[admin/applications]', error);
    jsonResponse(res, 500, { error: 'Internal server error' });
  }
};
