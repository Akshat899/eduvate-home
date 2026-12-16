// Where the API lives.
//  - Production: put the API behind the same domain with a reverse proxy (/api and /uploads -> Node), so this stays ''.
//  - Local development: the API runs on :4000 and the pages on another port, so we point at it automatically.
//  - Anything else: set window.EDUVATE_API_ORIGIN = 'https://api.example.com' in a <script> before the page's module script.
const local = ['localhost', '127.0.0.1'].includes(location.hostname);
// Locally, use the page's own hostname (localhost or 127.0.0.1) so the login cookie stays same-site.
export const API_ORIGIN = window.EDUVATE_API_ORIGIN ?? (local ? `http://${location.hostname}:4000` : '');
export const API_BASE = API_ORIGIN + '/api/v1';
