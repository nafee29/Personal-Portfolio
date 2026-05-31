(() => {
  const header = document.querySelector('header');
  const navToggle = document.getElementById('navToggle');
  const themeToggle = document.getElementById('themeToggle');
  const navLinks = Array.from(document.querySelectorAll('[data-nav]'));
  const sections = Array.from(document.querySelectorAll('main section'));
  const year = document.getElementById('year');
  const ipValue = document.getElementById('ipValue');
  const urduName = document.getElementById('urduName');
  const enName = document.getElementById('enName');
  const enCaret = document.getElementById('enCaret');
  const urCaret = document.getElementById('urCaret');
  const enLine = document.getElementById('enLine');
  const urLine = document.getElementById('urLine');

  document.documentElement.dataset.spa = 'on';
  if (year) year.textContent = String(new Date().getFullYear());

  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ─── Theme Toggle ─── */
  function getStoredTheme() {
    try { return localStorage.getItem('theme'); } catch { return null; }
  }
  function setStoredTheme(t) {
    try { localStorage.setItem('theme', t); } catch { /* noop */ }
  }

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    // Update meta color-scheme for native UI elements
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) meta.setAttribute('content', theme);
  }

  // Initialize theme: check localStorage, then system preference, default dark
  (function initTheme() {
    const stored = getStoredTheme();
    if (stored === 'light' || stored === 'dark') {
      applyTheme(stored);
    } else {
      const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      applyTheme(prefersDark ? 'dark' : 'dark'); // default dark
    }
  })();

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = document.documentElement.dataset.theme || 'dark';
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      setStoredTheme(next);
    });
  }

  /* ─── Boot Overlay ─── */
  function runBootOverlay() {
    const boot = document.getElementById('boot');
    if (!boot) return Promise.resolve();

    return (async () => {
      const minMs = prefersReducedMotion ? 0 : 1200;
      const minDelay = new Promise((r) => window.setTimeout(r, minMs));
      const fontsReady = document.fonts?.ready ? document.fonts.ready.catch(() => {}) : Promise.resolve();
      await Promise.all([minDelay, fontsReady]);

      boot.dataset.state = 'out';
      const outMs = prefersReducedMotion ? 0 : 440;
      await new Promise((r) => window.setTimeout(r, outMs));
      boot.remove();
    })();
  }

  // Single boot promise we can await elsewhere (e.g., hero typing).
  const bootDone = runBootOverlay();

  /* ─── Visitor IP ─── */
  async function setVisitorIp() {
    if (!ipValue) return;
    try {
      const res = await fetch('https://api.ipify.org?format=json', { cache: 'no-store' });
      if (!res.ok) throw new Error('ip fetch failed');
      const data = await res.json();
      const ip = typeof data?.ip === 'string' ? data.ip.trim() : '';
      if (ip) ipValue.textContent = ip;
    } catch {
      // keep "guest" fallback
    }
  }

  /* ─── Typing Animation ─── */
  function setCaretActive(caretEl, active) {
    if (!caretEl) return;
    caretEl.dataset.active = active ? 'true' : 'false';
    if (!active) caretEl.removeAttribute('data-active');
  }

  function typeText(el, text, { stepMs = 38, startDelayMs = 180 } = {}) {
    return new Promise((resolve) => {
      if (!el) return resolve();
      if (prefersReducedMotion) {
        el.textContent = text;
        return resolve();
      }

      el.textContent = '';
      let i = 0;
      const tick = () => {
        i += 1;
        el.textContent = text.slice(0, i);
        if (i < text.length) {
          window.setTimeout(tick, stepMs);
        } else {
          resolve();
        }
      };

      window.setTimeout(tick, startDelayMs);
    });
  }

  async function ensureFontLoaded({ family, sampleText, sizePx = 56 } = {}) {
    try {
      if (!family || !sampleText) return;
      if (!document.fonts || typeof document.fonts.load !== 'function') return;
      await document.fonts.load(`${sizePx}px "${family}"`, sampleText);
    } catch {
      // ignore
    }
  }

  /* ─── Navigation (SPA) ─── */
  function closeMobileNav() {
    if (!header) return;
    header.dataset.open = 'false';
    if (navToggle) navToggle.setAttribute('aria-expanded', 'false');
  }

  function toggleMobileNav() {
    if (!header) return;
    const isOpen = header.dataset.open === 'true';
    header.dataset.open = isOpen ? 'false' : 'true';
    if (navToggle) navToggle.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
  }

  function normalizeHash(hash) {
    const raw = String(hash || '').replace('#', '').trim();
    return raw || 'home';
  }

  function setCurrentLink(id) {
    for (const a of navLinks) {
      const target = normalizeHash(a.getAttribute('href'));
      if (target === id) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    }
  }

  function showSection(id, { focus = false } = {}) {
    let found = false;
    for (const s of sections) {
      const isTarget = s.id === id;
      if (isTarget) found = true;
      s.toggleAttribute('hidden', !isTarget);
    }

    if (!found) return showSection('home', { focus });

    setCurrentLink(id);

    if (focus) {
      const region = document.getElementById(id);
      const labelId = region?.getAttribute('aria-labelledby');
      const heading = labelId ? document.getElementById(labelId) : null;

      if (heading) {
        heading.setAttribute('tabindex', '-1');
        heading.focus({ preventScroll: true });
        heading.removeAttribute('tabindex');
      }

      region?.scrollIntoView({ block: 'start' });
    }
  }

  function routeFromHash(opts) {
    showSection(normalizeHash(location.hash), opts);
  }

  navToggle?.addEventListener('click', toggleMobileNav);

  for (const a of navLinks) {
    a.addEventListener('click', (e) => {
      const href = a.getAttribute('href') || '#home';
      if (!href.startsWith('#')) return;
      e.preventDefault();

      const id = normalizeHash(href);
      if (location.hash !== '#' + id) location.hash = id;
      else showSection(id, { focus: true });

      closeMobileNav();
    });
  }

  window.addEventListener('hashchange', () => {
    routeFromHash({ focus: true });
    closeMobileNav();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMobileNav();
  });

  routeFromHash({ focus: false });

  /* ─── Hero Enhancements ─── */
  setVisitorIp();
  (async () => {
    const enText = enName?.getAttribute('data-text') || '';
    const urText = urduName?.getAttribute('data-text') || '';

    // Start typing only after the boot overlay has finished.
    await bootDone;

    // Preload Nastaliq to avoid fallback rendering during/after typing.
    await ensureFontLoaded({ family: 'Scheherazade New', sampleText: urText || 'محمد نافع انجم', sizePx: 56 });

    if (prefersReducedMotion) {
      if (enLine) enLine.hidden = true;
      if (urLine) urLine.hidden = false;
      if (urduName) urduName.textContent = urText;
      return;
    }

    // English first
    if (enLine) enLine.hidden = false;
    if (urLine) urLine.hidden = true;
    if (urduName) urduName.textContent = '';

    setCaretActive(enCaret, true);
    setCaretActive(urCaret, false);
    await typeText(enName, enText, { stepMs: 85, startDelayMs: 260 });

    // Swap to Urdu (replace)
    await new Promise((r) => window.setTimeout(r, 420));
    if (enLine) enLine.hidden = true;
    if (urLine) urLine.hidden = false;
    if (enName) enName.textContent = '';

    setCaretActive(enCaret, false);
    setCaretActive(urCaret, true);
    await typeText(urduName, urText, { stepMs: 130, startDelayMs: 280 });
  })();
})();
