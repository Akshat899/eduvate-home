(() => {
  const $ = s => document.querySelector(s);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* hamburger */
  const nav = $('.nav'), burger = $('#burger');
  const setMenu = open => { nav.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); };
  burger.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  $('#menu').addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  matchMedia('(min-width:1025px)').addEventListener('change', e => { if (e.matches) setMenu(false); });

  /* header light/dark theme depending on the section underneath */
  const darks = [...document.querySelectorAll('[data-theme="dark"]')];
  let ticking = false;
  const update = () => {
    ticking = false;
    const y = nav.offsetTop + nav.offsetHeight / 2;
    nav.classList.toggle('dark', darks.some(el => { const r = el.getBoundingClientRect(); return r.top <= y && r.bottom >= y; }));
  };
  const queue = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue); update();

  /* team cards: hover reveals the bio on desktop; tap/click/Enter toggles it everywhere */
  const members = [...document.querySelectorAll('.member')];
  const close = except => members.forEach(m => { if (m !== except) { m.classList.remove('open'); m.querySelector('.m-toggle').setAttribute('aria-expanded', 'false'); } });
  // the whole card toggles (the hidden button keeps it keyboard-accessible); clicks inside the bio are left alone so it can scroll
  members.forEach(m => {
    const t = m.querySelector('.m-toggle');
    m.addEventListener('click', e => {
      if (e.target.closest('.bio')) return;
      const open = !m.classList.contains('open');
      close(m); m.classList.toggle('open', open); t.setAttribute('aria-expanded', open);
    });
    const img = m.querySelector('img');
    img.addEventListener('error', () => {
      const d = document.createElement('div'); d.className = 'initials';
      d.textContent = img.alt.replace(/^Dr\.\s*/, '').split(' ').map(w => w[0]).slice(0, 2).join('');
      img.replaceWith(d);
    });
  });
  // give each bio an explicit max height so long bios always scroll inside the card
  const sizeBios = () => members.forEach(m => {
    const cap = m.querySelector('.cap'), head = cap.querySelector('h3').offsetHeight + cap.querySelector('.role').offsetHeight;
    m.style.setProperty('--mh', Math.max(80, m.clientHeight - head - 78) + 'px');
  });
  sizeBios(); addEventListener('resize', sizeBios); addEventListener('load', sizeBios);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(sizeBios);
  document.addEventListener('pointerdown', e => { if (!e.target.closest('.member')) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { close(); setMenu(false); } });

  /* staggered reveal on scroll */
  if (calm || !('IntersectionObserver' in window)) members.forEach(m => m.classList.add('in'));
  else {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    members.forEach(m => io.observe(m));
  }

  /* contact form */
  $('#teamForm').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target, s = $('#teamStatus'); let ok = true;
    f.querySelectorAll('[required]').forEach(el => {
      const bad = !el.value.trim() || (el.type === 'email' && !/^\S+@\S+\.\S+$/.test(el.value));
      el.classList.toggle('invalid', bad); if (bad) ok = false;
    });
    if (!ok) { s.textContent = 'Please fill in the highlighted fields.'; return; }
    // TODO: send new FormData(f) to your backend endpoint.
    s.textContent = 'Thanks, your message has been sent.'; f.reset();
  });

  /* picture-in-picture reviews video */
  const pip = $('#pip'), pv = $('#pipVideo'), pm = $('#pipMute');
  const store = { get: k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: k => { try { sessionStorage.setItem(k, '1'); } catch (e) {} } };
  if (store.get('pipClosed')) pip.hidden = true;
  $('#pipClose').addEventListener('click', () => { store.set('pipClosed'); pip.classList.add('closing'); pv.pause(); setTimeout(() => { pip.hidden = true; }, 220); });
  pm.addEventListener('click', () => {
    pv.muted = !pv.muted; pm.setAttribute('aria-pressed', pv.muted); pm.setAttribute('aria-label', pv.muted ? 'Unmute video' : 'Mute video');
    if (pv.paused) pv.play().catch(() => {});
  });
  pv.addEventListener('click', () => { pv.paused ? pv.play().catch(() => {}) : pv.pause(); });
  pv.querySelector('source').addEventListener('error', () => { pip.hidden = true; });
  pv.play && pv.play().catch(() => {});

  /* footer map: don't trap one-finger scrolling on touch screens */
  const mapBox = $('#mapBox');
  $('#mapShield').addEventListener('click', () => mapBox.classList.add('live'));
  document.addEventListener('pointerdown', e => { if (!mapBox.contains(e.target)) mapBox.classList.remove('live'); });
})();

/* ---- pre-loader: shown while opening the LMS course catalogue ---- */
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const show = () => {
    if (document.getElementById('pl')) return;
    const el = document.createElement('div');
    el.id = 'pl'; el.className = 'pl-enter'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite');
    el.innerHTML = '<div class="pl-mark" aria-hidden="true"><i></i><i></i><i></i><i></i></div><p class="pl-cap">Loading courses\u2026</p><span class="pl-bar" aria-hidden="true"></span>';
    document.body.appendChild(el); void el.offsetWidth; el.classList.remove('pl-enter'); el.classList.add('pl-fade');
  };
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href*="lms/pages/catalog"]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank' || calm) return;
    e.preventDefault(); show(); setTimeout(() => { location.href = a.href; }, 320);
  });
  addEventListener('pageshow', e => { if (e.persisted) document.getElementById('pl')?.remove(); });   // back button: never leave the loader up
})();
