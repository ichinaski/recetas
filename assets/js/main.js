// Light/dark toggle, tickable ingredients and steps, print, and full screen (cooking) mode.
(() => {
  const root = document.documentElement;
  const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

  // ---------- theme ----------
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const applyTheme = (theme) => {
    root.dataset.theme = theme;
    if (themeColor) themeColor.content = theme === 'dark' ? '#1E1A16' : '#FBF6EC';
    document.querySelectorAll('.theme-toggle').forEach((btn) => {
      const label = theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro';
      btn.setAttribute('aria-label', label);
      btn.title = label;
    });
  };
  applyTheme(root.dataset.theme || (darkQuery.matches ? 'dark' : 'light'));
  document.querySelectorAll('.theme-toggle').forEach((btn) => {
    btn.hidden = false;
    btn.addEventListener('click', () => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('tema', next); } catch (e) { /* private mode */ }
      applyTheme(next);
    });
  });
  // Follow the system setting until the visitor picks a theme themselves.
  darkQuery.addEventListener('change', (e) => {
    let saved = null;
    try { saved = localStorage.getItem('tema'); } catch (err) { /* ignore */ }
    if (!saved) applyTheme(e.matches ? 'dark' : 'light');
  });

  // ---------- tap anywhere on an ingredient or step to tick it ----------
  document.querySelectorAll('.recipe .check').forEach((row) => {
    row.addEventListener('click', (e) => {
      if (e.target.closest('input, a') || String(window.getSelection()).length) return;
      row.querySelector('input[type="checkbox"]').click();
    });
  });

  // ---------- ticked ingredients and steps survive a reload ----------
  const boxes = document.querySelectorAll('.recipe .check input[type="checkbox"]');
  const key = 'tachado:' + location.pathname;
  let ticked = [];
  try { ticked = JSON.parse(sessionStorage.getItem(key) || '[]'); } catch (e) { ticked = []; }
  boxes.forEach((box, i) => {
    if (ticked.includes(i)) box.checked = true;
    box.addEventListener('change', () => {
      const now = [];
      boxes.forEach((b, j) => { if (b.checked) now.push(j); });
      try { sessionStorage.setItem(key, JSON.stringify(now)); } catch (e) { /* ignore */ }
    });
  });

  // ---------- print ----------
  document.querySelectorAll('[data-print]').forEach((btn) => {
    btn.hidden = false;
    btn.addEventListener('click', () => window.print());
  });

  // ---------- full screen: real full screen where allowed, screen kept on, bigger text ----------
  const openBtn = document.querySelector('[data-cook-open]');
  if (!openBtn) return;
  // A reload while cooking leaves our extra history entry behind; turn it back into a normal one.
  if (history.state && history.state.cooking) history.replaceState(null, '');
  openBtn.hidden = false;
  const awakeMsg = document.querySelector('.cook-awake');
  let wakeLock = null;
  let cooking = false;

  const lockScreen = async () => {
    if (!('wakeLock' in navigator) || document.visibilityState !== 'visible') return;
    try {
      wakeLock = await navigator.wakeLock.request('screen');
      if (awakeMsg) awakeMsg.hidden = false;
      wakeLock.addEventListener('release', () => { wakeLock = null; });
    } catch (e) { /* battery saver or not allowed: carry on without it */ }
  };

  const enter = async () => {
    if (cooking) return;
    cooking = true;
    document.body.classList.add('cooking');
    history.pushState({ cooking: true }, '');
    window.scrollTo(0, 0);
    if (root.requestFullscreen && !document.fullscreenElement) {
      try { await root.requestFullscreen({ navigationUI: 'hide' }); } catch (e) { /* iPhone and some browsers */ }
    }
    lockScreen();
    const closeBtn = document.querySelector('[data-cook-close]');
    if (closeBtn) closeBtn.focus();
  };

  // Leaves cooking mode. fromHistory: the back button already popped our history entry.
  const leave = (fromHistory) => {
    if (!cooking) return;
    cooking = false;
    document.body.classList.remove('cooking');
    if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
    if (wakeLock) wakeLock.release().catch(() => {});
    wakeLock = null;
    if (awakeMsg) awakeMsg.hidden = true;
    if (!fromHistory && history.state && history.state.cooking) history.back();
    openBtn.focus();
  };

  openBtn.addEventListener('click', enter);
  document.querySelectorAll('[data-cook-close]').forEach((btn) => btn.addEventListener('click', () => leave(false)));
  window.addEventListener('popstate', () => leave(true));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') leave(false); });
  // Esc or the system gesture can leave full screen on its own: treat it as leaving cooking mode.
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) leave(false); });
  // The browser drops the wake lock when the tab is hidden; take it again on return.
  document.addEventListener('visibilitychange', () => { if (cooking && !wakeLock) lockScreen(); });
})();
