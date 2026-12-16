// member/app.html — holds the member pages in one frame so the background song (js/bgsong.js) keeps playing
// without a break while the member moves between pages. js/theme-init.js sends every member page here
// (member/x.html → member/app.html?p=x.html); add ?solo=1 to a member page to open it on its own.
const frame = document.getElementById('app');
const ok = (p) => /^[a-z-]+\.html([?#].*)?$/.test(p || '') && !/^app\.html/.test(p);
const want = new URLSearchParams(location.search).get('p');
frame.src = ok(want) ? want : 'dashboard.html';

// Where the page inside is going (links tapped), so a page that can't open in the frame opens on its own instead
// of an error ("refused to connect" — an old saved copy of the page from before the update).
let pending = new URL(frame.src, location.href).href;
const solo = (href) => { const u = new URL(href); u.searchParams.set('solo', '1'); return u.href; };
navigator.serviceWorker?.getRegistration().then((r) => r?.update()).catch(() => {});   // pick up a new version soon

let watch = null;
function sync(w) {
  const d = w.document;
  if (d.title) document.title = d.title;
  const tc = d.querySelector('meta[name="theme-color"]')?.content, mine = document.querySelector('meta[name="theme-color"]');
  if (tc && mine) mine.content = tc;
  const t = d.documentElement.getAttribute('data-theme'); if (t) document.documentElement.setAttribute('data-theme', t);
}

frame.addEventListener('load', () => {
  let w, loc;
  try { w = frame.contentWindow; loc = w.location; void loc.href; if (loc.href === 'about:blank') throw new Error('blank'); }
  catch { location.replace(solo(pending)); return; }
  // left the member area (login, coach console, home page…) → open it as the whole app
  if (!/\/member\/[a-z-]+\.html$/.test(loc.pathname) || /\/member\/app\.html$/.test(loc.pathname)) { location.replace(loc.href); return; }
  history.replaceState(history.state, '', 'app.html?p=' + encodeURIComponent(loc.pathname.split('/').pop() + loc.search + loc.hash));
  sync(w);
  pending = loc.href;
  w.document.addEventListener('click', (e) => {
    const a = e.target.closest?.('a[href]');
    if (a && (!a.target || a.target === '_self') && !a.href.startsWith('javascript:')) pending = a.href;
  }, true);
  watch?.disconnect();
  watch = new MutationObserver(() => sync(w));
  watch.observe(w.document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  const title = w.document.querySelector('title'); if (title) watch.observe(title, { childList: true });
});
