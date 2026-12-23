// Theme bootstrap — loaded synchronously in <head> so the first paint uses the right theme
// (no flash). External file because the Content-Security-Policy forbids inline scripts.
// Saved choice: localStorage "ryl.theme" = "light" | "dark" | "system". Default: light.
(function () {
  // Member pages open inside member/app.html so the background song plays on between pages (js/shell.js).
  // ?solo=1 opens a member page on its own. A page outside the member area never stays inside that frame.
  try {
    var path = location.pathname;
    var memberPage = /\/member\/[a-z-]+\.html$/.test(path) && !/\/member\/app\.html$/.test(path);
    if (window.top === window.self) {
      if (memberPage && !/[?&]solo=1(&|$)/.test(location.search)) {
        document.documentElement.style.visibility = 'hidden';
        location.replace('app.html?p=' + encodeURIComponent(path.split('/').pop() + location.search + location.hash));
      }
    } else {
      var inShell = false;
      try { inShell = window.top.location.origin === location.origin && /\/member\/app\.html$/.test(window.top.location.pathname); } catch (e) { /* other site */ }
      if (inShell && !memberPage) window.top.location.replace(location.href);
    }
  } catch (e) { /* never block the page */ }
  var KEY = 'ryl.theme';
  var COLORS = { light: '#FBF6F2', dark: '#170A0B' };
  function saved() { try { return localStorage.getItem(KEY) || 'light'; } catch (e) { return 'light'; } }
  function resolve(pref) {
    if (pref === 'dark' || pref === 'light') return pref;
    try { return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; } catch (e) { return 'light'; }
  }
  function apply(pref) {
    var t = resolve(pref);
    var root = document.documentElement;
    root.setAttribute('data-theme', t);
    root.setAttribute('data-theme-choice', pref);
    var metas = document.querySelectorAll('meta[name="theme-color"]');
    for (var i = 0; i < metas.length; i++) metas[i].setAttribute('content', COLORS[t]);
    return t;
  }
  apply(saved());
  // Follow the phone's setting live when the member chose "system".
  try {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () {
      if (saved() === 'system') apply('system');
    });
  } catch (e) { /* old browsers: applied once on load */ }
  window.__rylTheme = { KEY: KEY, saved: saved, resolve: resolve, apply: apply };
  // First app page of a visit shows the 10X logo for a moment; later pages open straight away.
  // (login.html has no loading screen, so the logo waits for the first page that does.)
  try {
    var seen = false;
    try { seen = !!sessionStorage.getItem('ryl.boot'); } catch (e) { seen = true; }
    if (!seen) {
      var root = document.documentElement;
      root.classList.add('boot-first', 'boot-hold');
      document.addEventListener('DOMContentLoaded', function () {
        if (!document.querySelector('.boot')) { root.classList.remove('boot-first', 'boot-hold'); return; }
        try { sessionStorage.setItem('ryl.boot', '1'); } catch (e) { /* ignore */ }
        setTimeout(function () { root.classList.remove('boot-hold'); }, 900);
      });
    }
  } catch (e) { /* never block the page */ }
})();
