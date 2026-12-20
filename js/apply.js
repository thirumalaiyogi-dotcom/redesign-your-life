// Public program registration page (apply.html, short link /secret).
// Shows the program's posters, then Name · City · WhatsApp · Email (and timing) → submit_event_registration().
// No account is made. Coaches see the list in Admin → Members → Program registrations and download Excel.
import { supabase, shareLink } from './supabase.js';
import { FORMS } from './site-content.js';

// short links (vercel.json): /secret → apply.html (23-24 Dec, FREE for 25), /madurai → madurai.html (23-24 Dec form, own link preview)
const ALIAS = { secret: 'secret-2312f', madurai: 'secret-2312' };

const $ = (s, r = document) => r.querySelector(s);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

const qs = new URLSearchParams(location.search).get('e');
const last = location.pathname.split('/').filter(Boolean).pop() || '';
const key = (qs && FORMS[qs] ? qs : null) || ALIAS[qs] || ALIAS[last] || Object.keys(FORMS)[0];
const F = FORMS[key];
const link = shareLink(F.path || `apply.html?e=${key}`);

const root = $('#ap');
root.innerHTML = `
  <section class="ap-hero">
    <div class="ap-posters" id="posters" tabindex="0" aria-label="Posters, swipe to see more">
      ${F.posters.map((p, i) => `<img src="${esc(p)}" alt="${i ? '' : esc(F.title + ' poster')}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}>`).join('')}
    </div>
    ${F.posters.length > 1 ? `<div class="ap-dots" aria-hidden="true">${F.posters.map((_, i) => `<i${i ? '' : ' class="on"'}></i>`).join('')}</div>` : ''}
  </section>
  <section class="ap-card">
    <h1>${esc(F.title)}</h1>
    <p class="ap-tag">${esc(F.tag)}</p>
    <ul class="ap-facts">${F.facts.map(([e, t]) => `<li><span aria-hidden="true">${e}</span><span>${t}</span></li>`).join('')}</ul>
    ${F.extra || ''}
    <form class="form" id="ap-form" novalidate>
      <h2>Registration form</h2>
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
      <button class="btn btn-gold btn-block ap-go" type="submit" id="ap-btn">Register now</button>
    </form>
    <section id="ap-done" class="ap-done" hidden>
      <div class="ap-tick" aria-hidden="true">✓</div>
      <h2 tabindex="-1">You are registered! 🙏</h2>
      <p id="ap-done-msg"></p>
      <a class="btn btn-wa btn-block" href="${esc(F.group)}" target="_blank" rel="noopener">Join DEEPAK'S 10X Community Group</a>
      <p class="ap-small">Join the group to receive the Zoom link and all further updates.</p>
      ${F.after ? `<p class="ap-after">${F.after}</p>` : ''}
      <a class="btn btn-ghost btn-block" id="ap-share" target="_blank" rel="noopener">Invite your friends</a>
    </section>
    <div class="ap-motto"><b>${esc(F.motto)}</b><span>${esc(F.blurb)}</span>
      <a href="${esc(F.stories.url)}" target="_blank" rel="noopener">${esc(F.stories.label)} →</a></div>
  </section>`;

// poster dots follow the swipe
const strip = $('#posters'), dots = [...root.querySelectorAll('.ap-dots i')];
strip?.addEventListener('scroll', () => {
  const step = strip.children[1] ? strip.children[1].offsetLeft - strip.children[0].offsetLeft : strip.clientWidth;
  const i = Math.round(strip.scrollLeft / step);
  dots.forEach((d, n) => d.classList.toggle('on', n === i));
}, { passive: true });

// posters slide by themselves every 3.5 s and go back to the first after the last;
// a touch stops it for 8 s so people can look at one poster
if (strip && F.posters.length > 1) {
  let hold = 0;
  const pause = () => { hold = Date.now() + 8000; };
  ['touchstart', 'pointerdown', 'wheel', 'keydown'].forEach((ev) => strip.addEventListener(ev, pause, { passive: true }));
  const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  setInterval(() => {
    if (Date.now() < hold || document.visibilityState !== 'visible') return;
    const step = strip.children[1].offsetLeft - strip.children[0].offsetLeft;
    const next = (Math.round(strip.scrollLeft / step) + 1) % F.posters.length;
    strip.scrollTo({ left: next * step, behavior: smooth ? 'smooth' : 'auto' });
  }, 3500);
}

// tapping a poster takes people straight to the form, with the Name box ready to type
strip?.addEventListener('click', () => {
  const form = $('#ap-form'); if (!form || form.hidden) return;
  form.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  setTimeout(() => $('#f-name')?.focus({ preventScroll: true }), 450);
});

const shareText = `*${F.title.toUpperCase()}*\n${F.tag}\n${F.facts.map(([e, t]) => `${e} ${t.replace(/<[^>]+>/g, '')}`).join('\n')}\n\nRegister here 👇\n${link}`;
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
  const show = () => { const on = !el.paused; btn.textContent = on ? '🔊' : '🔇'; btn.setAttribute('aria-label', on ? 'Turn the song off' : 'Play the song'); };
  el.addEventListener('play', show); el.addEventListener('pause', show);
  const play = (e) => { if (e?.target?.closest?.('.ap-song') || isOff() || !el.paused || document.hidden) return; el.play().catch(() => {}); };
  btn.addEventListener('click', () => { if (el.paused) { setOff(false); el.play().catch(() => {}); } else { setOff(true); el.pause(); } });
  document.body.appendChild(btn); show();
  play();
  ['pointerdown', 'touchend', 'keydown'].forEach((t) => addEventListener(t, play, true));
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
  btn.disabled = true; btn.textContent = 'Registering…';
  try {
    const { data, error } = await supabase.rpc('submit_event_registration', {
      p_event: key, p_name: name.value, p_city: city.value, p_phone: phone.value, p_email: email.value, p_timing: timing });
    if (error) {
      notice(/fetch|network|load failed/i.test(error.message || '') ? "Can't reach the server. Check your internet and try again." : (error.message || 'Something went wrong. Please try again.'));
      return;
    }
    $('#ap-form').hidden = true;
    $('#ap-done-msg').textContent = (data === 'updated' ? 'Your details were updated. ' : '') +
      `See you on Zoom, ${name.value.trim().split(' ')[0]}!${timing ? ` Your timing: ${timing}.` : ''}`;
    $('#ap-done').hidden = false; $('#ap-done h2').focus();
  } catch {
    notice("Can't reach the server. Check your internet and try again.");
  } finally { btn.disabled = false; btn.textContent = label; }
});
