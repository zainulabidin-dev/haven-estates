# Deployment (after Zain approval)
GitHub push, then Vercel import (vercel.json + api/index.js included).
Zain sets `MONGODB_URI` + `JWT_SECRET` in Vercel env himself (never chat).
Verify landing, /api/v1/health, search, login, concierge on the live URL.
