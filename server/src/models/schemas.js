// Mongoose schemas for prompt section-21 collections. The runtime store
// (services/store.js) mirrors state to MongoDB when MONGODB_URI is set;
// these schemas define the production per-collection shape + indexes.
import mongoose from 'mongoose';
const s = (fields, opts = {}) => new mongoose.Schema(fields, { timestamps: true, ...opts });
const ref = m => ({ type: mongoose.Schema.Types.ObjectId, ref: m });
export const COLLECTIONS = ['Users','Agents','Properties','PropertyImages','PropertyVideos','PropertyDocuments','PropertyCategories','Locations','Neighborhoods','Amenities','Favorites','Collections','SavedSearches','RecentlyViewed','Comparisons','Inquiries','Leads','Appointments','Offers','Transactions','Payments','Commissions','Conversations','Messages','Notifications','Reviews','VerificationRequests','Reports','Subscriptions','Campaigns','OpenHouseEvents','BlogPosts','Pages','EmailTemplates','AuditLogs','AIConversations','PropertyValuations'];
const defs = {
  Users: s({ name: String, email: { type: String, unique: true, index: true }, passwordHash: String, role: { type: String, enum: ['super_admin','admin','agent_manager','agent','seller','buyer'], index: true }, status: String, verified: Boolean }),
  Agents: s({ user: ref('Users'), city: String, rating: Number, commissionRate: Number, licence: String }),
  Properties: s({ title: String, slug: { type: String, unique: true, index: true }, city: { type: String, index: true }, area: String, type: String, purpose: String, price: { type: Number, index: true }, bedrooms: Number, bathrooms: Number, areaSqft: Number, status: { type: String, index: true }, verified: Boolean, agent: ref('Users'), seller: ref('Users'), location: { type: { type: String, enum: ['Point'] }, coordinates: [Number] } }),
  PropertyImages: s({ property: ref('Properties'), url: String, alt: String, order: Number }),
  PropertyVideos: s({ property: ref('Properties'), url: String, kind: String }),
  PropertyDocuments: s({ property: ref('Properties'), name: String, visibility: String, storageKey: String }),
  PropertyCategories: s({ name: String, slug: String }), Locations: s({ city: String, area: String }),
  Neighborhoods: s({ name: String, city: String, avgPerSqft: Number }), Amenities: s({ name: String }),
  Favorites: s({ user: ref('Users'), property: ref('Properties') }), Collections: s({ user: ref('Users'), name: String, propertyIds: [String] }),
  SavedSearches: s({ user: ref('Users'), name: String, filters: Object }), RecentlyViewed: s({ user: ref('Users'), propertyIds: [String] }),
  Comparisons: s({ user: ref('Users'), propertyIds: [String] }),
  Inquiries: s({ property: ref('Properties'), name: String, email: String, message: String, consent: Boolean }),
  Leads: s({ name: String, stage: { type: String, index: true }, agent: ref('Users'), budget: Number, score: Number }),
  Appointments: s({ property: ref('Properties'), buyer: ref('Users'), agent: ref('Users'), date: String, status: String }),
  Offers: s({ property: ref('Properties'), buyer: ref('Users'), amount: Number, status: String, history: [Object] }),
  Transactions: s({ property: ref('Properties'), buyer: ref('Users'), stage: String, milestones: [Object] }),
  Payments: s({ user: ref('Users'), kind: String, amount: Number, status: String, provider: String }),
  Commissions: s({ agent: ref('Users'), property: ref('Properties'), amount: Number, status: String }),
  Conversations: s({ buyer: ref('Users'), agent: ref('Users'), property: ref('Properties') }),
  Messages: s({ conversation: ref('Conversations'), from: ref('Users'), text: String, readBy: [String] }),
  Notifications: s({ user: ref('Users'), title: String, body: String, read: Boolean }),
  Reviews: s({ agent: ref('Users'), author: ref('Users'), rating: Number, text: String, status: String }),
  VerificationRequests: s({ subjectType: String, subjectId: String, status: String, documents: [String] }),
  Reports: s({ property: ref('Properties'), reporter: ref('Users'), reason: String, status: String }),
  Subscriptions: s({ user: ref('Users'), plan: String, status: String, amount: Number }),
  Campaigns: s({ name: String, property: ref('Properties'), status: String, budget: Number }),
  OpenHouseEvents: s({ property: ref('Properties'), date: String, time: String }),
  BlogPosts: s({ slug: { type: String, unique: true }, title: String, body: String, category: String }),
  Pages: s({ slug: String, title: String, body: String }), EmailTemplates: s({ key: String, subject: String, body: String }),
  AuditLogs: s({ actor: String, action: String, detail: String }),
  AIConversations: s({ user: ref('Users'), messages: [Object], requirements: Object }),
  PropertyValuations: s({ property: ref('Properties'), estimate: Number, confidence: String, basis: String })
};
defs.Properties.index({ title: 'text', area: 'text', city: 'text' });
defs.Properties.index({ location: '2dsphere' });
export const models = Object.fromEntries(COLLECTIONS.map(n => [n, mongoose.models[n] || mongoose.model(n, defs[n])]));
