# Haven Estates

**Discover More Than Property. Discover Possibility.**

Premium AI-assisted real estate ecosystem built from Zain's Ultimate Premium
AI-Powered Real Estate Ecosystem prompt (31 Dec 2026). Full-stack MERN,
JavaScript ES6+ only.

## Run locally
```bash
npm install
cp .env.example .env   # optional; defaults run in labelled demo mode
npm run build
npm start              # http://localhost:4200
npm test               # automated tests
```

## Demo accounts (password `Demo@1234`)
| Role | Email |
|---|---|
| Super Admin | admin@haven.demo |
| Admin | manager@haven.demo |
| Agent Manager | agentmanager@haven.demo |
| Agents | agent1@haven.demo … agent6@haven.demo |
| Seller | seller@haven.demo |
| Buyer | buyer@haven.demo |

Demo listings/data are fictional and labelled. Without `MONGODB_URI` the
labelled in-memory demo store runs (data may reset). Set `MONGODB_URI` +
`JWT_SECRET` (≥32 chars) in the host env for persistent MongoDB.

## What's inside
Public marketplace (advanced search, map, compare, favourites), property
detail with gallery/valuation/mortgage/inquiry/viewing/offers, buyer, seller
and agent portals with CRM pipeline, admin control centre (approvals,
verification, users, CMS, campaigns, audit, health), rule-based AI concierge
with explained matches, investment calculators, messaging (Socket.IO +
REST fallback), in-app notifications, SEO sitemap/robots, light/dark themes,
lazy Three.js architectural explorer.

Credential integrations (AI provider, Cloudinary, Resend/SMTP, SMS, WhatsApp,
Mapbox, payments) have frontend screens + backend abstraction ready; add env
keys to activate — see `.env.example` and `docs/IMPLEMENTATION_REPORT.md`.

Photography: Pexels (remote images.pexels.com URLs; local copies kept in client/public/images). Fonts: Google Fonts (Playfair Display + Inter). Maps: Leaflet + OpenStreetMap.
