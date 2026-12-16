// Background song on member pages (Deepak's request, Dec 2026): "Money is Coming to Me", soft, on a loop.
//  - Coach turns it on/off for everyone and sets the volume: Coach console → Settings → Background song
//    (app setting `bg_song` = { on: true, vol: 15 }, vol 0–100).
//  - Phones never play sound before the first tap on a page, so it starts at the first touch anywhere.
//  - Carries on from the same spot when the member moves to another page (position kept for this visit).
//  - Goes quiet during NOW (it has its own music), while class audio/video plays, and when the app is in the background.
//  - Member's own off switch, kept out of sight: press and hold the 10X logo at the top for 1.5 s (again = on),
//    or Profile → Sounds → Background song.
import { supabase } from './supabase.js';
import { toast } from './ui.js';

const SRC = new URL('../assets/audio/bg-money-1.mp3', import.meta.url).href;
const CFG = 'ryl.bg.cfg', OFF = 'ryl.bg.off', POS = 'ryl.bg.pos';
const get = (s, k) => { try { return s.getItem(k); } catch { return null; } };
const put = (s, k, v) => { try { s.setItem(k, v); } catch { /* private mode */ } };

let cfg = (() => { try { return JSON.parse(get(localStorage, CFG)) || { on: true, vol: 15 }; } catch { return { on: true, vol: 15 }; } })();
let el = null, ctx = null, gain = null, armed = false, hidden = false;
const quiet = new Set();                  // reasons to stay quiet right now ('now', 'media')

export const bgOff = () => get(localStorage, OFF) === '1';
export const bgAvailable = () => !!cfg.on && cfg.vol > 0;
const want = () => bgAvailable() && !bgOff() && !quiet.size && !hidden;
const level = () => Math.min(1, Math.max(0, (Number(cfg.vol) || 0) / 100));

function setup() {
  if (el) return;
  el = new Audio(); el.src = SRC; el.loop = true; el.preload = 'auto';
  const at = parseFloat(get(sessionStorage, POS));
  if (at > 0) el.addEventListener('loadedmetadata', () => { try { el.currentTime = at % (el.duration || 1e9); } catch { /* ignore */ } }, { once: true });
  const C = window.AudioContext || window.webkitAudioContext;
  if (C) {                                // Web Audio so the volume works on iPhone too (el.volume is ignored there)
    try {
      ctx = new C(); gain = ctx.createGain(); gain.gain.value = 0;
      ctx.createMediaElementSource(el).connect(gain); gain.connect(ctx.destination);
    } catch { ctx = null; gain = null; }
  }
  if (!gain) el.volume = 0;
  setInterval(() => { if (el && !el.paused) put(sessionStorage, POS, String(el.currentTime)); }, 2000);
  addEventListener('pagehide', () => { if (el) put(sessionStorage, POS, String(el.currentTime)); });
}

function fade(to, sec) {
  if (gain) {
    const t = ctx.currentTime;
    gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(gain.gain.value, t); gain.gain.linearRampToValueAtTime(to, t + sec);
  } else if (el) {
    const from = el.volume, steps = Math.max(1, Math.round(sec * 20)); let k = 0;
    const id = setInterval(() => { k++; el.volume = Math.min(1, Math.max(0, from + (to - from) * k / steps)); if (k >= steps) clearInterval(id); }, 50);
  }
}

function start() {
  if (!want()) return;
  setup();
  if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {});
  el.play().then(() => {
    fade(level(), 3);
    if (ctx && ctx.state !== 'running') arm();        // playing but the phone still holds the sound until a tap
  }, arm);
}

function stop(sec = 0.6) {
  if (!el || el.paused) return;
  fade(0, sec);
  setTimeout(() => { if (!want()) { put(sessionStorage, POS, String(el.currentTime)); el.pause(); } }, sec * 1000 + 50);
}

// start on the first touch (phones allow sound only after the person taps)
function arm() {
  if (armed) return; armed = true;
  const go = () => {
    armed = false; ['pointerdown', 'touchend', 'keydown'].forEach((t) => removeEventListener(t, go, true));
    start();
  };
  ['pointerdown', 'touchend', 'keydown'].forEach((t) => addEventListener(t, go, true));
}

export function setBgOff(off) {
  put(localStorage, OFF, off ? '1' : '0');
  if (off) stop(0.4); else start();
}

function hush(reason, on) {
  if (on) { quiet.add(reason); stop(0.5); } else { quiet.delete(reason); if (el && !el.paused) return; start(); }
}

if (/\/member\//.test(location.pathname)) {
  start();
  // latest coach setting (kept on the phone so the next page starts at once)
  supabase.from('app_settings').select('value').eq('key', 'bg_song').maybeSingle().then(({ data }) => {
    const v = data?.value; if (!v || typeof v !== 'object') return;
    cfg = { on: !!v.on, vol: Number(v.vol) || 0 }; put(localStorage, CFG, JSON.stringify(cfg));
    if (!want()) stop(0.5); else if (el && !el.paused) fade(level(), 1.5); else start();
  }, () => {});

  // NOW has its own music
  document.addEventListener('ryl:quiet', (e) => hush(e.detail?.who || 'now', !!e.detail?.on));
  // class audio / video on the page
  const playing = () => [...document.querySelectorAll('audio, video')].some((m) => m !== el && !m.paused && !m.ended);
  document.addEventListener('play', (e) => { if (e.target !== el && e.target instanceof HTMLMediaElement) hush('media', true); }, true);
  ['pause', 'ended'].forEach((t) => document.addEventListener(t, (e) => { if (e.target !== el && e.target instanceof HTMLMediaElement && !playing()) hush('media', false); }, true));
  // background / phone locked
  document.addEventListener('visibilitychange', () => {
    hidden = document.hidden;
    if (hidden) { if (el && !el.paused) { put(sessionStorage, POS, String(el.currentTime)); el.pause(); } ctx?.suspend().catch(() => {}); }
    else { ctx?.resume().catch(() => {}); start(); }
  });

  // hidden switch: press and hold the 10X logo at the top
  let timer = 0, sx = 0, sy = 0, fired = 0;
  const brand = (e) => e.target.closest?.('.dash-top .brand');
  addEventListener('pointerdown', (e) => {
    if (!brand(e)) return;
    sx = e.clientX; sy = e.clientY; clearTimeout(timer);
    timer = setTimeout(() => {
      fired = Date.now();
      const off = !bgOff(); setBgOff(off);
      navigator.vibrate?.(30);
      toast(off ? 'Song off 🔇' : (bgAvailable() ? 'Song on 🔊' : 'Song is turned off by the coach'));
    }, 1500);
  }, true);
  const cancel = () => clearTimeout(timer);
  addEventListener('pointerup', cancel, true); addEventListener('pointercancel', cancel, true);
  addEventListener('pointermove', (e) => { if (Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) > 12) cancel(); }, true);
  addEventListener('click', (e) => { if (brand(e) && Date.now() - fired < 1200) { e.preventDefault(); e.stopPropagation(); } }, true);
  addEventListener('contextmenu', (e) => { if (brand(e)) e.preventDefault(); }, true);
}
