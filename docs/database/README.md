# Database
Mongoose schemas for the 36 prompt collections live in
`server/src/models/schemas.js` (text + 2dsphere indexes on Properties).
Runtime store mirrors state to MongoDB `haven_state` when `MONGODB_URI` is
set; otherwise a labelled seeded demo store runs. Demo listings are
fictional. Private documents are never exposed via public APIs.
