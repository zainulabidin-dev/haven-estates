import jwt from 'jsonwebtoken';
import { db } from '../services/store.js';
export const SECRET = () => process.env.JWT_SECRET || 'haven-demo-secret-change-in-production-32';
export const sign = u => jwt.sign({ sub: u.id, role: u.role }, SECRET(), { expiresIn: '7d' });
export function auth(req, res, next) {
  const token = req.cookies?.haven_token || (req.headers.authorization || '').replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'Sign in required' });
  try {
    const payload = jwt.verify(token, SECRET());
    req.user = db.users.find(u => u.id === payload.sub);
    if (!req.user || req.user.status === 'suspended') return res.status(401).json({ error: 'Session invalid or account suspended' });
    next();
  } catch { return res.status(401).json({ error: 'Session expired' }); }
}
export const optionalAuth = (req, res, next) => { try { const t = req.cookies?.haven_token; if (t) req.user = db.users.find(u => u.id === jwt.verify(t, SECRET()).sub); } catch {} next(); };
export const requireRole = (...roles) => (req, res, next) => roles.includes(req.user.role) ? next() : res.status(403).json({ error: `Requires role: ${roles.join(' or ')}` });
const hits = new Map();
export const rateLimit = (max = 300, windowMs = 60000) => (req, res, next) => {
  const key = req.ip + req.path, nowT = Date.now();
  const arr = (hits.get(key) || []).filter(t => nowT - t < windowMs);
  if (arr.length >= max) return res.status(429).json({ error: 'Too many requests' });
  arr.push(nowT); hits.set(key, arr); next();
};
