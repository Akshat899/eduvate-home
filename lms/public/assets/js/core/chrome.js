// Shared header + footer: the same markup and styles as the Eduvate home site (see assets/css/site.css).
const L = p => new URL('../../../pages/' + p, import.meta.url).href;   // a page inside the LMS
// Root of the main website. Works for /lms/pages/..., /lms/public/pages/... and GitHub Pages sub-folders.
// Override with <script>window.EDUVATE_SITE_ROOT = '/'</script> if the LMS lives somewhere unusual.
export const SITE = window.EDUVATE_SITE_ROOT ?? (() => { const p = location.pathname, i = p.indexOf('/lms/'); return i >= 0 ? p.slice(0, i + 1) : '/'; })();
const S = SITE;

const headerHTML = () => `
  <a class="brand" href="${S}index.html#home" aria-label="Eduvate India home"><img src="https://eduvate.in/res/Logo.png" alt="Eduvate India" height="40"></a>
  <nav id="menu" aria-label="Primary">
    <a href="${S}index.html#home">Home</a>
    <a href="${L('catalog.html')}">Our Courses</a>
    <a href="${S}index.html#programs">Programs Offered</a>
    <a href="${S}index.html#about">About Us</a>
    <a href="${S}team.html">Our Team</a>
    <a href="${S}index.html#contact">Contact Us</a>
    <a href="https://eduvate.in/gallery.html">Gallery</a>
    <a class="nav-login" href="${L('login.html')}">Login</a>
  </nav>
  <div class="nav-cta">
    <a class="btn ghost" href="${L('login.html')}">Login</a>
    <a class="btn solid" href="${S}index.html#contact">Enquire</a>
  </div>
  <button class="burger" id="burger" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="menu"><span></span><span></span><span></span></button>
`;
const footerHTML = () => `
  <div class="wrap foot-main">
    <div class="foot-left">
      <div class="foot-brand">
        <img src="https://eduvate.in/res/Logo.png" alt="Eduvate India" height="44">
        <p>EDUVATE INDIA, based in Kota, Rajasthan, is a premier educational enterprise with over 30 years of combined expertise in teaching, academic development, school consultancy, and exam preparation.</p>
        <ul class="social" aria-label="Eduvate on social media">
          <!-- TODO: replace each # with the real profile URL -->
          <li><a href="#" aria-label="Instagram" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><path d="M17.5 6.5h.01"/></svg></a></li>
          <li><a href="#" aria-label="Facebook" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg></a></li>
          <li><a href="#" aria-label="LinkedIn" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg></a></li>
          <li><a href="#" aria-label="YouTube" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"/><path d="M9.75 15.02 15.5 11.75 9.75 8.48z"/></svg></a></li>
          <li><a href="https://wa.me/919116955595" aria-label="WhatsApp" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z"/><path transform="translate(6.6 6.6) scale(.45)" d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg></a></li>
        </ul>
      </div>
      <div class="foot-cols">
        <nav aria-label="Explore this site"><h4>Explore</h4><ul class="links">
          <li><a href="${S}index.html#home">Home</a></li><li><a href="${S}index.html#programs">Programs Offered</a></li><li><a href="${S}index.html#mission">Our Mission</a></li>
          <li><a href="${S}index.html#about">About Us</a></li><li><a href="${S}index.html#stand">What makes us stand out</a></li><li><a href="${S}index.html#contact">Contact Us</a></li>
          <li><a href="${S}team.html">Our Team</a></li><li><a href="https://eduvate.in/gallery.html">Gallery</a></li></ul></nav>
        <nav aria-label="Legal"><h4>Legal and help</h4><ul class="links">
          <li><a href="https://eduvate.in/privacy.html">Privacy Policy</a></li><li><a href="https://eduvate.in/terms.html">Terms &amp; Conditions</a></li>
          <li><a href="https://eduvate.in/support.html">Support</a></li><li><a href="${L('login.html')}">Student Login</a></li></ul></nav>
        <nav aria-label="Programs"><h4>Programs</h4><ul class="links">
          <li><a href="https://eduvate.in/for-students.html">For Students</a></li><li><a href="https://eduvate.in/for-institutes.html">For Institutes/Schools/Colleges</a></li>
          <li><a href="https://eduvate.in/for-entrepreneurs.html">For Aspiring Entrepreneurs</a></li><li><a href="${L('catalog.html')}">Certification Courses</a></li></ul></nav>
        <div><h4>Contact</h4><address class="links">
          <a href="tel:+919116955595">+91 91169 55595</a><a href="tel:+919116999155">+91 91169 99155</a>
          <a href="mailto:Fizixcoachkota@gmail.com">Fizixcoachkota@gmail.com</a>
          <span>326, Shastri Nagar, Dadabari, Kota, Rajasthan, 324009</span></address></div>
      </div>
    </div>
    <div class="map-box" id="mapBox">
      <iframe title="Eduvate India office on Google Maps" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=326+Shastri+Nagar+Dadabari+Kota+Rajasthan+324009&amp;z=15&amp;output=embed"></iframe>
      <button class="map-shield" id="mapShield" type="button">Tap to explore the map</button>
      <a class="map-open" href="https://www.google.com/maps/search/?api=1&amp;query=326+Shastri+Nagar+Dadabari+Kota+Rajasthan+324009" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg><span>Open in Maps</span></a>
    </div>
  </div>
  <div class="wrap foot-bar"><p>© 2025 Eduvate India. All rights reserved.</p><a href="#top">Back to top</a></div>
`;

export function mountChrome(user) {
  const $ = (s, r = document) => r.querySelector(s);
  const head = $('#nav'), foot = $('#foot');
  document.body.id = document.body.id || 'top';
  if (head && !head.dataset.mounted) {
    head.className = 'nav'; head.dataset.mounted = '1'; head.innerHTML = headerHTML();
    const first = user ? user.name.split(' ')[0] : null;
    const login = $('.nav-cta .ghost'), mobile = $('.nav-login');
    if (user) { login.textContent = first; login.href = L('profile.html'); login.title = 'Your profile'; if (mobile) { mobile.textContent = 'My account'; mobile.href = L('profile.html'); } }
    // the LMS is the "Our Courses" area of the site
    const courses = [...head.querySelectorAll('nav a')].find(a => /catalog\.html$/.test(a.getAttribute('href')));
    if (courses) courses.setAttribute('aria-current', 'page');

    const burger = $('#burger'), setMenu = open => { head.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); };
    burger.addEventListener('click', () => setMenu(!head.classList.contains('open')));
    $('#menu').addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
    matchMedia('(min-width:1025px)').addEventListener?.('change', e => { if (e.matches) setMenu(false); });
  }
  if (foot && !foot.dataset.mounted) {
    foot.className = 'foot'; foot.dataset.theme = 'dark'; foot.dataset.mounted = '1'; foot.innerHTML = footerHTML();
    const box = $('#mapBox');   // stop the embedded map trapping one-finger scrolling on touch screens
    $('#mapShield')?.addEventListener('click', () => box.classList.add('live'));
    document.addEventListener('pointerdown', e => { if (box && !box.contains(e.target)) box.classList.remove('live'); });
  }
  // light / dark header: follow whichever section is under the capsule
  if (head && !window.__navTheme) {
    window.__navTheme = true; let ticking = false;
    const update = () => { ticking = false; const y = head.offsetTop + head.offsetHeight / 2;
      head.classList.toggle('dark', [...document.querySelectorAll('[data-theme="dark"]')].some(el => { const r = el.getBoundingClientRect(); return r.top <= y && r.bottom >= y; })); };
    const queue = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue); new MutationObserver(queue).observe(document.body, { childList: true, subtree: true }); update();
  }
}
