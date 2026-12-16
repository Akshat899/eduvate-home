(() => {
  // Content for each path. Edit copy here.
  const PATHS = [
    { name: 'For Students', line: 'Tutoring, language training and study-abroad support, shaped around your next exam or application.',
      reason: 'Fizix Coach', href: 'https://eduvate.in/for-students.html',
      items: ['Online/Offline Tutoring (CBSE/ICSE/IGCSE/IB for classes VI to XII)', 'Online Language Training (English, Hindi, French, German, Spanish and Japanese)', 'Study Abroad Preparation and Support'] },
    { name: 'For Institutes/Schools/Colleges', line: 'Classroom programs, training and audits that help your institution run better and grow.',
      reason: 'In-School Classroom Programs', href: 'https://eduvate.in/for-institutes.html',
      items: ['In-School Classroom Programs (Online/Offline)', 'Teacher Training Programs', 'HR Consultancy', 'Marketing Solutions', 'Expert-led Workshops and Online Modules', 'Academic Audit Management and Strategic Development'] },
    { name: 'For Aspiring Entrepreneurs', line: 'Set up an institute with people who have built and run them.',
      reason: 'Institute Setup and Consultancy', href: 'https://eduvate.in/for-entrepreneurs.html',
      items: ['Institutional Setup and Consultancy', 'Franchise and Business Advisory', 'Partnership Programs'] },
    { name: 'Certification Courses', line: 'Short, focused courses for working professionals and business owners.',
      reason: 'Certification Course', href: 'lms/pages/catalog.html',
      items: ['Prime Persona: Executive Growth Series', 'AI for Strategic Management Excellence', 'A Managerial Approach to AI for Agri Visionaries', 'Entrepreneurship in Agri-Economy', 'Understand Personal Finance for Smart Living'] }
  ];
  const ANGLES = [-60, -20, 20, 60];

  const $ = s => document.querySelector(s);
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  
  /* ---------- hero title: masked word reveal + rolling word ---------- */
  const rot = $('#rot');
  const WORDS = [['futures', '#8fd18a'], ['Students', '#f2b134'], ['Institutes', '#6eb4e8'], ['Entrepreneurs', '#f27d8b']];
  rot.textContent = '';
  const ws = WORDS.map(([t, col]) => {
    const w = document.createElement('span'); w.className = 'w'; w.style.color = col;
    w.textContent = t;
    rot.appendChild(w); return w;
  });
  let widths = [], cur = -1;
  const measure = () => {
    const pad = parseFloat(getComputedStyle(rot).fontSize) * 0.14;
    widths = ws.map(w => w.offsetWidth + pad);
    if (cur >= 0) rot.style.width = widths[cur] + 'px';
  };
  const show = i => {
    const old = ws[cur], nw = ws[i];
    if (old) { old.classList.remove('on'); old.classList.add('out'); }
    nw.classList.add('no-t'); nw.classList.remove('out'); void nw.offsetWidth; nw.classList.remove('no-t'); nw.classList.add('on');
    rot.style.width = widths[i] + 'px'; cur = i;
  };
  // keep both headline lines inside the container at any width (desktop), so the layout never gains a line
  const h1 = $('#heroTitle'), lines = h1.querySelectorAll('.ln');
  const fit = () => {
    h1.style.fontSize = ''; measure();
    if (innerWidth <= 700) return;
    const avail = h1.parentElement.clientWidth, fs = parseFloat(getComputedStyle(h1).fontSize);
    const need = Math.max(lines[0].querySelector('.wd').offsetWidth + fs * 0.3 + Math.max(...widths), lines[1].scrollWidth);
    if (need > avail) { h1.style.fontSize = (fs * avail / need * 0.97) + 'px'; measure(); }
  };
  fit(); rot.style.width = widths[0] + 'px';
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  addEventListener('resize', fit);
  setTimeout(() => show(0), calm ? 0 : 350);
  if (!calm) setTimeout(() => setInterval(() => show((cur + 1) % ws.length), 2800), 3400);

  /* ---------- mini compass (needle + four directions) ---------- */
  const mc = $('#mc'), needle = $('#mcNeedle');
  const dirs = [...document.querySelectorAll('.md')];
  let current = -1;

  function select(i, rotate) {
    if (i === current) return;
    current = i;
    const p = PATHS[i];
    root.dataset.dir = i;
    if (rotate) setNeedle(ANGLES[i], false);
    dirs.forEach((d, k) => d.setAttribute('aria-pressed', k === i));
    $('#who').textContent = p.line;
    const list = $('#plist'); list.innerHTML = '';
    p.items.forEach((t, k) => { const li = document.createElement('li'); li.textContent = t; li.style.animationDelay = k * 60 + 'ms'; list.appendChild(li); });
    const v = $('#viewLink'); v.href = p.href; v.textContent = 'View ' + p.name.replace(/^For /, '').toLowerCase();
    const reason = $('#reason'); if (!reason.dataset.touched) reason.value = p.reason;
  }
  function setNeedle(deg, dragging) {
    needle.classList.toggle('drag', dragging);
    needle.style.transform = `rotate(${deg}deg)`;
  }
  const nearest = a => ANGLES.reduce((b, v, i) => Math.abs(v - a) < Math.abs(ANGLES[b] - a) ? i : b, 0);
  let dragging = false;
  const angleAt = e => {
    const r = mc.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width * 240 / 480), dy = e.clientY - (r.top + r.height * 230 / 250);
    return Math.max(-75, Math.min(75, Math.atan2(dx, -dy) * 180 / Math.PI));
  };
  mc.addEventListener('pointerdown', e => {
    if (e.target.closest('.md')) return;
    dragging = true; mc.setPointerCapture(e.pointerId);
    const a = angleAt(e); setNeedle(a, true); select(nearest(a), false);
  });
  mc.addEventListener('pointermove', e => {
    if (!dragging) return;
    const a = angleAt(e); setNeedle(a, true); select(nearest(a), false);
  });
  const release = () => { if (!dragging) return; dragging = false; setNeedle(ANGLES[current], false); };
  mc.addEventListener('pointerup', release); mc.addEventListener('pointercancel', release);
  dirs.forEach(d => d.addEventListener('click', () => select(+d.dataset.i, true)));
  mc.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const i = Math.max(0, Math.min(3, current + (e.key === 'ArrowRight' ? 1 : -1)));
      select(i, true); dirs[i].focus();
    }
  });

  /* ---------- form ---------- */
  $('#reason').addEventListener('change', e => { e.target.dataset.touched = '1'; });
  $('#enquiry').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target, s = $('#status'); let ok = true;
    f.querySelectorAll('[required]').forEach(el => { const bad = !el.value.trim(); el.classList.toggle('invalid', bad); if (bad) ok = false; });
    if (!ok) { s.textContent = 'Please fill in the highlighted fields.'; return; }
    // TODO: send new FormData(f) to your backend endpoint (existing enquiry handler on eduvate.in).
    s.textContent = 'Thanks, your enquiry has been sent.';
    f.reset(); delete $('#reason').dataset.touched; $('#reason').value = PATHS[current].reason;
  });

  /* ---------- hamburger ---------- */
  const nav = $('.nav'), burger = $('#burger');
  const setMenu = open => { nav.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); };
  burger.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  $('#menu').addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  matchMedia('(min-width:1025px)').addEventListener('change', e => { if (e.matches) setMenu(false); });

  /* ---------- hero: cursor ripples ---------- */
  const hero = $('#home'), layer = $('#ripples');
  let lastT = 0, lx = -999, ly = -999;
  const ripple = (e, big) => {
    const r = hero.getBoundingClientRect(), s = document.createElement('span');
    s.className = 'rip' + (big ? ' big' : '');
    s.style.left = e.clientX - r.left + 'px'; s.style.top = e.clientY - r.top + 'px';
    s.addEventListener('animationend', () => s.remove());
    if (layer.children.length > 30) layer.firstChild.remove();
    layer.appendChild(s);
  };
  if (!calm) {
    hero.addEventListener('pointermove', e => {
      const t = performance.now();
      if (t - lastT < 70 || Math.hypot(e.clientX - lx, e.clientY - ly) < 26) return;
      lastT = t; lx = e.clientX; ly = e.clientY; ripple(e, false);
    });
    hero.addEventListener('pointerdown', e => ripple(e, true));
  }

  /* ---------- "What makes us stand out?" scroll progress + header theme ---------- */
  const pts = [...document.querySelectorAll('.point')], idx = $('#standIndex'), fill = $('#railFill'), wrap = $('#points');
  pts.forEach(p => { const li = document.createElement('li'); li.textContent = p.dataset.label; idx.appendChild(li); });
  const lis = [...idx.children], darks = [...document.querySelectorAll('[data-theme="dark"]')];
  let ticking = false;
  const update = () => {
    ticking = false;
    const mid = innerHeight * 0.5; let best = 0, bd = Infinity;
    pts.forEach((p, i) => { const r = p.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - mid); if (d < bd) { bd = d; best = i; } });
    pts.forEach((p, i) => p.classList.toggle('on', i === best));
    lis.forEach((l, i) => l.classList.toggle('on', i === best));
    const w = wrap.getBoundingClientRect();
    fill.style.height = Math.min(1, Math.max(0, (mid - w.top) / w.height)) * 100 + '%';
    const y = nav.offsetTop + nav.offsetHeight / 2;
    nav.classList.toggle('dark', darks.some(el => { const r = el.getBoundingClientRect(); return r.top <= y && r.bottom >= y; }));
  };
  const queue = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue);

  /* ---------- picture-in-picture reviews video ---------- */
  const pip = $('#pip'), pv = $('#pipVideo'), pm = $('#pipMute');
  const store = { get: k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: k => { try { sessionStorage.setItem(k, '1'); } catch (e) {} } };
  const hidePip = () => { pip.classList.add('closing'); pv.pause(); setTimeout(() => { pip.hidden = true; }, 220); };
  if (store.get('pipClosed')) pip.hidden = true;
  $('#pipClose').addEventListener('click', () => { store.set('pipClosed'); hidePip(); });
  pm.addEventListener('click', () => {
    pv.muted = !pv.muted;
    pm.setAttribute('aria-pressed', pv.muted);
    pm.setAttribute('aria-label', pv.muted ? 'Unmute video' : 'Mute video');
    if (pv.paused) pv.play().catch(() => {});
  });
  pv.addEventListener('click', () => { pv.paused ? pv.play().catch(() => {}) : pv.pause(); });
  pv.querySelector('source').addEventListener('error', () => { pip.hidden = true; });
  pv.play && pv.play().catch(() => {});

  /* ---------- map: stop the embed trapping one-finger scrolling on touch screens ---------- */
  const mapBox = $('#mapBox');
  $('#mapShield').addEventListener('click', () => mapBox.classList.add('live'));
  document.addEventListener('pointerdown', e => { if (!mapBox.contains(e.target)) mapBox.classList.remove('live'); });

  select(0, true);
  update();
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
