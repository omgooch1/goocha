const { createEmptyDb, SeedData } = require('./seedData');

const DB_KEY = 'abz24:db';

let memoryStore = null;

function hasKvEnv() {
  return Boolean(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);
}

async function getKvClient() {
  if (!hasKvEnv()) return null;
  const { kv } = await import('@vercel/kv');
  return kv;
}

async function getDb() {
  if (!hasKvEnv()) {
    if (!memoryStore) memoryStore = createEmptyDb();
    return structuredClone(memoryStore);
  }

  const kv = await getKvClient();
  let db = await kv.get(DB_KEY);

  if (!db) {
    db = createEmptyDb();
    await kv.set(DB_KEY, db);
  }

  return db;
}

async function setDb(db) {
  if (!hasKvEnv()) {
    memoryStore = structuredClone(db);
    return true;
  }

  const kv = await getKvClient();
  await kv.set(DB_KEY, db);
  return true;
}

function jsonResponse(res, status, data) {
  res.status(status).setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(data));
}

function methodNotAllowed(res, allowed) {
  res.setHeader('Allow', allowed.join(', '));
  jsonResponse(res, 405, { error: 'Method not allowed' });
}

module.exports = {
  DB_KEY,
  SeedData,
  createEmptyDb,
  getDb,
  setDb,
  jsonResponse,
  methodNotAllowed,
  hasKvEnv,
};
