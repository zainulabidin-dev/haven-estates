# Architecture
React+Vite client (state routing, design-token CSS) → Express REST API
(`/api/v1`) → store layer: labelled in-memory seeded demo without
`MONGODB_URI`, MongoDB-mirrored state with it. Cookie JWT auth, backend RBAC,
Socket.IO messaging with REST fallback, lazy Three.js/Leaflet chunks.
Vercel single-service entry in `api/index.js`.
