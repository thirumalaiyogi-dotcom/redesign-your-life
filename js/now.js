// NOW — The One & Only Secret (DEEPAK'S 21 lines). Not a habit tracker: no ticks, no points, not in the
// daily totals. Home and Track show a red wax seal first; tapping it breaks the seal and plays the 21 lines
// as full-screen stories. At the end the member presses "I was in the NOW today": +100 points once a day
// (only after watching at least a minute; the database checks it).
// Open / closed comes from the server (now_state): the coach opens the 'onlysecret' tracker per batch.
import { supabase, app } from './supabase.js';
import { icon, esc, toast } from './ui.js';
import { crack, startMusic, stopMusic, chime, joy, isOn, toggle, getVol, setVol } from './now-sound.js';

const LINES = [
  'Live the Moment. Focus on the Present',
  'Avoid Multitasking. Eat while you eat',
  'Who am I? Keep Asking',
  'Conscious Breathing - Long & Deep',
  'Be Aware of Surroundings - 5 Senses',
  'Observe Thoughts, Emotions & Feelings',
  'Stop Worrying about Past & Future',
  'Forgive like Jesus',
  'Accept people as they are',
  'Accept what has already happened',
  'Accept Reality as it is NOW!',
  'Silence, Peace, Love, Joy & Freedom',
  'Gratitude - Feel Grateful for what you already have',
  'What Next? Take Action NOW!',
  'Ask / Believe / Learn / Practice / Risk / Fail / Pain / Patience / Faith / Create / Solve',
  'Give 10X Value',
  'Play - Enjoy - Have Fun',
  'Abundance / Stop Searching / No Expectations',
  'சும்மா இரு / Surrender / Sacrifice',
  'Every Moment is a MIRACLE',
  'Be Happy Always'
];
const NO_PIC = new Set();                     // every line has its picture (add a number here to show a gold background instead)
const BREATHE = 4, MIRACLE = 20, LAST = LINES.length;
const pic = (n) => NO_PIC.has(n) ? '' : app(`assets/now/now-${String(n).padStart(2, '0')}.webp`);
const SEAL = () => app('assets/now/now-seal.webp');
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

let state = { open: false, done_today: false, days: 0 };

export async function loadNow() {
  const { data, error } = await supabase.rpc('now_state');
  if (error) {
    // older database without NOW yet: show nothing
    if (error.code === 'PGRST202' || /could not find the function|404/i.test(error.message || '')) return null;
    throw error;
  }
  state = data || state;
  return state;
}

export function nowCardHTML(s = state) {
  if (!s) return '';
  const sub = !s.open ? `${icon('lock')}Opens soon`
    : s.done_today ? `🙏 You were in the NOW today${s.days > 1 ? ` · ${s.days} days` : ''}`
    : `Tap the seal · 21 steps · 2 minutes${s.points ? ` · +${s.points} pts` : ''}`;
  return `<button type="button" class="now-card ${s.open ? '' : 'is-locked'} ${s.done_today ? 'is-done' : ''}" data-now aria-label="The One & Only Secret: NOW${s.open ? '' : ', opens soon'}">
    <span class="now-seal"><img src="${esc(SEAL())}" alt="" width="96" height="96"></span>
    <span class="now-txt"><small>The One & Only Secret</small><b>NOW</b><span>${sub}</span></span>
    <span class="now-go" aria-hidden="true">${icon(s.open ? 'chevron-right' : 'lock')}</span></button>`;
}

// put the card in root and make it work; refresh() redraws after "I was in the NOW"
export async function mountNow(root) {
  if (!root) return;
  const s = await loadNow().catch(() => null);
  if (!s) { root.innerHTML = ''; return; }
  root.innerHTML = nowCardHTML(s);
  if (!root.dataset.wired) {
    root.dataset.wired = '1';
    root.addEventListener('click', (e) => {
      if (!e.target.closest('[data-now]')) return;
      if (!state.open) return toast('NOW opens soon. DEEPAK sir will open it for you.', 'info');
      openNow(() => { root.innerHTML = nowCardHTML(state); });
    });
  }
}

// ---------- full-screen: break the seal, then 21 stories ----------
export function openNow(onClose) {
  const el = document.createElement('div');
  el.className = 'nw';
  supabase.rpc('now_open').then(() => {}, () => {});   // start of watching (points need at least a minute)
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'The One & Only Secret: NOW');
  // two tall doors with the seal across the middle; they swing open onto warm light
  el.innerHTML = `<div class="nw-door"><i class="nw-light"></i>
    <div class="nw-leaf l"></div><div class="nw-leaf r"></div><img class="nw-seal1" src="${esc(SEAL())}" alt=""></div>`;   // the seal stays whole
  document.body.appendChild(el);
  document.body.style.overflow = 'hidden';
  document.dispatchEvent(new CustomEvent('ryl:quiet', { detail: { who: 'now', on: true } }));   // background song waits
  crack();                                   // the doors opening (sound follows Profile → Sounds)
  startMusic();                              // must start inside the tap, or phones block it
  let i = 0, timer = 0, held = false, startAt = 0, dur = 0, left = 0, downAt = 0, swallow = false;
  const close = () => { clearTimeout(timer); stopMusic(); el.remove(); document.body.style.overflow = ''; document.removeEventListener('keydown', onKey); document.dispatchEvent(new CustomEvent('ryl:quiet', { detail: { who: 'now', on: false } })); onClose?.(); };
  const onKey = (e) => { if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') go(i + 1); else if (e.key === 'ArrowLeft') go(i - 1); };
  document.addEventListener('keydown', onKey);

  const slideMs = (n) => n === BREATHE ? 16000 : n === LAST ? 0 : Math.min(11000, 4500 + LINES[n - 1].length * 60);

  function story() {
    el.innerHTML = `<div class="nw-bars">${LINES.map(() => '<i><b></b></i>').join('')}</div>
      <button class="nw-x" type="button" aria-label="Close">${icon('x')}</button>
      <button class="nw-snd" type="button" aria-expanded="false" aria-label="Music volume">${spk()}</button>
      <div class="nw-vol" hidden><button type="button" class="nw-mute" aria-label="Music on or off">${isOn() ? '🔊' : '🔇'}</button>
        <input type="range" min="0" max="100" step="5" value="${Math.round(getVol() * 100)}" aria-label="Music volume"></div>
      <div class="nw-stage" aria-live="polite"></div>
      <button class="nw-nav prev" type="button" aria-label="Previous"></button><button class="nw-nav next" type="button" aria-label="Next"></button>`;
    el.querySelector('.nw-x').addEventListener('click', close);
    // volume: tap the speaker to open a slider (remembered on this phone); the small speaker turns music on/off
    const snd = el.querySelector('.nw-snd'), vol = el.querySelector('.nw-vol'), range = vol.querySelector('input'), mute = vol.querySelector('.nw-mute');
    let volT = 0;
    const redraw = () => { snd.textContent = spk(); mute.textContent = isOn() ? '🔊' : '🔇'; };
    const idle = () => { clearTimeout(volT); volT = setTimeout(() => { vol.hidden = true; snd.setAttribute('aria-expanded', 'false'); }, 4000); };
    snd.addEventListener('click', () => { vol.hidden = !vol.hidden; snd.setAttribute('aria-expanded', String(!vol.hidden)); if (!vol.hidden) idle(); });
    mute.addEventListener('click', () => { toggle(); redraw(); idle(); });
    range.addEventListener('input', () => { setVol(range.value / 100); if (range.value > 0 && !isOn()) toggle(); redraw(); idle(); });
    el.querySelector('.nw-nav.prev').addEventListener('click', () => go(i - 1));
    el.querySelector('.nw-nav.next').addEventListener('click', () => go(i + 1));
    // Hold to pause (Deepak 26 Dec: keeping a finger on it must stop it): the line and its bar stop where they are and
    // carry on from there when the finger lifts. A hold is not a tap, so it does not jump to the next line. Swipe = next/back.
    let x0 = null;
    el.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button:not(.nw-nav), .nw-vol')) return;
      x0 = e.clientX; held = true; downAt = Date.now(); el.classList.add('paused');
      left = dur ? Math.max(0, dur - (Date.now() - startAt)) : 0; clearTimeout(timer);
    });
    const release = (e, cancelled) => {
      if (!held) return; held = false; el.classList.remove('paused');
      const dx = cancelled || x0 == null ? 0 : e.clientX - x0; x0 = null;
      const long = Date.now() - downAt > 250;
      if (Math.abs(dx) > 50) { e.preventDefault(); swallow = true; go(i + (dx < 0 ? 1 : -1)); return; }
      if (long) swallow = true;                       // the click that follows a hold is not a "next"
      schedule(left || undefined);
    };
    el.addEventListener('pointerup', (e) => release(e, false));
    el.addEventListener('pointercancel', (e) => release(e, true));
    el.addEventListener('click', (e) => { if (swallow) { swallow = false; e.stopPropagation(); e.preventDefault(); } }, true);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    go(1);
  }

  function schedule(rest) {
    clearTimeout(timer);
    const ms = rest ?? slideMs(i);
    startAt = Date.now(); dur = ms;
    if (ms) timer = setTimeout(() => go(i + 1), ms);
  }

  function go(n) {
    if (n < 1) n = 1;
    if (n > LAST) return;
    const dir = n >= i ? 1 : -1;               // forward: new line slides in from the right
    i = n;
    const bars = [...el.querySelectorAll('.nw-bars i')];
    bars.forEach((b, k) => { b.className = k + 1 < n ? 'full' : ''; b.firstChild.style.animation = 'none'; });
    const cur = bars[n - 1]; void cur.offsetWidth;
    const ms = slideMs(n);
    if (ms) { cur.firstChild.style.animation = `nwBar ${ms}ms linear forwards`; } else cur.className = 'full';
    const src = pic(n);
    const stage = el.querySelector('.nw-stage');
    // the new line fades in over the old one (no black flash); the old one is removed after
    const node = document.createElement('div');
    node.className = `nw-slide ${src ? '' : 'no-pic'} ${n === MIRACLE ? 'miracle' : ''}`;
    node.innerHTML = `${src ? `<img src="${esc(src)}" alt="">` : `<span class="nw-glyph" aria-hidden="true">✦</span>`}
        ${n === BREATHE ? '<div class="nw-breathe" aria-hidden="true"><i></i><span>Breathe in</span></div>' : ''}
        <div class="nw-cap"><small>${String(n).padStart(2, '0')} / ${LAST}</small><h2>${esc(LINES[n - 1])}</h2>
          ${n === LAST ? `<div class="nw-end">${state.done_today && (state.got_points_today || !state.points)
            ? `<p class="nw-done">🙏 You were in the NOW today${state.days > 1 ? ` · ${state.days} days` : ''}</p><button class="btn btn-gold btn-block" type="button" data-close-now>Close</button>`
            : `<button class="btn btn-gold btn-block" type="button" data-mark-now>I was in the NOW today 🙏${state.points ? ` · +${state.points} pts` : ''}</button><button class="btn nw-ghost btn-block" type="button" data-close-now>Close</button>`}</div>`
            : '<p class="nw-hint">Tap to continue</p>'}</div>`;
    node.classList.add(dir > 0 ? 'from-r' : 'from-l');
    stage.appendChild(node);
    let shown = false;
    const show = () => {
      if (shown) return; shown = true;
      requestAnimationFrame(() => requestAnimationFrame(() => {
        node.classList.add('in');
        let o = node.previousElementSibling;            // older lines move back and darken (no two pictures mixing)
        while (o) { o.classList.add(dir > 0 ? 'out-l' : 'out-r'); o = o.previousElementSibling; }
      }));
      setTimeout(() => { while (node.isConnected && node.previousElementSibling) node.previousElementSibling.remove(); }, 650);   // only older lines
    };
    const img = node.querySelector('img');
    if (img && !img.complete && img.decode) { img.decode().then(show, show); setTimeout(show, 1500); } else show();
    if (n === BREATHE) breathe(node.querySelector('.nw-breathe span'));
    if (n === LAST) { confetti(node); wireEnd(node); joy(); } else if (n > 1) chime();
    const next = pic(n + 1); if (next) { const im = new Image(); im.src = next; }
    schedule(ms);
  }

  function breathe(label) {
    let inhale = true;
    const t = setInterval(() => { if (!label.isConnected) return clearInterval(t); inhale = !inhale; label.textContent = inhale ? 'Breathe in' : 'Breathe out'; }, 4000);
  }

  function wireEnd(stage) {
    stage.querySelector('[data-close-now]')?.addEventListener('click', close);
    const b = stage.querySelector('[data-mark-now]'); if (!b) return;
    b.addEventListener('click', async () => {
      b.disabled = true;
      const { data, error } = await supabase.rpc('mark_now');
      if (error) { b.disabled = false; toast(error.message || 'Could not save. Try again.', 'bad'); return; }
      state = data || state;
      if (data?.award === 'yes') toast(`+${data.points} points 🎉 Beautiful. See you in the NOW tomorrow 🙏`);
      else if (data?.award === 'too_fast') toast('Saved 🙏 Watch all 21 stories slowly, then tap again for the points.', 'info');
      else toast('Beautiful. See you in the NOW tomorrow 🙏');
      go(LAST);
    });
  }

  // break the seal, then start
  if (reduce()) story();
  else setTimeout(story, 1900);
}

function spk() { return !isOn() || getVol() === 0 ? '🔇' : getVol() < 0.4 ? '🔈' : '🔊'; }

function confetti(root) {
  if (!root || reduce()) return;
  const colors = ['#f2b01e', '#e8262b', '#ffffff', '#6fb83a', '#f2711c'];
  const box = document.createElement('div'); box.className = 'nw-confetti'; box.setAttribute('aria-hidden', 'true');
  box.innerHTML = Array.from({ length: 40 }, (_, k) => `<i style="left:${Math.random() * 100}%;background:${colors[k % colors.length]};animation-delay:${(Math.random() * 1.2).toFixed(2)}s;animation-duration:${(2.4 + Math.random() * 1.6).toFixed(2)}s;transform:rotate(${Math.round(Math.random() * 360)}deg)"></i>`).join('');
  root.appendChild(box);
}
