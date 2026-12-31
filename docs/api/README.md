# API (summary)
`/api/v1/health`, `/properties` (search/filter/paginate), `/properties/:id`,
`/properties/:id/inquiry|report`, `/agents`, `/blog`, `/newsletter`,
`/contact`, `/calc/mortgage|yield|roi`, `/ai/concierge|lead-capture|
valuation/:id|describe`, `/market/trends`, `/auth/*`, `/me/*`
(favourites/collections/saved-searches/alerts/compare/dashboard),
`/appointments`, `/offers`, `/transactions`, `/properties` POST/PATCH/DELETE
(seller/agent), `/agent/dashboard`, `/leads`, `/conversations`,
`/notifications`, `/verification`, `/reviews`, `/admin/*`
(dashboard/properties/users/business/cms/blog/audit/health/report.csv).
All private routes require cookie auth; role checks are server-side.
