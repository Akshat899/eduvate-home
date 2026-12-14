import { api } from './api.js';
export const $ = (s, r = document) => r.querySelector(s);
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const money = n => n ? '₹' + Number(n).toLocaleString('en-IN') : 'Free';
export const omr = (done, total) => total
  ? `<span class="omr" role="img" aria-label="${done} of ${total} lessons complete">${Array.from({ length: total }, (_, i) => `<i class="${i < done ? 'on' : ''}"></i>`).join('')}</span>`
  : '<span class="muted">No lessons yet</span>';
let t;
export function toast(m) {
  let el = $('#toast') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'toast' }));
  el.setAttribute('role', 'status'); el.textContent = m; el.classList.add('show');
  clearTimeout(t); t = setTimeout(() => el.classList.remove('show'), 2800);
}
const P = p => new URL('../../../pages/' + p, import.meta.url).href;
export async function nav() {
  const u = await api.me(), inst = u?.role === 'instructor';
  const links = u ? `<a href="${P(inst ? 'instructor/courses.html' : 'student/dashboard.html')}">${inst ? 'Manage courses' : 'My learning'}</a><button class="link" id="out">Log out</button>`
    : `<a class="btn btn-sm" href="${P('login.html')}">Log in</a>`;
  $('#nav').innerHTML = `<div class="wrap bar"><a class="brand" href="${P('index.html')}">Eduvate</a><nav aria-label="Main"><a href="${P('catalog.html')}">Courses</a>${links}</nav></div>`;
  $('#out')?.addEventListener('click', async () => { await api.logout(); location.href = P('index.html'); });
  return u;
}
export async function guard(role) {
  const u = await nav();
  if (!u || (role && u.role !== role)) { location.href = P('login.html'); throw new Error('redirect'); }
  return u;
}
