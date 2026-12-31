// Haven Estates data store. With MONGODB_URI set, state persists to MongoDB
// (single state document mirrored from the in-memory working set; per-
// collection Mongoose schemas live in models/schemas.js for production
// hardening). Without it, a clearly-labelled seeded DEMO store runs and data
// may reset on restart/cold start. Demo listings are fictional and labelled.
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';

const img = id => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1600`; // remote Pexels (binary photos excluded from snapshot deploy)
export const db = { mode: 'in-memory-demo', users: [], properties: [], leads: [], appointments: [], offers: [], conversations: [], messages: [], notifications: [], audit: [], blog: [], testimonials: [], faqs: [], neighborhoods: [], transactions: [], payments: [], commissions: [], subscriptions: [], campaigns: [], openHouses: [], verification: [], reports: [], newsletter: [], cms: {}, resetTokens: [] };
let seq = 1000;
export const nid = p => `${p}-${++seq}`;
export const now = () => new Date().toISOString();
export function audit(actor, action, detail) { db.audit.unshift({ id: nid('aud'), at: now(), actor: actor?.name || 'system', role: actor?.role || 'system', action, detail }); db.audit = db.audit.slice(0, 300); }
export function notify(userId, title, body, kind = 'info') { if (userId) db.notifications.unshift({ id: nid('ntf'), userId, title, body, kind, read: false, at: now() }); }

const AGENTS = [
  ['Ayesha Khan', 'Lahore', 4.9, 132], ['Bilal Ahmed', 'Karachi', 4.8, 118], ['Mahnoor Fatima', 'Islamabad', 5.0, 96],
  ['Usman Tariq', 'Lahore', 4.7, 87], ['Zara Sheikh', 'Karachi', 4.9, 104], ['Hamza Raza', 'Faisalabad', 4.6, 61]
];
// title, city, area, type, purpose, price, beds, baths, sqft, img, luxury, verified, furnishing, lat, lng
const PROPS = [
  ['The Glasshouse Residence', 'Lahore', 'DHA Phase 6', 'Villa', 'buy', 145000000, 5, 6, 7200, '323780', 1, 1, 'Furnished', 31.47, 74.45],
  ['Casa Del Mar Penthouse', 'Karachi', 'Clifton Block 4', 'Penthouse', 'buy', 98000000, 4, 5, 4600, '1571460', 1, 1, 'Furnished', 24.81, 67.03],
  ['The Oakline Estate', 'Islamabad', 'F-7', 'House', 'buy', 175000000, 6, 7, 9000, '259600', 1, 1, 'Semi-furnished', 33.72, 73.05],
  ['Urban Atelier Apartment', 'Lahore', 'Gulberg III', 'Apartment', 'buy', 28500000, 3, 3, 1950, '1457842', 0, 1, 'Furnished', 31.51, 74.35],
  ['Sierra Modern Retreat', 'Karachi', 'DHA Phase 8', 'Villa', 'buy', 125000000, 5, 6, 6800, '1438832', 1, 1, 'Furnished', 24.79, 67.07],
  ['The Willow House', 'Faisalabad', 'Madina Town', 'House', 'buy', 42000000, 4, 4, 3600, '1029599', 0, 1, 'Unfurnished', 31.42, 73.11],
  ['Marina Sky Apartment', 'Karachi', 'Emaar Oceanfront', 'Apartment', 'rent', 450000, 3, 3, 2100, '1571458', 1, 1, 'Furnished', 24.80, 67.02],
  ['Lakeview Family Home', 'Lahore', 'Bahria Town', 'House', 'buy', 56500000, 4, 5, 4050, '1396122', 0, 1, 'Semi-furnished', 31.37, 74.18],
  ['The Courtyard Villa', 'Islamabad', 'E-7', 'Villa', 'rent', 1200000, 5, 6, 7500, '106399', 1, 1, 'Furnished', 33.74, 73.04],
  ['Atelier Loft Residence', 'Lahore', 'MM Alam Road', 'Apartment', 'rent', 275000, 2, 2, 1450, '2079246', 0, 0, 'Furnished', 31.52, 74.35],
  ['Palm Court Commercial', 'Karachi', 'Shahrah-e-Faisal', 'Commercial', 'buy', 210000000, 0, 4, 8200, '936722', 0, 1, 'Unfurnished', 24.86, 67.07],
  ['Highline Office Suites', 'Islamabad', 'Blue Area', 'Commercial', 'rent', 950000, 0, 3, 5400, '323705', 0, 1, 'Semi-furnished', 33.72, 73.08],
  ['Rosewood Townhouse', 'Lahore', 'Askari 11', 'House', 'buy', 48500000, 4, 4, 3150, '1396132', 0, 1, 'Semi-furnished', 31.47, 74.40],
  ['The Palm Penthouse', 'Islamabad', 'F-10 Markaz', 'Penthouse', 'buy', 72000000, 4, 4, 3900, '276724', 1, 0, 'Furnished', 33.69, 73.01],
  ['Gardenia Apartment', 'Faisalabad', 'Canal Road', 'Apartment', 'buy', 16500000, 3, 2, 1600, '271624', 0, 1, 'Unfurnished', 31.44, 73.12],
  ['Sunset Ridge Plot', 'Lahore', 'DHA Phase 9 Prism', 'Plot', 'buy', 38000000, 0, 0, 4500, '1642125', 0, 1, 'Unfurnished', 31.45, 74.48],
  ['Heritage Stone House', 'Islamabad', 'Bani Gala', 'House', 'buy', 89000000, 5, 5, 6100, '210617', 1, 1, 'Semi-furnished', 33.70, 73.17],
  ['Canal View Apartment', 'Lahore', 'Johar Town', 'Apartment', 'rent', 120000, 3, 2, 1500, '6585598', 0, 1, 'Furnished', 31.47, 74.27],
  ['The Meridian Villa', 'Karachi', 'DHA Phase 6', 'Villa', 'rent', 850000, 4, 5, 5600, '2102587', 1, 1, 'Furnished', 24.80, 67.05],
  ['New Development: Haven Heights', 'Lahore', 'Gulberg', 'Apartment', 'buy', 34000000, 3, 3, 2200, '323705', 0, 0, 'Unfurnished', 31.51, 74.34]
];
const AMEN = ['Swimming pool', 'Home theatre', 'Smart home system', 'Servant quarter', 'Covered parking', 'Garden', 'Gym', 'Solar system', 'CCTV security', 'Walk-in wardrobe', 'Study room', 'Terrace'];

export async function seed() {
  if (db.users.length) return;
  const hash = await bcrypt.hash('Demo@1234', 10);
  const mk = (name, email, role, extra = {}) => ({ id: nid('usr'), name, email, passwordHash: hash, role, status: 'active', verified: true, createdAt: now(), favourites: [], collections: [{ id: nid('col'), name: 'Shortlist', propertyIds: [] }], savedSearches: [], alerts: [], recentlyViewed: [], compareIds: [], preferences: { cities: [], budget: null, bedrooms: null, types: [] }, checklist: [], documents: [], notificationPrefs: { email: true, sms: false, whatsapp: false, inApp: true }, ...extra });
  db.users.push(
    mk('Zain Admin', 'admin@haven.demo', 'super_admin'),
    mk('Sara Malik', 'manager@haven.demo', 'admin'),
    mk('Omar Farooq', 'agentmanager@haven.demo', 'agent_manager'),
    ...AGENTS.map(([name, city, rating, deals], i) => mk(name, `agent${i + 1}@haven.demo`, 'agent', { city, rating, deals, commissionRate: 2, verified: true, bio: `${name} is a Haven Estates verified agent specialising in ${city} premium property. (Demo profile)` })),
    mk('Imran Seller', 'seller@haven.demo', 'seller'),
    mk('Ali Buyer', 'buyer@haven.demo', 'buyer', { preferences: { cities: ['Lahore'], budget: 60000000, bedrooms: 4, types: ['House', 'Villa'] } }),
    mk('Fatima Noor', 'buyer2@haven.demo', 'buyer')
  );
  const agents = db.users.filter(u => u.role === 'agent');
  const seller = db.users.find(u => u.role === 'seller');
  PROPS.forEach((p, i) => {
    const [title, city, area, type, purpose, price, beds, baths, sqft, image, luxury, verified, furnishing, lat, lng] = p;
    const gallery = [image, '1080721', '1457842', '210604', '2724749'].filter((v, ix, a) => a.indexOf(v) === ix).map(img);
    db.properties.push({
      id: nid('prop'), slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), title, city, area, type, purpose, price,
      bedrooms: beds, bathrooms: baths, areaSqft: sqft, plotSqft: type === 'Plot' || type === 'House' || type === 'Villa' ? Math.round(sqft * 1.4) : null,
      images: gallery, video: null, tour360: null, luxury: !!luxury, verified: !!verified, verificationStatus: verified ? 'verified' : 'pending',
      furnishing, parking: beds >= 4 ? 3 : 1, construction: title.includes('New Development') ? 'Off-plan' : 'Ready',
      status: i === 19 ? 'pending_approval' : 'published', featured: i < 6, agentId: agents[i % agents.length].id, sellerId: i % 3 === 0 ? seller.id : null,
      description: `${title} is a ${type.toLowerCase()} in ${area}, ${city}, presented by Haven Estates. Light-filled principal rooms, considered materials and a calm architectural composition define the home. (Demo listing — fictional inventory for product demonstration.)`,
      amenities: AMEN.slice(i % 5, (i % 5) + 6), lat, lng, views: 120 + i * 47, favourites: 8 + i * 3, inquiries: 2 + (i % 7),
      priceHistory: [{ at: '2026-09-01', price: Math.round(price * 0.96) }, { at: '2026-11-15', price: Math.round(price * 0.99) }, { at: '2026-12-20', price }],
      floorPlan: { rooms: [{ name: 'Living', size: '22 × 16 ft' }, { name: 'Kitchen', size: '14 × 12 ft' }, { name: 'Principal bedroom', size: '18 × 15 ft' }, { name: 'Bedroom 2', size: '14 × 12 ft' }, { name: 'Terrace', size: '20 × 8 ft' }] },
      documents: [{ id: nid('doc'), name: 'Title deed (demo)', visibility: 'authorised-only' }],
      demo: true, createdAt: new Date(Date.now() - (i + 2) * 864e5).toISOString(), expiresAt: new Date(Date.now() + 60 * 864e5).toISOString()
    });
  });
  const buyer = db.users.find(u => u.email === 'buyer@haven.demo');
  buyer.favourites = [db.properties[0].id, db.properties[7].id];
  buyer.collections[0].propertyIds = [db.properties[0].id];
  buyer.recentlyViewed = [db.properties[0].id, db.properties[3].id, db.properties[7].id];
  buyer.compareIds = [db.properties[0].id, db.properties[7].id];
  buyer.savedSearches = [{ id: nid('ss'), name: 'Lahore houses under 6 crore', filters: { city: 'Lahore', type: 'House', maxPrice: 60000000 } }];
  buyer.checklist = [{ id: nid('chk'), label: 'CNIC copy', done: true }, { id: nid('chk'), label: 'Proof of funds', done: false }, { id: nid('chk'), label: 'Sale agreement review', done: false }];
  const stages = ['new', 'contacted', 'qualified', 'viewing', 'negotiation', 'won'];
  stages.forEach((stage, i) => db.leads.push({ id: nid('lead'), name: ['Hassan Raza', 'Areeba Shah', 'Danish Iqbal', 'Noor Fatima', 'Shahbaz Ali', 'Hira Aslam'][i], email: `lead${i}@example.demo`, phone: '0300-000000' + i, city: ['Lahore', 'Karachi', 'Islamabad', 'Lahore', 'Karachi', 'Faisalabad'][i], budget: (i + 2) * 15000000, timeline: i % 2 ? 'Within 1 month' : '3 months', stage, priority: i % 3 === 0 ? 'high' : 'normal', agentId: agents[i % agents.length].id, propertyId: db.properties[i].id, notes: [{ at: now(), text: 'Initial enquiry via Haven Estates (demo).' }], tasks: [{ id: nid('tsk'), label: 'Follow-up call', due: '2027-01-03', done: false }], source: 'website', consent: true, createdAt: now(), demo: true }));
  db.appointments.push({ id: nid('appt'), propertyId: db.properties[0].id, buyerId: buyer.id, agentId: agents[0].id, date: '2027-01-04', time: '11:00', status: 'confirmed', notes: 'Demo viewing', createdAt: now() });
  db.offers.push({ id: nid('off'), propertyId: db.properties[7].id, buyerId: buyer.id, amount: 54000000, status: 'negotiating', history: [{ at: now(), by: 'buyer', amount: 52500000, note: 'Opening offer (demo)' }, { at: now(), by: 'seller', amount: 55500000, note: 'Counter (demo)' }], createdAt: now() });
  db.conversations.push({ id: nid('conv'), buyerId: buyer.id, agentId: agents[0].id, propertyId: db.properties[0].id, createdAt: now() });
  db.messages.push({ id: nid('msg'), conversationId: db.conversations[0].id, fromId: buyer.id, text: 'Assalam-o-Alaikum, is the Glasshouse Residence available for a viewing this weekend? (demo)', at: now(), readBy: [buyer.id] },
    { id: nid('msg'), conversationId: db.conversations[0].id, fromId: agents[0].id, text: 'Wa-Alaikum-Salaam, yes — Saturday 11am is confirmed for you. (demo)', at: now(), readBy: [agents[0].id] });
  db.blog.push(
    { id: nid('blog'), slug: 'lahore-luxury-market-2027', title: 'Lahore\u2019s luxury market: what buyers are asking for in 2027', category: 'Market insights', image: img('1642125'), excerpt: 'Light, privacy and verified titles now outrank sheer size in DHA and Gulberg searches. (Demo article)', body: 'Demo editorial content. Haven Estates market notes are illustrative until connected to verified transaction data.', author: 'Haven Editorial', at: '2026-12-28', demo: true },
    { id: nid('blog'), slug: 'first-home-checklist-pakistan', title: 'The first-home checklist: documents, dues and due diligence', category: 'Guides', image: img('3760067'), excerpt: 'A practical walkthrough of title verification, transfer dues and society NOCs. (Demo article)', body: 'Demo editorial content for product demonstration.', author: 'Haven Editorial', at: '2026-12-20', demo: true },
    { id: nid('blog'), slug: 'rental-yield-explained', title: 'Rental yield, explained without the hype', category: 'Investment', image: img('936722'), excerpt: 'Gross vs net yield, vacancy and why the headline number misleads. (Demo article)', body: 'Demo editorial content. Use the Haven Investment Studio calculators with your own assumptions.', author: 'Haven Editorial', at: '2026-12-12', demo: true });
  db.testimonials.push(
    { id: nid('tst'), name: 'Demo Client — Lahore', text: 'The viewing, offer and paperwork were handled in one place. (Demo testimonial)', rating: 5 },
    { id: nid('tst'), name: 'Demo Client — Karachi', text: 'Verified listings saved us weeks of dead-end calls. (Demo testimonial)', rating: 5 });
  db.faqs.push(
    { id: nid('faq'), q: 'Are these listings real?', a: 'This deployment runs labelled demo data until a production database and verified inventory are connected. Demo listings are fictional.' },
    { id: nid('faq'), q: 'How does verification work?', a: 'Agents submit identity and ownership documents; Haven reviewers approve them before a verified badge appears.' },
    { id: nid('faq'), q: 'Can I book a viewing online?', a: 'Yes — pick a property, choose a slot, and the agent confirms in your dashboard and notifications.' });
  db.neighborhoods.push(
    { id: nid('nbh'), name: 'DHA Phase 6', city: 'Lahore', image: img('1642125'), summary: 'Tree-lined blocks, parks and premium retail. (Demo neighborhood data)', schools: 14, hospitals: 3, parks: 22, transit: 'Ring Road access', avgPerSqft: 18500, demo: true },
    { id: nid('nbh'), name: 'Clifton', city: 'Karachi', image: img('1438832'), summary: 'Sea-facing apartments and established dining. (Demo neighborhood data)', schools: 11, hospitals: 5, parks: 9, transit: 'Marine Drive', avgPerSqft: 24000, demo: true },
    { id: nid('nbh'), name: 'F-7', city: 'Islamabad', image: img('259600'), summary: 'Margalla foothills, embassies and quiet streets. (Demo neighborhood data)', schools: 8, hospitals: 2, parks: 16, transit: 'Margalla Road', avgPerSqft: 31000, demo: true },
    { id: nid('nbh'), name: 'Madina Town', city: 'Faisalabad', image: img('1029599'), summary: 'Family neighbourhood near Canal Road. (Demo neighborhood data)', schools: 9, hospitals: 2, parks: 7, transit: 'Canal Expressway', avgPerSqft: 9500, demo: true });
  db.openHouses.push({ id: nid('oh'), propertyId: db.properties[0].id, date: '2027-01-10', time: '12:00–16:00', note: 'Demo open house — registration in dashboard.' });
  db.campaigns.push({ id: nid('cmp'), name: 'Luxury Collection — January', propertyId: db.properties[0].id, status: 'active', budget: 150000, impressions: 4820, clicks: 214, demo: true });
  db.subscriptions.push({ id: nid('sub'), userId: agents[0].id, plan: 'Agent Pro', status: 'active', amount: 9999, renewsAt: '2027-01-31', demo: true });
  db.payments.push({ id: nid('pay'), userId: agents[0].id, kind: 'subscription', amount: 9999, status: 'recorded', provider: 'manual-record', note: 'Demo payment record — no real charge processed.', at: now() });
  db.commissions.push({ id: nid('com'), agentId: agents[0].id, propertyId: db.properties[7].id, amount: 1120000, status: 'pending', demo: true, at: now() });
  db.transactions.push({ id: nid('txn'), propertyId: db.properties[7].id, buyerId: buyer.id, stage: 'negotiation', milestones: [{ label: 'Offer submitted', done: true }, { label: 'Token / booking deposit', done: false }, { label: 'Sale agreement', done: false }, { label: 'Transfer', done: false }], documents: [{ label: 'CNIC copies', done: true }, { label: 'Title deed review', done: false }], depositStatus: 'not-paid', demo: true, createdAt: now() });
  db.verification.push({ id: nid('ver'), subjectType: 'agent', subjectId: agents[0].id, status: 'verified', documents: ['CNIC (demo)', 'Agency licence (demo)'], reviewedBy: 'admin@haven.demo', at: now() },
    { id: nid('ver'), subjectType: 'property', subjectId: db.properties[19].id, status: 'pending', documents: ['Ownership deed (demo)'], at: now() });
  db.cms = { heroTitle: 'Discover More Than Property. Discover Possibility.', heroSubtitle: 'Verified luxury homes, intelligent search and agents who answer — one premium real estate ecosystem.', banner: 'Demo deployment: listings are fictional and labelled until production inventory is connected.', footerNote: 'Haven Estates — premium real estate ecosystem. Demo data labelled.' };
  notify(buyer.id, 'Welcome to Haven Estates', 'Your shortlist and viewing are ready in your dashboard. (demo)', 'welcome');
  audit(null, 'seed', 'Demo dataset seeded (labelled)');
}

let mongoCol = null, saveTimer = null;
export function persist() {
  if (!mongoCol) return;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    const { mode, ...state } = db;
    mongoCol.updateOne({ _id: 'haven-state' }, { $set: { state: JSON.parse(JSON.stringify(state)), updatedAt: new Date() } }, { upsert: true }).catch(e => console.error('Mongo persist failed', e.message));
  }, 400);
}
export async function initDb() {
  const uri = process.env.MONGODB_URI;
  if (uri) {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
      mongoCol = mongoose.connection.db.collection('haven_state');
      const doc = await mongoCol.findOne({ _id: 'haven-state' });
      if (doc?.state?.users?.length) { Object.assign(db, doc.state); db.mode = 'mongodb'; return { mode: db.mode }; }
      await seed(); db.mode = 'mongodb'; persist(); return { mode: db.mode };
    } catch (e) { console.error('MongoDB unavailable, labelled demo store:', e.message); mongoCol = null; }
  }
  await seed(); db.mode = 'in-memory-demo';
  return { mode: db.mode };
}
export const publicUser = u => u && ({ id: u.id, name: u.name, email: u.email, role: u.role, status: u.status, verified: u.verified, city: u.city, rating: u.rating, deals: u.deals, bio: u.bio, favourites: u.favourites, collections: u.collections, savedSearches: u.savedSearches, alerts: u.alerts, recentlyViewed: u.recentlyViewed, compareIds: u.compareIds, preferences: u.preferences, checklist: u.checklist, notificationPrefs: u.notificationPrefs, demo: true });
export const publicProperty = p => { const { documents, ...rest } = p; return { ...rest, documents: (documents || []).map(d => ({ id: d.id, name: d.name, visibility: d.visibility })) }; };
