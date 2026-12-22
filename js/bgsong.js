// Background song on member pages (Deepak's request, Dec 2026): soft, on a loop.
//  - SONGS below: the member picks one from the 🔊 button in the top bar (js/ui.js; saved on the phone, ryl.bg.song).
//    No pick → the coach's default (setting bg_song.song) → 'all' (every song one after another, cross-faded).
//    To add a song: put the mp3 in assets/audio (new file name) and add a line to SONGS.
//  - The member pages open inside member/app.html (js/shell.js). The song plays THERE, so it carries on without a
//    break while the member moves between pages. Only when a page is opened on its own (?solo=1) does the page
//    play the song itself.
//  - Coach turns it on/off for everyone and sets the volume: Coach console → Settings → Background song
//    (app setting `bg_song` = { on: true, vol: 15 }, vol 0–100). Pages keep the latest value in localStorage ryl.bg.cfg.
//  - Phones never play sound before a tap, so it starts at the first touch after the app opens.
//  - Goes quiet during NOW (it has its own music), while class audio/video plays, and when the app is in the background.
//  - Member's own off switch, kept out of sight: press and hold the 10X logo at the top for 1.5 s (again = on),
//    or Profile → Sounds → Background song. Stored on the phone: localStorage ryl.bg.off.

export const SONGS = [
  { id: 'all', title: 'All songs', sub: 'One after another', file: 'bg-mix-2.mp3' },
  { id: 'money', title: 'Money is Coming to Me', file: 'song-money-1.mp3' },
  { id: 'om', title: 'GRATITUDE', file: 'song-om-1.mp3' },                                   // the 1-minute Om Namah Shivaya short
  { id: 'om21', title: 'Aum Namah Shivaya', sub: '21 minutes', file: 'song-om-21min-1.mp3' },     // Sadhguru, Reprise
  { id: 'achamillai', title: 'Achamillai', file: 'song-achamillai-1.mp3' },
  { id: 'ennam', title: 'Ennam Pol Vazhkai', file: 'song-ennam-1.mp3' }
];
export const songSrc = (id) => new URL(`../assets/audio/${(SONGS.find((s) => s.id === id) || SONGS[0]).file}`, import.meta.url).href;
const CFG = 'ryl.bg.cfg', OFF = 'ryl.bg.off', POS = 'ryl.bg.pos', PICK = 'ryl.bg.song';
const get = (s, k) => { try { return s.getItem(k); } catch { return null; } };
const put = (s, k, v) => { try { s.setItem(k, v); } catch { /* private mode */ } };
const cfg = () => { try { return JSON.parse(get(localStorage, CFG)) || { on: true, vol: 15 }; } catch { return { on: true, vol: 15 }; } };

export const bgOff = () => get(localStorage, OFF) === '1';
export const bgAvailable = () => { const c = cfg(); return !!c.on && Number(c.vol) > 0; };
const known = (id) => SONGS.some((s) => s.id === id);
export const bgPick = () => get(localStorage, PICK) || '';                     // the member's own pick ('' = none)
export const bgSong = () => { const m = bgPick(), d = cfg().song; return known(m) ? m : known(d) ? d : 'all'; };

const MEMBER = /\/member\//.test(location.pathname);
const HOST = window.top === window.self && /\/member\/app\.html$/.test(location.pathname);
const shellSong = () => { try { return window.top !== window.self ? window.top.rylSong || null : null; } catch { return null; } };

function makePlayer() {
  let el = null, ctx = null, gain = null, hidden = document.hidden;
  const quiet = new Set();                 // reasons to stay quiet right now ('now', 'media')
  const want = () => bgAvailable() && !bgOff() && !quiet.size && !hidden;
  const level = () => Math.min(1, Math.max(0, (Number(cfg().vol) || 0) / 100));

  function setup() {
    if (el) return;
    el = new Audio(); el.loop = true; el.preload = 'metadata';   // streams: the 21-minute song is 10 MB
    let pos = null; try { pos = JSON.parse(get(sessionStorage, POS)); } catch { /* none */ }
    load(bgSong(), pos && pos.id === bgSong() ? Number(pos.t) : 0);
    const C = window.AudioContext || window.webkitAudioContext;
    if (C) {                               // Web Audio so the volume works on iPhone too (el.volume is ignored there)
      try { ctx = new C(); gain = ctx.createGain(); gain.gain.value = 0; ctx.createMediaElementSource(el).connect(gain); gain.connect(ctx.destination); }
      catch { ctx = null; gain = null; }
    }
    if (!gain) el.volume = 0;
    setInterval(() => { if (el && !el.paused) save(); }, 2000);
    addEventListener('pagehide', () => { if (el) save(); });
  }
  const save = () => put(sessionStorage, POS, JSON.stringify({ id: el.dataset.song, t: el.currentTime }));
  function load(id, at = 0) {
    el.dataset.song = id; el.src = songSrc(id);
    if (at > 0) el.addEventListener('loadedmetadata', () => { try { el.currentTime = at % (el.duration || 1e9); } catch { /* ignore */ } }, { once: true });
  }
  function fade(to, sec) {
    if (gain) { const t = ctx.currentTime; gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(gain.gain.value, t); gain.gain.linearRampToValueAtTime(to, t + sec); }
    else if (el) {
      const from = el.volume, steps = Math.max(1, Math.round(sec * 20)); let k = 0;
      const id = setInterval(() => { k++; el.volume = Math.min(1, Math.max(0, from + (to - from) * k / steps)); if (k >= steps) clearInterval(id); }, 50);
    }
  }
  const playing = () => !!el && !el.paused && (!ctx || ctx.state === 'running');
  function start() {
    if (!want() || playing()) return;
    setup();
    if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {});
    el.play().then(() => fade(level(), 3), () => {});   // refused until the next tap: the tap listener tries again
  }
  function stop(sec = 0.6) {
    if (!el || el.paused) return;
    fade(0, sec);
    setTimeout(() => { if (!want() && el) { save(); el.pause(); } }, sec * 1000 + 50);
  }
  function apply() {
    if (!want()) return stop(0.5);
    if (el && el.dataset.song !== bgSong()) { el.pause(); load(bgSong()); }   // the member picked another song
    if (playing()) fade(level(), 1.2); else start();
  }
  function hush(reason, on) { if (on) quiet.add(reason); else quiet.delete(reason); apply(); }

  // Listen on a page: taps start the song, NOW and page audio/video make it wait.
  function listen(win) {
    const doc = win.document;
    const tap = (e) => { if (e?.target?.closest?.('#song-btn, .song-menu')) return; if (want() && !playing()) start(); };
    ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach((t) => win.addEventListener(t, tap, true));
    doc.addEventListener('ryl:quiet', (e) => hush(e.detail?.who || 'now', !!e.detail?.on));
    const busy = () => [...doc.querySelectorAll('audio, video')].some((m) => !m.paused && !m.ended);
    doc.addEventListener('play', (e) => { if (e.target instanceof win.HTMLMediaElement) hush('media', true); }, true);
    ['pause', 'ended', 'emptied'].forEach((t) => doc.addEventListener(t, (e) => { if (e.target instanceof win.HTMLMediaElement && !busy()) hush('media', false); }, true));
  }
  // A new page in the frame: nothing of the old page is playing any more.
  function newPage(win) { quiet.delete('now'); quiet.delete('media'); listen(win); apply(); }

  document.addEventListener('visibilitychange', () => {
    hidden = document.hidden;
    if (hidden) { if (el && !el.paused) { save(); el.pause(); } ctx?.suspend().catch(() => {}); }
    else { ctx?.resume().catch(() => {}); apply(); }
  });
  return { start, apply, hush, listen, newPage };
}

let local = null;                           // this page's own player (app.html, or a page opened on its own)
const player = () => shellSong() || local;

export function setBgOff(off) { put(localStorage, OFF, off ? '1' : '0'); player()?.apply(); document.dispatchEvent(new Event('ryl:bgchange')); }
// The member picks a song (also turns the song on). Call it inside the tap so phones allow the sound.
export function setBgSong(id) { put(localStorage, PICK, known(id) ? id : ''); setBgOff(false); }

if (HOST) {
  local = makePlayer();
  window.rylSong = local;
  local.listen(window);
  const frame = document.getElementById('app');
  frame?.addEventListener('load', () => { try { local.newPage(frame.contentWindow); } catch { /* not our page */ } });
  local.start();
} else if (MEMBER) {
  if (!shellSong()) { local = makePlayer(); local.listen(window); local.start(); }

  // latest coach setting (kept on the phone so the song starts at once next time)
  import('./supabase.js').then(({ supabase }) => supabase.from('app_settings').select('value').eq('key', 'bg_song').maybeSingle())
    .then(({ data }) => {
      const v = data?.value; if (!v || typeof v !== 'object') return;
      put(localStorage, CFG, JSON.stringify({ on: !!v.on, vol: Number(v.vol) || 0, song: known(v.song) ? v.song : 'all' }));
      player()?.apply();
      document.dispatchEvent(new Event('ryl:bgchange'));
    }).catch(() => {});

  // hidden switch: press and hold the 10X logo at the top
  let timer = 0, sx = 0, sy = 0, fired = 0;
  const brand = (e) => e.target.closest?.('.dash-top .brand');
  addEventListener('pointerdown', (e) => {
    if (!brand(e)) return;
    sx = e.clientX; sy = e.clientY; clearTimeout(timer);
    timer = setTimeout(async () => {
      fired = Date.now();
      const off = !bgOff(); setBgOff(off);
      navigator.vibrate?.(30);
      const { toast } = await import('./ui.js');
      toast(off ? 'Song off 🔇' : (bgAvailable() ? 'Song on 🔊' : 'Song is turned off by the coach'));
    }, 1500);
  }, true);
  const cancel = () => clearTimeout(timer);
  addEventListener('pointerup', cancel, true); addEventListener('pointercancel', cancel, true);
  addEventListener('pointermove', (e) => { if (Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) > 12) cancel(); }, true);
  addEventListener('click', (e) => { if (brand(e) && Date.now() - fired < 1200) { e.preventDefault(); e.stopPropagation(); } }, true);
  addEventListener('contextmenu', (e) => { if (brand(e)) e.preventDefault(); }, true);
}
