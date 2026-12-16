# Deployment

The full step-by-step walkthrough (local setup, production on eduvate.in, go-live checklist, troubleshooting)
is in **LMS_WIRING_GUIDE.md**. Short version:

1. PostgreSQL database + `server/.env` (see `.env.example`).
2. `cd server && npm ci && npx prisma migrate deploy && npm run build && npm start`.
3. Serve the contents of `public/` at `/lms/` and proxy `/api/` and `/uploads/` to the Node process (same domain).
4. Set `NODE_ENV=production`, `FRONTEND_ORIGIN=https://eduvate.in`, `APP_URL=https://eduvate.in/lms`, `SMTP_URL`, `ALLOW_UNPAID_ENROLLMENT=false`.
5. Never run `npm run db:seed` in production (it refuses to). Create the first staff user by registering, then promoting that account in the database.
