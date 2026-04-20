// VittoMint — shared shell: theme management, nav, footer, reveal
(function () {
  const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
    "theme": "dark",
    "accent": "#30C6BE",
    "heroLayout": "split"
  }/*EDITMODE-END*/;

  // Read persisted (localStorage overrides defaults for the session)
  const persisted = (() => {
    try { return JSON.parse(localStorage.getItem('vm:tweaks') || '{}'); } catch { return {}; }
  })();
  const state = Object.assign({}, TWEAK_DEFAULTS, persisted);

  const accentMap = {
    '#30C6BE': { accent: '#30C6BE', hover: '#1FAFA7', glow: 'rgba(48,198,190,0.35)', soft: 'rgba(48,198,190,0.12)' },
    '#7C5CFF': { accent: '#7C5CFF', hover: '#6344ff', glow: 'rgba(124,92,255,0.35)', soft: 'rgba(124,92,255,0.12)' },
    '#F59E0B': { accent: '#F59E0B', hover: '#d98806', glow: 'rgba(245,158,11,0.35)', soft: 'rgba(245,158,11,0.12)' },
    '#38BDF8': { accent: '#38BDF8', hover: '#1ba3e0', glow: 'rgba(56,189,248,0.35)', soft: 'rgba(56,189,248,0.12)' },
  };

  function applyState() {
    document.documentElement.setAttribute('data-theme', state.theme);
    document.documentElement.setAttribute('data-hero', state.heroLayout || 'split');
    const a = accentMap[state.accent] || accentMap['#30C6BE'];
    const rs = document.documentElement.style;
    rs.setProperty('--accent', a.accent);
    rs.setProperty('--accent-hover', a.hover);
    rs.setProperty('--accent-glow', a.glow);
    rs.setProperty('--accent-soft', a.soft);
    // notify listeners (e.g. SVG dashboards)
    window.dispatchEvent(new CustomEvent('vm:state', { detail: { ...state } }));
  }

  function persist() {
    try { localStorage.setItem('vm:tweaks', JSON.stringify(state)); } catch {}
    // Try to persist to the file too (Tweaks host)
    try {
      window.parent.postMessage({ type: '__edit_mode_set_keys', edits: { ...state } }, '*');
    } catch {}
  }

  function setState(patch) {
    Object.assign(state, patch);
    applyState();
    persist();
    renderTweaks();
  }

  // Apply ASAP to avoid flash
  applyState();

  window.VM = {
    getState: () => ({ ...state }),
    setState,
    toggleTheme: () => setState({ theme: state.theme === 'dark' ? 'light' : 'dark' }),
  };

  // ── Shared nav ──
  function buildNav(activePage) {
    const html = `
      <header class="nav">
        <div class="nav-inner">
          <a href="index.html" class="brand" aria-label="VittoMint home">
            <img src="assets/logo_nobg1.png" alt="VittoMint" class="brand-logo" style="width: 250px" />
          </a>
          <nav class="nav-links">
            <a href="index.html" data-page="home">Home</a>
            <a href="products.html" data-page="products">Products</a>
            <a href="about.html" data-page="about">About</a>
            <a href="index.html#pricing" data-page="pricing">Pricing</a>
          </nav>
          <div class="nav-actions">
            <button class="icon-btn" id="vm-theme" aria-label="Toggle theme" title="Toggle theme">
              ${sunIcon()}${moonIcon()}
            </button>
            <a href="index.html#contact" class="btn btn-primary btn-sm">Book demo</a>
          </div>
        </div>
      </header>
    `;
    const slot = document.getElementById('vm-nav');
    if (slot) slot.outerHTML = html;
    const link = document.querySelector(`.nav-links a[data-page="${activePage}"]`);
    if (link) link.classList.add('active');
    const btn = document.getElementById('vm-theme');
    if (btn) btn.addEventListener('click', () => window.VM.toggleTheme());
  }

  function buildFooter() {
    const html = `
      <footer class="footer">
        <div class="footer-inner">
          <div class="footer-grid">
            <div class="footer-col">
              <div class="brand" style="margin-bottom:16px;">
                <img src="assets/logo_nobg1.png" alt="VittoMint" class="brand-logo" />
              </div>
              <p style="font-size:14px; max-width: 320px;">
                Scalable ERP software for manufacturing, services, distribution, eCommerce and restaurants.
              </p>
            </div>
            <div class="footer-col">
              <h5>Product</h5>
              <a href="products.html">All modules</a>
              <a href="index.html#pricing">Pricing</a>
              <a href="index.html#faq">FAQ</a>
              <a href="index.html#preview">Live preview</a>
            </div>
            <div class="footer-col">
              <h5>Company</h5>
              <a href="about.html">About us</a>
              <a href="about.html#story">Our story</a>
              <a href="about.html#team">Team</a>
              <a href="index.html#contact">Contact</a>
            </div>
            <div class="footer-col">
              <h5>Resources</h5>
              <a href="#">Documentation</a>
              <a href="#">API reference</a>
              <a href="#">Release notes</a>
              <a href="#">Support</a>
            </div>
          </div>
          <div class="footer-bottom">
            <span>© 2026 VittoMint. All rights reserved.</span>
            <span style="display:flex; gap:18px;">
              <a href="#">Privacy</a>
              <a href="#">Terms</a>
              <a href="#">Security</a>
            </span>
          </div>
        </div>
      </footer>
    `;
    const slot = document.getElementById('vm-footer');
    if (slot) slot.outerHTML = html;
  }

  function logoMark() {
    // Real V mark extracted from the brand logo
    return `<img src="assets/brand_icon.png" alt="" style="width:100%;height:100%;object-fit:contain;display:block;" />`;
  }
  function sunIcon() {
    return `<svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>
    </svg>`;
  }
  function moonIcon() {
    return `<svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
    </svg>`;
  }

  // ── Tweaks panel ──
  function buildTweaks() {
    const existing = document.getElementById('vm-tweaks');
    if (existing) return;
    const panel = document.createElement('div');
    panel.id = 'vm-tweaks';
    panel.className = 'tweaks-panel';
    document.body.appendChild(panel);
    renderTweaks();
  }

  function renderTweaks() {
    const panel = document.getElementById('vm-tweaks');
    if (!panel) return;
    const accents = ['#30C6BE', '#7C5CFF', '#F59E0B', '#38BDF8'];
    panel.innerHTML = `
      <h4>Tweaks</h4>
      <div class="tweak-row">
        <label>Theme</label>
        <div class="tweak-chips">
          <div class="tweak-chip ${state.theme==='dark'?'active':''}" data-theme="dark">Dark</div>
          <div class="tweak-chip ${state.theme==='light'?'active':''}" data-theme="light">Light</div>
        </div>
      </div>
      <div class="tweak-row">
        <label>Hero layout</label>
        <div class="tweak-chips">
          <div class="tweak-chip ${state.heroLayout==='split'?'active':''}" data-hero="split">Split</div>
          <div class="tweak-chip ${state.heroLayout==='center'?'active':''}" data-hero="center">Centered</div>
        </div>
      </div>
      <div class="tweak-row">
        <label>Accent</label>
        <div class="tweak-chips" id="tweak-accents">
          ${accents.map(c => `
            <div class="tweak-swatch ${state.accent===c?'active':''}" data-accent="${c}" style="background:${c}"></div>
          `).join('')}
        </div>
      </div>
    `;
    panel.querySelectorAll('[data-theme]').forEach(el => el.onclick = () => setState({ theme: el.dataset.theme }));
    panel.querySelectorAll('[data-hero]').forEach(el => el.onclick = () => setState({ heroLayout: el.dataset.hero }));
    panel.querySelectorAll('[data-accent]').forEach(el => el.onclick = () => setState({ accent: el.dataset.accent }));
  }

  // Edit-mode host protocol
  window.addEventListener('message', (e) => {
    const d = e.data || {};
    if (d.type === '__activate_edit_mode') {
      buildTweaks();
      document.getElementById('vm-tweaks').classList.add('open');
    } else if (d.type === '__deactivate_edit_mode') {
      const p = document.getElementById('vm-tweaks');
      if (p) p.classList.remove('open');
    }
  });
  try { window.parent.postMessage({ type: '__edit_mode_available' }, '*'); } catch {}

  // reveal observer
  function observeReveals() {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); obs.unobserve(e.target); } });
    }, { threshold: 0.1 });
    document.querySelectorAll('.reveal').forEach(el => obs.observe(el));
  }

  // Expose builders
  window.VM.buildNav = buildNav;
  window.VM.buildFooter = buildFooter;
  window.VM.observeReveals = observeReveals;
})();
