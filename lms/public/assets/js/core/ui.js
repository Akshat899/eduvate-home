import { api } from './api.js';
import { mountChrome } from './chrome.js';
export const $ = (s, r = document) => r.querySelector(s);
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const money = n => n ? '₹' + Number(n).toLocaleString('en-IN') : 'Free';
export const omr = (done, total) => total
  ? `<span class="omr" role="img" aria-label="${done} of ${total} complete">${Array.from({ length: total }, (_, i) => `<i class="${i < done ? 'on' : ''}"></i>`).join('')}</span>`
  : '<span class="muted">Nothing to complete yet</span>';
let t;
export function toast(m) {
  let el = $('#toast') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'toast' }));
  el.setAttribute('role', 'status'); el.textContent = m; el.classList.add('show');
  clearTimeout(t); t = setTimeout(() => el.classList.remove('show'), 3200);
}

// Every link is built from this file's own location, so the LMS works at any URL (/, /lms/, ...).
const P = p => new URL('../../../pages/' + p, import.meta.url).href;
export const go = P;
export const isStaff = u => !!u?.staff;
export const roleLabel = r => ({ STUDENT: 'Student', INSTRUCTOR: 'Instructor', TA: 'Teaching assistant', COURSE_MANAGER: 'Course manager', ORGANIZATION_ADMIN: 'Organisation admin', PLATFORM_ADMIN: 'Platform admin' }[r] || r);
export const avatar = (u, cls = '') => `<span class="av ${cls}"${u.photoUrl ? ` style="background-image:url('${esc(u.photoUrl)}')"` : ''}>${u.photoUrl ? '' : esc((u.name || '?')[0].toUpperCase())}</span>`;

// Header + footer are the same as the home site (chrome.js). Signed-in users also get a small "learning" bar under the header.
export async function nav() {
  const u = await api.me();
  mountChrome(u);
  renderSubnav(u);
  return u;
}
function renderSubnav(u) {
  document.querySelector('.subnav-wrap')?.remove();
  const main = document.querySelector('main');
  if (!u || !main) return;
  const items = [['catalog.html', 'Courses'], [isStaff(u) ? 'instructor/courses.html' : 'student/dashboard.html', isStaff(u) ? 'Manage courses' : 'My learning'], ['profile.html', 'Profile'], ['settings.html', 'Settings']];
  const w = document.createElement('div'); w.className = 'wrap subnav-wrap';
  w.innerHTML = `<nav class="subnav" aria-label="Your learning">${items.map(([p, t]) => `<a href="${P(p)}"${location.pathname.endsWith(p) ? ' aria-current="page"' : ''}>${t}</a>`).join('')}<button class="link" id="subnav-out" type="button">Log out</button></nav>`;
  main.before(w);
  w.querySelector('#subnav-out').addEventListener('click', logout);
}
export async function logout() { await api.logout(); location.href = P('index.html'); }

// guard()         -> any signed-in user;  guard('staff') -> instructors / managers / admins only.
export async function guard(kind) {
  const u = await nav();
  if (!u) { location.href = P('login.html') + '?next=' + encodeURIComponent(location.pathname + location.search); throw new Error('redirect'); }
  if (kind === 'staff' && !isStaff(u)) { location.href = P('student/dashboard.html'); throw new Error('redirect'); }
  return u;
}

// Fade content in as it scrolls into view (elements with class "rv").
export function reveal(root = document) {
  const els = [...root.querySelectorAll('.rv:not(.in)')];
  if (!('IntersectionObserver' in window)) return els.forEach(e => e.classList.add('in'));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -5% 0px' });
  els.forEach(e => io.observe(e));
}

export const courseCard = (c, { saved = false } = {}) => `<article class="cc rv" style="--c:${esc(c.color)}">
  <a class="cc-top" href="${P('course.html')}?id=${c.id}"><span class="tag">${esc(c.category)} · ${esc(c.level)}</span><h3>${esc(c.title)}</h3></a>
  <p class="meta">${esc(c.instructor)} · ${money(c.price)}</p>
  <button class="sv" data-id="${c.id}" aria-pressed="${saved}" aria-label="Save ${esc(c.title)}">${saved ? '♥' : '♡'}</button></article>`;

export function bindSave(root, wish) {
  root.addEventListener('click', async e => {
    const b = e.target.closest('.sv'); if (!b) return;
    if (!(await api.me())) { location.href = P('login.html') + '?next=' + encodeURIComponent(location.pathname + location.search); return; }
    try {
      const id = +b.dataset.id, { saved } = await api.toggleSave(id);
      saved ? wish.add(id) : wish.delete(id);
      b.setAttribute('aria-pressed', saved); b.textContent = saved ? '♥' : '♡'; toast(saved ? 'Saved to your list' : 'Removed from saved');
    } catch (x) { toast(x.message); }
  });
}

// Fades out the pre-loader (#pl) once the page has its content. Stays up for at least minMs so it never just flashes.
export function hidePreloader(minMs = 650) {
  const el = document.getElementById('pl'); if (!el) return;
  setTimeout(() => { el.classList.add('done'); setTimeout(() => el.remove(), 700); }, Math.max(0, minMs - performance.now()));
}
