// End-to-end API smoke test. Start the API (with the demo seed loaded), then:
//   node scripts/smoke.mjs            (defaults to http://localhost:4000)
//   API=http://localhost:4000 ORIGIN=http://localhost:8080 node scripts/smoke.mjs
const API = (process.env.API || "http://localhost:4000") + "/api/v1";
const ORIGIN = process.env.ORIGIN || "http://localhost:8080";
const PASS = process.env.DEMO_PASSWORD || "EduvateDemo!2026";
let pass = 0, fail = 0;
const ok = (name, cond, extra = "") => { cond ? pass++ : fail++; console.log(`${cond ? "PASS" : "FAIL"}  ${name}${cond ? "" : "  " + extra}`); };

function client() {
  let cookie = "";
  return async (method, path, body, opts = {}) => {
    const headers = { Origin: opts.origin ?? ORIGIN };
    if (cookie) headers.Cookie = cookie;
    if (body !== undefined && !(body instanceof FormData)) headers["Content-Type"] = "application/json";
    const r = await fetch(API + path, { method, headers, body: body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body) });
    const sc = r.headers.get("set-cookie"); if (sc) cookie = sc.split(";")[0].startsWith("eduvate_session=") && sc.includes("Max-Age=0") ? "" : sc.split(";")[0];
    const text = await r.text(); let data; try { data = JSON.parse(text); } catch { data = text; }
    return { status: r.status, data };
  };
}
const anon = client(), student = client(), staff = client(), other = client();
const email = `smoke${Date.now()}@example.com`;

// --- auth ---
let r = await anon("POST", "/auth/register", { name: "Smoke Tester", email, password: "SmokePass!123" });
ok("register", r.status === 201, JSON.stringify(r.data));
r = await student("POST", "/auth/login", { email, password: "SmokePass!123" });
ok("login", r.status === 200 && r.data.user?.role === "STUDENT" && r.data.user.staff === false, JSON.stringify(r.data));
r = await student("GET", "/auth/me"); ok("me", r.status === 200 && r.data.user.email === email);
r = await student("POST", "/auth/login", { email, password: "wrong" }); ok("bad password rejected", r.status === 401);
r = await anon("POST", "/auth/login", { email, password: "SmokePass!123" }, { origin: "https://evil.example" });
ok("foreign Origin refused (CSRF)", r.status === 403, r.status);
r = await staff("POST", "/auth/login", { email: "instructor@eduvate.local", password: PASS });
ok("staff login", r.status === 200 && r.data.user.staff === true, JSON.stringify(r.data));

// --- catalogue (public) ---
r = await anon("GET", "/courses"); const cat = r.data;
ok("public catalogue lists published courses", r.status === 200 && Array.isArray(cat) && cat.length >= 12, r.status);
ok("catalogue rows have the shape the pages need", cat[0] && ["id", "title", "price", "instructor", "students", "status", "cardCount"].every(k => k in cat[0]));
const paid = cat.find(c => c.price > 0), free = cat.find(c => c.price === 0);
r = await anon("GET", `/courses/${paid.id}`); ok("paid course is locked + 2-card preview for visitors", r.data.locked === true && r.data.cards.length === 2 && r.data.cardCount > 2, JSON.stringify(r.data).slice(0, 200));
r = await anon("GET", "/courses/abc"); ok("bad id -> 404", r.status === 404);
r = await anon("GET", "/courses/mine"); ok("mine requires login", r.status === 401);
r = await anon("GET", "/courses/all"); ok("all requires login", r.status === 401);
r = await student("GET", "/courses/all"); ok("students cannot list all courses", r.status === 403);

// --- enrolment & progress ---
r = await anon("POST", `/courses/${paid.id}/enroll`); ok("enrol requires login", r.status === 401);
r = await student("POST", `/courses/${paid.id}/cards/0/toggle`); ok("cannot mark cards before enrolling", r.status === 403);
r = await student("POST", `/courses/${paid.id}/enroll`); ok("enrol (ALLOW_UNPAID_ENROLLMENT=true)", r.status === 201, JSON.stringify(r.data));
r = await student("POST", `/courses/${paid.id}/enroll`); ok("enrol twice is idempotent", r.status === 201);
r = await student("GET", `/courses/${paid.id}`); ok("enrolled student unlocks every card", r.data.locked === false && r.data.enrolled === true && r.data.cards.length === r.data.cardCount);
r = await student("POST", `/courses/${paid.id}/cards/1/toggle`); ok("mark card known", r.data.known === true);
r = await student("GET", "/enrollments"); const en = r.data.find(e => e.id === paid.id);
ok("enrolment shows progress", en && en.known.length === 1 && en.known[0] === 1 && en.done === 1 && en.total === en.cardCount, JSON.stringify(en));
r = await student("POST", `/courses/${paid.id}/cards/1/toggle`); ok("unmark card", r.data.known === false);
r = await student("POST", `/courses/${paid.id}/cards/999/toggle`); ok("unknown card -> 404", r.status === 404);
r = await student("POST", `/courses/${free.id}/save`); ok("save course", r.data.saved === true);
r = await student("GET", "/wishlist"); ok("wishlist lists saved id", r.data.includes(free.id));
r = await student("POST", `/courses/${free.id}/save`); ok("unsave", r.data.saved === false);

// --- authoring & moderation ---
r = await student("POST", "/courses", { title: "Student-made course", category: "Business", price: 499, status: "published", ownerId: "x" });
ok("student course goes to review (client status ignored)", r.status === 201 && r.data.status === "pending", JSON.stringify(r.data));
const mine = r.data;
r = await anon("GET", `/courses/${mine.id}`); ok("pending course hidden from visitors", r.status === 404);
r = await student("GET", `/courses/${mine.id}`); ok("owner can open own pending course", r.status === 200);
r = await student("GET", "/courses/mine"); ok("mine lists it", r.data.some(c => c.id === mine.id));
r = await student("PATCH", `/courses/${mine.id}`, { status: "published" }); ok("student cannot approve", r.status === 403);
r = await student("POST", "/courses", { title: "x", category: "y" }); ok("validation rejects short title", r.status === 400);
r = await staff("GET", "/courses/all"); ok("staff sees pending courses", r.data.some(c => c.id === mine.id && c.status === "pending"));
r = await staff("PATCH", `/courses/${mine.id}`, { status: "published" }); ok("staff approves", r.status === 200 && r.data.status === "published");
r = await anon("GET", "/courses"); ok("approved course now public", r.data.some(c => c.id === mine.id));
r = await staff("POST", "/courses", { title: "Staff-made course", category: "Business" }); ok("staff course publishes immediately", r.data.status === "published" && r.data.price === 0);
const sm = r.data;
r = await staff("DELETE", `/courses/${sm.id}`); ok("staff deletes", r.status === 200);
r = await staff("DELETE", `/courses/${sm.id}`); ok("delete twice -> 404", r.status === 404);

// --- profile & sessions ---
r = await student("PATCH", "/profile", { name: "Smoke Renamed", bio: "Hello from the smoke test" });
ok("profile update", r.status === 200, JSON.stringify(r.data));
r = await student("GET", "/auth/me"); ok("profile persisted", r.data.user.name === "Smoke Renamed" && r.data.user.profile.bio.startsWith("Hello"));
r = await student("GET", "/sessions"); ok("sessions list marks current", Array.isArray(r.data) && r.data.some(s => s.current));
r = await other("POST", "/auth/login", { email, password: "SmokePass!123" });
r = await student("GET", "/sessions"); const o = r.data.find(s => !s.current);
ok("two sessions visible", r.data.length >= 2 && o);
r = await student("DELETE", `/sessions/${o.id}`); ok("revoke other session", r.status === 200);
r = await other("GET", "/auth/me"); ok("revoked session is logged out", r.status === 401);
r = await student("POST", "/auth/change-password", { currentPassword: "SmokePass!123", password: "SmokePass!456" }); ok("change password", r.status === 200, JSON.stringify(r.data));
r = await student("POST", "/auth/logout"); ok("logout", r.status === 200);
r = await student("GET", "/auth/me"); ok("logged out", r.status === 401);

// --- forgot / reset ---
r = await anon("POST", "/auth/forgot-password", { email }); ok("forgot password", r.status === 200);
const tok = r.data.resetToken;
if (tok) { r = await anon("POST", "/auth/reset-password", { token: tok, password: "SmokePass!789" }); ok("reset password (dev token)", r.status === 200); r = await anon("POST", "/auth/login", { email, password: "SmokePass!789" }); ok("login with new password", r.status === 200); }
else console.log("SKIP  reset (no dev token returned: NODE_ENV=production)");

console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
