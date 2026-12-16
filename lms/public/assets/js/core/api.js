import { API_BASE, API_ORIGIN } from './config.js';

export class ApiError extends Error {
  constructor(message, status, data) { super(message); this.status = status; this.data = data; }
}

const issue = d => { const i = d?.issues?.[0]; return i ? `${(i.path || []).join('.') || 'Input'}: ${i.message}` : 'Please check the form and try again.'; };

async function call(method, path, body) {
  const opts = { method, credentials: 'include', headers: {} };
  if (body instanceof FormData) opts.body = body;            // browser sets the multipart boundary
  else if (body !== undefined) { opts.headers['Content-Type'] = 'application/json'; opts.body = JSON.stringify(body); }
  let r;
  try { r = await fetch(API_BASE + path, opts); }
  catch { throw new ApiError('Cannot reach the server. Check your connection and try again.', 0); }
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new ApiError(data.error === 'Validation failed' ? issue(data) : data.error || `Request failed (${r.status})`, r.status, data);
  return data;
}

const abs = p => (p ? (/^https?:/.test(p) ? p : API_ORIGIN + p) : null);
// The server returns the user with a nested profile; pages work with a flat object.
const user = u => u && ({
  id: u.id, email: u.email, name: u.name, role: u.role, staff: !!u.staff, emailVerified: !!u.emailVerified,
  bio: u.profile?.bio || '', photoUrl: abs(u.profile?.photoUrl), language: u.profile?.language || 'en',
  timezone: u.profile?.timezone || 'Asia/Kolkata',
});
const me = async () => { try { return user((await call('GET', '/auth/me')).user); } catch { return null; } };
const quiet = async (fn, fallback) => { try { return await fn(); } catch (e) { if (e.status === 401) return fallback; throw e; } };

export const api = {
  // account
  me,
  login: async b => user((await call('POST', '/auth/login', b)).user),
  register: b => call('POST', '/auth/register', b),
  logout: () => call('POST', '/auth/logout').catch(() => {}),
  forgotPassword: email => call('POST', '/auth/forgot-password', { email }),
  resetPassword: b => call('POST', '/auth/reset-password', b),
  verifyEmail: token => call('POST', '/auth/verify-email', { token }),
  changePassword: b => call('POST', '/auth/change-password', b),
  // profile & sessions
  updateProfile: async b => { await call('PATCH', '/profile', b); return me(); },
  photo: async form => { const r = await call('POST', '/profile/photo', form); return { photoUrl: abs(r.photoUrl) }; },
  sessions: () => call('GET', '/sessions'),
  revokeSession: id => call('DELETE', `/sessions/${encodeURIComponent(id)}`),
  requestDeletion: () => call('POST', '/account/deletion-request'),
  // courses
  courses: () => call('GET', '/courses'),
  course: ({ id }) => call('GET', `/courses/${encodeURIComponent(id)}`),
  myCourses: () => call('GET', '/courses/mine'),
  allCourses: () => call('GET', '/courses/all'),
  addCourse: b => call('POST', '/courses', b),
  setStatus: (id, status) => call('PATCH', `/courses/${id}`, { status }),
  removeCourse: id => call('DELETE', `/courses/${id}`),
  // learning
  enroll: id => call('POST', `/courses/${id}/enroll`),
  enrollments: () => call('GET', '/enrollments'),
  markCard: ({ id, card }) => call('POST', `/courses/${id}/cards/${card}/toggle`),
  wishlist: () => quiet(() => call('GET', '/wishlist'), []),
  toggleSave: id => call('POST', `/courses/${id}/save`),
};
