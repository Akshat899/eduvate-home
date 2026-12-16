> **Update:** the front end has since been wired to the real backend. Items C3, C4, C5, H3, H4, H5, H6 and H7 below are now resolved (see `IMPLEMENTATION_PROGRESS.md` and `LMS_WIRING_GUIDE.md`). Payments and course-content authoring remain open.

# Eduvate LMS: code review

Reviewed: all 32 files in `eduvate-lms (2).zip` (server, public, docs).

## How this was checked
- Prisma schema run through Prisma's own validator.
- Server compiled with `tsc`; `vitest` and the `lint` script run.
- API run against a real PostgreSQL 16 and exercised with real HTTP requests (register, login, reset, sessions, profile, admin, uploads, rate limits).
  The native Prisma engine could not be downloaded in the sandbox, so a throwaway copy used Prisma's engine-free client and hand-written DDL. Your code was not changed for this.
- Every page's links, CSS and script imports resolved under three web roots; every `import {…}` and `api.x` call cross-checked against what `ui.js` / `api.js` really export.
- Front-end mock API and nav run in Node + jsdom.
- Not done: no real browser run, no Prisma Migrate run, no email flows (none exist).

Status key: FIXED = fixed in the patched copy, OPEN = needs your decision.

## Critical (nothing works until these are resolved)

| # | Problem | Evidence | Status |
|---|---|---|---|
| C1 | `schema.prisma` does not parse. Several fields / blocks are on one line. | `prisma validate` fails with P1012 on line 2 onward. So `migrate`, `generate`, `seed` and the server cannot run. | FIXED (reformatted, validates, client generates) |
| C2 | Hard-coded root paths. CSS uses `/public/assets/...`, scripts use `/assets/js/...`, links use `/public/pages/...`. | 12 of 13 pages broken when the repo root is served, 13 of 13 when `public/` is served (which is what DEPLOYMENT.md says), and everything breaks under `/lms/`. | FIXED (all relative; `ui.js` builds nav links from its own URL) |
| C3 | Front end is not connected to the backend. `api.js` still has `MOCK = true`, and `BASE = '/api'` while the server is `/api/v1/auth/...`. IMPLEMENTATION_PROGRESS.md says this was switched. | Real login returns `{user}` but pages read `u.role`. Server roles are `STUDENT` / `INSTRUCTOR`, pages check lowercase. With `MOCK=false` this causes a redirect loop between login and dashboard. | OPEN |
| C4 | No course, enrollment or payment backend. The schema only has auth tables. | All courses, enrollments and "approvals" live in each visitor's `localStorage`. "Buy" enrolls for free (`TODO: Razorpay`). | OPEN |
| C5 | Demo login. Any email and any password works; an email containing "instructor" gets the instructor UI. | Confirmed in Node. Harmless as a demo, but do not present it as the real login. | OPEN |

## High

| # | Problem | Status |
|---|---|---|
| H1 | `npm start` fails: `tsc` writes `dist/src/index.js`, but the script runs `dist/index.js`. | FIXED (`rootDir: src`) |
| H2 | One rate limiter (80 per 15 min per IP) covers all of `/auth`, including `/auth/me`, which every page calls through `nav()`. After about 64 page loads nobody on that IP can log in. Shared school / office IPs hit it fast. The 429 reply was plain text, not JSON. | FIXED (strict limit only on credential routes, JSON message) |
| H3 | `course.html` and `profile.html` were written against a newer `ui.js` / `api.js` / `styles.css`. Missing exports: `go, reveal, courseCard, bindSave, logout`. Missing API methods: `course, wishlist, toggleSave, markCard, updateProfile`. About 20 CSS classes are absent (`.ch .deck .fc .crumb .stats .grid .prof .av ...`). `data.js` (12 courses with flashcards) is imported by nothing, and `api.js` has its own 5-course seed. The catalog never links to `course.html`. It looks like newer files were overwritten by older ones. | OPEN (send the newer files if you have them) |
| H4 | `settings.html` calls `api.profile / photo / changePassword / sessions / revokeSession`, none of which exist. Nothing links to Settings or Profile. The deletion request never checks the response. | OPEN |
| H5 | Dashboard "Start / Continue" links to `student/course-player.html`, which does not exist (404). | OPEN |
| H6 | Password reset and email verification cannot work in production: no mail service, and tokens are only returned when `NODE_ENV=development`. Verification is never enforced. | OPEN |
| H7 | `forgot-password` and `reset-password` pages call `api.forgotPassword` / `api.resetPassword`, which did not exist. `register` printed "undefined Please log in." | FIXED (mock implementations, correct message) |

## Medium (server, all reproduced)

| # | Problem | Result before | Status |
|---|---|---|---|
| M1 | Malformed JSON, or a request with no body, on `forgot-password` / `verify-email` | 500 | FIXED (400) |
| M2 | Admin PATCH on an unknown user id | 500 | FIXED (404; duplicate key is 409) |
| M3 | `GET /sessions` lists expired sessions | listed | FIXED (also flags the current one) |
| M4 | `change-password` for an account with no password hash | 500 | FIXED (400) |
| M5 | Upload accepted any file. Extension came from the user's filename and the MIME type was trusted: an HTML file sent as `image/png` was stored and served as `text/html`. | accepted | FIXED (extension from MIME, magic-byte check) |
| M6 | Helmet's `Cross-Origin-Resource-Policy: same-origin` blocks profile photos when the site and API are on different origins. `photoUrl` is also relative to the API. | blocked | PARTLY FIXED (header). Return an absolute URL or serve uploads from the site's origin. |
| M7 | `npm run lint` fails: no ESLint config | fails | FIXED (now a type-check) |
| M8 | Seed creates six known-password accounts including `PLATFORM_ADMIN` | possible | FIXED (refuses when `NODE_ENV=production`) |
| M9 | Login brute-force limit was 80 / 15 min / IP | loose | FIXED (30). Per-account lockout is still worth adding. |

## Low / hygiene (OPEN)
- `jsonwebtoken`, `JWT_SECRET` and the `secret` variable in `auth.ts` are unused (sessions are opaque tokens).
- `Permission` / `RolePermission` tables are never seeded or read; role checks are by name only.
- `ORGANIZATION_ADMIN` can list every user (no organisation scoping); `/admin/users` is not paginated.
- `consumeToken` is read-then-update, not atomic. A 5-way parallel test still gave one success, so this is theoretical.
- Registration reveals whether an email exists (409).
- No migrations folder committed; expired sessions are never cleaned up; old profile photos are never deleted.
- The only test asserts a hard-coded array. No test touches the API.
- `register`, `forgot-password`, `reset-password` and `settings` pages are missing the font links and `csrf` meta; the client sends `X-CSRF-Token` but the server never checks it (SameSite=Lax is the only protection).
- Good: output is escaped consistently (`esc()`), session cookies are HttpOnly and hashed server-side, inputs are validated with Zod.

## Changes in the patched copy
Server: `prisma/schema.prisma`, `src/index.ts`, `prisma/seed.ts`, `tsconfig.json`, new `tsconfig.check.json`, `package.json` scripts.
Public: all `pages/**/*.html` (paths), `assets/js/core/ui.js` (nav links), `assets/js/core/api.js` (mock register / forgot / reset), `pages/login.html` (register and forgot links), `index.html` (redirect).
