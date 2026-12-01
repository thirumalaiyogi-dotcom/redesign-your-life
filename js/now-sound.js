// Sounds for NOW, made on the phone with Web Audio (no music files, nothing to download, no copyright):
//  - crack(): the wax seal breaking (crack + low thud + a bright shimmer for the flash)
//  - music: a slow, calm pad (soft chords) with gentle bell notes while the 21 lines play
//  - chime(): small bell on each new line; joy(): a happy arpeggio on the last line
// Follows the app's sound setting (Profile → Sounds); the speaker button in NOW turns it on/off.
import { soundOn, setSound } from './fx.js';

let ctx = null, master = null, music = null;
const on = () => soundOn();

function ac() {
  if (!ctx) {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
    ctx = new C();
    master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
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

export function crack() {
  if (!on() || !ac()) return;
  const t = ctx.currentTime + 0.45;            // in time with the seal splitting
  // crack: short bursts of filtered noise
  [0, 0.05, 0.11].forEach((dt, k) => {
    const n = noise(0.12), bp = ctx.createBiquadFilter(), g = ctx.createGain();
    bp.type = 'bandpass'; bp.frequency.value = 1800 + k * 900; bp.Q.value = 0.9;
    g.gain.setValueAtTime(0.0001, t + dt); g.gain.exponentialRampToValueAtTime(0.7 - k * 0.15, t + dt + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + dt + 0.1);
    n.connect(bp); bp.connect(g); g.connect(master); n.start(t + dt); n.stop(t + dt + 0.13);
  });
  // thud
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.5);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.8, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.8);
  // shimmer for the light
  const bus = ctx.createGain(); bus.gain.value = 1; space(bus);
  [1318.5, 1760, 2093, 2637].forEach((f, k) => bell(f, t + 0.12 + k * 0.07, 0.06, 2.2, bus));
}

// calm pad: four slow chords (C maj7 · A min7 · F maj7 · G sus) that keep turning, plus bell notes
const CHORDS = [[130.81, 196, 246.94, 329.63], [110, 164.81, 196, 261.63], [87.31, 174.61, 220, 329.63], [98, 146.83, 196, 293.66]];
const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];

export function startMusic() {
  if (music || !on() || !ac()) return;
  const bus = ctx.createGain(); bus.gain.setValueAtTime(0.0001, ctx.currentTime); bus.gain.exponentialRampToValueAtTime(0.55, ctx.currentTime + 3);
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.Q.value = 0.3;
  lp.connect(bus); space(bus);
  const voices = [0, 1, 2, 3].map((k) => {
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'triangle'; o2.type = 'sine'; o2.detune.value = 7;
    g.gain.value = k === 0 ? 0.09 : 0.05;
    o.connect(g); o2.connect(g); g.connect(lp); o.start(); o2.start();
    return { o, o2 };
  });
  let step = 0;
  const setChord = () => {
    const ch = CHORDS[step % CHORDS.length], t = ctx.currentTime;
    voices.forEach((v, k) => { v.o.frequency.setTargetAtTime(ch[k], t, 1.2); v.o2.frequency.setTargetAtTime(ch[k], t, 1.2); });
    step++;
  };
  setChord();
  const chordT = setInterval(setChord, 8000);
  const bellT = setInterval(() => { if (Math.random() < 0.7) bell(PENTA[Math.floor(Math.random() * PENTA.length)], ctx.currentTime, 0.035, 3, bus); }, 2300);
  music = { bus, voices, timers: [chordT, bellT] };
}

export function stopMusic(fade = 1.2) {
  if (!music) return;
  const m = music; music = null;
  m.timers.forEach(clearInterval);
  const t = ctx.currentTime;
  m.bus.gain.cancelScheduledValues(t); m.bus.gain.setValueAtTime(Math.max(0.0001, m.bus.gain.value), t); m.bus.gain.exponentialRampToValueAtTime(0.0001, t + fade);
  m.voices.forEach((v) => { v.o.stop(t + fade + 0.1); v.o2.stop(t + fade + 0.1); });
}

export function chime() { if (on() && ac()) bell(PENTA[2], ctx.currentTime, 0.05, 1.6); }

export function joy() {
  if (!on() || !ac()) return;
  const bus = ctx.createGain(); bus.gain.value = 1; space(bus);
  [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, k) => bell(f, ctx.currentTime + k * 0.12, 0.08, 2.2, bus));
}

// quiet while the app is in the background
document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend().catch(() => {}); else if (music) ctx.resume().catch(() => {}); });

export const isOn = on;
export function toggle() {
  const next = !on(); setSound(next);
  if (next) startMusic(); else stopMusic(0.4);
  return next;
}
