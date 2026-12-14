# Local deployment
- PostgreSQL 15+ recommended.
- Node.js 20+.
- Configure `server/.env` from `.env.example`.
- `cd server; npm install; npm run db:generate; npm run db:migrate; npm run db:seed; npm run dev`.
- Serve `public/` from a static host on the configured frontend origin.
- Production deployment requires an email service and durable object storage; local upload path is intended for development.
