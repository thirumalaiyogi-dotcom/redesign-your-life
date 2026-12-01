// Sounds for NOW, made on the phone with Web Audio (no music files, nothing to download, no copyright):
//  - crack(): the wax seal breaking (crack + low thud + a bright shimmer for the flash)
//  - music: the bansuri track (assets/now/now-music.mp3) while the 21 lines play; a flute made on the phone if it can't load
//  - chime(): small bell on each new line; joy(): a happy arpeggio on the last line
// Follows the app's sound setting (Profile → Sounds); the speaker button in NOW turns it on/off.
import { soundOn, setSound } from './fx.js';

let ctx = null, master = null, music = null;
const on = () => soundOn();
// NOW volume (0–1), remembered on this phone
const VOL = 'ryl.now.vol';
export const getVol = () => { try { const v = parseFloat(localStorage.getItem(VOL)); return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0.7; } catch { return 0.7; } };
export function setVol(v) {
  v = Math.min(1, Math.max(0, Number(v) || 0));
  try { localStorage.setItem(VOL, String(v)); } catch { /* ignore */ }
  if (master) master.gain.setTargetAtTime(v, ctx.currentTime, 0.08);
}

function ac() {
  if (!ctx) {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
    ctx = new C();
    master = ctx.createGain(); master.gain.value = getVol(); master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

// soft echo so notes feel spacious
function space(input) {
  const d = ctx.createDelay(1.5), fb = ctx.createGain(), wet = ctx.createGain(), lp = ctx.createBiquadFilter();
  d.delayTime.value = 0.42; fb.gain.value = 0.38; wet.gain.value = 0.35; lp.type = 'lowpass'; lp.frequency.value = 2400;
  input.connect(d); d.connect(lp); lp.connect(fb); fb.connect(d); lp.connect(wet); wet.connect(master);
  input.connect(master);
}

function noise(sec) {
  const b = ctx.createBuffer(1, Math.floor(ctx.sampleRate * sec), ctx.sampleRate), x = b.getChannelData(0);
  for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1;
  const s = ctx.createBufferSource(); s.buffer = b; return s;
}

function bell(freq, t, vol = 0.12, len = 2.4, out) {
  const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'sine'; o.frequency.value = freq; o2.type = 'sine'; o2.frequency.value = freq * 2.01;
  const g2 = ctx.createGain(); g2.gain.value = 0.25;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g); o2.connect(g2); g2.connect(g); g.connect(out || master);
  o.start(t); o2.start(t); o.stop(t + len + 0.1); o2.stop(t + len + 0.1);
}

export function crack() {           // now: heavy doors opening (name kept for the callers)
  if (!on() || !ac()) return;
  const t = ctx.currentTime + 0.5;             // in time with the doors starting to move
  // latch: one soft wooden knock
  const k = ctx.createOscillator(), kg = ctx.createGain();
  k.type = 'triangle'; k.frequency.setValueAtTime(180, t - 0.25); k.frequency.exponentialRampToValueAtTime(70, t - 0.1);
  kg.gain.setValueAtTime(0.0001, t - 0.25); kg.gain.exponentialRampToValueAtTime(0.5, t - 0.24); kg.gain.exponentialRampToValueAtTime(0.0001, t - 0.05);
  k.connect(kg); kg.connect(master); k.start(t - 0.25); k.stop(t);
  // the doors sweeping open: a slow airy whoosh that rises and settles
  const n = noise(1.8), lp = ctx.createBiquadFilter(), g = ctx.createGain();
  lp.type = 'lowpass'; lp.Q.value = 2; lp.frequency.setValueAtTime(220, t); lp.frequency.exponentialRampToValueAtTime(1400, t + 0.9); lp.frequency.exponentialRampToValueAtTime(400, t + 1.6);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.7);
  n.connect(lp); lp.connect(g); g.connect(master); n.start(t); n.stop(t + 1.8);
  // deep warm swell under it
  const o = ctx.createOscillator(), og = ctx.createGain();
  o.type = 'sine'; o.frequency.value = 65.4;
  og.gain.setValueAtTime(0.0001, t); og.gain.exponentialRampToValueAtTime(0.4, t + 0.6); og.gain.exponentialRampToValueAtTime(0.0001, t + 2);
  o.connect(og); og.connect(master); o.start(t); o.stop(t + 2.1);
  // light pouring in: rising bells
  const bus = ctx.createGain(); bus.gain.value = 1; space(bus);
  [783.99, 1046.5, 1318.5, 1567.98, 2093].forEach((f, i) => bell(f, t + 0.55 + i * 0.11, 0.05, 2.4, bus));
}

// Bansuri (bamboo flute) in raga Mohanam (Sa Ri Ga Pa Dha) over a soft tanpura (Pa Sa Sa Sa).
// The flute is built from a few sine tones with breath noise, a slow vibrato that comes in late,
// and gentle glides between notes (meend), so it sounds played, not beeped.
const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
const SW = { '.P': 196, '.D': 220, S: 261.63, R: 293.66, G: 329.63, P: 392, D: 440, "S'": 523.25, "R'": 587.33, "G'": 659.25 };
const PHRASES = [
  [['G', 1], ['P', 1], ['D', 2], ['P', 1], ['G', 1], ['R', 1], ['S', 3]],
  [['S', 1], ['R', 1], ['G', 2], ['P', 1], ['D', 1], ["S'", 3]],
  [["S'", 1], ['D', 1], ['P', 2], ['G', 1], ['P', 1], ['D', 1], ['P', 3]],
  [['G', 1], ['R', 1], ['S', 1], ['.D', 1], ['S', 4]],
  [['P', 1], ['D', 1], ["S'", 1], ["R'", 1], ["G'", 2], ["R'", 1], ["S'", 1], ['D', 3]],
  [['D', 1], ['P', 1], ['G', 1], ['R', 1], ['G', 2], ['S', 3]],
  [['.P', 1], ['.D', 1], ['S', 2], ['R', 1], ['G', 3], ['R', 1], ['S', 3]]
];

let breathBuf = null;
function flute(notes, t0, beat, out) {
  if (!breathBuf) {
    breathBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const x = breathBuf.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1;
  }
  const total = notes.reduce((n, [, b]) => n + b, 0) * beat;
  const end = t0 + total + 0.6;
  const amp = ctx.createGain(); amp.gain.setValueAtTime(0.0001, t0);
  const tone = ctx.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 3200;
  amp.connect(tone); tone.connect(out);
  const oscs = [[1, 1], [2, 0.16], [3, 0.05]].map(([h, v]) => {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; g.gain.value = v;
    o.connect(g); g.connect(amp); o.start(t0); o.stop(end); return { o, h };
  });
  // breath: noise shaped around the note
  const nz = ctx.createBufferSource(); nz.buffer = breathBuf; nz.loop = true;
  const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 5;
  const ng = ctx.createGain(); ng.gain.value = 0.22;
  nz.connect(bp); bp.connect(ng); ng.connect(amp); nz.start(t0); nz.stop(end);
  // vibrato (in cents), fades in on long notes
  const lfo = ctx.createOscillator(), depth = ctx.createGain(); lfo.frequency.value = 5.2; depth.gain.value = 0;
  lfo.connect(depth); oscs.forEach(({ o }) => depth.connect(o.detune)); lfo.start(t0); lfo.stop(end);

  let t = t0;
  notes.forEach(([sw, b], k) => {
    const f = SW[sw], dur = b * beat, glide = k && Math.random() < 0.35 ? 0.09 : 0.035;
    oscs.forEach(({ o, h }) => { if (k === 0) o.frequency.setValueAtTime(f * h, t); else o.frequency.setTargetAtTime(f * h, t, glide); });
    if (k === 0) bp.frequency.setValueAtTime(f * 2, t); else bp.frequency.setTargetAtTime(f * 2, t, glide);
    const peak = 0.11 * (0.85 + Math.random() * 0.15);
    if (k === 0) amp.gain.exponentialRampToValueAtTime(peak, t + 0.14);
    else { amp.gain.setTargetAtTime(peak * 0.7, t, 0.02); amp.gain.setTargetAtTime(peak, t + 0.05, 0.06); }
    amp.gain.setTargetAtTime(peak * (b > 1 ? 1.1 : 0.95), t + 0.15, dur / 2);          // the note swells a little
    depth.gain.setTargetAtTime(b > 1 ? 16 : 4, t + Math.min(0.35, dur / 2), 0.2);
    t += dur;
  });
  amp.gain.setTargetAtTime(0.0001, t - 0.05, 0.18);                                     // breathe out
}

function tanpura(out) {
  // Pa · Sa · Sa · low Sa, each a soft bright pluck that rings
  const seq = [196, 261.63, 261.63, 130.81];
  let k = 0;
  return setInterval(() => {
    if (!ctx || document.hidden) return;
    const f = seq[k++ % seq.length], t = ctx.currentTime;
    const o = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = 'sawtooth'; o.frequency.value = f; lp.type = 'lowpass'; lp.frequency.setValueAtTime(1600, t); lp.frequency.exponentialRampToValueAtTime(500, t + 2.5);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.03, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + 3.2);
    o.connect(lp); lp.connect(g); g.connect(out); o.start(t); o.stop(t + 3.3);
  }, 1150);
}

// The music: Gemini-made bansuri track "Mohanam at dawn" (assets/now/now-music.mp3), looped softly.
// If the file can't play (offline / old phone), the flute made on the phone (below) plays instead.
const TRACK = new URL('../assets/now/now-music.mp3', import.meta.url).href;

export function startMusic() {
  if (music || !on() || !ac()) return;
  const el = new Audio(); el.src = TRACK; el.loop = true; el.preload = 'auto';
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.7, ctx.currentTime + 2.5);
  try { ctx.createMediaElementSource(el).connect(g); g.connect(master); } catch { return synthMusic(); }
  const m = { bus: g, voices: [], timers: [], alive: true, el };
  music = m;
  el.play().catch(() => { if (music === m) { music = null; g.disconnect(); synthMusic(); } });
  el.addEventListener('error', () => { if (music === m) { music = null; g.disconnect(); synthMusic(); } }, { once: true });
}

function synthMusic() {
  if (music || !on() || !ac()) return;
  const bus = ctx.createGain(); bus.gain.setValueAtTime(0.0001, ctx.currentTime); bus.gain.exponentialRampToValueAtTime(0.9, ctx.currentTime + 2.5);
  space(bus);
  // a very soft low Sa underneath everything
  const d = ctx.createOscillator(), dg = ctx.createGain(); d.type = 'sine'; d.frequency.value = 130.81; dg.gain.value = 0.025;
  d.connect(dg); dg.connect(bus); d.start();
  const m = { bus, voices: [d], timers: [tanpura(bus)], alive: true };
  let last = -1;
  const next = (delay) => {
    const id = setTimeout(() => {
      if (!m.alive) return;
      if (document.hidden) return next(2000);
      let k; do k = Math.floor(Math.random() * PHRASES.length); while (k === last); last = k;
      const beat = 0.5 + Math.random() * 0.12, ph = PHRASES[k];
      flute(ph, ctx.currentTime + 0.05, beat, bus);
      next(ph.reduce((n, [, b]) => n + b, 0) * beat * 1000 + 1400 + Math.random() * 1800);   // a breath between phrases
    }, delay);
    m.timers.push(id);
  };
  next(1800);
  music = m;
}

export function stopMusic(fade = 1.2) {
  if (!music) return;
  const m = music; music = null; m.alive = false;
  m.timers.forEach((id) => { clearInterval(id); clearTimeout(id); });
  const t = ctx.currentTime;
  m.bus.gain.cancelScheduledValues(t); m.bus.gain.setValueAtTime(Math.max(0.0001, m.bus.gain.value), t); m.bus.gain.exponentialRampToValueAtTime(0.0001, t + fade);
  m.voices.forEach((o) => o.stop(t + fade + 0.1));
  if (m.el) setTimeout(() => { m.el.pause(); m.el.removeAttribute('src'); m.el.load(); }, fade * 1000 + 150);
}

export function chime() { if (on() && ac()) bell(PENTA[2], ctx.currentTime, 0.05, 1.6); }

export function joy() {
  if (!on() || !ac()) return;
  const bus = ctx.createGain(); bus.gain.value = 1; space(bus);
  [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, k) => bell(f, ctx.currentTime + k * 0.12, 0.08, 2.2, bus));
}

// quiet while the app is in the background
document.addEventListener('visibilitychange', () => {
  if (!ctx) return;
  if (document.hidden) { music?.el?.pause(); ctx.suspend().catch(() => {}); }
  else if (music) { ctx.resume().catch(() => {}); music.el?.play().catch(() => {}); }
});

export const isOn = on;
export function toggle() {
  const next = !on(); setSound(next);
  if (next) startMusic(); else stopMusic(0.4);
  return next;
}
