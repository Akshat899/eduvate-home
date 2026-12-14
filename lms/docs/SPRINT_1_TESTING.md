# Sprint 1 test instructions
1. Install PostgreSQL and create database `eduvate`.
2. Copy `server/.env.example` to `server/.env`, set DATABASE_URL and a strong JWT_SECRET.
3. `cd server && npm install && npm run db:generate && npm run db:migrate && npm run db:seed && npm run dev`
4. Serve the `public` directory with a static server, configure frontend origin to match it.
5. Try registration/login/logout, password-reset request and token reset (development mode exposes reset token in response), profile save/photo upload, session list/revoke and role seed login.
6. Use seed accounts: student@eduvate.local, instructor@eduvate.local, ta@eduvate.local, course_manager@eduvate.local, organization_admin@eduvate.local, platform_admin@eduvate.local. Password for all: `EduvateDemo!2026` (development only).
7. Health check: GET `/health`; API prefix `/api/v1`.
Tests are scaffolding only in this ZIP iteration and not yet comprehensive; validate against a running database before treating this sprint as production-ready.
