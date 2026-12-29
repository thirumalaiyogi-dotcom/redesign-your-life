// Public program registration page (apply.html, short link /secret).
// Shows the program's posters, then Name · City · WhatsApp · Email (and timing) → submit_event_registration().
// No account is made. Coaches see the list in Admin → Members → Program registrations and download Excel.
import { supabase, shareLink } from './supabase.js';
import { REVIEWS, UPCOMING, FORMS, AWARDS, MOMENTS } from './site-content.js';

// short links (vercel.json): /secret → apply.html (23-24 Dec, FREE for 25), /madurai → madurai.html (23-24 Dec form, own link preview)
const ALIAS = { hoe: 'hoe-0101', 'hoe.html': 'hoe-0101', secret: 'secret-2001f', madurai: 'secret-2312', '10x': 'camp-2201', '10x.html': 'camp-2201' };

const $ = (s, r = document) => r.querySelector(s);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

const qs = new URLSearchParams(location.search).get('e');
const last = location.pathname.split('/').filter(Boolean).pop() || '';
const key = (qs && FORMS[qs] ? qs : null) || ALIAS[qs] || ALIAS[last] || Object.keys(FORMS)[0];
const F = FORMS[key];
const link = shareLink(F.path || `apply.html?e=${key}`);

// wording: a program can turn the page into an enquiry form (HOE retreat, 25 Dec) with F.words
const W = { form: 'Registration form', go: 'Register now', busy: 'Registering…', done: 'Registered!', doneLine: '',
  ticker: '⚠️ Join the group to receive the Zoom link and all further updates.&nbsp;&nbsp;&nbsp;⚠️ The Zoom link is shared only in the WhatsApp group.&nbsp;&nbsp;&nbsp;',
  reopen: '✅ Registered · Join the WhatsApp group', gift: 'Share this masterclass with your friends &amp; family. Let them grow 10X too.', shareHead: 'Register here 👇', ...(F.words || {}) };

// the countdown box: only just above the form or the Register button (Deepak 26 Dec)
function cdBox(extra = '') {
  if (!F.countdown) return '';
  return `<div class="ap-cd${extra}" role="timer" aria-live="off"><p class="ap-cd-t">${esc(F.countdownLabel || 'Program starts in')}</p>
    <div class="ap-cd-g">${['Days', 'Hours', 'Minutes', 'Seconds'].map((l) => `<div><b data-cd="${l}">00</b><span>${l}</span></div>`).join('')}</div></div>`;
}

const root = $('#ap');
root.innerHTML = `
  <section class="ap-hero">
    ${F.headline ? `<p class="ap-headline">${F.headline}</p>` : ''}
    ${F.logo ? `<img class="ap-logo ap-zoom" src="${esc(F.logo)}" alt="${esc(F.title)} logo" fetchpriority="high">` : ''}
    <div class="ap-posters" id="posters" tabindex="0" aria-label="Posters, swipe to see more">
      ${F.posters.map((p, i) => `<img src="${esc(p)}" alt="${i ? '' : esc(F.title + ' poster')}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}>`).join('')}
    </div>
    ${F.posters.length > 1 ? `<div class="ap-dots" aria-hidden="true">${F.posters.map((_, i) => `<i${i ? '' : ' class="on"'}></i>`).join('')}</div>` : ''}
  </section>
  <section class="ap-card">
    <h1>${esc(F.title)}</h1>
    ${F.subtitle ? `<p class="ap-subt">${esc(F.subtitle)}</p>` : ''}
    ${F.headline ? '' : `<p class="ap-tag">${esc(F.tag)}</p>`}
    <ul class="ap-facts">${F.facts.map(([e, t]) => `<li><span aria-hidden="true">${e}</span><span>${t}</span></li>`).join('')}</ul>

    ${F.extra || ''}
    ${F.pay ? cdBox(' ap-cd-form') : ''}
    ${F.pay ? `<div class="ap-pay" id="ap-paybox">
      <a class="btn btn-block ap-paybtn" id="ap-pay" href="${esc(F.pay.url)}" target="_blank" rel="noopener"><span aria-hidden="true">👉</span> <span>${esc(F.pay.label)}</span></a>
      <p class="ap-small">🔒 ${esc(F.pay.note)}</p></div>` : ''}
    ${F.pay ? '' : (F.beforeTimer || '') + cdBox(' ap-cd-form') + (F.afterTimer || '')}
    <form class="form" id="ap-form" novalidate${F.pay ? ' hidden' : ''}>
      <h2>${W.form}</h2>
      <div id="notice" hidden></div>
      <div class="field"><label for="f-name">Name</label>
        <input id="f-name" autocomplete="name" maxlength="80" placeholder="Your full name" required><span class="err" aria-live="polite"></span></div>
      <div class="field"><label for="f-city">City</label>
        <input id="f-city" autocomplete="address-level2" maxlength="60" placeholder="e.g. Chennai" required><span class="err" aria-live="polite"></span></div>
      <div class="field"><label for="f-phone">WhatsApp Number</label>
        <input id="f-phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="16" placeholder="98765 43210" required><span class="err" aria-live="polite"></span></div>
      <div class="field"><label for="f-email">Email Id</label>
        <input id="f-email" type="email" inputmode="email" autocomplete="email" maxlength="254" placeholder="you@gmail.com" required><span class="err" aria-live="polite"></span></div>
      ${F.timings?.length > 1 ? `<fieldset class="field ap-time"><legend>Choose your timing</legend>
        ${F.timings.map((t, i) => `<label class="ap-opt"><input type="radio" name="f-time" value="${esc(t)}"${i ? '' : ' checked'}><span>${esc(t)}</span></label>`).join('')}
        <span class="err" aria-live="polite"></span></fieldset>` : ''}
      <button class="btn btn-gold btn-block ap-go" type="submit" id="ap-btn">${W.go}</button>
    </form>
    ${F.after ? `<p class="ap-after">${F.after}</p>` : ''}
    <section id="ap-done" class="ap-pop${F.doneGreen ? ' ap-green' : ''}" hidden role="dialog" aria-modal="true" aria-labelledby="ap-done-h">
     <div class="ap-pop-card ap-done">
      <button type="button" class="ap-pop-x" id="ap-pop-x" aria-label="Close">✕</button>
      <div class="ap-tick" id="ap-tick" aria-hidden="true">✓</div>
      <h2 tabindex="-1" id="ap-done-h" class="ap-big-h">${W.done}</h2>
      ${W.doneLine ? `<p class="ap-done-line">${W.doneLine}</p>` : ''}
      ${F.freeNote ? `<div class="ap-free-note"><s>${esc(F.freeNote.was)}</s> <b>FREE</b><span>${esc(F.freeNote.line)}</span></div>` : ''}
      ${F.pay ? `<p class="ap-sub" id="ap-done-sub" hidden>Not paid yet? <a href="${esc(F.pay.url)}" target="_blank" rel="noopener">Pay ₹99 now</a></p>` : ''}
      ${W.ticker ? `<div class="ap-ticker"><p><span>${W.ticker}</span><span aria-hidden="true">${W.ticker}</span></p></div>` : ''}
      <a class="btn btn-wa btn-block ap-join" id="ap-join" href="${esc(F.group)}" target="_blank" rel="noopener"><span class="ap-hand" aria-hidden="true">👉</span> <span>Join DEEPAK'S 10X Community Group</span></a>
      <p class="ap-auto" id="ap-auto" hidden>Opening WhatsApp in <b id="ap-count">5</b>… <button type="button" class="ap-stay" id="ap-stay">Stay here</button></p>
     </div>
    </section>
    <!-- after they joined the group and came back: the share pop-up (Deepak, 21 Dec) -->
    <section id="ap-gift" class="ap-pop" hidden role="dialog" aria-modal="true" aria-labelledby="ap-gift-h">
     <div class="ap-pop-card ap-done">
      <button type="button" class="ap-pop-x" id="ap-gift-x" aria-label="Close">✕</button>
      <div class="ap-gift-ic" aria-hidden="true">🎁</div>
      <h2 tabindex="-1" id="ap-gift-h" class="ap-big-h">Gift your friends!</h2>
      <p>${W.gift}</p>
      <a class="btn btn-gold btn-block" id="ap-share" target="_blank" rel="noopener">📲 Share link on WhatsApp</a>
     </div>
    </section>
    <button type="button" class="btn btn-wa btn-block ap-reopen" id="ap-reopen" hidden>${W.reopen}</button>
    <div class="ap-motto">${F.motto ? `<b>${esc(F.motto)}</b>` : ''}<span>${esc(F.blurb)}</span>
      <a href="${esc(F.stories.url)}" target="_blank" rel="noopener">${esc(F.stories.label)} →</a></div>
  </section>`;

// Posters drift slowly to the left all the time, like a film strip (Deepak 26 Dec, Mindvalley reference): the next
// poster peeks in from the right. A touch stops it so they can swipe and look; it moves on as soon as they let go.
// The set is drawn twice so the strip never runs out. Reduced-motion phones get the old one-by-one slide.
const strip = $('#posters'), dots = [...root.querySelectorAll('.ap-dots i')];
const N = F.posters.length;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const stepW = () => (strip.children[1] ? strip.children[1].offsetLeft - strip.children[0].offsetLeft : strip.clientWidth);
strip?.addEventListener('scroll', () => {
  const i = Math.round(strip.scrollLeft / stepW()) % N;
  dots.forEach((d, n) => d.classList.toggle('on', n === i));
}, { passive: true });

if (strip && N > 1 && !calm) {
  strip.classList.add('ap-marquee');
  strip.insertAdjacentHTML('beforeend', F.posters.map((p) => `<img src="${esc(p)}" alt="" aria-hidden="true" loading="lazy">`).join(''));
  strip.querySelectorAll('img').forEach((i) => { i.draggable = false; });
  const SPEED = 80;                      // px per second (Deepak 26 Dec: faster)
  let pos = 0, last = 0, holdUntil = 0, touching = false;
  const stop = () => { touching = true; holdUntil = Infinity; };
  const go = () => { touching = false; holdUntil = performance.now() + 300; };   // moves again right after the finger lifts
  strip.addEventListener('pointerdown', stop, { passive: true });
  strip.addEventListener('touchstart', stop, { passive: true });
  // a long press must hold it still: pointercancel (the browser taking over the touch) is not a "let go", only touchend is;
  // and no "Copy / Download / Share image" menu on a long press (Deepak 26 Dec)
  ['pointerup', 'touchend', 'touchcancel'].forEach((ev) => strip.addEventListener(ev, go, { passive: true }));
  strip.addEventListener('contextmenu', (e) => e.preventDefault());
  strip.addEventListener('wheel', () => { holdUntil = performance.now() + 1500; }, { passive: true });
  const frame = (t) => {
    const dt = last ? Math.min(t - last, 100) : 0; last = t;
    const setW = stepW() * N;
    if (!touching && t > holdUntil && document.visibilityState === 'visible' && setW > 0 && !document.querySelector('.ap-lb')) {
      if (Math.abs(strip.scrollLeft - pos) > 2) pos = strip.scrollLeft;   // they swiped: carry on from there
      pos += SPEED * dt / 1000;
      if (pos >= setW) pos -= setW;
      strip.scrollLeft = pos;
    } else if (strip.scrollLeft >= setW) { strip.scrollLeft -= setW; pos = strip.scrollLeft; }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
} else if (strip && N > 1) {
  let hold = 0;
  ['touchstart', 'pointerdown', 'wheel', 'keydown'].forEach((ev) => strip.addEventListener(ev, () => { hold = Date.now() + 8000; }, { passive: true }));
  setInterval(() => {
    if (Date.now() < hold || document.visibilityState !== 'visible') return;
    strip.scrollTo({ left: ((Math.round(strip.scrollLeft / stepW()) + 1) % N) * stepW(), behavior: 'auto' });
  }, 3500);
}

// tapping a poster opens it big (Deepak 26 Dec); the strip waits while it is open and moves on after ✕
// a floating "tap to see it big" hint over the strip (Deepak 28 Dec): a finger that taps with gold rings; it goes away
// once they have opened a poster on this visit
if (strip && N) {
  const tip = document.createElement('div');
  tip.className = 'ap-tapzoom'; tip.setAttribute('aria-hidden', 'true');
  tip.innerHTML = '<span class="tz-ring"></span><span class="tz-ring tz-r2"></span><span class="tz-f">👆</span><b>Tap to view full poster</b>';
  strip.after(tip);
  strip.addEventListener('click', () => tip.classList.add('tz-gone'));
}

const shareText = `*${F.title.toUpperCase()}*\n${F.tag}\n${F.facts.map(([e, t]) => `${e} ${t.replace(/<[^>]+>/g, '')}`).join('\n')}\n\n${W.shareHead}\n${link}`;
$('#ap-share').href = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

// Background song (F.song): phones play sound only after a tap, so it starts at the first touch on the page and
// loops. The round 🔊 button at the top right turns it off / on (remembered on this phone).
if (F.song) {
  const KEY = 'ryl.apsong.off';
  const isOff = () => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } };
  const setOff = (v) => { try { localStorage.setItem(KEY, v ? '1' : '0'); } catch { /* private mode */ } };
  const el = new Audio(F.song); el.loop = true; el.preload = 'auto'; el.volume = 0.6;
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'ap-song';
  const hint = document.createElement('span');
  hint.className = 'ap-song-hint'; hint.textContent = '🎵 Tap for music';
  const show = () => {
    const on = !el.paused; btn.textContent = on ? '🔊' : '🔇'; btn.setAttribute('aria-label', on ? 'Turn the song off' : 'Play the song');
    hint.hidden = on || isOff() || vidSeen;
  };
  el.addEventListener('play', show); el.addEventListener('pause', show);
  // a video on the page (Deepak's promo) has its own sound: the song waits while it plays and comes back after
  // (Deepak 23 Dec: no mixing at all) once the video has been started, the song stays off for this visit, even when the
  // video is paused or ends; only the 🔊 button brings it back
  let vidSeen = false;
  const play = (e) => { if (e?.target?.closest?.('.ap-song, video') || isOff() || vidSeen || !el.paused || document.hidden) return; el.play().catch(() => {}); };
  const quiet = (e) => { if (e.target.tagName === 'VIDEO') { vidSeen = true; el.pause(); document.querySelectorAll('video').forEach((v) => { if (v !== e.target) v.pause(); }); } };
  document.addEventListener('play', quiet, true); document.addEventListener('playing', quiet, true);
  btn.addEventListener('click', () => {
    if (el.paused) { setOff(false); document.querySelectorAll('video').forEach((v) => v.pause()); el.play().catch(() => {}); } else { setOff(true); el.pause(); }
  });
  document.body.append(btn, hint); show();
  hint.addEventListener('click', () => { setOff(false); el.play().catch(() => {}); });
  play();
  ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach((t) => addEventListener(t, play, true));
  document.addEventListener('visibilitychange', () => { if (document.hidden) el.pause(); else play(); });
}

function err(input, msg) {
  const f = input.closest('.field'); f.classList.toggle('invalid', !!msg);
  f.querySelector('.err').textContent = msg || ''; return !msg;
}
function notice(text) { const n = $('#notice'); n.hidden = false; n.className = 'notice bad'; n.textContent = text; }

$('#ap-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = $('#f-name'), city = $('#f-city'), phone = $('#f-phone'), email = $('#f-email');
  const digits = phone.value.replace(/[^0-9]/g, '');
  const ok = [
    err(name, name.value.trim().length < 2 ? 'Enter your name.' : ''),
    err(city, city.value.trim() ? '' : 'Enter your city.'),
    err(phone, digits.length < 10 || digits.length > 13 ? 'Enter your 10-digit WhatsApp number.' : ''),
    err(email, EMAIL_RE.test(email.value.trim()) ? '' : 'Enter a valid email.')
  ];
  if (!ok.every(Boolean)) { $('.field.invalid input')?.focus(); return; }
  const timing = $('input[name="f-time"]:checked')?.value || (F.timings?.length === 1 ? F.timings[0] : null);
  const btn = $('#ap-btn'), label = btn.textContent;
  btn.disabled = true; btn.textContent = W.busy;
  try {
    const { data, error } = await supabase.rpc('submit_event_registration', {
      p_event: key, p_name: name.value, p_city: city.value, p_phone: phone.value, p_email: email.value, p_timing: timing });
    if (error) {
      notice(/fetch|network|load failed/i.test(error.message || '') ? "Can't reach the server. Check your internet and try again." : (error.message || 'Something went wrong. Please try again.'));
      return;
    }
    $('#ap-form').hidden = true;
    $('#ap-done').hidden = false;                 // a pop-up over the page (Deepak, 21 Dec)
    document.body.classList.add('ap-locked');
    $('#ap-done h2').focus({ preventScroll: true });
    joinCountdown();
  } catch {
    notice("Can't reach the server. Check your internet and try again.");
  } finally { btn.disabled = false; btn.textContent = label; }
});

// Many people registered but never joined the WhatsApp group (Deepak, 21 Dec): after registering, the join button
// pulses and WhatsApp opens by itself after 5 seconds, unless they tap it first or choose "Stay here".
let joinTimer = 0;
// closing the pop-up shows the page again, with a small "you are registered" note where the form was
$('#ap-pop-x').addEventListener('click', () => {
  clearInterval(joinTimer); $('#ap-auto').hidden = true;
  $('#ap-done').hidden = true; document.body.classList.remove('ap-locked');
  $('#ap-reopen').hidden = false;
});
function joinCountdown() {
  const box = $('#ap-auto'), count = $('#ap-count'), join = $('#ap-join');
  let n = 5;
  const stop = () => { clearInterval(joinTimer); joinTimer = 0; box.hidden = true; };
  box.hidden = false; count.textContent = n;
  clearInterval(joinTimer);
  joinTimer = setInterval(() => {
    if (document.hidden) return stop();
    n -= 1; count.textContent = n;
    if (n <= 0) { stop(); joined(); location.href = join.href; }
  }, 1000);
  $('#ap-stay').onclick = stop;
  join.onclick = () => { stop(); joined(); };
}
document.addEventListener('click', (e) => { if (e.target.closest('#ap-reopen')) { $('#ap-done').hidden = false; document.body.classList.add('ap-locked'); $('#ap-reopen').hidden = true; } });
document.addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; if (!$('#ap-done').hidden) $('#ap-pop-x').click(); else if (!$('#ap-gift').hidden) $('#ap-gift-x').click(); });
// After the join button opened WhatsApp, coming back to this page shows the share pop-up.
// (sessionStorage: the auto-open leaves the page, and the browser may reload it on the way back.)
const GIFT = `ryl.apgift.${key}`;
const giftWaiting = () => { try { return sessionStorage.getItem(GIFT) === '1'; } catch { return false; } };
function showGift() {
  try { sessionStorage.removeItem(GIFT); } catch { /* ignore */ }
  clearInterval(joinTimer);
  $('#ap-done').hidden = true; $('#ap-reopen').hidden = false;
  $('#ap-form').hidden = true;
  $('#ap-gift').hidden = false; document.body.classList.add('ap-locked');
  $('#ap-gift h2').focus({ preventScroll: true });
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && giftWaiting()) showGift(); });
addEventListener('pageshow', () => { if (giftWaiting()) showGift(); });
$('#ap-gift-x').addEventListener('click', () => { $('#ap-gift').hidden = true; document.body.classList.remove('ap-locked'); });
// Pay mode (F.pay): Razorpay takes the details and the payment. Razorpay can send them back to /10x?paid=1
// ("REGISTERED!" + WhatsApp opens in 5 s). If they just come back to this tab, ask "Payment done?" with the join button.
// Form pages get the same sticky bar (Deepak 24 Dec): it scrolls to the form instead of opening a payment page.
if (F.sticky && !F.pay) {
  const bar = document.createElement('div');
  bar.className = 'ap-sticky'; bar.setAttribute('aria-hidden', 'true');
  bar.innerHTML = `<span class="ap-sticky-t">${esc(F.sticky.bar)}</span><a class="ap-sticky-b" href="#ap-form" tabindex="-1">${esc(F.sticky.label)}</a>`;
  bar.querySelector('a').addEventListener('click', (e) => {
    e.preventDefault(); const f = $('#ap-form'); f.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => f.querySelector('input')?.focus({ preventScroll: true }), 500);
  });
  document.body.append(bar); document.body.classList.add('ap-has-sticky');
  let formOn = false;
  new IntersectionObserver((es) => { formOn = es[0].isIntersecting; place(); }).observe($('#ap-form'));
  function place() {
    const vid = [...document.querySelectorAll('video')].some((v) => !v.paused && !v.ended);
    const pop = !$('#ap-done').hidden || !$('#ap-gift').hidden || $('#ap-form').hidden;
    const on = scrollY > innerHeight * 0.6 && !formOn && !pop && !vid;
    bar.classList.toggle('on', on); bar.setAttribute('aria-hidden', on ? 'false' : 'true');
    bar.querySelector('a').tabIndex = on ? 0 : -1;
  }
  addEventListener('scroll', place, { passive: true });
  ['play', 'pause', 'ended'].forEach((t) => document.addEventListener(t, place, true));
  new MutationObserver(place).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['hidden'] });
}

if (F.pay) {
  const PAY = `ryl.appay.${key}`;
  const sp = new URLSearchParams(location.search);
  const openDone = (paid) => {
    $('#ap-done-h').textContent = paid ? 'Registered!' : 'Payment done?';
    $('#ap-tick').textContent = paid ? '✓' : '?';             // Deepak 23 Dec: "?" while we don't know they paid
    $('#ap-done-sub').hidden = paid;
    $('#ap-done').hidden = false; document.body.classList.add('ap-locked');
    $('#ap-done h2').focus({ preventScroll: true });
    if (paid) joinCountdown();
  };
  const mark = () => { try { sessionStorage.setItem(PAY, '1'); } catch { /* ignore */ } };
  $('#ap-pay').addEventListener('click', mark);
  // Sticky Register bar (Deepak 23 Dec, like his reference page): not on arrival; it slides up from the bottom once they
  // have scrolled past the top, and hides again at the very top, while the big Register button is on screen, while a
  // pop-up is open and while a video plays (so it never covers what they are reading or watching).
  const bar = document.createElement('div');
  bar.className = 'ap-sticky'; bar.setAttribute('aria-hidden', 'true');
  bar.innerHTML = `<span class="ap-sticky-t">${esc(F.pay.bar || 'Early Bird Offer')}</span>
    <a class="ap-sticky-b" href="${esc(F.pay.url)}" target="_blank" rel="noopener" tabindex="-1">${esc(F.pay.short || F.pay.label)}</a>`;
  bar.querySelector('a').addEventListener('click', mark);
  document.body.append(bar); document.body.classList.add('ap-has-sticky');
  let payOnScreen = false;
  new IntersectionObserver((es) => { payOnScreen = es[0].isIntersecting; place(); }).observe($('#ap-paybox'));
  function place() {
    const vid = [...document.querySelectorAll('video')].some((v) => !v.paused && !v.ended);
    const pop = !$('#ap-done').hidden || !$('#ap-gift').hidden;
    const on = scrollY > innerHeight * 0.6 && !payOnScreen && !pop && !vid;
    bar.classList.toggle('on', on); bar.setAttribute('aria-hidden', on ? 'false' : 'true');
    bar.querySelector('a').tabIndex = on ? 0 : -1;
  }
  addEventListener('scroll', place, { passive: true });
  ['play', 'pause', 'ended'].forEach((t) => document.addEventListener(t, place, true));
  new MutationObserver(place).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['hidden'] });
  const back = () => {
    let w = false; try { w = sessionStorage.getItem(PAY) === '1'; } catch { /* ignore */ }
    if (!w || !$('#ap-done').hidden || !$('#ap-gift').hidden) return;
    try { sessionStorage.removeItem(PAY); } catch { /* ignore */ }
    openDone(false);
  };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) back(); });
  addEventListener('pageshow', back);
  if (sp.has('paid') || sp.has('razorpay_payment_id') || sp.has('payment_id')) {
    history.replaceState(null, '', location.pathname + (qs ? `?e=${encodeURIComponent(qs)}` : ''));
    openDone(true);
  }
}

function joined() {
  try { sessionStorage.setItem(GIFT, '1'); } catch { /* ignore */ }
  const join = $('#ap-join');
  join.classList.add('tapped');
  join.innerHTML = '<span>✅ WhatsApp opened. Tap <b>Join group</b> there</span>';
}

// Tap a poster / award photo to see it big, or a program video to watch it (Deepak 24 & 28 Dec). The phone's Back button closes
// it (and stops a playing video) instead of leaving the page: opening adds a history step that Back takes away.
let layerClose = null;
const openLayer = (fn) => { layerClose = fn; try { history.pushState({ apLayer: 1 }, ''); } catch { /* ignore */ } };
let vidStep = false;   // a video playing on the page itself also gets a Back step
window.addEventListener('popstate', () => {
  if (layerClose) { const f = layerClose; layerClose = null; f(true); return; }
  if (vidStep) {
    vidStep = false;
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    document.querySelectorAll('video').forEach((v) => v.pause());
  }
});
document.addEventListener('play', (e) => {
  const v = e.target;
  if (v.tagName !== 'VIDEO' || v.closest('.ap-lb') || vidStep || layerClose) return;
  vidStep = true; try { history.pushState({ apVid: 1 }, ''); } catch { /* ignore */ }
}, true);
document.addEventListener('pause', (e) => {
  const v = e.target;
  if (v.tagName !== 'VIDEO' || v.closest('.ap-lb') || !vidStep || document.fullscreenElement) return;
  if ([...document.querySelectorAll('video')].some((x) => !x.paused)) return;
  vidStep = false; if (history.state?.apVid) history.back();
}, true);

// Story-style viewer (Deepak 28 Dec): inside a big picture / video, swipe or tap ‹ › to go to the next / previous one of the
// same row (posters, award photos, program videos), "3 / 10" with Instagram-like bars on top, and a video that ends
// moves on to the next by itself. A picture on its own (logo, promise photo) opens alone.
const groupOf = (t) => {
  const uniq = (list) => [...new Map(list.map((x) => [x.src, x])).values()];
  if (t.closest('#posters')) return uniq(F.posters.map((p) => ({ src: p })));
  if (t.closest('.ap-mvs')) return MOMENTS.map((m) => ({ src: `assets/events/${m}.mp4`, video: true, poster: `assets/events/${m}.webp` }));
  if (t.closest('.ap-aw')) return AWARDS.map((a) => ({ src: `assets/events/${a}.webp` }));
  return [{ src: t.currentSrc || t.src, alt: t.alt }];
};
const same = (a, b) => { try { return new URL(a, location.href).pathname === new URL(b, location.href).pathname; } catch { return a === b; } };
document.addEventListener('click', (e) => {
  const t = e.target.closest?.('[data-video], img.ap-zoom, .ap-photos img, #posters img'); if (!t) return;
  const items = groupOf(t);
  const want = t.dataset.video || t.currentSrc || t.src;
  let i = Math.max(0, items.findIndex((x) => same(x.src, want)));
  const many = items.length > 1;
  const box = document.createElement('div');
  box.className = 'ap-lb ap-st'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
  box.innerHTML = `${many ? `<div class="ap-st-bars" aria-hidden="true">${items.map(() => '<i><b></b></i>').join('')}</div><p class="ap-st-n" aria-live="polite"></p>` : ''}
    <button type="button" class="ap-lb-x" aria-label="Close">✕</button>
    <div class="ap-st-stage"></div>
    ${many ? '<button type="button" class="ap-st-go ap-st-prev" aria-label="Previous">‹</button><button type="button" class="ap-st-go ap-st-next" aria-label="Next">›</button>' : ''}`;
  const stage = box.querySelector('.ap-st-stage');
  const show = (n) => {
    i = (n + items.length) % items.length;
    const it = items[i];
    stage.querySelector('video')?.pause();
    if (it.video) {
      stage.innerHTML = '<video controls autoplay playsinline preload="auto"></video>';
      const v = stage.querySelector('video'); v.poster = it.poster || ''; v.src = it.src;
      v.addEventListener('ended', () => { if (many) show(i + 1); });
      v.addEventListener('timeupdate', () => { const f = box.querySelectorAll('.ap-st-bars b')[i]; if (f && v.duration) f.style.width = `${(v.currentTime / v.duration) * 100}%`; });
    } else {
      stage.innerHTML = '<img alt="">'; const im = stage.querySelector('img'); im.src = it.src; im.alt = it.alt || '';
    }
    box.setAttribute('aria-label', it.video ? `Video ${i + 1} of ${items.length}` : `Picture ${i + 1} of ${items.length}`);
    if (many) {
      box.querySelector('.ap-st-n').textContent = `${i + 1} / ${items.length}`;
      box.querySelectorAll('.ap-st-bars b').forEach((b, k) => { b.style.width = k < i ? '100%' : k === i && !it.video ? '100%' : '0'; });
      const nx = items[(i + 1) % items.length]; if (!nx.video) { const pre = new Image(); pre.src = nx.src; }
    }
  };
  const close = (fromBack) => {
    stage.querySelector('video')?.pause();
    box.remove(); document.body.classList.remove('ap-locked'); document.removeEventListener('keydown', keys); t.focus?.();
    if (!fromBack && layerClose) { layerClose = null; history.back(); }
  };
  const keys = (k) => { if (k.key === 'Escape') close(); else if (many && k.key === 'ArrowRight') show(i + 1); else if (many && k.key === 'ArrowLeft') show(i - 1); };
  box.addEventListener('click', (k) => {
    if (k.target.closest('.ap-lb-x') || k.target === box) return close();
    if (k.target.closest('.ap-st-next')) return show(i + 1);
    if (k.target.closest('.ap-st-prev')) return show(i - 1);
  });
  // swipe left / right (not on the video's own control bar at the bottom)
  let sx = null, sy = 0;
  box.addEventListener('touchstart', (k) => {
    const p = k.touches[0]; const v = stage.querySelector('video');
    const r = v?.getBoundingClientRect(); sx = (r && p.clientY > r.bottom - 64 && p.clientY < r.bottom) ? null : p.clientX; sy = p.clientY;
  }, { passive: true });
  box.addEventListener('touchend', (k) => {
    if (sx == null || !many) return; const p = k.changedTouches[0]; const dx = p.clientX - sx, dy = p.clientY - sy; sx = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) show(dx < 0 ? i + 1 : i - 1);
  }, { passive: true });
  document.addEventListener('keydown', keys);
  document.querySelectorAll('video').forEach((v) => { if (!box.contains(v)) v.pause(); });
  document.body.append(box); document.body.classList.add('ap-locked');
  show(i); box.querySelector('.ap-lb-x').focus();
  openLayer(close);
});

// Countdown to the program (Deepak 25 Dec, like the TiE page): days / hours / minutes / seconds, ticking every second.
if (F.countdown) {
  const at = new Date(F.countdown).getTime(), boxes = [...document.querySelectorAll('.ap-cd')];
  const tick = () => {
    const s = Math.max(0, Math.floor((at - Date.now()) / 1000));
    if (s <= 0) { boxes.forEach((b) => { b.innerHTML = '<p class="ap-cd-t ap-cd-live">🔴 The program has started. Join now!</p>'; }); return false; }
    const v = { Days: Math.floor(s / 86400), Hours: Math.floor(s / 3600) % 24, Minutes: Math.floor(s / 60) % 60, Seconds: s % 60 };
    for (const b of boxes) for (const [k, n] of Object.entries(v)) { const el = b.querySelector(`[data-cd="${k}"]`); if (el) el.textContent = String(n).padStart(2, '0'); }
    return true;
  };
  if (tick()) { const id = setInterval(() => { if (!tick()) clearInterval(id); }, 1000); }
}

// Reviews (Deepak 26 Dec, cleaner): a small stack of round member photos next to "4.8 ★★★★⯪ · 8,872+" (last star 80% filled), then ONE card
// at a time that holds that member's round photo, name, stars and words together (so it's clear who said what).
// The cards drift to the left all the time; swipe to look, a finger on them holds them.
for (const box of document.querySelectorAll('[data-reviews]')) {
  const N = REVIEWS.length;
  box.innerHTML = `<h2>WHAT OUR MENTEES SAY</h2>
    <div class="ap-rv-head"><div class="ap-rv-stack" aria-hidden="true">${REVIEWS.map((r) => `<img src="assets/events/${esc(r.img)}.webp" alt="" loading="lazy" width="240" height="320">`).join('')}</div>
      <p><span class="ap-rate" aria-label="Rated 4.8 out of 5"><b>4.8</b><i>★</i><i>★</i><i>★</i><i>★</i><i class="ap-part">★</i></span><span class="ap-rv-n">8,872+ Success Stories</span></p></div>
    <div class="ap-rv-track" role="region" aria-roledescription="carousel" aria-label="Member reviews">${REVIEWS.map((r, i) => `<figure class="ap-rv-card" aria-label="${i + 1} of ${N}">
      <figcaption><img src="assets/events/${esc(r.img)}.webp" alt="" loading="lazy" width="240" height="320"><span><b>${esc(r.name)}</b><i aria-hidden="true">★★★★★</i><small>10X Life Mentee</small></span></figcaption>
      <blockquote><span class="ap-rv-q" aria-hidden="true">“</span>${esc(r.text)}</blockquote>
    </figure>`).join('')}</div>
    <div class="ap-rv-dots" aria-hidden="true">${REVIEWS.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>`;
  // the cards drift to the left for ever, like the posters (Deepak 26 Dec); a finger on them holds them
  const track = box.querySelector('.ap-rv-track');
  track.classList.add('ap-rv-drift'); box.querySelector('.ap-rv-dots')?.remove();
  driftRow(track, N, 45);
  // award photos under the reviews (Deepak 28 Dec): mentees receiving their cup / Buddha from Deepak, cups first; a quick
  // strip, two at a time like his reference, tap one to see it big
  if (AWARDS.length) {
    box.insertAdjacentHTML('beforeend', `<div class="ap-aw" role="region" aria-label="Mentees receiving awards from Deepak">${AWARDS.map((a) =>
      `<img class="ap-zoom" src="assets/events/${esc(a)}.webp" alt="Mentee receiving an award from Deepak" loading="lazy" width="480" height="640" draggable="false">`).join('')}</div>`);
    const aw = box.querySelector('.ap-aw');
    aw.addEventListener('contextmenu', (e) => e.preventDefault());
    driftRow(aw, AWARDS.length, 95);
  }
  // program videos (Deepak 28 Dec): the same quick strip; tap one to watch it big
  if (MOMENTS.length) {
    // it sits right above the timer, between the Secret video and the countdown (Deepak 28 Dec)
    const cd = document.querySelector('.ap-cd-form');
    let at = cd; while (at?.previousElementSibling?.matches('.ap-gift-box, .ap-lucky')) at = at.previousElementSibling;   // keep the gift box / lucky-draw poster next to the timer
    (at || box).insertAdjacentHTML(at ? 'beforebegin' : 'beforeend', `<div class="ap-mv-sec"><p class="ap-mv-h">▶ Program moments · <span>tap to watch</span></p>
      <div class="ap-aw ap-mvs" role="region" aria-label="Program videos">${MOMENTS.map((m, i) =>
      `<button type="button" class="ap-mv" data-video="assets/events/${esc(m)}.mp4" aria-label="Play program video ${i + 1}"><img src="assets/events/${esc(m)}.webp" alt="" loading="lazy" width="480" height="640" draggable="false"><span class="ap-mv-p" aria-hidden="true"></span></button>`).join('')}</div></div>`);
    const mv = document.querySelector('.ap-mvs');
    mv.addEventListener('contextmenu', (e) => e.preventDefault());
    driftRow(mv, MOMENTS.length, 95);
  }
}

// A row that drifts slowly to the left for ever (reviews faces): its n items are drawn twice so it never runs out;
// a touch stops it, it moves on as soon as they let go. Reduced-motion phones just get a swipeable row.
function driftRow(row, n, speed) {
  if (!row || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  [...row.children].slice(0, n).forEach((c) => { const d = c.cloneNode(true); d.setAttribute('aria-hidden', 'true'); d.tabIndex = -1; row.append(d); });
  let pos = 0, last = 0, holdUntil = 0, touching = false;
  row.addEventListener('pointerdown', () => { touching = true; }, { passive: true });
  row.addEventListener('touchstart', () => { touching = true; }, { passive: true });
  ['pointerup', 'touchend', 'touchcancel'].forEach((ev) => row.addEventListener(ev, () => { touching = false; holdUntil = performance.now() + 300; }, { passive: true }));
  row.addEventListener('contextmenu', (e) => e.preventDefault());
  const frame = (t) => {
    const dt = last ? Math.min(t - last, 100) : 0; last = t;
    const setW = row.children[n] ? row.children[n].offsetLeft - row.children[0].offsetLeft : 0;
    if (!touching && t > holdUntil && document.visibilityState === 'visible' && setW > 0 && !document.querySelector('.ap-lb')) {
      if (Math.abs(row.scrollLeft - pos) > 2) pos = row.scrollLeft;
      pos += speed * dt / 1000; if (pos >= setW) pos -= setW;
      row.scrollLeft = pos;
    } else if (setW > 0 && row.scrollLeft >= setW) { row.scrollLeft -= setW; pos = row.scrollLeft; }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

// Every bullet point gets an icon that fits its words (Deepak 26 Dec, like the posters: brain, growth, lotus…).
const ICONS = [
  [/mind mastery|scientific mind/i, '🧠'], [/10x growth|growth/i, '📈'], [/manifestation tools|manifest/i, '🎯'],
  [/stop overthinking|goodbye to stress|stress/i, '🪷'], [/millionaire/i, '💰'], [/peak performance/i, '🚀'],
  [/law of attraction/i, '🧲'], [/billionaire|money psychology/i, '💎'], [/profit first/i, '💵'],
  [/eft tapping mindset|certified/i, '🎓'], [/eft|tapping/i, '✋'], [/zen|meditation|pranayama|yoga/i, '🧘'],
  [/first 10x life coach|life coach/i, '🏆'], [/marketing manager|tata|fiat/i, '💼'], [/celebration|music|dance/i, '🎉'],
  [/trekking|sightseeing/i, '🥾'], [/buffet|feast/i, '🍽️'], [/detox|rejuvenat/i, '🌿'], [/reset|recharge|happiness/i, '🔋'],
  [/wealth/i, '💰'], [/energy/i, '⚡']
];
for (const li of document.querySelectorAll('.ap-why li, .ap-mentor li')) {
  const t = li.textContent; const hit = ICONS.find(([re]) => re.test(t));
  li.dataset.ic = hit ? hit[1] : '✅';
  li.parentElement.classList.add('ap-ic-list');
}

// Other upcoming programs: cards that open the other program pages, placed just above DEEPAK'S PROMISE.
{
  const others = UPCOMING.filter((u) => u.key !== key);
  const promise = document.querySelector('.ap-mentor .ap-promise-img, .ap-mentor .ap-promise') || document.querySelector('.ap-promise-img, .ap-promise');   // 28 Dec: the promise is a photo now
  if (others.length && promise) {
    const sec = document.createElement('div');
    sec.className = 'ap-up';
    sec.innerHTML = `<h3>OTHER UPCOMING PROGRAMS</h3>${others.map((u) => `<a class="ap-up-c" href="${esc(shareLink(u.path))}">
      <img src="${esc(u.img)}" alt="" loading="lazy" width="900" height="1350"><span><b>${esc(u.title)}</b><small>${esc(u.sub)}</small><em>View details →</em></span></a>`).join('')}`;
    promise.before(sec);
  }
}
