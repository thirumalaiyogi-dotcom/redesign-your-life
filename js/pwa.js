// Refuse to run inside another site's frame (clickjacking guard; Vercel also sends X-Frame-Options).
// Our own member frame (member/app.html, see js/shell.js) is allowed.
const top_ = (() => { try { return window.top !== window.self && window.top.location.origin === location.origin && /\/member\/app\.html$/.test(window.top.location.pathname) ? window.top : null; } catch { return null; } })();
if (window.top !== window.self && !top_) { try { window.top.location = window.self.location.href; } catch { document.documentElement.hidden = true; } }

// PWA: register the service worker and offer "Install app".
// Load with <script type="module" src=".../js/pwa.js"></script> on every page.
const SW_URL = new URL('../sw.js', import.meta.url);
let own = null;
// The browser offers "Install" only to the top page; pages inside member/app.html use the one it caught.
const shared = () => { try { return top_?.__rylInstall?.get() || null; } catch { return null; } };
const deferredNow = () => own || shared();

if ('serviceWorker' in navigator && location.protocol !== 'file:' && !top_) {
  addEventListener('load', () => {
    navigator.serviceWorker.register(SW_URL, { scope: new URL('../', import.meta.url).pathname }).catch(() => { /* app still works without it */ });
  });
}

// background song (member pages only; see js/bgsong.js)
if (/\/member\//.test(location.pathname)) import('./bgsong.js').catch(() => {});

const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) && !/crios|fxios/i.test(navigator.userAgent);
const dismissed = () => { try { return Number(localStorage.getItem('ryl.install.dismissed') || 0) > Date.now() - 7 * 864e5; } catch { return false; } };

addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault(); own = e; render(); document.dispatchEvent(new Event('ryl:installable'));
  try { const d = document.getElementById('app')?.contentDocument; d?.dispatchEvent(new Event('ryl:slots')); d?.dispatchEvent(new Event('ryl:installable')); } catch { /* ignore */ }
});
if (!top_) window.__rylInstall = { get: () => own, clear: () => { own = null; } };
const clearDeferred = () => { own = null; try { top_?.__rylInstall?.clear(); } catch { /* ignore */ } };
addEventListener('appinstalled', () => { clearDeferred(); document.querySelectorAll('[data-install]').forEach((el) => el.remove()); document.dispatchEvent(new Event('ryl:installed')); });

function render() {
  if (standalone() || dismissed()) return;
  const slots = document.querySelectorAll('[data-install-slot]');
  const deferred = deferredNow();
  if (!slots.length || (!deferred && !isIOS())) return;
  slots.forEach((slot) => {
    if (slot.querySelector('[data-install]')) return;
    const box = document.createElement('div');
    box.className = 'install';
    box.setAttribute('data-install', '');
    box.innerHTML = deferred
      ? `<span class="crest" aria-hidden="true"></span><div><b>Install the app</b><small>Open it from your home screen like any app.</small></div>
         <button class="btn btn-gold btn-sm" data-do-install type="button">Install</button><button class="x" data-close aria-label="Not now">×</button>`
      : `<span class="crest" aria-hidden="true"></span><div><b>Add to Home Screen</b><small>Tap the Share button, then "Add to Home Screen".</small></div><button class="x" data-close aria-label="Not now">×</button>`;
    slot.appendChild(box);
  });
}

document.addEventListener('click', async (e) => {
  const deferred = deferredNow();
  if (e.target.closest('[data-do-install]') && deferred) {
    deferred.prompt();
    const { outcome } = await deferred.userChoice.catch(() => ({ outcome: 'dismissed' }));
    clearDeferred();
    if (outcome === 'accepted') document.querySelectorAll('[data-install]').forEach((el) => el.remove());
  }
  if (e.target.closest('[data-install] [data-close]')) {
    try { localStorage.setItem('ryl.install.dismissed', String(Date.now())); } catch { /* ignore */ }
    document.querySelectorAll('[data-install]').forEach((el) => el.remove());
  }
});

// Pages render their content after login, so look for slots again a moment later.
addEventListener('load', () => { render(); setTimeout(render, 1500); setTimeout(render, 4000); });
document.addEventListener('ryl:slots', render);   // a page re-rendered and has a new slot
export { render as renderInstall };
// For the Home "set up" card: one-tap install when the browser offers it.
export const canInstall = () => !!deferredNow();
export async function promptInstall() {
  const d = deferredNow();
  if (!d) return 'unavailable';
  d.prompt();
  const { outcome } = await d.userChoice.catch(() => ({ outcome: 'dismissed' }));
  if (outcome === 'accepted') { clearDeferred(); document.querySelectorAll('[data-install]').forEach((el) => el.remove()); }
  return outcome;
}
