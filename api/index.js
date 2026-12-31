// Vercel serverless entry: same Express app as local server. Without
// MONGODB_URI the labelled in-memory seeded demo store runs (data may reset
// on cold start). Set MONGODB_URI + JWT_SECRET in Vercel env for persistence.
import { createApp } from '../server/src/app.js';
import { initDb } from '../server/src/services/store.js';
let ready;
export default async function handler(req, res) {
  if (!ready) ready = initDb().then(() => createApp());
  const app = await ready;
  return app(req, res);
}
