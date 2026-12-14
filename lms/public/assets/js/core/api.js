// NOTE: the server must ignore any client-sent status/owner/role; only instructors may publish.
// Set MOCK=false once the PHP API is live. Mock mode stores everything in localStorage.
const MOCK = true, BASE = '/api';
const ls = (k, d) => JSON.parse(localStorage.getItem(k) || 'null') ?? d;
const sv = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const SEED = [
  ['Prime Persona: Executive Growth Series', 'Leadership', 4999, 24],
  ['AI for Strategic Management Excellence', 'AI & Management', 3999, 18],
  ['Entrepreneurship in Agri-Economy', 'Agri', 2999, 16],
  ['Understand Personal Finance for Smart Living', 'Finance', 1999, 12],
  ['A Managerial Approach to AI for Agri Visionaries', 'AI & Management', 3499, 14],
].map(([title, category, price, lessons], i) => ({ id: i + 1, title, category, price, lessons, status: 'published', owner: 'Eduvate' }));
const courses = () => ls('courses', SEED);
const login = b => {
  const u = { name: b.name || b.email.split('@')[0], email: b.email, role: /instructor/i.test(b.email) ? 'instructor' : 'student' };
  sv('user', u); return u;
};
const M = {
  'GET me': () => ls('user', null),
  'POST login': login, 'POST register': () => ({ message: 'Account created.' }),
  'POST forgot-password': () => ({ message: 'Demo mode: no email is sent.' }), 'POST reset-password': () => ({ ok: true }),
  'POST logout': () => localStorage.removeItem('user'),
  'GET courses': () => courses().filter(c => c.status === 'published'),
  'GET courses/all': () => courses(),
  'POST courses': b => { sv('courses', [...courses(), { lessons: 0, status: 'pending', ...b, id: Date.now(), owner: ls('user').name }]); },
  'POST courses/status': b => sv('courses', courses().map(c => c.id === b.id ? { ...c, status: b.status } : c)),
  'POST courses/delete': b => sv('courses', courses().filter(c => c.id !== b.id)),
  'POST enroll': b => { const e = ls('enr', []); if (!e.some(x => x.id === b.id)) sv('enr', [...e, { id: b.id, done: 0 }]); }, // TODO: Razorpay checkout for paid courses
  'GET enrollments': () => ls('enr', []).map(e => ({ ...courses().find(c => c.id === e.id), done: e.done })).filter(c => c.title),
  'GET courses/mine': () => courses().filter(c => c.owner === ls('user').name),
};
async function real(m, p, b) {
  const r = await fetch(`${BASE}/${p}`, { method: m, credentials: 'include',
    headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': document.querySelector('meta[name=csrf]')?.content || '' },
    body: b ? JSON.stringify(b) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'Request failed');
  return j;
}
const call = (m, p, b) => MOCK ? Promise.resolve(M[`${m} ${p}`](b || {})) : real(m, p, b);
export const api = {
  me: () => call('GET', 'me'), login: b => call('POST', 'login', b), register: b => call('POST', 'register', b),
  logout: () => call('POST', 'logout'), courses: () => call('GET', 'courses'), allCourses: () => call('GET', 'courses/all'),
  addCourse: b => call('POST', 'courses', b), setStatus: (id, status) => call('POST', 'courses/status', { id, status }),
  removeCourse: id => call('POST', 'courses/delete', { id }), enroll: id => call('POST', 'enroll', { id }),
  enrollments: () => call('GET', 'enrollments'),
  forgotPassword: email => call('POST', 'forgot-password', { email }), resetPassword: b => call('POST', 'reset-password', b), myCourses: () => call('GET', 'courses/mine'),
};
