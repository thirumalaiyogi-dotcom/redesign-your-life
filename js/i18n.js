// Language switch: English (default) or Tamil, chosen per phone in Profile → Language (or on the login page).
// The app is written in English. When Tamil is on, this file swaps the visible English text for Tamil
// (text, placeholders, button labels, page titles) as soon as it appears on screen, using js/i18n-ta.js.
// Habit names, DEEPAK sir's own lines (NOW, CTC key notes) and anything people type stay as they are.
// Coach pages (/admin/) always stay in English.
import { TA, TA_PATTERNS } from './i18n-ta.js';

const KEY = 'ryl.lang';
const COACH_PAGE = /\/admin\//.test(location.pathname);

export function getLang() {
  try { return localStorage.getItem(KEY) === 'ta' ? 'ta' : 'en'; } catch { return 'en'; }
}
export function setLang(lang) {
  try { localStorage.setItem(KEY, lang === 'ta' ? 'ta' : 'en'); } catch { /* private mode: stays English */ }
  location.reload();
}
export const isTamil = () => !COACH_PAGE && getLang() === 'ta';

// one English string → Tamil (or the same string when there is no Tamil for it)
export function t(en) {
  if (!isTamil() || en == null) return en;
  return translate(String(en)) ?? en;
}

function translate(raw) {
  const s = raw.replace(/\s+/g, ' ').trim();
  if (!s || !/[A-Za-z]/.test(s)) return null;
  if (Object.prototype.hasOwnProperty.call(TA, s)) return TA[s];
  for (const [re, fn] of TA_PATTERNS) {
    const m = s.match(re);
    if (m) return typeof fn === 'function' ? fn(...m.slice(1)) : s.replace(re, fn);
  }
  // "Notes · Audio · Ask": translate each part
  if (s.includes(' · ')) {
    const parts = s.split(' · ');
    const out = parts.map((p) => translate(p) ?? p);
    if (out.some((p, i) => p !== parts[i])) return out.join(' · ');
  }
  return null;
}

const SKIP = 'script,style,textarea,code,pre,[data-no-i18n],[contenteditable],.nw-cap h2,.kn';
const ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];

function doText(node) {
  const v = node.nodeValue;
  if (!v || !/[A-Za-z]/.test(v)) return;
  const p = node.parentElement;
  if (!p || p.closest(SKIP)) return;
  const out = translate(v);
  if (out == null) return;
  const lead = v.match(/^\s*/)[0], trail = v.match(/\s*$/)[0];
  const nv = lead + out + trail;
  if (nv !== v) node.nodeValue = nv;
}
const SKIP_ATTR = '[data-no-i18n],[contenteditable],.nw-cap h2,.kn';   // a textarea's placeholder is still translated
function doEl(el) {
  if (el.closest(SKIP_ATTR)) return;
  for (const a of ATTRS) {
    const v = el.getAttribute(a);
    if (v && /[A-Za-z]/.test(v)) { const out = translate(v); if (out != null && out !== v) el.setAttribute(a, out); }
  }
  if (el.tagName === 'INPUT' && /^(button|submit)$/i.test(el.type) && el.value) {
    const out = translate(el.value); if (out != null && out !== el.value) el.value = out;
  }
}
function walk(root) {
  if (!root) return;
  if (root.nodeType === 3) return doText(root);
  if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
  if (root.nodeType === 1) { if (root.closest(SKIP)) return; doEl(root); }
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => {
      if (n.nodeType === 1 && n.matches(SKIP)) { if (n.tagName === 'TEXTAREA') doEl(n); return NodeFilter.FILTER_REJECT; }
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  let n; while ((n = tw.nextNode())) { if (n.nodeType === 3) doText(n); else doEl(n); }
}

// dates: "Tuesday, 8 December" → Tamil month and day names (only the en-IN / en-GB display formats;
// en-CA is used for YYYY-MM-DD keys and is left alone)
function tamilDates() {
  const swap = (l) => (l === 'en-IN' || l === 'en-GB' ? 'ta-IN' : l);
  const D = Date.prototype;
  for (const fn of ['toLocaleDateString', 'toLocaleString', 'toLocaleTimeString']) {
    const orig = D[fn];
    D[fn] = function (l, o) { return orig.call(this, swap(l), o); };
  }
  const Orig = Intl.DateTimeFormat;
  const Wrapped = function (l, o) { return new Orig(swap(l), o); };
  Wrapped.prototype = Orig.prototype;
  Wrapped.supportedLocalesOf = Orig.supportedLocalesOf.bind(Orig);
  Intl.DateTimeFormat = Wrapped;
}

function start() {
  document.documentElement.lang = 'ta';
  document.documentElement.classList.add('lang-ta');
  const title = () => { const out = translate(document.title); if (out && out !== document.title) document.title = out; };
  if (document.body) walk(document.body);
  title();
  const mo = new MutationObserver((recs) => {
    for (const r of recs) {
      if (r.type === 'characterData') doText(r.target);
      else if (r.type === 'attributes') doEl(r.target);
      else r.addedNodes.forEach(walk);
    }
    title();
  });
  mo.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  if (!document.body) document.addEventListener('DOMContentLoaded', () => walk(document.body), { once: true });
}

if (isTamil()) { tamilDates(); start(); }
