# Eduvate LMS: wiring the front end to the real backend

This guide covers (1) what changed, (2) running everything on your computer, (3) how the pieces talk to each other
so you can extend them, (4) putting it live on eduvate.in, and (5) a go-live checklist and troubleshooting.

---------------------------------------------------------------------

## 1. What changed

| Area | Before | Now |
|---|---|---|
| `public/assets/js/core/api.js` | Fake data in the browser's `localStorage` (`MOCK = true`); any password worked | Real `fetch` calls to `/api/v1` with the session cookie |
| `public/assets/js/core/config.js` | did not exist | Decides where the API lives (see 3.1) |
| `public/assets/js/core/ui.js` | Missing `go`, `reveal`, `courseCard`, `bindSave`, `logout` | Added. Nav links are built from the file's own URL, so the site works at `/`, `/lms/`, anywhere |
| `public/assets/css/styles.css` | No styles for the course page, flashcards, cards, profile | Added |
| Pages | Mixed absolute paths; several called functions that did not exist | All paths relative; every page uses real API methods; new `verify-email.html` |
| `prisma/schema.prisma` | Did not parse; no course tables | Valid; adds `Course`, `Flashcard`, `Enrollment`, `KnownCard`, `SavedCourse` |
| `server/src/courses.ts` | did not exist | Courses, enrolment, progress, saved courses, moderation |
| `server/src/mail.ts` | did not exist | Real email (SMTP) for verification and password reset |
| Security | Rate limiter blocked logins after ~64 page loads; no origin check | Limits only on credential routes; browser `Origin` check on all writes |
| `public/assets/js/core/data.js` | 12 demo courses in the browser | Removed. The same courses now live in `server/prisma/catalog.json` and are seeded into the database |

Roles: **staff** = `INSTRUCTOR`, `COURSE_MANAGER`, `ORGANIZATION_ADMIN`, `PLATFORM_ADMIN` (can approve / reject / delete courses and
publish instantly). `STUDENT` and `TA` are ordinary users. The server decides this; the browser only reads `user.staff`.

---------------------------------------------------------------------

## 2. Run it on your computer

You need: Node.js 20+, PostgreSQL 14+ (or Docker), Python 3 (only to serve the static pages).

**Step 1. Start a database.**
```bash
docker run --name eduvate-db -e POSTGRES_PASSWORD=password -e POSTGRES_DB=eduvate -p 5432:5432 -d postgres:16
```
(or install PostgreSQL and run `createdb eduvate`).

**Step 2. Configure the server.**
```bash
cd server
cp .env.example .env
```
Edit `.env`. For local work the defaults are fine: `DATABASE_URL` points at the database above, `FRONTEND_ORIGIN=http://localhost:8080`,
`ALLOW_UNPAID_ENROLLMENT=true` (so you can try paid courses), `SMTP_URL` empty (emails are printed in the terminal instead).

**Step 3. Install, create the tables, add demo data.**
```bash
npm install
npx prisma migrate dev --name init     # creates the tables + a prisma/migrations folder (commit it)
npm run db:seed                         # demo accounts + 12 placeholder courses
```
Demo accounts (password `EduvateDemo!2026`): `student@eduvate.local`, `instructor@eduvate.local`, `course_manager@eduvate.local`,
`organization_admin@eduvate.local`, `platform_admin@eduvate.local`, `ta@eduvate.local`.

**Step 4. Start the API.**
```bash
npm run dev          # http://localhost:4000, check http://localhost:4000/health
```
If port 4000 is taken the server now stops with an error instead of pretending to run.

**Step 5. Serve the pages (second terminal).** Keep the API from step 4 running and open a new terminal.
```bash
cd public
npx http-server . -p 8080 -c-1
```
(`npx` comes with Node, so this works on Windows without installing Python. If you prefer Python: `python -m http.server 8080`; on Windows `python3` is often a Microsoft Store stub that does not work.)
Open <http://localhost:8080/pages/index.html>. On `localhost` the pages automatically talk to `http://localhost:4000`.
Note: `http://localhost:4000` on its own shows "Cannot GET /". That is normal, it is the API, not a website. Check `http://localhost:4000/health` instead.
Always use the hostname `localhost`, not `127.0.0.1`, otherwise the login cookie is treated as cross-site and is not sent.

*VS Code Live Server also works* (port 5500): open `public/pages/index.html` with it, using `http://localhost:5500/...`, and set
`FRONTEND_ORIGIN=http://localhost:5500` in `server/.env`, then restart the API.

**Step 6. Check it works.**
```bash
cd server && npm run smoke      # 49 API checks against the running API, all should pass
```
Then in the browser:
1. Sign up on the Sign up page (the verification link is printed in the API terminal). Open it.
2. Log in, open Courses, enrol in a free course, open it, press "Got it" on a flashcard, reload: the progress stays.
3. My learning shows the course with progress. Profile and Settings save changes; Settings lists your devices.
4. Log in as `instructor@eduvate.local`, create a course as a student first (another browser) and approve it from Manage courses.

---------------------------------------------------------------------

## 3. How the pieces talk (so you can extend it)

### 3.1 Where the API lives: `public/assets/js/core/config.js`
- Production, same domain (recommended): leave it. Requests go to `/api/v1/...` and nginx forwards them to Node (section 4). No CORS needed.
- API on a different address (for example `api.eduvate.in`): change `API_ORIGIN` in `config.js` to that URL, and put the pages' origin in
  `FRONTEND_ORIGIN` on the server. A sub-domain of eduvate.in is "same-site", so the login cookie still works.

### 3.2 A request, end to end
`page script` -> `api.js` method -> `fetch('/api/v1/...', credentials: 'include')` -> Express route -> Prisma -> PostgreSQL -> JSON back.
The browser holds only an HttpOnly cookie (`eduvate_session`); the server stores a hash of it and decides who you are on every call.
`api.js` turns server errors into `Error` objects whose `message` is safe to show, so pages just do `catch(x){toast(x.message)}`.

### 3.3 Add a new feature (pattern)
1. **Table:** add a model to `server/prisma/schema.prisma`, then `npx prisma migrate dev --name add_thing`.
2. **Route:** add it to `server/src/courses.ts` (or a new file mounted with `api.use(...)` in `index.ts`). Use `auth` for signed-in users,
   `staffOnly` for staff, validate input with `zod`, and never trust a client-sent role, status or owner.
3. **Client:** add one line to `api.js`, for example `thing: () => call('GET', '/things')`.
4. **Page:** import `{ api }` and the helpers from `ui.js`; call `guard()` (signed in) or `guard('staff')` at the top; use `esc()` on every value put into `innerHTML`.
5. **Test:** add a check to `server/scripts/smoke.mjs`.

### 3.4 Security rules the code follows (keep them)
- The server sets `status` and `ownerId` for new courses; the browser cannot publish its own course.
- Paid-course flashcards beyond a 2-card preview are only sent to enrolled users and staff.
- Writes from an unknown `Origin` are refused with `403`.
- Uploaded photos are checked by file signature, not just by name.

---------------------------------------------------------------------

## 4. Put it live on eduvate.in

### 4.1 Decide where the API will run
The Node API cannot run on ordinary shared (PHP/cPanel) hosting. Pick one:
- **A small VPS** (Hetzner, DigitalOcean, AWS Lightsail, about 1 GB RAM is enough). Recommended; this guide assumes Ubuntu.
- **cPanel with "Setup Node.js App"** if your host offers it.
- A managed platform (Render, Railway, Fly.io) with a managed PostgreSQL. Then use the sub-domain option in 3.1.

### 4.2 Server preparation (Ubuntu VPS)
```bash
sudo apt update && sudo apt install -y nginx postgresql git
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash - && sudo apt install -y nodejs
sudo npm i -g pm2
sudo -u postgres psql -c "CREATE USER eduvate WITH PASSWORD 'use-a-long-random-password';" -c "CREATE DATABASE eduvate OWNER eduvate;"
```

### 4.3 Deploy the API
```bash
sudo mkdir -p /srv/eduvate && sudo chown $USER /srv/eduvate && cd /srv/eduvate
# copy the eduvate-lms folder here (git clone or scp), then:
cd eduvate-lms/server
cp .env.example .env && nano .env
```
Production `.env`:
```
NODE_ENV=production
PORT=4000
DATABASE_URL="postgresql://eduvate:THE-PASSWORD@localhost:5432/eduvate?schema=public"
FRONTEND_ORIGIN=https://eduvate.in
APP_URL=https://eduvate.in/lms
JWT_SECRET=<run: openssl rand -hex 32>
SESSION_DAYS=7
UPLOAD_DIR=/srv/eduvate/uploads
SMTP_URL=smtps://USER:PASSWORD@smtp.your-mail-provider.com:465
MAIL_FROM="Eduvate India <no-reply@eduvate.in>"
ALLOW_UNPAID_ENROLLMENT=false
```
Then:
```bash
mkdir -p /srv/eduvate/uploads
npm ci
npx prisma migrate deploy     # applies the migrations you committed in section 2, step 3
npm run build
pm2 start dist/index.js --name eduvate-api
pm2 save && pm2 startup       # restart on reboot (run the command it prints)
curl http://localhost:4000/health
```
Do **not** run `npm run db:seed` in production (it refuses). The 12 seeded courses are placeholders (dummy instructors and ratings).
Create real courses from the Manage courses page instead.

### 4.4 nginx: one domain for the site, the pages and the API
Inside your existing `server { ... }` block for eduvate.in:
```nginx
location /lms/ {
    alias /var/www/eduvate/lms/;        # the contents of eduvate-lms/public/
    try_files $uri $uri/ =404;
}
location /api/ {
    proxy_pass http://127.0.0.1:4000;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $remote_addr;
    proxy_set_header X-Forwarded-Proto $scheme;
    client_max_body_size 3m;            # profile photos
}
location /uploads/ { proxy_pass http://127.0.0.1:4000; }
```
```bash
sudo mkdir -p /var/www/eduvate/lms && sudo cp -r public/* /var/www/eduvate/lms/
sudo nginx -t && sudo systemctl reload nginx
sudo apt install -y certbot python3-certbot-nginx && sudo certbot --nginx -d eduvate.in   # HTTPS is required: cookies are Secure in production
```

### 4.5 The old `/lms/` folder
eduvate.in/lms/ currently holds your earlier LMS. Before copying the new files there, move it: `mv lms lms-old`.
If you would rather keep both, deploy to another name (for example `/learn/`), then replace `lms/pages/` with `learn/pages/` in the site's
`index.html`, `team.html` and `script.js`, and set `APP_URL=https://eduvate.in/learn`.

### 4.6 Email
Use any SMTP provider (your hosting mailbox, Brevo, Amazon SES, Zoho). Put its URL in `SMTP_URL`. Add SPF and DKIM records for eduvate.in
so the messages do not land in spam. Test with "Forgot password" on a real address.

### 4.7 Make the first instructor / admin
Register normally on the live site, then promote that account:
```bash
sudo -u postgres psql eduvate -c "UPDATE \"User\" SET role='PLATFORM_ADMIN' WHERE email='you@eduvate.in';"
# or 'INSTRUCTOR' for a teacher. Log out and in again.
```

### 4.8 Links on the main site
Already changed in `index.html`, `team.html` and `script.js`: Login -> `lms/pages/login.html`, Our Courses -> `lms/pages/catalog.html`.
Upload those three files with the rest of the site.

---------------------------------------------------------------------

## 5. Go-live checklist
- [ ] `https://eduvate.in/api/v1/courses` returns JSON (this proves nginx reaches the API).
- [ ] Sign up with a real email, receive the verification email, click it.
- [ ] Forgot password email arrives and the link opens the reset page.
- [ ] Log in on a phone and on a laptop; Settings shows both devices; sign one out from the other.
- [ ] Student creates a course, staff approves it, it appears in the public list.
- [ ] `ALLOW_UNPAID_ENROLLMENT=false` and a paid course shows the "payment is not enabled yet" message.
- [ ] `NODE_ENV=production` (cookies Secure, no dev tokens in responses).
- [ ] Database backup scheduled (`pg_dump eduvate | gzip > backup-$(date +%F).sql.gz` from cron) and a test restore done.
- [ ] Replace or delete the 12 placeholder courses.

## 6. Payments (next job)
Paid courses return `402` until payments exist. The plan: add a `Payment` table; `POST /courses/:id/order` creates a Razorpay order on the
server; the page opens Razorpay Checkout; a **server-side webhook** (signature verified) marks the payment captured and creates the
`Enrollment`. Never create the enrolment from the browser's "payment succeeded" callback alone.

## 7. Troubleshooting
| Symptom | Likely cause and fix |
|---|---|
| "Cannot reach the server" on every page | API not running, or `API_ORIGIN` / nginx `/api/` block wrong. Open `/api/v1/courses` in the browser. |
| Log in works but you are logged out on the next page | Production without HTTPS (Secure cookie), or API on a different site than the pages. |
| `403 Origin not allowed` on actions | `FRONTEND_ORIGIN` does not exactly match the page's origin (scheme, host, port). It accepts a comma-separated list. |
| `429 Too many attempts` | 30 sign-in style requests in 15 minutes from one IP. Wait, or restart the API while testing. |
| Profile photo does not show | Missing nginx `/uploads/` block, or `UPLOAD_DIR` not writable. |
| No emails | `SMTP_URL` empty (messages only go to the log), wrong credentials, or missing SPF/DKIM. Check `pm2 logs eduvate-api`. |
| `Cannot start the API: EADDRINUSE` | Another process holds port 4000: `pm2 list`, or change `PORT`. |
| `prisma migrate dev` complains about drift | The database was edited by hand. On a dev database run `npx prisma migrate reset`. |
| Paid course "Buy" says payment is not enabled | Expected until payments are built (section 6), or set `ALLOW_UNPAID_ENROLLMENT=true` for demos only. |

## 8. Everyday operations
- Logs: `pm2 logs eduvate-api`. Restart: `pm2 restart eduvate-api`.
- Update: copy new code, `npm ci`, `npx prisma migrate deploy`, `npm run build`, `pm2 restart eduvate-api`, copy `public/*` to `/var/www/eduvate/lms/`.
- Always take a database backup before `migrate deploy`.

## 9. Testing from VS Code Live Server and from GitHub Pages

**Live Server (port 5500).** "Courses could not load" there means the browser blocked the API reply (CORS) because the server only trusted port 8080.
1. In `server/.env` list every address you open the pages from:
   `FRONTEND_ORIGIN=http://localhost:5500,http://127.0.0.1:5500,http://localhost:8080`
2. Stop the API (`Ctrl+C`) and run `npm run dev` again. `.env` is only read at start-up.
3. Make sure `public/assets/js/core/config.js` uses the page's own hostname (the updated file in this package does).
Check the browser console (F12): a red "blocked by CORS policy" line confirms the cause.

**GitHub Pages cannot run the whole LMS.** Pages only serves static files (HTML, CSS, JavaScript). The login, courses, enrolment, profile and
photo features need the Node API and PostgreSQL, which Pages cannot host. Uploaded to Pages alone, every page will load and look right, but
anything that needs data will say it cannot reach the server.

To test the real thing online, host the API separately and keep the pages on Pages:
1. API: Render, Railway or Fly.io (a free tier is fine for testing). Database: Neon or Supabase (free PostgreSQL). Use their connection string as `DATABASE_URL`, run `npx prisma migrate deploy` once, set the environment variables from section 4.3.
2. **Use two sub-domains of the same domain**, for example `test.eduvate.in` for the pages (GitHub Pages custom domain) and `api.eduvate.in` for the API (custom domain on Render/Railway). Then the login cookie is same-site and works in every browser.
   Using `yourname.github.io` with `something.onrender.com` makes the cookie third-party: Safari and Firefox block it and Chrome may, so logins fail.
3. Set `FRONTEND_ORIGIN=https://test.eduvate.in` and `APP_URL=https://test.eduvate.in/lms` on the API.
4. In `config.js` set the API address: `export const API_ORIGIN = window.EDUVATE_API_ORIGIN ?? (local ? ... : 'https://api.eduvate.in');`

Before you push to GitHub: never commit `server/.env` (it holds your database password). The `.gitignore` in this package already excludes it;
run `git status` and confirm `.env` is not listed. A public repo also exposes the `server/` source, which is fine as long as no secrets are in it.

## 10. Same look as the home site (header, footer, fonts, colours, pre-loader)

Every LMS page now shows the home site's capsule header and footer, and uses its fonts and colours.

| File | What it does |
|---|---|
| `public/assets/css/site.css` | The home site's header, footer, button styles and colour / font variables, taken from `style.css` |
| `public/assets/css/styles.css` | LMS page styles, rewritten to use those variables (rounded cards, hairlines, Milker headings, Bricolage text) |
| `public/assets/js/core/chrome.js` | Renders the header and footer into `<header id="nav">` and `<footer id="foot">` on every page, turns the header light/dark with the section under it, runs the burger menu and the footer map |
| `public/assets/fonts/` | **Copy `Milker.woff2` here** (the same file as `eduvate-home/fonts/Milker.woff2`). Until you do, headings use Bricolage Grotesque |

Things to know:
- **Signed-in users** see a small pill bar under the header (Courses, My learning or Manage courses, Profile, Settings, Log out), and the header's Login button shows their first name.
- **Header and footer links** point back to the home site (`index.html#programs`, `team.html`, and so on). `chrome.js` works out the site root from the page's address, so it works at `/lms/` and inside a GitHub Pages sub-folder. If your LMS lives somewhere unusual, add `<script>window.EDUVATE_SITE_ROOT='/'</script>` before the page's module script. Serving only the `public/` folder on its own (for example `http-server public`) has no home site next to it, so those links will 404 there.
- **Changing the header or footer later:** edit it in the home site's `index.html` and in `chrome.js` (the template strings `headerHTML` / `footerHTML`), and re-copy any changed rules from the home `style.css` into `site.css`.
- **Pre-loader:** clicking "Our Courses" (any link to `lms/pages/catalog`) on the home site fades in a navy screen with four pulsing dots, then opens the catalogue, which keeps the same screen up until the courses have loaded and fades it out (never for less than about 0.65 s, so it does not flash). It is switched off for visitors who prefer reduced motion, and a CSS failsafe removes it after 7 seconds even if a script fails. The home-site code is at the end of `script.js` and `team.js`, its styles at the end of `style.css`; the LMS side is `#pl` at the top of `catalog.html` and `hidePreloader()` in `ui.js`.
