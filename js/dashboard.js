// Member Home Dashboard (Redesign 2.0) and Profile page.
// Every number on the dashboard comes from the database:
//   get_my_dashboard()  — points, rank, streak, today's totals, weekly %, trackers, badges
//   get_my_streaks()    — current + longest streak (read-only, own rows)
//   activities / tracker_categories / daily_checkins / notifications — own rows via RLS
// Ticking goes only through mark_activity() (today only, server-side points), exactly like the tracker page.
import { supabase, app, activityImageUrl } from './supabase.js';
import { requireRole, signOut, updatePassword, friendlyError, ROLE_LABEL, clearProfileCache } from './auth.js';
import { isOfflineError, keepTick, forgetTick, pendingFor, autoSend } from './offline.js';
import { coverSrc, posterSrc, posterTitle } from './covers.js';
import { loadEnergy, energyRowHTML, trackerHref, animateNeedles } from './energy.js';
import { quotesHTML, startQuotes } from './quotes.js';
import { eventsHTML, wireEvents, popupOnOpen } from './events.js';
import { mountNow } from './now.js';
import { fmtTime } from './usage.js';
import { renderSetup, wireSetup, notifyHelp } from './setup.js';
import { $, $$, icon, esc, toast, withBusy, setFieldError, wirePasswordToggles, memberNav,
         firstName, formatDate, formatToday, formatNumber, PHONE_RE, validatePassword,
         ringHTML, animateIn as animateRings, setRing, avatarHTML, memberTopbar } from './ui.js';
import { getThemePref, setThemePref } from './theme.js';
import { getLang, setLang } from './i18n.js';
import { avatarBlob, cropAvatar, fileName } from './media.js';
import { tickFx, notDonePts, soundOn, setSound } from './fx.js';
import { bgOff, setBgOff, bgAvailable } from './bgsong.js';
import { pushState, enablePush, disablePush, syncPush, pushSheet } from './push.js';
import { LANDING_PAGE, COACH, WORKSHOP, waLink, workshopState, workshopDate } from './site-content.js';

const page = document.body.dataset.page;
const TRACKER_COLOR = { wealth: 'var(--t-wealth)', conscious: 'var(--t-conscious)', karma: 'var(--t-karma)', champion: 'var(--t-champion)', couple: 'var(--t-couple)', mugilan: 'var(--t-mugilan)' };
const TRACKER_ICON = { wealth: 'gem', conscious: 'brain', karma: 'hand-heart', champion: 'target', couple: 'heart-handshake', mugilan: 'rocket' };
const STREAK_BADGES = [['streak_7', 7], ['consistency_30', 30], ['transformation_60', 60], ['champion_90', 90]];
const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const COLLAPSED = 6;
const PREF_KEY = 'ryl.dash.tracker';

const addDays = (iso, n) => { const d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const mondayOf = (iso) => addDays(iso, -((new Date(iso + 'T00:00:00Z').getUTCDay() + 6) % 7));
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* ignore */ } } };

function errorPanel(target, err, retry, title = "Couldn't load your data") {
  target.innerHTML = `<div class="panel empty-state"><span class="ic">${icon('alert-triangle')}</span>
    <b>${esc(title)}</b><span>${esc(friendlyError(err))}</span>
    <button class="btn btn-ghost btn-sm" data-retry>${icon('rotate-ccw')}Try again</button></div>`;
  $('[data-retry]', target).addEventListener('click', retry);
}

// =====================================================================
// DASHBOARD
// =====================================================================
const S = {
  profile: null, user: null, d: null, streaks: null, today: null,
  cats: [], acts: [], rows: new Map(), week: new Map(), unread: 0,
  tracker: null, expanded: false, busy: new Set(), lastTap: new Map()
};

function greeting() {
  const h = new Date().getHours();
  if (h >= 5 && h < 12) return 'Good morning';
  if (h >= 12 && h < 17) return 'Good afternoon';
  if (h >= 17 && h < 20) return 'Good evening';
  return 'Good night';     // 8 PM – 5 AM: how people here greet at night
}
function greetingLine() {
  const h = new Date().getHours();
  return h >= 20 || h < 5 ? "Finish today's habits and journal before you sleep." : "Let's make today count.";
}
function message(pct, done) {
  if (!done) return "A fresh start. Tick your first habit and the day begins.";
  if (pct >= 100) return 'Every habit done today. Champion work!';
  if (pct >= 75) return 'Almost there. Finish strong today.';
  if (pct >= 50) return "More than halfway. Keep going, you're on a roll.";
  if (pct >= 25) return "Keep going! You're building a better version of yourself.";
  return 'Good start. Small habits add up to a big transformation.';
}

function header() {
  const bell = `<button class="iconbtn" id="bell-btn" type="button" aria-label="Notifications" aria-haspopup="dialog">${icon('bell')}<span class="count" id="bell-count" hidden></span></button>`;
  $('#top').innerHTML = memberTopbar(S.profile, S.user.email, bell);
  $('#bell-btn').addEventListener('click', openNotifications);
}

function skeleton() {
  $('#main').innerHTML = `
    <div class="hello"><span class="date">${esc(formatToday())}</span><h1>${esc(greeting())}, ${esc(firstName(S.profile.full_name, S.user.email))}</h1></div>
    <div class="dash" aria-busy="true"><div class="dash-col">
      <div class="skeleton" style="height:236px;border-radius:var(--r-xl)"></div>
      <div class="tk-rail">${'<div class="skeleton" style="height:250px;flex:0 0 150px"></div>'.repeat(3)}</div>
      <div class="skeleton" style="height:320px"></div></div>
      <div class="dash-col dash-side"><div class="skeleton" style="height:260px"></div><div class="skeleton" style="height:200px"></div></div></div>`;
}

// ---------- derived numbers (own rows only; points always come from the server) ----------
function todayState(a) {
  const r = S.rows.get(a.id);
  if (!r) return 'none';
  if (r.voided_at) return 'locked';
  return r.status === 'done' ? 'done' : 'miss';
}
function trackerStats(cat) {
  const list = S.acts.filter((a) => a.category_id === cat.id);
  let done = 0, miss = 0;
  for (const a of list) { const st = todayState(a); if (st === 'done') done++; else if (st === 'miss') miss++; }
  return { total: list.length, done, miss, left: list.length - done - miss };
}

// ---------- sections ----------
function heroHTML() {
  const d = S.d, total = d.total_activities || 0, done = d.done_today || 0;
  const pct = total ? Math.round(100 * done / total) : 0;
  const grad = `<defs><linearGradient id="heroGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F1D597"/><stop offset="1" stop-color="#83C5A2"/></linearGradient></defs>`;
  const mv = d.rank_movement || 0;
  const rank = d.rank ? `#${d.rank}${mv > 0 ? ` <span style="font-size:.6em;color:#8FE0B5">▲${mv}</span>` : mv < 0 ? ` <span style="font-size:.6em;color:#F5A3A3">▼${-mv}</span>` : ''}` : '–';
  return `<section class="hero-card" id="hero" aria-label="Today's progress">
    <div class="hero-main">
      ${ringHTML(pct, { size: 128, stroke: 12, gradient: grad, mid: `<div><b id="hero-pct">${pct}%</b><small>Today</small></div>` })}
      <div class="hero-txt"><span class="eyebrow">Today's progress</span>
        <h2 id="hero-count">${total ? `${done} of ${total} activities completed` : 'Your trackers open soon'}</h2>
        <p id="hero-msg">${esc(message(pct, done))}</p></div>
    </div>
    <div class="hero-stats">
      <div class="hs pts"><small>${icon('coins')}Today</small><b id="hero-pts">+${formatNumber(d.today_points)}</b></div>
      <div class="hs streak"><small>${icon('flame')}Streak</small><b id="hero-streak">${d.streak} ${d.streak === 1 ? 'day' : 'days'}</b></div>
      <div class="hs"><small>${icon('trophy')}Rank</small><b id="hero-rank">${rank}</b></div>
    </div>
    <div class="hero-cta">${pct >= 100
      ? `<a class="btn" href="${app('member/progress.html')}">${icon('trending-up')}See my progress</a>`
      : `<a class="btn" href="#today" id="hero-go">${icon('check-circle-2')}${done ? "Continue today's habits" : 'Start today\'s habits'}</a>`}</div>
  </section>`;
}

function trackersHTML() {
  return `<section aria-labelledby="tk-h"><div class="sec-h"><h2 id="tk-h">Habit trackers</h2>
      <a href="${app('member/trackers.html')}">All trackers${icon('chevron-right')}</a></div>
    <div class="tk-rail" id="tk-grid" role="list">${S.cats.map(trackerCard).join('')}</div></section>`;
}
// Posters move along by themselves (one every 3.5 s, back to the start at the end).
// A finger on the row stops it; it carries on 8 s after they let go.
let railTimer = 0;
function autoRail(rail) {
  clearInterval(railTimer);
  if (!rail) return;
  // phones with "remove animations" (or some battery savers) still move along, but jump instead of gliding
  const glide = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  let hold = 0;
  const stop = () => { hold = Date.now() + 8000; };
  ['pointerdown', 'touchstart', 'wheel', 'focusin'].forEach((ev) => rail.addEventListener(ev, stop, { passive: true }));
  railTimer = setInterval(() => {
    if (!rail.isConnected) return clearInterval(railTimer);
    if (document.hidden || Date.now() < hold || rail.scrollWidth <= rail.clientWidth + 4) return;
    const r = rail.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;   // only while on screen
    const step = (rail.firstElementChild?.getBoundingClientRect().width || 160) + 12;
    const end = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 4;
    rail.scrollTo({ left: end ? 0 : rail.scrollLeft + step, behavior: glide });
  }, 3500);
}

// One poster per tracker (scrolls sideways like movie posters); tap opens the tracker.
function trackerCard(c) {
  const t = trackerStats(c);
  const pct = t.total ? Math.round(100 * t.done / t.total) : 0;
  const state = t.total && t.done === t.total ? ['s-done', 'Complete'] : t.done || t.miss ? ['s-prog', 'In progress'] : ['s-none', 'Not started'];
  const tc = TRACKER_COLOR[c.slug] || c.color || 'var(--c-primary)';
  // a real poster (title already on it) wins; otherwise the cover with the name printed by the app
  const poster = posterSrc(c), src = poster || coverSrc(c);
  const pic = src ? `<img src="${esc(src)}" alt="" loading="lazy" decoding="async">`
    : `<span class="tp-fb" aria-hidden="true">${icon(TRACKER_ICON[c.slug] || c.icon || 'list-checks')}</span>`;
  return `<a class="tk tk-poster${poster ? ' has-poster' : ''}" role="listitem" data-slug="${esc(c.slug)}" href="${app('member/tracker-detail.html?t=' + encodeURIComponent(c.slug))}" style="--tc:${esc(tc)}">
    <span class="tp-img">${pic}${ringHTML(pct, { size: 40, stroke: 5, mid: `${pct}%` })}<span class="state ${state[0]}">${state[1]}</span>${poster ? '' : posterTitle(c.name)}</span>
    <h3 class="visually-hidden">${esc(c.name)}</h3>
    <div class="pbar"><i data-w="${pct}%"></i></div>
    <div class="meta"><span><b>${t.done}</b>/${t.total} done</span></div></a>`;
}

function activitiesHTML() {
  return `<section id="today" aria-labelledby="act-h" tabindex="-1" style="scroll-margin-top:16px"><div class="sec-h"><h2 id="act-h">Today's activities</h2>
      <a href="${app('member/trackers.html')}">Full list${icon('chevron-right')}</a></div>
    <div class="chip-row" role="toolbar" aria-label="Choose a tracker" id="chips"></div>
    <div id="act-list"></div>
    <p class="muted" style="font-size:12.5px;margin-top:10px">Tap ✓ when done (+20 points) or ✗ if not done (+10 for being honest, never minus). Tap again to undo. Only today can be marked.</p></section>`;
}
function chipsHTML() {
  return S.cats.map((c) => {
    const t = trackerStats(c);
    return `<button class="fchip" type="button" data-cat="${esc(c.slug)}" aria-pressed="${S.tracker === c.slug}" style="--tc:${TRACKER_COLOR[c.slug] || 'var(--c-primary)'}">
      <i></i>${esc(c.name)}<span class="c">${t.done}/${t.total}</span></button>`;
  }).join('');
}
function rowHTML(a) {
  const st = todayState(a), r = S.rows.get(a.id);
  const img = activityImageUrl(a.image_path);
  const cat = S.cats.find((c) => c.id === a.category_id);
  const meta = st === 'done' ? `<span><span class="pts">Done · +${a.points} pts</span></span>`
    : st === 'miss' ? `<span>Not done · +${notDonePts(a)} pts</span>`
    : st === 'locked' ? `<span class="lockchip">${icon('lock')}Removed by coach${r.void_reason ? ': ' + esc(r.void_reason) : ''}</span>`
    : `<span>${a.description ? esc(a.description) : `<span class="pts">+${a.points} pts</span>`}</span>`;
  const pending = S.busy.has(a.id) ? 'disabled' : '';
  return `<article class="arow ${st === 'done' ? 'is-done' : st === 'miss' ? 'is-miss' : st === 'locked' ? 'is-locked' : ''}" data-id="${a.id}" style="--tc:${TRACKER_COLOR[cat?.slug] || 'var(--c-primary)'}">
    <div class="thumb">${icon(a.icon || 'circle-dot')}${img ? `<img src="${esc(img)}" alt="" loading="lazy" data-fallback>` : ''}</div>
    <div class="txt"><b>${esc(a.default_name)}</b>${meta}</div>
    ${st === 'locked' ? `<span class="cbtn" aria-hidden="true" style="border-style:dashed">${icon('lock')}</span>` : `<div class="acts2" role="group" aria-label="${esc(a.default_name)} today">
      <button class="cbtn no" type="button" data-mark="not_done" aria-pressed="${st === 'miss'}" aria-label="Not done: ${esc(a.default_name)}" ${pending}>${icon('x')}</button>
      <button class="cbtn ok" type="button" data-mark="done" aria-pressed="${st === 'done'}" aria-label="Done: ${esc(a.default_name)}" ${pending}>${icon('check')}</button></div>`}
  </article>`;
}
function renderActivities() {
  $('#chips').innerHTML = chipsHTML();
  const cat = S.cats.find((c) => c.slug === S.tracker);
  const list = cat ? S.acts.filter((a) => a.category_id === cat.id) : [];
  const box = $('#act-list');
  if (!list.length) {
    box.innerHTML = `<div class="card empty-state"><span class="ic">${icon('list-checks')}</span><b>${S.cats.length ? 'No activities here yet' : 'Your trackers open soon'}</b><span>${S.cats.length ? 'Your coach will add them soon.' : 'Your coach opens each tracker after the session that teaches it. You will get a notification.'}</span></div>`;
    return;
  }
  const t = trackerStats(cat);
  const shown = S.expanded ? list : list.slice(0, COLLAPSED);
  box.innerHTML = `${t.left === 0 && t.done === t.total ? `<div class="today-done" style="margin-bottom:8px">${icon('check-circle-2')}<span><b>${esc(cat.name)}</b> complete for today. Brilliant!</span></div>` : ''}
    <div class="alist">${shown.map(rowHTML).join('')}</div>
    ${list.length > COLLAPSED ? `<button class="btn btn-ghost btn-sm more-btn" type="button" data-more>${S.expanded ? `Show less` : `Show all ${list.length} activities`}</button>` : ''}`;
}

function streakHTML() {
  const d = S.d, s = S.streaks;
  const cur = s ? s.current : d.streak;
  const longest = s ? Math.max(s.longest, cur) : null;
  const badges = d.badges || [];
  const earned = new Set(badges.filter((b) => b.earned_at).map((b) => b.code));
  const next = STREAK_BADGES.find(([code, n]) => !earned.has(code) && badges.some((b) => b.code === code));
  const nb = next && badges.find((b) => b.code === next[0]);
  const ordered = [...badges.filter((b) => b.earned_at), ...badges.filter((b) => !b.earned_at)];
  return `<section class="card card-pad" id="streak-card" aria-labelledby="st-h">
    <div class="card-h"><h3 id="st-h">Streak & achievements</h3></div>
    <div class="streak-top"><span class="flame ${cur ? '' : 'cold'}">${icon('flame')}</span>
      <div><b class="big">${cur}<small>${cur === 1 ? 'day' : 'days'}</small></b>
      <p>${cur ? 'Current streak. Tick at least one habit today to keep it alive.' : 'Tick a habit today to start a new streak.'}</p></div></div>
    <div class="mini-stats">
      <div class="stat"><small>Longest</small><b>${longest === null ? '–' : `${longest} ${longest === 1 ? 'day' : 'days'}`}</b></div>
      <div class="stat pts"><small>Points</small><b>${formatNumber(d.total_points)}</b></div>
      <div class="stat"><small>Badges</small><b>${earned.size}/${badges.length}</b></div>
    </div>
    ${nb ? `<div class="milestone"><div class="row"><b>Next: ${esc(nb.name)}</b><span>${Math.min(cur, next[1])} / ${next[1]} days</span></div>
      <div class="pbar"><i data-w="${Math.round(100 * Math.min(cur, next[1]) / next[1])}%"></i></div></div>`
      : STREAK_BADGES.every(([c]) => earned.has(c)) ? `<div class="milestone"><div class="row"><b>All streak badges earned</b><span>90+ days</span></div></div>` : ''}
    <div class="ach-h"><b>Achievements</b><a href="${app('member/progress.html')}">My progress →</a></div>
    <div class="badge-row">${ordered.map((b) => `<div class="bdg ${b.earned_at ? '' : 'locked'}" title="${esc(b.name)}${b.earned_at ? ' · earned ' + formatDate(b.earned_at) : ' · not earned yet'}" style="--from:${esc(b.color_from)};--to:${esc(b.color_to)}">
      <span class="medal" aria-hidden="true">${b.earned_at ? esc(b.glyph) : icon('lock', 'icon')}</span><span>${esc(b.name)}</span></div>`).join('')}</div>
  </section>`;
}

function weekHTML() {
  const total = S.acts.length;
  const mon = mondayOf(S.today), prevMon = addDays(mon, -7);
  const joined = S.profile.joined_on;
  const pctOn = (day) => total ? Math.min(100, Math.round(100 * (S.week.get(day) || 0) / total)) : 0;
  const avg = (from, to) => {
    let sum = 0, n = 0;
    for (let i = 0; i < 7; i++) { const day = addDays(from, i); if (day > to) break; if (day < joined) continue; sum += pctOn(day); n++; }
    return n ? { v: sum / n, n } : null;
  };
  const thisAvg = avg(mon, S.today), lastAvg = avg(prevMon, addDays(mon, -1));
  let trend = '';
  if (thisAvg && lastAvg) {
    const diff = Math.round(thisAvg.v - lastAvg.v);
    trend = diff > 0 ? `<span class="trend up">${icon('arrow-up')}${diff}% vs last week</span>`
      : diff < 0 ? `<span class="trend down">${icon('arrow-down')}${-diff}% vs last week</span>`
      : `<span class="trend flat">Same as last week</span>`;
  }
  const bars = DOW.map((name, i) => {
    const day = addDays(mon, i);
    const cls = day > S.today ? 'future' : day < joined ? 'pre' : '';
    const p = cls ? 0 : pctOn(day);
    const label = cls === 'future' ? 'upcoming' : cls === 'pre' ? 'before you joined' : `${p}% done (${S.week.get(day) || 0} of ${total})`;
    return `<div class="wbar ${cls} ${day === S.today ? 'today' : ''} ${p >= 100 ? 'full' : ''}" title="${name}: ${label}">
      <span class="v">${cls ? '' : p + '%'}</span><div class="col"><i data-h="${p}%"></i></div><small>${name}</small></div>`;
  }).join('');
  return `<section class="card card-pad" id="week-card" aria-labelledby="wk-h">
    <div class="card-h"><h3 id="wk-h">This week</h3>${trend}</div>
    <div class="week-h"><div><b class="big">${S.d.weekly_pct}%</b><small>weekly completion · ${formatNumber(S.d.missed_week)} missed so far</small></div></div>
    <div class="wbars" role="img" aria-label="Daily completion, Monday to Sunday">${bars}</div>
    ${thisAvg && !lastAvg ? `<p class="week-note">A trend appears after your first full week.</p>` : ''}
    <p class="apptime" id="app-time">${appTimeText()}</p>
  </section>`;
}
// time spent in the app (counted only while it is open and being used)
const appTimeText = () => S.time ? `${icon('clock')}<span>Time in the app · Today <b>${esc(fmtTime(S.time.today))}</b> · This week <b>${esc(fmtTime(S.time.week))}</b></span>` : '';
async function loadAppTime() {
  try { const { data, error } = await supabase.rpc('my_app_time'); if (error || !data) return; S.time = data; const el = $('#app-time'); if (el) el.innerHTML = appTimeText(); } catch { /* optional */ }
}

// Coach's next workshop (from js/site-content.js); hidden automatically once it has ended.
function workshopCardHTML() {
  const st = workshopState(); if (!st) return '';
  return `<a class="card ws-card" href="${waLink(WORKSHOP.whatsappText)}" target="_blank" rel="noopener">
    <img src="${app(COACH.face)}" alt="" width="48" height="48">
    <span class="ws-txt"><small>${st === 'live' ? 'Happening now' : 'Next workshop'} · ${esc(workshopDate())}</small><b>${esc(WORKSHOP.title)}</b>
      <span>${WORKSHOP.days} days · ${esc(WORKSHOP.time)} · ${esc(WORKSHOP.where)}</span></span>
    <span class="ws-go" aria-hidden="true">${icon('chevron-right')}</span></a>`;
}

function quickHTML() {
  const qa = [
    ['member/learn.html', 'book-open', 'Sessions'],
    ['member/learn.html?tab=questions', 'message-square', 'Ask coach'],
    ['member/todo.html', 'check-check', 'To-do'],
    ['member/journal.html', 'notebook-pen', 'Journal'],
    ['member/progress.html', 'trending-up', 'Progress']
  ];
  return `<section aria-labelledby="qa-h"><div class="sec-h"><h2 id="qa-h">Quick actions</h2></div>
    <nav class="qa-grid" aria-label="Quick actions">${qa.map(([href, ic, label]) =>
      `<a class="qa" href="${app(href)}"><span class="ic">${icon(ic)}</span><span>${label}</span></a>`).join('')}</nav></section>`;
}

// in a family (family link) → a card that opens the family page
async function familyTile() {
  let data = null;
  try { ({ data } = await supabase.rpc('my_family')); } catch { return; }
  const tk = $('#tk-wrap'); if (!data || !tk || $('[data-fam]')) return;
  tk.insertAdjacentHTML('beforebegin', `<a class="card ws-card" data-fam href="${app('member/family.html')}">
    <span class="fam-ic" aria-hidden="true">${icon('users')}</span>
    <span class="ws-txt"><small>My family · ${Number(data.people) || 1}</small><b>${esc(data.name)}</b><span>See everyone's habits and points today</span></span>
    <span class="ws-go" aria-hidden="true">${icon('chevron-right')}</span></a>`);
}

// ---------- data ----------
async function loadSummary() {
  const [dash, streaks] = await Promise.all([supabase.rpc('get_my_dashboard'), supabase.rpc('get_my_streaks')]);
  if (dash.error) throw dash.error;
  S.d = dash.data; S.today = dash.data.today;
  S.d.trackers = (S.d.trackers || []).filter((t) => t.slug !== 'onlysecret');   // NOW has its own seal card, not a habit card
  S.streaks = streaks.error ? null : streaks.data;   // older database without get_my_streaks: longest shows "–"
}
async function loadActivities() {
  const mon = mondayOf(S.today), from = addDays(mon, -7);
  const [cats, acts, rows, week] = await Promise.all([
    supabase.from('tracker_categories').select('id, slug, name, color, icon, cover_path, poster_path, sort_order').eq('is_active', true).order('sort_order'),
    supabase.from('activities').select('id, category_id, number, default_name, description, image_path, icon, points').eq('is_active', true).order('number'),
    supabase.from('daily_checkins').select('activity_id, status, voided_at, void_reason').eq('member_id', S.user.id).eq('checkin_date', S.today),
    supabase.from('daily_checkins').select('activity_id, checkin_date').eq('member_id', S.user.id).eq('status', 'done').is('voided_at', null)
      .gte('checkin_date', from).lte('checkin_date', S.today).range(0, 1999)
  ]);
  for (const r of [cats, acts, rows, week]) if (r.error) throw r.error;
  // only trackers that are open for this member (locked program trackers have no habits visible)
  S.cats = (cats.data || []).filter((c) => (acts.data || []).some((x) => x.category_id === c.id));
  const catIds = new Set(S.cats.map((c) => c.id));
  S.acts = (acts.data || []).filter((a) => catIds.has(a.category_id));
  const active = new Set(S.acts.map((a) => a.id));
  S.rows = new Map((rows.data || []).filter((r) => active.has(r.activity_id)).map((r) => [r.activity_id, r]));
  // ticks kept on the phone while offline show as marked until they are sent
  for (const [id, st] of Object.entries(pendingFor(S.user.id, S.today))) {
    if (!active.has(id)) continue;
    if (st) S.rows.set(id, { activity_id: id, status: st, voided_at: null, pending: true }); else S.rows.delete(id);
  }
  S.week = new Map();
  for (const r of week.data || []) if (active.has(r.activity_id)) S.week.set(r.checkin_date, (S.week.get(r.checkin_date) || 0) + 1);
  // default tracker: the remembered one, else the first with something left to mark
  const saved = store.get(PREF_KEY);
  S.tracker = S.cats.some((c) => c.slug === saved) ? saved : (S.cats.find((c) => trackerStats(c).left > 0) || S.cats[0])?.slug || null;
}
async function loadUnread() {
  const { count, error } = await supabase.from('notifications').select('id', { count: 'exact', head: true }).eq('member_id', S.user.id).is('read_at', null);
  if (!error) setUnread(count || 0);
}
function setUnread(n) {
  S.unread = n;
  const el = $('#bell-count'); if (!el) return;
  el.hidden = !n; el.textContent = n > 9 ? '9+' : String(n);
  $('#bell-btn')?.setAttribute('aria-label', n ? `Notifications, ${n} unread` : 'Notifications');
}

async function renderDashboard() {
  skeleton();
  try { await loadSummary(); } catch (err) { return errorPanel($('#main'), err, renderDashboard); }
  const main = $('#main');
  main.removeAttribute('aria-busy');
  main.innerHTML = `
    <div class="hello"><span class="date">${esc(formatToday())}</span>
      <h1>${esc(greeting())}, ${esc(firstName(S.profile.full_name, S.user.email))}</h1>
      <p>${esc(greetingLine())}</p></div>
    ${quotesHTML()}
    <div id="push-ask"></div>
    <div class="dash">
      <div class="dash-col" id="col-main">${heroHTML()}<div id="now-wrap"></div>${workshopCardHTML()}${eventsHTML()}<div id="tk-wrap"></div><div id="energy-wrap"></div><div id="act-wrap"></div></div>
      <div class="dash-col dash-side" id="col-side"><div id="streak-wrap">${streakHTML()}</div><div id="week-wrap"></div>${quickHTML()}</div>
    </div>`;
  animateRings(main);
  startQuotes($('.qband', main));
  wireEvents($('.ev-sec', main));
  mountNow($('#now-wrap', main));
  popupOnOpen();
  loadEnergy().then((list) => { const w = $('#energy-wrap'); if (w) { w.innerHTML = energyRowHTML(list, trackerHref); animateNeedles(w); } }).catch(() => {});
  loadAppTime();
  familyTile();
  await renderLive();
  loadUnread();
  document.dispatchEvent(new Event('ryl:slots'));
  askPush();
}

// Browsers only show the "Allow notifications?" box after a tap, so Home offers a one-tap card
// (until the member turns them on, or says "Later" — then it waits 3 days).
async function askPush() {
  const box = $('#push-ask'); if (!box) return;
  if (await syncPush()) { wireSetup(box); return; }              // already allowed: keep the server up to date
  await pushSheet({ onToast: toast });                            // clear Allow / Later question once a day
  wireSetup(box);                                                 // install + notifications card until both are done
}

async function renderLive() {
  const tk = $('#tk-wrap'), act = $('#act-wrap'), wk = $('#week-wrap');
  tk.innerHTML = `<div class="tk-rail">${'<div class="skeleton" style="height:250px;flex:0 0 150px"></div>'.repeat(3)}</div>`;
  act.innerHTML = `<div class="skeleton" style="height:300px"></div>`;
  wk.innerHTML = `<div class="skeleton" style="height:200px"></div>`;
  try { await loadActivities(); } catch (err) {
    tk.innerHTML = ''; wk.innerHTML = '';
    return errorPanel(act, err, renderLive, "Couldn't load today's activities");
  }
  tk.innerHTML = trackersHTML();
  autoRail($('#tk-grid'));
  act.innerHTML = activitiesHTML();
  wk.innerHTML = weekHTML();
  renderActivities();
  animateRings($('#main'));
}

// Refresh the summary after ticks (rank, weekly %, badges may change on the server). Debounced.
let refreshTimer;
function scheduleRefresh() {
  clearTimeout(refreshTimer);
  refreshTimer = setTimeout(async () => {
    try {
      await loadSummary();
      const hero = $('#hero'); if (hero) { hero.outerHTML = heroHTML(); animateRings($('#hero').parentElement); }
      const st = $('#streak-wrap'); if (st) { st.innerHTML = streakHTML(); animateRings(st); }
      const wk = $('#week-wrap'); if (wk) { wk.innerHTML = weekHTML(); animateRings(wk); }
      loadUnread();
    } catch { /* keep what is on screen */ }
  }, 1200);
}

function updateLiveBits() {
  const d = S.d, total = d.total_activities || 0, done = d.done_today || 0;
  const pct = total ? Math.round(100 * done / total) : 0;
  setRing($('#hero .pring'), pct);
  const set = (id, v) => { const el = $(id); if (el) el.textContent = v; };
  set('#hero-pct', `${pct}%`); set('#hero-count', total ? `${done} of ${total} activities completed` : 'Your trackers open soon');
  set('#hero-msg', message(pct, done)); set('#hero-pts', `+${formatNumber(d.today_points)}`);
  set('#hero-streak', `${d.streak} ${d.streak === 1 ? 'day' : 'days'}`);
  for (const c of S.cats) {
    const card = $(`.tk[data-slug="${CSS.escape(c.slug)}"]`); if (!card) continue;
    const t = trackerStats(c), p = t.total ? Math.round(100 * t.done / t.total) : 0;
    // update the poster in place (keeps the picture, so nothing flickers)
    const tmp = document.createElement('div'); tmp.innerHTML = trackerCard(c);
    const fresh = tmp.firstElementChild;
    card.querySelector('.meta').replaceWith(fresh.querySelector('.meta'));
    card.querySelector('.state').replaceWith(fresh.querySelector('.state'));
    const mid = card.querySelector('.pring .mid'); if (mid) mid.textContent = `${p}%`;
    requestAnimationFrame(() => { card.querySelector('.pbar i').style.width = p + '%'; setRing(card.querySelector('.pring'), p); });
  }
  // weekly bar for today
  S.week.set(S.today, S.acts.filter((a) => todayState(a) === 'done').length);
}

function refreshRow(id) {
  const old = $(`.arow[data-id="${id}"]`);
  const a = S.acts.find((x) => x.id === id);
  if (old && a) old.outerHTML = rowHTML(a);
  $('#chips').innerHTML = chipsHTML();
}

async function mark(id, value) {
  if (S.busy.has(id)) return;
  const tapKey = `${id}|${value}`, now = Date.now();
  if (now - (S.lastTap.get(tapKey) || 0) < 700) return;      // ignore accidental double taps
  S.lastTap.set(tapKey, now);
  const a = S.acts.find((x) => x.id === id); if (!a) return;
  const before = S.rows.get(id);
  if (before?.voided_at) return;
  const current = before ? before.status : null;
  const next = current === value ? null : value;

  if (next) S.rows.set(id, { activity_id: id, status: next, voided_at: null }); else S.rows.delete(id);
  S.busy.add(id); refreshRow(id);
  if (next) {
    const row = $(`.arow[data-id="${id}"]`);
    if (next === 'done') { row?.classList.add('just-done'); setTimeout(() => row?.classList.remove('just-done'), 500); }
    tickFx(row?.querySelector(`[data-mark="${next}"]`), { kind: next === 'done' ? 'done' : 'miss', points: next === 'done' ? a.points : notDonePts(a) });
  }

  const { data, error } = await supabase.rpc('mark_activity', { p_activity_id: id, p_status: next, p_note: null });
  S.busy.delete(id);
  if (error && isOfflineError(error)) {
    // no internet: keep the tick on the phone, it is sent as soon as the phone is online
    keepTick(S.user.id, S.today, id, next);
    refreshRow(id);
    if (!S.offlineTold) { S.offlineTold = true; toast('No internet. Your ticks are saved on this phone and will be sent when you are back online.', 'info'); }
    return;
  }
  if (error) {
    S.lastTap.delete(tapKey);
    if (before) S.rows.set(id, before); else S.rows.delete(id);
    refreshRow(id);
    if (/removed today/i.test(error.message || '')) { await renderLive(); }
    return toast(friendlyError(error), 'bad');
  }
  forgetTick(S.user.id, id);
  if (data?.date && data.date !== S.today) { toast('A new day has started. Reloading…', 'info'); return setTimeout(() => location.reload(), 900); }
  // server numbers win: points, totals and streak come from mark_activity()
  Object.assign(S.d, { done_today: data.done_today, today_points: data.points_today, total_points: data.total_points, streak: data.streak });
  refreshRow(id);
  updateLiveBits();
  const cat = S.cats.find((c) => c.id === a.category_id);
  const t = cat && trackerStats(cat);
  if (next === 'done') toast(`${a.default_name} done · +${a.points} pts${t && t.done === t.total ? ` · ${cat.name} complete!` : ''}`);
  else if (next === 'not_done') toast(`${a.default_name}: not done · +${data.awarded ?? notDonePts(a)} pts for being honest. Still time today: do it and tick ✓ for +${a.points} 💪`, 'info');
  else toast(`${a.default_name} cleared`, 'info');
  if (t && t.done === t.total) renderActivities();
  scheduleRefresh();
}

// ---------- notifications (bottom sheet) ----------
const N_ICON = { info: 'info', bonus: 'gift', achievement: 'sparkles', void: 'alert-triangle', reminder: 'clock' };
const fmtWhen = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' });

function openSheet(title, bodyHTML) {
  const scrim = document.createElement('div');
  scrim.className = 'sheet-scrim';
  scrim.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-t"><span class="grab" aria-hidden="true"></span>
    <div class="sheet-h"><h2 id="sheet-t">${esc(title)}</h2><button class="iconbtn" type="button" data-close aria-label="Close">${icon('x')}</button></div>
    <div class="sheet-b">${bodyHTML}</div></div>`;
  const opener = document.activeElement;
  const close = () => { scrim.remove(); document.removeEventListener('keydown', onKey); opener?.focus?.(); };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  scrim.addEventListener('click', (e) => { if (e.target === scrim || e.target.closest('[data-close]')) close(); });
  document.addEventListener('keydown', onKey);
  document.body.appendChild(scrim);
  $('[data-close]', scrim).focus();
  return scrim;
}

async function openNotifications() {
  const scrim = openSheet('Notifications', `<div class="skeleton" style="height:64px;margin:8px"></div><div class="skeleton" style="height:64px;margin:8px"></div>`);
  const body = $('.sheet-b', scrim);
  const { data, error } = await supabase.from('notifications').select('id, kind, title, body, read_at, created_at')
    .eq('member_id', S.user.id).order('created_at', { ascending: false }).limit(30);
  if (error) return errorPanel(body, error, () => { scrim.remove(); openNotifications(); }, "Couldn't load notifications");
  if (!data?.length) {
    body.innerHTML = `<div class="empty-state"><span class="ic">${icon('bell')}</span><b>No notifications yet</b><span>Bonuses, badges and messages from your coach will appear here.</span></div>`;
    return;
  }
  body.innerHTML = `<div class="nlist">${data.map((n) => `<div class="nitem k-${esc(n.kind)} ${n.read_at ? '' : 'unread'}">
    <span class="ic">${icon(N_ICON[n.kind] || 'info')}</span><div><b>${esc(n.title)}</b>${n.body ? `<p>${esc(n.body)}</p>` : ''}<time datetime="${esc(n.created_at)}">${esc(fmtWhen.format(new Date(n.created_at)))}</time></div></div>`).join('')}</div>`;
  if (data.some((n) => !n.read_at)) {
    const { error: e2 } = await supabase.from('notifications').update({ read_at: new Date().toISOString() }).eq('member_id', S.user.id).is('read_at', null);
    if (!e2) setUnread(0);
  }
}

function wireDashboard() {
  const main = $('#main');
  main.addEventListener('click', (e) => {
    const m = e.target.closest('[data-mark]');
    if (m) return mark(m.closest('.arow').dataset.id, m.dataset.mark);
    const c = e.target.closest('[data-cat]');
    if (c) { S.tracker = c.dataset.cat; S.expanded = false; store.set(PREF_KEY, S.tracker); return renderActivities(); }
    if (e.target.closest('[data-more]')) { S.expanded = !S.expanded; return renderActivities(); }
    const go = e.target.closest('#hero-go');
    if (go) { e.preventDefault(); const t = $('#today'); t?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); t?.focus({ preventScroll: true }); }
  });
  // Back from the background on a new day → reload today's view.
  document.addEventListener('visibilitychange', async () => {
    if (document.hidden || !S.today) return;
    const { data } = await supabase.rpc('app_today');
    if (data && data !== S.today) renderDashboard(); else loadUnread();
  });
}

// =====================================================================
// PROFILE
// =====================================================================
function chrome(current) {
  $('#top').innerHTML = memberTopbar(S.profile, S.user.email);
  document.body.insertAdjacentHTML('beforeend', memberNav(current));
}

// language: the labels are written in both languages on purpose, so anyone can find their own
function langPickHTML() {
  const cur = getLang();
  return `<section class="card card-pad stack" style="gap:12px" aria-labelledby="lg-h" data-no-i18n>
    <div class="set-h"><span class="si">${icon('languages')}</span><h2 id="lg-h">Language · மொழி</h2></div>
    <div class="theme-pick lang-pick" role="group" aria-label="Language · மொழி">
      ${[['en', 'English', 'Aa'], ['ta', 'தமிழ்', 'அ']].map(([v, l, g]) =>
        `<button type="button" data-lang-pref="${v}" aria-pressed="${cur === v}"><span class="lg-g" aria-hidden="true">${g}</span>${l}</button>`).join('')}
    </div><p class="muted" style="font-size:12.5px">${cur === 'ta' ? 'இந்த போனில் சேமிக்கப்படும். App முழுவதும் இந்த மொழிக்கு மாறும்.' : 'Saved on this phone. The whole app changes to this language.'}</p></section>`;
}

function themePickHTML() {
  const pref = getThemePref();
  return `<section class="card card-pad stack" style="gap:12px" aria-labelledby="th-h">
    <div class="set-h"><span class="si">${icon('sun')}</span><h2 id="th-h">Appearance</h2></div>
    <div class="theme-pick" role="group" aria-label="Theme">
      ${[['light', 'sun', 'Light'], ['dark', 'moon', 'Dark'], ['system', 'smartphone', 'Phone setting']].map(([v, ic, l]) =>
        `<button type="button" data-theme-pref="${v}" aria-pressed="${pref === v}">${icon(ic)}${l}</button>`).join('')}
    </div><p class="muted" style="font-size:12.5px">Saved on this device. “Phone setting” follows your phone's light or dark mode.</p></section>`;
}

function renderProfile() {
  const profile = S.profile, user = S.user;
  const main = $('#main');
  const link = (href, ic, label, sub) => `<a class="set-link" href="${app(href)}"><span class="si">${icon(ic)}</span><span><b>${label}</b><small>${sub}</small></span>${icon('chevron-right')}</a>`;
  main.innerHTML = `
  <section class="card profile-head">
    <div class="ph-top"><div class="dp-edit" id="dp-wrap">${avatarHTML(profile, user.email, 'avatar lg')}
      <label class="dp-btn" title="Change photo">${icon('image')}<span class="visually-hidden">Change profile photo</span><input id="dp-file" class="visually-hidden" type="file" accept="image/*"></label></div>
      <div class="ph-id"><span class="pill ${profile.role === 'member' ? 'gold' : 'blue'}">${ROLE_LABEL[profile.role]}</span>
        <h1>${esc(profile.full_name || user.email)}</h1><p>${esc(user.email)}</p><small>Member since ${esc(formatDate(profile.joined_on))}</small></div></div>
    <div class="ph-stats" id="ph-stats" aria-live="polite">
      <div class="stat"><small>Total points</small><b class="sk-v">–</b></div><div class="stat"><small>Streak</small><b class="sk-v">–</b></div><div class="stat"><small>Badges</small><b class="sk-v">–</b></div></div>
  </section>
  <div data-install-slot></div>
  <div class="profile-grid">
    <div class="stack" style="gap:14px">
      <form class="card card-pad form" id="profile-form" novalidate>
        <div class="set-h"><span class="si">${icon('user-round')}</span><h2>My details</h2></div>
        <div class="field"><label for="full_name">Full name</label><input id="full_name" autocomplete="name" maxlength="80" value="${esc(profile.full_name)}"><span class="err"></span></div>
        <div class="field"><label for="phone">Mobile number <span class="opt">(optional)</span></label><input id="phone" type="tel" inputmode="tel" maxlength="16" autocomplete="tel" placeholder="+91 98765 43210" value="${esc(profile.phone || '')}"><span class="err"></span></div>
        <div class="field"><label for="city">City <span class="opt">(optional)</span></label><input id="city" maxlength="60" autocomplete="address-level2" placeholder="e.g. Tirunelveli"><span class="err"></span></div>
        <div class="field"><label for="profession">Profession <span class="opt">(optional)</span></label><input id="profession" maxlength="80" autocomplete="organization-title" placeholder="e.g. Business owner, Teacher"><span class="err"></span></div>
        <div class="field"><label for="dream">My dream <span class="opt">(optional)</span></label><textarea id="dream" maxlength="500" rows="2" placeholder="The life you are working towards"></textarea><span class="err"></span></div>
        <div class="field"><label for="hobbies">Hobbies <span class="opt">(optional)</span></label><input id="hobbies" maxlength="200" placeholder="e.g. Reading, cricket, music"><span class="err"></span></div>
        <div class="field"><label for="website">Website <span class="opt">(optional)</span></label><input id="website" type="url" inputmode="url" maxlength="200" placeholder="https://"><span class="err"></span></div>
        <div class="field"><label for="email_ro">Email</label><input id="email_ro" value="${esc(user.email)}" readonly><span class="hint">Ask your coach if you need to change your login email.</span></div>
        <button class="btn btn-primary" id="save-btn" type="submit">Save details</button>
      </form>
      <form class="card card-pad form goal-card" id="goals-form" novalidate>
        <div class="set-h"><span class="si">${icon('target')}</span><h2>My goals</h2></div>
        <p class="lock-line">${icon('lock')}Private. Only you and your coach can see this.</p>
        <div class="field"><label for="g_year">This year's goal</label><textarea id="g_year" maxlength="1000" rows="2"></textarea></div>
        <div class="field"><label for="g_month">This month's goal</label><textarea id="g_month" maxlength="1000" rows="2"></textarea></div>
        <div class="field"><label for="g_week">This week's goal</label><textarea id="g_week" maxlength="1000" rows="2"></textarea></div>
        <div class="goal-grid3">
          <div class="field"><label for="g_nw">Net worth</label><input id="g_nw" maxlength="60" placeholder="e.g. ₹25 lakh"></div>
          <div class="field"><label for="g_to">Turnover</label><input id="g_to" maxlength="60" placeholder="e.g. ₹1 crore / year"></div>
          <div class="field"><label for="g_pr">Profit</label><input id="g_pr" maxlength="60" placeholder="e.g. ₹12 lakh / year"></div></div>
        <div class="field"><label for="g_prob">Problems &amp; challenges</label><textarea id="g_prob" maxlength="1500" rows="3"></textarea></div>
        <div class="field"><label for="g_exp">What I expect from this program</label><textarea id="g_exp" maxlength="1500" rows="3"></textarea></div>
        <button class="btn btn-primary" id="goals-btn" type="submit">Save goals</button>
        <small class="muted" id="goals-upd" style="font-size:12px"></small>
      </form>
      ${langPickHTML()}
      ${themePickHTML()}
    </div>
    <div class="stack" style="gap:14px">
      <form class="card card-pad form" id="pw-form" novalidate>
        <div class="set-h"><span class="si">${icon('key-round')}</span><h2>Change password</h2></div>
        <div class="field"><label for="password">New password</label><div class="pw"><input id="password" type="password" autocomplete="new-password" placeholder="8+ characters, letters and numbers"><button type="button"></button></div><span class="err"></span></div>
        <div class="field"><label for="password2">Confirm new password</label><div class="pw"><input id="password2" type="password" autocomplete="new-password"><button type="button"></button></div><span class="err"></span></div>
        <button class="btn btn-ghost" id="pw-btn" type="submit">Update password</button>
      </form>
      <section class="card card-pad stack push-card" id="push-card" style="gap:10px" aria-labelledby="pn-h">
        <div class="set-h"><span class="si">${icon('bell')}</span><h2 id="pn-h">Phone notifications</h2></div>
        <p class="muted" id="pn-txt" style="font-size:13.5px">Checking…</p>
        <button class="btn btn-ghost" id="pn-btn" type="button" hidden></button>
      </section>
      <section class="card card-pad stack" style="gap:10px" aria-labelledby="snd-h">
        <div class="set-h"><span class="si">${icon('sparkles')}</span><h2 id="snd-h">Tick sound</h2></div>
        <label class="check"><input type="checkbox" id="snd-on" ${soundOn() ? 'checked' : ''}>Play a small sound and buzz when I tick a habit</label>
        ${bgAvailable() ? `<label class="check"><input type="checkbox" id="bg-on" ${bgOff() ? '' : 'checked'}>Play the background song</label>` : ''}
      </section>
      <section class="card coach-mini" aria-label="Your coach">
        <img src="${app(COACH.face)}" alt="" width="56" height="56">
        <div><small>Your coach</small><b>${esc(COACH.name)}</b><span>${esc(COACH.title)}</span></div>
        <div class="cm-acts"><a class="btn btn-sm btn-wa" href="${waLink()}" target="_blank" rel="noopener">${icon('message-square')}WhatsApp</a>
          ${LANDING_PAGE ? `<a class="btn btn-sm btn-ghost" href="${app('index.html')}#coach-sec">About</a>` : ''}</div>
      </section>
      <section class="card set-links" aria-label="More">
        ${link('guide.html', 'info', 'How to use the app', 'Step-by-step guide with pictures')}
        ${link('member/learn.html', 'book-open', 'Sessions', 'Notes, audio and videos from your coach')}
        ${link('member/learn.html?tab=questions', 'message-square', 'Ask your coach', 'Questions and doubts')}
        ${link('member/todo.html', 'check-check', 'To-do', 'Your own task list')}
        ${link('member/progress.html', 'trending-up', 'My progress', 'Points chart, trackers and badges')}
        ${link('member/journal.html', 'notebook-pen', 'Journal', 'Your evening reflections')}
        ${link('member/leaderboard.html', 'trophy', 'Leaderboard', 'See where you stand')}
        <div class="set-out"><button class="btn btn-bad btn-block" id="logout-btn" type="button">${icon('log-out')}Log out</button></div>
      </section>
    </div>
  </div>`;
  // Summary numbers from the server (the page works without them).
  supabase.rpc('get_my_dashboard').then(({ data, error }) => {
    const box = $('#ph-stats'); if (!box) return;
    if (error || !data) { box.hidden = true; return; }
    const earned = (data.badges || []).filter((b) => b.earned_at).length;
    box.innerHTML = `<div class="stat pts"><small>Total points</small><b>${formatNumber(data.total_points)}</b></div>
      <div class="stat"><small>Streak</small><b>${data.streak} ${data.streak === 1 ? 'day' : 'days'}</b></div>
      <div class="stat"><small>Badges</small><b>${earned}/${(data.badges || []).length}</b></div>`;
  });
  wirePasswordToggles(main);

  main.addEventListener('click', (e) => {
    const lg = e.target.closest('[data-lang-pref]');
    if (lg) { if (lg.dataset.langPref !== getLang()) setLang(lg.dataset.langPref); return; }
    const b = e.target.closest('[data-theme-pref]'); if (!b) return;
    setThemePref(b.dataset.themePref);
    $$('[data-theme-pref]', main).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  });
  // keep the picker in step with the header toggle
  document.addEventListener('themechange', () => {
    const pref = getThemePref();
    $$('[data-theme-pref]', main).forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.themePref === pref)));
  });

  $('#profile-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = $('#full_name'), phone = $('#phone'), web = $('#website');
    const n = name.value.trim(), p = phone.value.trim();
    let w = web.value.trim(); if (w && !/^https?:\/\//i.test(w)) w = 'https://' + w;
    const ok = [setFieldError(name, n.length < 2 ? 'Enter your full name.' : ''),
                setFieldError(phone, p && !PHONE_RE.test(p) ? 'Use digits only, for example +91 98765 43210.' : ''),
                setFieldError(web, w && !/^https?:\/\/[^\s/$.?#][^\s]*$/i.test(w) ? 'Enter a web address, for example https://mysite.com' : '')].every(Boolean);
    if (!ok) return;
    const patch = { full_name: n, phone: p || null };
    if (S.extras) Object.assign(patch, { city: $('#city').value.trim() || null, profession: $('#profession').value.trim() || null,
      dream: $('#dream').value.trim() || null, hobbies: $('#hobbies').value.trim() || null, website: w || null });
    await withBusy($('#save-btn'), 'Saving…', async () => {
      const { data, error } = await supabase.from('profiles').update(patch).eq('id', user.id).select(Object.keys(patch).join(', ')).single();
      if (error) return toast(friendlyError(error), 'bad');
      Object.assign(profile, data); if (S.extras) Object.assign(S.extras, data); clearProfileCache();
      if (data.website !== undefined) web.value = data.website || '';
      $('.profile-head h1').textContent = data.full_name;
      toast('Details saved');
    });
  });

  $('#pw-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const pw = $('#password'), pw2 = $('#password2');
    const ok = [setFieldError(pw, validatePassword(pw.value)), setFieldError(pw2, pw2.value !== pw.value ? 'Passwords do not match.' : '')].every(Boolean);
    if (!ok) return;
    await withBusy($('#pw-btn'), 'Updating…', async () => {
      try { await updatePassword(pw.value); e.target.reset(); toast('Password updated'); }
      catch (err) { toast(friendlyError(err), 'bad'); }
    });
  });

  $('#logout-btn').addEventListener('click', (e) => withBusy(e.currentTarget, 'Logging out…', signOut));

  // ---- phone notifications ----
  const PN = {
    on: ['On for this phone. You get reminders, answers from your coach and new sessions.', 'Turn off'],
    off: ['Get an evening reminder to tick your habits, to-dos due today, new sessions and your coach\'s answers.', 'Turn on'],
    blocked: ['Notifications are blocked on this phone. Tap "How to fix" to see the steps.', 'How to fix'],
    'ios-install': ['On iPhone, first add this app to your Home Screen (Share → Add to Home Screen), then open it from there and turn notifications on.', ''],
    unsupported: ['This browser cannot show notifications. Try Chrome on Android, or the installed app.', '']
  };
  const drawPush = async () => {
    const st = await pushState().catch(() => 'unsupported');
    const [txt, btn] = PN[st];
    $('#pn-txt').textContent = txt;
    const b = $('#pn-btn'); b.hidden = !btn; b.textContent = btn; b.dataset.state = st;
    b.className = st === 'off' ? 'btn btn-primary' : 'btn btn-ghost';
  };
  drawPush();
  $('#pn-btn').addEventListener('click', async (e) => {
    const b = e.currentTarget, wasOn = b.dataset.state === 'on';
    if (b.dataset.state === 'blocked') { notifyHelp('blocked'); return; }
    await withBusy(b, 'Please wait…', async () => {
      try {
        if (wasOn) { await disablePush(); toast('Notifications turned off'); }
        else { await enablePush(); toast('Notifications turned on'); }
      } catch (err) { toast(friendlyError(err), 'bad'); }
    });
    await drawPush();
  });

  // ---- extra details + private goals (loaded after the page shows) ----
  const G = [['g_year', 'goal_year'], ['g_month', 'goal_month'], ['g_week', 'goal_week'], ['g_nw', 'net_worth'], ['g_to', 'turnover'], ['g_pr', 'profit'], ['g_prob', 'problems'], ['g_exp', 'expectations']];
  Promise.all([
    supabase.from('profiles').select('city, profession, dream, hobbies, website').eq('id', user.id).maybeSingle(),
    supabase.from('member_goals').select('*').eq('member_id', user.id).maybeSingle()
  ]).then(([ex, go]) => {
    if (!ex.error && ex.data) { S.extras = ex.data; for (const k of ['city', 'profession', 'dream', 'hobbies', 'website']) $('#' + k).value = ex.data[k] || ''; }
    else $$('#city, #profession, #dream, #hobbies, #website').forEach((i) => i.closest('.field').hidden = true);
    if (go.error) { $('#goals-form').hidden = true; return; }
    S.goals = go.data;
    if (go.data) { for (const [id, k] of G) $('#' + id).value = go.data[k] || ''; $('#goals-upd').textContent = 'Last saved ' + formatDate(go.data.updated_at); }
  });
  $('#goals-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const row = Object.fromEntries(G.map(([id, k]) => [k, $('#' + id).value.trim() || null]));
    await withBusy($('#goals-btn'), 'Saving…', async () => {
      const q = S.goals ? supabase.from('member_goals').update(row).eq('member_id', user.id) : supabase.from('member_goals').insert({ member_id: user.id, ...row });
      const { data, error } = await q.select('*').single();
      if (error) return toast(friendlyError(error), 'bad');
      S.goals = data; $('#goals-upd').textContent = 'Last saved just now'; toast('Goals saved');
    });
  });

  // ---- profile photo: square-cropped, small WebP in the avatars bucket ----
  $('#snd-on')?.addEventListener('change', (e) => { setSound(e.target.checked); toast(e.target.checked ? 'Tick sound on' : 'Tick sound off'); });
  $('#bg-on')?.addEventListener('change', (e) => { setBgOff(!e.target.checked); toast(e.target.checked ? 'Song on 🔊' : 'Song off 🔇'); });
  $('#dp-file').addEventListener('change', async (e) => {
    const file = e.target.files?.[0]; e.target.value = '';
    if (!file) return;
    if (!/^image\//.test(file.type)) return toast('Choose a picture file.', 'bad');
    let blob;
    try { blob = await cropAvatar(file); } catch (err) { return toast(friendlyError(err), 'bad'); }
    if (!blob) return;                                  // cancelled
    const btn = $('.dp-btn'); btn.classList.add('busy');
    try {
      const path = `${user.id}/${fileName('webp')}`;
      const up = await supabase.storage.from('avatars').upload(path, blob, { contentType: 'image/webp', upsert: false });
      if (up.error) throw up.error;
      const url = supabase.storage.from('avatars').getPublicUrl(path).data.publicUrl;
      const old = profile.avatar_url;
      const { error } = await supabase.from('profiles').update({ avatar_url: url }).eq('id', user.id);
      if (error) throw error;
      profile.avatar_url = url; clearProfileCache();
      $('#dp-wrap .avatar').outerHTML = avatarHTML(profile, user.email, 'avatar lg');
      $('#top .avatar-link').innerHTML = avatarHTML(profile, user.email);
      const m = old && old.match(/\/avatars\/(.+)$/); if (m) supabase.storage.from('avatars').remove([decodeURIComponent(m[1])]);
      toast('Photo updated');
    } catch (err) { toast(friendlyError(err), 'bad'); }
    finally { btn.classList.remove('busy'); }
  });
}

// Broken activity image → show the icon underneath (no inline handlers, so the CSP can stay strict).
document.addEventListener('error', (e) => { if (e.target.matches?.('img[data-fallback]')) e.target.remove(); }, true);

// ---------------- boot ----------------
(async () => {
  try {
    const { profile, user } = await requireRole(['member']);
    S.profile = profile; S.user = user;
    if (page === 'member-dashboard') {
      // send ticks kept while offline (now, when the phone is back online, and when the app is reopened)
      await autoSend(user.id, (r) => {
        if (r.sent) toast(`${r.sent} saved tick${r.sent > 1 ? 's' : ''} sent ✓`);
        if (r.stale) toast(`${r.stale} tick${r.stale > 1 ? 's' : ''} saved offline yesterday could not be sent (only today's habits can be ticked).`, 'info');
        S.offlineTold = false;
        if (S.d) renderLive().catch(() => {});
      }).catch(() => {});
      header();
      document.body.insertAdjacentHTML('beforeend', memberNav('dashboard'));
      wireDashboard();
      await renderDashboard();
    }
    if (page === 'member-profile') { chrome('profile'); renderProfile(); }
  } catch (err) {
    document.body.classList.remove('guarding');
    errorPanel($('#main'), err, () => location.reload());
  }
})();

document.addEventListener('input', (e) => { if (e.target.closest('.field.invalid')) setFieldError(e.target, ''); });
