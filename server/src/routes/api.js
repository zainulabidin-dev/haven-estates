import { Router } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import { z } from 'zod';
import { db, nid, now, audit, notify, persist, publicUser, publicProperty } from '../services/store.js';
import { auth, optionalAuth, requireRole, sign, rateLimit } from '../middleware/auth.js';
import { mortgage, rentalYield, roi, parseConcierge, matchScore, valuation, duplicateCandidates, leadScore, describeProperty, crore } from '../services/logic.js';
import { integrationStatus, sendExternal } from '../integrations/providers.js';

const r = Router();
const save = (req, res, data, status = 200) => { persist(); res.status(status).json(data); };
const agentOf = p => { const a = db.users.find(u => u.id === p.agentId); return a ? { id: a.id, name: a.name, rating: a.rating, city: a.city, verified: a.verified } : null; };
const withAgent = p => ({ ...publicProperty(p), agent: agentOf(p) });
const published = () => db.properties.filter(p => p.status === 'published');

r.get('/health', (req, res) => res.json({ status: 'ok', service: 'Haven Estates API', version: '1.0.0', mode: db.mode, demo: db.mode !== 'mongodb', message: db.mode === 'mongodb' ? 'MongoDB connected' : 'In-memory seeded demo store (labelled demo, data may reset). Set MONGODB_URI for persistent MongoDB.' }));
r.get('/integrations/status', (req, res) => res.json(integrationStatus()));
r.get('/cms', (req, res) => res.json({ cms: db.cms, testimonials: db.testimonials, faqs: db.faqs, neighborhoods: db.neighborhoods, openHouses: db.openHouses.map(o => ({ ...o, property: withAgent(db.properties.find(p => p.id === o.propertyId) || {}) })), demo: true }));
r.get('/stats/public', (req, res) => res.json({ listings: published().length, cities: [...new Set(published().map(p => p.city))].length, agents: db.users.filter(u => u.role === 'agent').length, verified: published().filter(p => p.verified).length, demo: true, note: 'Counts computed from the current (demo) store.' }));

// ---------- Properties / search ----------
function filterProps(q, list) {
  let out = [...list];
  const s = (q.q || '').toLowerCase();
  if (s) out = out.filter(p => `${p.title} ${p.city} ${p.area} ${p.type}`.toLowerCase().includes(s));
  for (const k of ['city', 'area', 'type', 'purpose', 'furnishing', 'construction']) if (q[k]) out = out.filter(p => String(p[k]).toLowerCase() === String(q[k]).toLowerCase());
  if (q.minPrice) out = out.filter(p => p.price >= +q.minPrice);
  if (q.maxPrice) out = out.filter(p => p.price <= +q.maxPrice);
  if (q.bedrooms) out = out.filter(p => p.bedrooms >= +q.bedrooms);
  if (q.bathrooms) out = out.filter(p => p.bathrooms >= +q.bathrooms);
  if (q.minArea) out = out.filter(p => p.areaSqft >= +q.minArea);
  if (q.parking) out = out.filter(p => p.parking >= +q.parking);
  if (q.verified === 'true') out = out.filter(p => p.verified);
  if (q.luxury === 'true') out = out.filter(p => p.luxury);
  if (q.featured === 'true') out = out.filter(p => p.featured);
  if (q.agentId) out = out.filter(p => p.agentId === q.agentId);
  if (q.amenities) { const want = q.amenities.split(','); out = out.filter(p => want.every(a => p.amenities.includes(a))); }
  if (q.sinceDays) out = out.filter(p => Date.now() - new Date(p.createdAt) < +q.sinceDays * 864e5);
  const sort = q.sort || 'featured';
  out.sort((a, b) => sort === 'price-asc' ? a.price - b.price : sort === 'price-desc' ? b.price - a.price : sort === 'newest' ? new Date(b.createdAt) - new Date(a.createdAt) : sort === 'trending' ? b.views - a.views : (b.featured - a.featured) || b.views - a.views);
  return out;
}
r.get('/properties', optionalAuth, (req, res) => {
  const all = filterProps(req.query, published());
  const page = Math.max(1, +req.query.page || 1), per = Math.min(48, +req.query.per || 12);
  res.json({ items: all.slice((page - 1) * per, page * per).map(withAgent), total: all.length, page, pages: Math.ceil(all.length / per), demo: true });
});
r.get('/properties/suggest', (req, res) => {
  const q = (req.query.q || '').toLowerCase();
  const pool = [...new Set(published().flatMap(p => [p.city, p.area, p.title, p.type]))];
  res.json({ suggestions: pool.filter(x => x.toLowerCase().includes(q)).slice(0, 8) });
});
r.get('/properties/:id', optionalAuth, (req, res) => {
  const p = db.properties.find(x => x.id === req.params.id || x.slug === req.params.id);
  if (!p || (p.status !== 'published' && !req.user)) return res.status(404).json({ error: 'Property not found' });
  p.views++; persist();
  if (req.user) { req.user.recentlyViewed = [p.id, ...req.user.recentlyViewed.filter(x => x !== p.id)].slice(0, 12); }
  const similar = published().filter(x => x.id !== p.id && (x.city === p.city || x.type === p.type)).slice(0, 4).map(withAgent);
  res.json({ property: withAgent(p), similar, valuation: valuation(p, published()), nearby: db.neighborhoods.filter(n => n.city === p.city), demo: true });
});
r.post('/properties/:id/inquiry', rateLimit(30), async (req, res) => {
  const p = db.properties.find(x => x.id === req.params.id); if (!p) return res.status(404).json({ error: 'Property not found' });
  const body = z.object({ name: z.string().min(2), email: z.string().email(), phone: z.string().optional(), message: z.string().min(3), consent: z.boolean().optional(), budget: z.number().optional(), timeline: z.string().optional() }).parse(req.body);
  const lead = { id: nid('lead'), ...body, city: p.city, stage: 'new', priority: 'normal', agentId: p.agentId, propertyId: p.id, notes: [{ at: now(), text: body.message }], tasks: [], source: 'property-inquiry', createdAt: now(), demo: true };
  lead.score = leadScore(lead); db.leads.unshift(lead); p.inquiries++;
  notify(p.agentId, 'New property inquiry', `${body.name} asked about ${p.title}.`, 'lead');
  audit(null, 'inquiry', `${body.name} -> ${p.title}`);
  save(req, res, { ok: true, leadId: lead.id, message: 'Inquiry sent to the listing agent. In-app notification delivered; email activates when provider keys are configured.' }, 201);
});
r.post('/properties/:id/report', auth, (req, res) => {
  const p = db.properties.find(x => x.id === req.params.id); if (!p) return res.status(404).json({ error: 'Not found' });
  const rep = { id: nid('rep'), propertyId: p.id, reporterId: req.user.id, reason: req.body.reason || 'Suspicious listing', status: 'open', at: now() };
  db.reports.unshift(rep); audit(req.user, 'report-listing', p.title);
  save(req, res, { ok: true, report: rep }, 201);
});
r.get('/agents', (req, res) => res.json({ items: db.users.filter(u => u.role === 'agent').map(a => ({ id: a.id, name: a.name, city: a.city, rating: a.rating, deals: a.deals, verified: a.verified, bio: a.bio, listings: published().filter(p => p.agentId === a.id).length })), demo: true }));
r.get('/agents/:id', (req, res) => {
  const a = db.users.find(u => u.id === req.params.id && u.role === 'agent');
  if (!a) return res.status(404).json({ error: 'Agent not found' });
  res.json({ agent: { id: a.id, name: a.name, city: a.city, rating: a.rating, deals: a.deals, verified: a.verified, bio: a.bio }, listings: published().filter(p => p.agentId === a.id).map(withAgent), demo: true });
});
r.get('/blog', (req, res) => res.json({ items: db.blog }));
r.get('/blog/:slug', (req, res) => { const b = db.blog.find(x => x.slug === req.params.slug); b ? res.json({ post: b }) : res.status(404).json({ error: 'Article not found' }); });
r.post('/newsletter', rateLimit(20), (req, res) => {
  const email = z.string().email().parse(req.body.email);
  if (!db.newsletter.includes(email)) db.newsletter.push(email);
  save(req, res, { ok: true, message: 'Subscribed. Email campaigns activate when the email provider is configured.' }, 201);
});
r.post('/contact', rateLimit(20), (req, res) => {
  const body = z.object({ name: z.string().min(2), email: z.string().email(), message: z.string().min(3) }).parse(req.body);
  db.leads.unshift({ id: nid('lead'), ...body, stage: 'new', priority: 'normal', agentId: db.users.find(u => u.role === 'agent')?.id, notes: [{ at: now(), text: body.message }], tasks: [], source: 'contact', consent: true, createdAt: now(), demo: true });
  save(req, res, { ok: true, message: 'Message received. Our team will reply from the CRM.' }, 201);
});

// ---------- Calculators / AI ----------
r.post('/calc/mortgage', (req, res) => res.json(mortgage(req.body)));
r.post('/calc/yield', (req, res) => res.json(rentalYield(req.body)));
r.post('/calc/roi', (req, res) => res.json(roi(req.body)));
r.post('/ai/concierge', optionalAuth, (req, res) => {
  const text = String(req.body.message || '');
  const reqs = parseConcierge(text);
  let pool = published();
  if (reqs.purpose) pool = pool.filter(p => p.purpose === reqs.purpose);
  const scored = pool.map(p => ({ p, m: matchScore(reqs, p) })).sort((a, b) => b.m.score - a.m.score);
  const top = scored.filter(x => x.m.score >= 40).slice(0, 6);
  const summary = Object.entries(reqs).filter(([k]) => k !== 'raw').map(([k, v]) => `${k}: ${k === 'maxPrice' ? crore(v) : v}`).join(' · ') || 'No specific filters detected — showing featured homes.';
  res.json({ requirements: reqs, summary, results: top.map(x => ({ property: withAgent(x.p), match: x.m })), reply: top.length ? `I searched the Haven listings and found ${top.length} match${top.length > 1 ? 'es' : ''}. ${summary}. Each result shows why it matches.` : `No listing in the current store matches that closely. ${summary}. Try widening the budget or city, or save a search alert.`, engine: 'Rule-based NLP parsing over real store listings (labelled). A configured AI provider can upgrade language understanding later.', demo: true });
});
r.post('/ai/lead-capture', rateLimit(20), (req, res) => {
  if (!req.body.consent) return res.status(400).json({ error: 'Consent is required before storing lead details' });
  const lead = { id: nid('lead'), name: req.body.name, email: req.body.email, phone: req.body.phone, city: req.body.requirements?.city, budget: req.body.requirements?.maxPrice, timeline: req.body.timeline, stage: 'new', priority: 'high', agentId: db.users.find(u => u.role === 'agent')?.id, notes: [{ at: now(), text: 'Captured by AI concierge with consent: ' + JSON.stringify(req.body.requirements || {}) }], tasks: [], source: 'ai-concierge', consent: true, createdAt: now(), demo: true };
  lead.score = leadScore(lead); db.leads.unshift(lead);
  save(req, res, { ok: true, leadId: lead.id, score: lead.score }, 201);
});
r.get('/ai/valuation/:id', (req, res) => { const p = db.properties.find(x => x.id === req.params.id); p ? res.json(valuation(p, published())) : res.status(404).json({ error: 'Not found' }); });
r.post('/ai/describe', auth, requireRole('agent', 'seller', 'admin', 'super_admin'), (req, res) => {
  const p = db.properties.find(x => x.id === req.body.propertyId) || req.body.property;
  if (!p) return res.status(400).json({ error: 'propertyId or property required' });
  res.json(describeProperty(p));
});
r.get('/market/trends', (req, res) => {
  const byCity = {};
  for (const p of published().filter(x => x.purpose === 'buy')) { (byCity[p.city] ||= []).push(p.price / p.areaSqft); }
  res.json({ cities: Object.entries(byCity).map(([city, rates]) => ({ city, listings: rates.length, avgPerSqft: Math.round(rates.reduce((a, b) => a + b, 0) / rates.length) })), neighborhoods: db.neighborhoods, basis: 'Computed from current store listings (demo data). Not verified market statistics.', demo: true });
});

// ---------- Auth ----------
const cookieOpts = { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: 7 * 864e5, path: '/' };
r.post('/auth/register', rateLimit(20), async (req, res) => {
  const body = z.object({ name: z.string().min(2), email: z.string().email(), password: z.string().min(8), role: z.enum(['buyer', 'seller', 'agent']).default('buyer') }).parse(req.body);
  if (db.users.some(u => u.email === body.email.toLowerCase())) return res.status(409).json({ error: 'Email already registered' });
  const user = { id: nid('usr'), name: body.name, email: body.email.toLowerCase(), passwordHash: await bcrypt.hash(body.password, 10), role: body.role, status: 'active', verified: false, createdAt: now(), favourites: [], collections: [{ id: nid('col'), name: 'Shortlist', propertyIds: [] }], savedSearches: [], alerts: [], recentlyViewed: [], compareIds: [], preferences: {}, checklist: [], documents: [], notificationPrefs: { email: true, inApp: true } };
  db.users.push(user); audit(user, 'register', body.role);
  res.cookie('haven_token', sign(user), cookieOpts);
  save(req, res, { user: publicUser(user), note: 'Email verification activates when the email provider is configured; account works now in demo mode.' }, 201);
});
r.post('/auth/login', rateLimit(30), async (req, res) => {
  const { email, password } = req.body;
  const user = db.users.find(u => u.email === String(email || '').toLowerCase());
  if (!user || !(await bcrypt.compare(String(password || ''), user.passwordHash))) return res.status(401).json({ error: 'Invalid email or password' });
  if (user.status === 'suspended') return res.status(403).json({ error: 'Account suspended. Contact Haven support.' });
  audit(user, 'login', user.role);
  res.cookie('haven_token', sign(user), cookieOpts);
  save(req, res, { user: publicUser(user) });
});
r.post('/auth/logout', (req, res) => { res.clearCookie('haven_token', { path: '/' }); res.json({ ok: true }); });
r.get('/auth/me', auth, (req, res) => res.json({ user: publicUser(req.user) }));
r.post('/auth/forgot', rateLimit(10), (req, res) => {
  const user = db.users.find(u => u.email === String(req.body.email || '').toLowerCase());
  let demoToken = null;
  if (user) { demoToken = crypto.randomBytes(16).toString('hex'); db.resetTokens.push({ token: demoToken, userId: user.id, expires: Date.now() + 36e5 }); }
  save(req, res, { ok: true, message: 'If that email exists, a reset link would be emailed once the email provider is configured.', demoToken: db.mode !== 'mongodb' ? demoToken : undefined, demoNote: db.mode !== 'mongodb' ? 'Demo mode only: token shown so the reset flow can be tested. Never shown in production.' : undefined });
});
r.post('/auth/reset', async (req, res) => {
  const rec = db.resetTokens.find(t => t.token === req.body.token && t.expires > Date.now());
  if (!rec) return res.status(400).json({ error: 'Reset token invalid or expired' });
  const user = db.users.find(u => u.id === rec.userId);
  user.passwordHash = await bcrypt.hash(String(req.body.password || ''), 10);
  db.resetTokens = db.resetTokens.filter(t => t !== rec); audit(user, 'password-reset', '');
  save(req, res, { ok: true });
});
r.patch('/auth/profile', auth, async (req, res) => {
  const u = req.user;
  for (const k of ['name', 'city', 'bio', 'preferences', 'notificationPrefs', 'checklist']) if (req.body[k] !== undefined) u[k] = req.body[k];
  if (req.body.newPassword) {
    if (!(await bcrypt.compare(String(req.body.currentPassword || ''), u.passwordHash))) return res.status(400).json({ error: 'Current password incorrect' });
    u.passwordHash = await bcrypt.hash(req.body.newPassword, 10);
  }
  if (req.body.deactivate) u.status = 'deactivated';
  audit(u, 'profile-update', '');
  save(req, res, { user: publicUser(u) });
});

// ---------- Customer: favourites, collections, searches, compare ----------
r.post('/me/favourites/:id', auth, (req, res) => {
  const u = req.user, id = req.params.id;
  u.favourites = u.favourites.includes(id) ? u.favourites.filter(x => x !== id) : [...u.favourites, id];
  save(req, res, { favourites: u.favourites });
});
r.post('/me/collections', auth, (req, res) => { const c = { id: nid('col'), name: req.body.name || 'Collection', propertyIds: [] }; req.user.collections.push(c); save(req, res, { collection: c }, 201); });
r.post('/me/collections/:cid/:pid', auth, (req, res) => {
  const c = req.user.collections.find(x => x.id === req.params.cid); if (!c) return res.status(404).json({ error: 'Collection not found' });
  c.propertyIds = c.propertyIds.includes(req.params.pid) ? c.propertyIds.filter(x => x !== req.params.pid) : [...c.propertyIds, req.params.pid];
  save(req, res, { collection: c });
});
r.post('/me/saved-searches', auth, (req, res) => { const s = { id: nid('ss'), name: req.body.name || 'Saved search', filters: req.body.filters || {} }; req.user.savedSearches.push(s); save(req, res, { savedSearch: s }, 201); });
r.delete('/me/saved-searches/:id', auth, (req, res) => { req.user.savedSearches = req.user.savedSearches.filter(x => x.id !== req.params.id); save(req, res, { ok: true }); });
r.post('/me/alerts', auth, (req, res) => { const a = { id: nid('alr'), kind: req.body.kind || 'price-drop', propertyId: req.body.propertyId || null, filters: req.body.filters || {}, active: true }; req.user.alerts.push(a); save(req, res, { alert: a }, 201); });
r.post('/me/compare/:id', auth, (req, res) => {
  const u = req.user, id = req.params.id;
  if (!u.compareIds.includes(id) && u.compareIds.length >= 4) return res.status(400).json({ error: 'Compare up to 4 properties' });
  u.compareIds = u.compareIds.includes(id) ? u.compareIds.filter(x => x !== id) : [...u.compareIds, id];
  save(req, res, { compareIds: u.compareIds });
});
r.get('/me/dashboard', auth, (req, res) => {
  const u = req.user;
  const byIds = ids => ids.map(id => db.properties.find(p => p.id === id)).filter(Boolean).map(withAgent);
  res.json({ user: publicUser(u), favourites: byIds(u.favourites), recentlyViewed: byIds(u.recentlyViewed), compare: byIds(u.compareIds),
    appointments: db.appointments.filter(a => a.buyerId === u.id || a.agentId === u.id).map(a => ({ ...a, property: withAgent(db.properties.find(p => p.id === a.propertyId) || {}) })),
    offers: db.offers.filter(o => o.buyerId === u.id).map(o => ({ ...o, property: withAgent(db.properties.find(p => p.id === o.propertyId) || {}) })),
    transactions: db.transactions.filter(t => t.buyerId === u.id),
    recommendations: published().map(p => ({ p, m: matchScore({ city: u.preferences?.cities?.[0], maxPrice: u.preferences?.budget, bedrooms: u.preferences?.bedrooms, type: u.preferences?.types?.[0] }, p) })).sort((a, b) => b.m.score - a.m.score).slice(0, 4).map(x => ({ property: withAgent(x.p), match: x.m })),
    demo: true });
});

// ---------- Appointments, offers, transactions ----------
r.post('/appointments', auth, (req, res) => {
  const p = db.properties.find(x => x.id === req.body.propertyId); if (!p) return res.status(404).json({ error: 'Property not found' });
  const appt = { id: nid('appt'), propertyId: p.id, buyerId: req.user.id, agentId: p.agentId, date: req.body.date, time: req.body.time || '11:00', status: 'requested', notes: req.body.notes || '', createdAt: now() };
  db.appointments.unshift(appt); notify(p.agentId, 'Viewing requested', `${req.user.name} requested ${p.title} on ${appt.date} ${appt.time}.`, 'appointment');
  save(req, res, { appointment: appt }, 201);
});
r.patch('/appointments/:id', auth, (req, res) => {
  const a = db.appointments.find(x => x.id === req.params.id); if (!a) return res.status(404).json({ error: 'Not found' });
  if (![a.buyerId, a.agentId].includes(req.user.id) && !['admin', 'super_admin'].includes(req.user.role)) return res.status(403).json({ error: 'Not your appointment' });
  for (const k of ['status', 'date', 'time', 'notes']) if (req.body[k]) a[k] = req.body[k];
  notify(a.buyerId === req.user.id ? a.agentId : a.buyerId, 'Appointment updated', `Viewing is now ${a.status} (${a.date} ${a.time}).`, 'appointment');
  save(req, res, { appointment: a });
});
r.post('/offers', auth, requireRole('buyer', 'seller', 'admin', 'super_admin'), (req, res) => {
  const p = db.properties.find(x => x.id === req.body.propertyId); if (!p) return res.status(404).json({ error: 'Property not found' });
  const offer = { id: nid('off'), propertyId: p.id, buyerId: req.user.id, amount: +req.body.amount, status: 'submitted', history: [{ at: now(), by: 'buyer', amount: +req.body.amount, note: req.body.note || 'Offer submitted' }], createdAt: now() };
  db.offers.unshift(offer); notify(p.agentId, 'New offer', `${req.user.name} offered ${crore(offer.amount)} for ${p.title}.`, 'offer');
  if (p.sellerId) notify(p.sellerId, 'New offer', `${crore(offer.amount)} offered for ${p.title}.`, 'offer');
  save(req, res, { offer }, 201);
});
r.patch('/offers/:id', auth, (req, res) => {
  const o = db.offers.find(x => x.id === req.params.id); if (!o) return res.status(404).json({ error: 'Not found' });
  const p = db.properties.find(x => x.id === o.propertyId);
  const canAct = [o.buyerId, p?.agentId, p?.sellerId].includes(req.user.id) || ['admin', 'super_admin'].includes(req.user.role);
  if (!canAct) return res.status(403).json({ error: 'Not your offer' });
  if (req.body.amount) o.history.push({ at: now(), by: req.user.role, amount: +req.body.amount, note: req.body.note || 'Counter offer' }), o.amount = +req.body.amount, o.status = 'negotiating';
  if (req.body.status) {
    o.status = req.body.status;
    if (req.body.status === 'accepted' && !db.transactions.some(t => t.offerId === o.id)) {
      db.transactions.unshift({ id: nid('txn'), offerId: o.id, propertyId: o.propertyId, buyerId: o.buyerId, stage: 'reserved', milestones: [{ label: 'Offer accepted', done: true }, { label: 'Token / booking deposit', done: false }, { label: 'Sale agreement', done: false }, { label: 'Transfer', done: false }], documents: [{ label: 'CNIC copies', done: false }, { label: 'Title deed review', done: false }], depositStatus: 'not-paid', createdAt: now() });
    }
  }
  notify(o.buyerId, 'Offer updated', `Your offer for ${p?.title} is ${o.status}.`, 'offer');
  save(req, res, { offer: o });
});
r.patch('/transactions/:id', auth, (req, res) => {
  const t = db.transactions.find(x => x.id === req.params.id); if (!t) return res.status(404).json({ error: 'Not found' });
  if (t.buyerId !== req.user.id && !['admin', 'super_admin', 'agent'].includes(req.user.role)) return res.status(403).json({ error: 'Not your transaction' });
  for (const k of ['stage', 'milestones', 'documents', 'depositStatus']) if (req.body[k] !== undefined) t[k] = req.body[k];
  if (req.body.stage === 'cancelled') t.refundStatus = t.depositStatus === 'paid-recorded' ? 'refund-pending-review' : 'no-deposit-to-refund';
  audit(req.user, 'transaction-update', `${t.id} ${t.stage}`);
  save(req, res, { transaction: t, note: 'Deposit/payment states are records only until a verified payment provider is connected — no fake payment success.' });
});

// ---------- Seller / agent property CRUD ----------
const propSchema = z.object({ title: z.string().min(4), city: z.string().min(2), area: z.string().min(2), type: z.string(), purpose: z.enum(['buy', 'rent']), price: z.number().positive(), bedrooms: z.number().min(0).default(0), bathrooms: z.number().min(0).default(0), areaSqft: z.number().positive(), furnishing: z.string().default('Unfurnished'), description: z.string().optional(), amenities: z.array(z.string()).optional(), images: z.array(z.string()).optional(), luxury: z.boolean().optional() });
r.post('/properties', auth, requireRole('seller', 'agent', 'admin', 'super_admin'), (req, res) => {
  const body = propSchema.parse(req.body);
  const p = { id: nid('prop'), slug: body.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'), ...body, parking: req.body.parking || 1, construction: req.body.construction || 'Ready', lat: req.body.lat || 31.5, lng: req.body.lng || 74.35,
    images: body.images?.length ? body.images : ['https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg?auto=compress&cs=tinysrgb&w=1600', 'https://images.pexels.com/photos/1080721/pexels-photo-1080721.jpeg?auto=compress&cs=tinysrgb&w=1600'], status: 'pending_approval', featured: false, verified: false, verificationStatus: 'pending',
    agentId: req.user.role === 'agent' ? req.user.id : (req.body.agentId || db.users.find(u => u.role === 'agent')?.id), sellerId: req.user.role === 'seller' ? req.user.id : null,
    amenities: body.amenities || [], views: 0, favourites: 0, inquiries: 0, priceHistory: [{ at: now().slice(0, 10), price: body.price }],
    floorPlan: { rooms: [] }, documents: [], demo: db.mode !== 'mongodb', createdAt: now(), expiresAt: new Date(Date.now() + 60 * 864e5).toISOString() };
  p.duplicates = duplicateCandidates(p, db.properties);
  db.properties.unshift(p);
  db.verification.unshift({ id: nid('ver'), subjectType: 'property', subjectId: p.id, status: 'pending', documents: req.body.ownershipDocs || [], at: now() });
  audit(req.user, 'property-submit', p.title);
  save(req, res, { property: withAgent(p), message: 'Submitted for approval. It publishes after admin review; verified badge only after verification completes.' }, 201);
});
r.patch('/properties/:id', auth, (req, res) => {
  const p = db.properties.find(x => x.id === req.params.id); if (!p) return res.status(404).json({ error: 'Not found' });
  const own = [p.agentId, p.sellerId].includes(req.user.id) || ['admin', 'super_admin'].includes(req.user.role);
  if (!own) return res.status(403).json({ error: 'Not your listing' });
  const oldPrice = p.price;
  for (const k of ['title', 'price', 'status', 'featured', 'description', 'amenities', 'images', 'furnishing', 'expiresAt']) if (req.body[k] !== undefined) {
    if (k === 'featured' && !['admin', 'super_admin'].includes(req.user.role)) continue;
    if (k === 'status' && req.body[k] === 'published' && !['admin', 'super_admin'].includes(req.user.role)) continue;
    p[k] = req.body[k];
  }
  if (req.body.price && req.body.price !== oldPrice) {
    p.priceHistory.push({ at: now().slice(0, 10), price: req.body.price });
    if (req.body.price < oldPrice) for (const u of db.users.filter(u => u.favourites.includes(p.id) || u.alerts.some(a => a.propertyId === p.id))) notify(u.id, 'Price drop', `${p.title} dropped to ${crore(p.price)}.`, 'price-drop');
  }
  if (req.body.renew) p.expiresAt = new Date(Date.now() + 60 * 864e5).toISOString();
  audit(req.user, 'property-update', p.title);
  save(req, res, { property: withAgent(p) });
});
r.delete('/properties/:id', auth, (req, res) => {
  const p = db.properties.find(x => x.id === req.params.id); if (!p) return res.status(404).json({ error: 'Not found' });
  if (![p.agentId, p.sellerId].includes(req.user.id) && !['admin', 'super_admin'].includes(req.user.role)) return res.status(403).json({ error: 'Not your listing' });
  p.status = 'deleted'; audit(req.user, 'property-delete', p.title);
  save(req, res, { ok: true, note: 'Soft-deleted; audit history retained.' });
});
r.get('/me/listings', auth, (req, res) => res.json({ items: db.properties.filter(p => p.agentId === req.user.id || p.sellerId === req.user.id).map(withAgent), offers: db.offers.filter(o => { const p = db.properties.find(x => x.id === o.propertyId); return p && [p.agentId, p.sellerId].includes(req.user.id); }) }));

// ---------- Agent CRM ----------
r.get('/agent/dashboard', auth, requireRole('agent', 'agent_manager', 'admin', 'super_admin'), (req, res) => {
  const mine = req.user.role === 'agent' ? db.properties.filter(p => p.agentId === req.user.id) : db.properties;
  const leads = req.user.role === 'agent' ? db.leads.filter(l => l.agentId === req.user.id) : db.leads;
  res.json({ kpis: { listings: mine.length, active: mine.filter(p => p.status === 'published').length, pending: mine.filter(p => p.status === 'pending_approval').length, views: mine.reduce((a, p) => a + p.views, 0), inquiries: mine.reduce((a, p) => a + p.inquiries, 0), favourites: mine.reduce((a, p) => a + p.favourites, 0), appointments: db.appointments.filter(a => a.agentId === req.user.id).length, conversionPct: leads.length ? Math.round(leads.filter(l => l.stage === 'won').length / leads.length * 100) : 0, commissionPending: db.commissions.filter(c => c.agentId === req.user.id && c.status === 'pending').reduce((a, c) => a + c.amount, 0) },
    leads: leads.map(l => ({ ...l, score: leadScore(l) })), appointments: db.appointments.filter(a => a.agentId === req.user.id), listings: mine.map(withAgent), commissions: db.commissions.filter(c => c.agentId === req.user.id), demo: true });
});
r.patch('/leads/:id', auth, requireRole('agent', 'agent_manager', 'admin', 'super_admin'), (req, res) => {
  const l = db.leads.find(x => x.id === req.params.id); if (!l) return res.status(404).json({ error: 'Not found' });
  for (const k of ['stage', 'priority', 'agentId']) if (req.body[k]) l[k] = req.body[k];
  if (req.body.note) l.notes.push({ at: now(), text: req.body.note });
  if (req.body.task) l.tasks.push({ id: nid('tsk'), label: req.body.task, due: req.body.due || '', done: false });
  save(req, res, { lead: { ...l, score: leadScore(l) } });
});
r.get('/leads/export.csv', auth, requireRole('agent', 'agent_manager', 'admin', 'super_admin'), (req, res) => {
  const rows = [['name', 'email', 'phone', 'city', 'budget', 'stage', 'source'], ...db.leads.map(l => [l.name, l.email, l.phone || '', l.city || '', l.budget || '', l.stage, l.source])];
  res.setHeader('Content-Type', 'text/csv'); res.send(rows.map(r2 => r2.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n'));
});

// ---------- Messaging / notifications ----------
r.get('/conversations', auth, (req, res) => res.json({ items: db.conversations.filter(c => [c.buyerId, c.agentId].includes(req.user.id)).map(c => ({ ...c, property: withAgent(db.properties.find(p => p.id === c.propertyId) || {}), messages: db.messages.filter(m => m.conversationId === c.id), other: publicUser(db.users.find(u => u.id === (c.buyerId === req.user.id ? c.agentId : c.buyerId))) })) }));
r.post('/conversations', auth, (req, res) => {
  const p = db.properties.find(x => x.id === req.body.propertyId);
  const agentId = req.body.agentId || p?.agentId;
  let c = db.conversations.find(x => x.buyerId === req.user.id && x.agentId === agentId && x.propertyId === (p?.id || null));
  if (!c) { c = { id: nid('conv'), buyerId: req.user.id, agentId, propertyId: p?.id || null, createdAt: now() }; db.conversations.unshift(c); }
  if (req.body.text) { const m = { id: nid('msg'), conversationId: c.id, fromId: req.user.id, text: req.body.text, at: now(), readBy: [req.user.id] }; db.messages.push(m); req.app.get('io')?.to('user:' + agentId).emit('message', m); notify(agentId, 'New message', req.body.text.slice(0, 80), 'message'); }
  save(req, res, { conversation: c }, 201);
});
r.post('/conversations/:id/messages', auth, (req, res) => {
  const c = db.conversations.find(x => x.id === req.params.id); if (!c) return res.status(404).json({ error: 'Not found' });
  if (![c.buyerId, c.agentId].includes(req.user.id)) return res.status(403).json({ error: 'Not your conversation' });
  const m = { id: nid('msg'), conversationId: c.id, fromId: req.user.id, text: String(req.body.text || ''), attachment: req.body.attachment || null, at: now(), readBy: [req.user.id] };
  db.messages.push(m);
  const other = c.buyerId === req.user.id ? c.agentId : c.buyerId;
  req.app.get('io')?.to('user:' + other).emit('message', m); notify(other, 'New message', m.text.slice(0, 80), 'message');
  save(req, res, { message: m }, 201);
});
r.post('/conversations/:id/read', auth, (req, res) => { for (const m of db.messages.filter(m => m.conversationId === req.params.id)) if (!m.readBy.includes(req.user.id)) m.readBy.push(req.user.id); save(req, res, { ok: true }); });
r.get('/notifications', auth, (req, res) => res.json({ items: db.notifications.filter(n => n.userId === req.user.id), unread: db.notifications.filter(n => n.userId === req.user.id && !n.read).length }));
r.post('/notifications/read', auth, (req, res) => { for (const n of db.notifications.filter(n => n.userId === req.user.id)) n.read = true; save(req, res, { ok: true }); });
r.post('/notifications/test-external', auth, async (req, res) => res.json(await sendExternal(req.body.channel, req.body)));

// ---------- Verification / reviews ----------
r.post('/verification', auth, (req, res) => {
  const v = { id: nid('ver'), subjectType: req.body.subjectType, subjectId: req.body.subjectId || req.user.id, status: 'pending', documents: req.body.documents || [], submittedBy: req.user.id, at: now() };
  db.verification.unshift(v); save(req, res, { verification: v, note: 'Badge appears only after a reviewer approves this request.' }, 201);
});
r.post('/reviews', auth, (req, res) => {
  const review = { id: nid('rev'), agentId: req.body.agentId, authorId: req.user.id, rating: Math.min(5, Math.max(1, +req.body.rating || 5)), text: req.body.text || '', status: 'pending-moderation', at: now() };
  (db.reviews ||= []).unshift(review); save(req, res, { review }, 201);
});

// ---------- Admin ----------
const admin = [auth, requireRole('admin', 'super_admin')];
r.get('/admin/dashboard', ...admin, (req, res) => res.json({
  kpis: { properties: db.properties.filter(p => p.status !== 'deleted').length, active: published().length, pendingApprovals: db.properties.filter(p => p.status === 'pending_approval').length,
    buyers: db.users.filter(u => u.role === 'buyer').length, sellers: db.users.filter(u => u.role === 'seller').length, agents: db.users.filter(u => u.role === 'agent').length,
    inquiries: db.leads.length, appointments: db.appointments.length, revenueRecorded: db.payments.reduce((a, p) => a + p.amount, 0), commissions: db.commissions.reduce((a, c) => a + c.amount, 0) },
  recent: db.audit.slice(0, 12), byCity: Object.entries(published().reduce((a, p) => (a[p.city] = (a[p.city] || 0) + 1, a), {})).map(([city, count]) => ({ city, count })),
  byStatus: Object.entries(db.properties.reduce((a, p) => (a[p.status] = (a[p.status] || 0) + 1, a), {})).map(([status, count]) => ({ status, count })), demo: true, note: 'KPIs computed from store records (demo data).' }));
r.get('/admin/properties', ...admin, (req, res) => res.json({ items: db.properties.filter(p => p.status !== 'deleted').map(p => ({ ...withAgent(p), duplicates: duplicateCandidates(p, db.properties) })) }));
r.patch('/admin/properties/:id', ...admin, (req, res) => {
  const p = db.properties.find(x => x.id === req.params.id); if (!p) return res.status(404).json({ error: 'Not found' });
  if (req.body.action === 'approve') { p.status = 'published'; }
  if (req.body.action === 'reject') { p.status = 'rejected'; p.rejectReason = req.body.reason || 'Does not meet listing guidelines'; notify(p.sellerId || p.agentId, 'Listing rejected', `${p.title}: ${p.rejectReason}`, 'listing'); }
  if (req.body.action === 'verify') { p.verified = true; p.verificationStatus = 'verified'; const v = db.verification.find(x => x.subjectId === p.id && x.status === 'pending'); if (v) { v.status = 'verified'; v.reviewedBy = req.user.email; } }
  if (req.body.featured !== undefined) p.featured = !!req.body.featured;
  audit(req.user, 'admin-property', `${p.title} ${req.body.action || ''}`);
  save(req, res, { property: withAgent(p) });
});
r.get('/admin/users', ...admin, (req, res) => res.json({ items: db.users.map(publicUser) }));
r.patch('/admin/users/:id', ...admin, (req, res) => {
  const u = db.users.find(x => x.id === req.params.id); if (!u) return res.status(404).json({ error: 'Not found' });
  for (const k of ['status', 'role', 'verified']) if (req.body[k] !== undefined) u[k] = req.body[k];
  audit(req.user, 'admin-user', `${u.email} ${JSON.stringify(req.body)}`);
  save(req, res, { user: publicUser(u) });
});
r.get('/admin/business', ...admin, (req, res) => res.json({ payments: db.payments, commissions: db.commissions, subscriptions: db.subscriptions, campaigns: db.campaigns, transactions: db.transactions, reports: db.reports, verification: db.verification, newsletter: db.newsletter.length, demo: true }));
r.patch('/admin/business/:kind/:id', ...admin, (req, res) => {
  const coll = { payments: db.payments, commissions: db.commissions, subscriptions: db.subscriptions, campaigns: db.campaigns, reports: db.reports, verification: db.verification }[req.params.kind];
  const item = coll?.find(x => x.id === req.params.id); if (!item) return res.status(404).json({ error: 'Not found' });
  Object.assign(item, req.body);
  if (req.params.kind === 'verification' && req.body.status === 'verified') {
    if (item.subjectType === 'agent') { const a = db.users.find(u => u.id === item.subjectId); if (a) a.verified = true; }
    if (item.subjectType === 'property') { const p = db.properties.find(x => x.id === item.subjectId); if (p) { p.verified = true; p.verificationStatus = 'verified'; } }
  }
  audit(req.user, 'admin-business', `${req.params.kind}/${item.id} ${JSON.stringify(req.body)}`);
  save(req, res, { item });
});
r.post('/admin/campaigns', ...admin, (req, res) => { const c = { id: nid('cmp'), name: req.body.name, propertyId: req.body.propertyId, status: 'active', budget: +req.body.budget || 0, impressions: 0, clicks: 0 }; db.campaigns.unshift(c); const p = db.properties.find(x => x.id === c.propertyId); if (p) p.featured = true; save(req, res, { campaign: c }, 201); });
r.get('/admin/cms', ...admin, (req, res) => res.json({ cms: db.cms, blog: db.blog, testimonials: db.testimonials, faqs: db.faqs }));
r.patch('/admin/cms', ...admin, (req, res) => { Object.assign(db.cms, req.body); audit(req.user, 'cms-update', ''); save(req, res, { cms: db.cms }); });
r.post('/admin/blog', ...admin, (req, res) => { const b = { id: nid('blog'), slug: String(req.body.title).toLowerCase().replace(/[^a-z0-9]+/g, '-'), ...req.body, author: req.user.name, at: now().slice(0, 10) }; db.blog.unshift(b); save(req, res, { post: b }, 201); });
r.get('/admin/audit', ...admin, (req, res) => res.json({ items: db.audit }));
r.get('/admin/health', ...admin, (req, res) => res.json({ api: 'ok', database: db.mode, records: { users: db.users.length, properties: db.properties.length, leads: db.leads.length, messages: db.messages.length }, integrations: integrationStatus(), jobs: [{ name: 'appointment-reminders', status: 'ready (runs with provider config)' }, { name: 'price-drop-alerts', status: 'active in-app' }], backups: 'Managed by MongoDB Atlas when connected; demo store is ephemeral.', demo: db.mode !== 'mongodb' }));
r.get('/admin/report.csv', ...admin, (req, res) => {
  const rows = [['title', 'city', 'type', 'purpose', 'price', 'status', 'verified', 'views'], ...db.properties.map(p => [p.title, p.city, p.type, p.purpose, p.price, p.status, p.verified, p.views])];
  res.setHeader('Content-Type', 'text/csv'); res.send(rows.map(r2 => r2.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n'));
});
r.use((err, req, res, next) => { if (err?.name === 'ZodError') return res.status(400).json({ error: err.issues?.[0]?.message || 'Validation failed' }); next(err); });
export default r;
