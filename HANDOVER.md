# Running Deepak's Redesign Your Life

**App:** https://thirumalaiyogi-dotcom.github.io/redesign-your-life/
**Database:** Supabase project `redesign-your-life` (`gcbizlnpryihrrmjwbdv`, Mumbai), Free plan
**Code:** github.com/thirumalaiyogi-dotcom/redesign-your-life. GitHub Pages republishes 1–2 minutes after every push to `main`.

## Everyday

| Task | Where |
|---|---|
| Add members | Coach console → **Members** → **Copy link** → send it. Each person signs up and joins as a Member. |
| Make someone a coach | Super Admin → **Members** → role dropdown → **Coach** |
| Stop someone's access | **Members** → **Pause**. Points and history are kept; **Activate** brings them back. |
| See each member's progress | **Check-ins → By member**: one card per member for the day (done / not done / not marked). Tap a card for that member's page: all 58 habits by tracker, notes, the last 14 days, and Remove. Also **Members → Progress**. |
| See who ticked what | **Check-ins → All entries** (pick a date, filter by tracker or status, search by name) |
| Remove a fake tick | **Check-ins** → **Remove**, with a reason. The member sees the reason and the points are taken back. |
| Give extra points | **Members** → **Bonus** (1–500 points, with a reason) |
| Change a picture, description or points | **Activities** → **Edit**. Activity names cannot be changed. |
| Change bonus values | Super Admin → **Settings** |
| Read members' journals | **Reports** → **Shared journals** (only entries the member chose to share) |
| Download a report | **Reports** → pick a period → **Download CSV** (opens in Excel or Google Sheets) |

## Coach details, testimonials and the next workshop
All of Deepak's details live in one file: **`js/site-content.js`** (on GitHub: open the file → pencil icon → edit → Commit). The site updates in 1–2 minutes.

**Landing page on/off:** at the top of that file, `LANDING_PAGE = false` means the site opens straight on the login screen (no program/coach page). Change it to `true` to bring the full landing page back.
- **Next workshop:** change `title`, `start` (yyyy-mm-dd), `days`, `time`, `where`. It shows on the landing page and on members' Home from today until the last day, then hides by itself. Set `WORKSHOP = null` to hide it.
- **Payment link:** paste the Razorpay page link into `registerUrl`; a "Register & pay" button appears next to WhatsApp.
- **Testimonials:** add or remove lines in `TESTIMONIALS` (name, photo in `assets/coach/`, quote). Show only people who agreed to be shown.
- **Success-story count, phone, email:** `COACH.successStories`, `CONTACT`.
- **Photos:** `assets/coach/` (Deepak's portrait and face, awards, community, testimonial faces). To swap a photo, upload a new file with the same name.

## Every month (1st or 2nd)
**Settings** → **Award last month's champion**. This gives the Monthly Champion badge to last month's #1. Pressing it twice does no harm.

## Things to know about the free plans
- **Supabase pauses a Free project after 7 days with no activity.** With members ticking daily this won't happen. If it does, open the Supabase dashboard and press **Restore**.
- **Backups:** the Free plan has no downloadable daily backups. Download a **Reports → CSV** every month. Before a big batch joins, consider Supabase **Pro** (about $25/month), which adds daily backups, leaked-password protection and no pausing.
- **Emails** (confirm sign-up, reset password) go through **Brevo**: free, 300 per day. While the sender is a Gmail address they often land in **Spam**, so tell members to check Spam and tap **Report not spam**.
- **GitHub Pages needs the repo to stay public on a free GitHub account.** That's safe: the code holds no secrets (only the public anon key), and all data is protected by the database rules (see SECURITY.md).

## When a domain is bought (about 30 minutes)
1. **GitHub** → repo **Settings → Pages → Custom domain** → enter the domain. At the registrar, add the DNS records GitHub shows. Tick **Enforce HTTPS**.
2. **Supabase** → Authentication → **URL Configuration**: set Site URL to the new domain and add `https://<domain>/**` under Redirect URLs. Keep the github.io entry for a few weeks.
3. **Brevo** → Senders, Domains → **add the domain**, add its DKIM/DMARC records at the registrar, then create a sender such as `noreply@<domain>`.
4. **Supabase** → Authentication → Emails → **SMTP Settings** → change the sender email to `noreply@<domain>`.
5. In the code, nothing needs to change: all links are relative. To use Vercel instead of GitHub Pages, import the repo in Vercel; `vercel.json` already adds the security headers.

## Settings to change once in the Supabase dashboard
- Authentication → Sign In / Providers → Email → **Minimum password length: 8**
- Authentication → **Rate Limits** → emails per hour: **100** (allowed now that custom SMTP is on)

## If something breaks
- **The app shows "Can't reach the server":** check that the Supabase project is not paused.
- **Sign-up emails stop:** check Brevo's daily limit (300) and that the SMTP key hasn't expired. The current key expires in Nov 2027; create a new one in Brevo → SMTP & API and paste it into Supabase → SMTP Settings → Password.
- **A member can't log in:** Coach console → Members. Are they paused? Is "Email not confirmed" shown? They can use **Forgot password** on the login page.


## New in Redesign 2.1 (Nov 2026)
- **Extra trackers (Conscious Couple, Mugilan's Habits):** Coach console → Members → **Trackers** on a member → tick the tracker → Save. Only those members see it. Each habit is +10 like the others. Pictures for these habits can be added in **Activities**.
- **Sessions:** Coach console → **Sessions** → **New session**. Add title, notes, then pictures, audio (up to 15 MB) and YouTube / Drive links. Turn "Show to members" off to keep it as a draft. Members get a notification when it is shown.
- **Questions:** members ask from their Sessions page. Waiting questions show on the Overview and under Sessions → Questions. Your answer reaches only that member.
- **Real life vs application:** members' notes are under Sessions → Real life, and on each member's Progress page.
- **Member details & goals:** each member fills City, Profession, Dream, Hobbies, Website and private Goals (incl. net worth, turnover, profit) in Profile. Coaches see them on the member's Progress page; other members never do.
- **To-do:** a personal list for each member. Coaches do not see it.
- **Phone notifications:** members turn them on in Profile. Reminders at 8 pm (if nothing ticked) and 7 am (to-dos due). On iPhone the app must be added to the Home Screen first. Setup steps are in `supabase/README.md`.

## New in Redesign 2.2 (Nov 2026)
- **Coach opens every tracker.** A new member sees no tracker until you open one. Coach console → Members → **Tracker access** → "Open for all" after the session that teaches it, or **Trackers** on one person. Everyone who joined before 14 Nov already has the 4 main trackers.
- **Explain each point:** Activities → pick a tracker → **Explain** on a habit → add an audio (on a phone you can record a voice note), pictures or a YouTube link. Members tap “Learn · Real life · Ask” on that habit's card.
- **Per-point real life and questions:** members write a real situation for a habit, can attach their own picture, and ask a question about that habit. You see them under Sessions → Questions / Real life (with the habit name) and on the member's Progress page.
- **To-do priority boxes:** Urgent & important / Important, not urgent / Urgent, not important / Not urgent, not important.
- **Morning note at 7:30 am** to members who did not mark anything yesterday (besides the 8 pm reminder).

## New in Redesign 2.3 (Nov 2026)
- **Members see all 4 program trackers, locked** ("Opens after the class") with their habit names, until you open them. Personal trackers (Conscious Couple, Mugilan's) stay hidden unless given.
- **Class materials per tracker:** Activities → pick the tracker → **Add materials** at the top → slides (save PowerPoint as PDF, up to 25 MB), audio, pictures, links. Members see them at the top of the tracker once it is open.
- **Send a notification:** Coach console → Members → **To all members** (top), or **Notify** on one person. It shows in the app's bell and on the phone of members who turned phone notifications on.

## New in Redesign 2.4 (Nov 2026): programs, batches, coach-made logins
- **Coach menu → Batches.** Three tabs:
  - **Batches**: create a batch (program, name, start date). Open it, paste the people list (one per line: name, email, phone) and tap *Add to batch*. Each new person gets a login with a temporary password like `Ryl-7K4MQ2`; tap **WhatsApp** next to each name to send it. Passwords are shown only once — if one is lost, tap *New password* in the people list.
  - After each class tap **Day N done ✓**. The trackers linked to that class open for everyone in the batch and they get a notification. People added later get those trackers automatically.
  - **Programs**: the classes of each program (7-Day Online, 60-Day Membership, Physical Workshop) and which trackers each class opens. Add programs for new workshops.
  - **Trackers**: create a new tracker sheet and add its habits (numbered automatically; a habit name cannot be changed after saving, like the original 58). Explanations/audio for each habit are still added on the Activities page.
- **First login**: people on a temporary password are asked to choose their own password before anything else. The people list shows *First login pending* until they do.
- **Sign-up is closed**: the Join page now says the coach sends the login. The super admin can open it again from the Batches tab (*Self sign-up*).
- **Leaderboard**: members see *My batch* (points since the batch started; this week; today) and *Everyone* (the old leaderboard). Coaches pick a batch from the *Show* list on the Leaderboard page.
- The 60-Day Membership program has no classes yet — add them under Programs once the class-to-tracker order is decided.
- **Google login**: the login page has *Continue with Google*. Only emails the coach uploaded can get in; any other Gmail sees "This Gmail is not on your coach's list". People who come in with Google skip the temporary-password step. Until the Google provider is turned on in Supabase, the button says "coming soon".
- **Excel / CSV upload** on a batch page: the name, email and phone columns are found automatically (a Google Form export with Timestamp/City columns works). The list fills the box first so you can check it before tapping *Add to batch*. Reader: SheetJS 0.18.5 (js/vendor/xlsx.mini.min.js), loaded only on this page; only open files you trust.
- **Moving people on (e.g. 7-Day → 60-Day Membership)**: create the membership batch first. Then open the 7-Day batch, tick the people who joined (or the top box for everyone) and tap *Add to batch* with the membership batch chosen. They keep the same login and points and appear in both batches.
- **One "Notes · Audio · Ask" per tracker** (Deepak's request): the per-habit "Learn · Real life · Ask" buttons are gone. Each tracker page has one button at the top. *Learn* shows everything the coach added (the tracker's class materials, plus each habit's audio/pictures grouped under the habit). *Real life* and *Ask* save notes/questions for the tracker, optionally about one habit. Coaches still add materials from the Activities page (class materials bar, or Explain on a habit) and answer questions on the Sessions page, where the tracker name now shows.
- **To-do redesign**: Today · Week · Month tabs, one-line add (Today / Tomorrow / This week / Date chips, ⭐ important, 🔥 urgent appear while typing), Overdue with "Move all to today", a ⋯ menu per task, a week strip, a month calendar and a small stats card (tasks done, % of planned, best day, streak). The old 4-box matrix is the grid button at the top right. To-dos never give points.
- **Repeating to-dos**: Every day / Mon–Fri / Every week / Every month (Repeat chip while adding, or the ⋯ menu). Ticking one makes the next copy automatically (database trigger `todos_repeat`, migration `ryl_23_todo_repeat`); unticking removes it.
- **Question notifications (like chat)**: when a member asks a question, every coach gets "New question from <name>" (in-app + phone push; tapping it opens Sessions → Questions). The coach menu shows a red count on *Sessions* for unanswered questions, and the Overview has a *Turn on* card for the coach's phone notifications. When the coach answers, the member gets "Your coach answered your question" (this already existed). Migration `ryl_24_question_notifies_coach`; send-push redeployed (v2).
- **Phone notifications need "Allow" once per phone.** The app now shows a clear *Turn on notifications* sheet on Home (members) and Overview (coaches) until it is allowed ("Later" waits a day). When a phone already allowed, the app re-registers it for whoever is logged in, every time they open Home/Overview.
- **Login with an email code** (any email: Gmail, Yahoo, Zoho, office mail): login page → *Get a login code by email*. Only emails the coach added get a code. Needs a working email sender: Supabase → Authentication → Emails → SMTP Settings (Gmail: smtp.gmail.com, port 465, the Gmail address, a Google *App password*), and the *Magic Link* template must contain `{{ .Token }}` (see supabase/email-templates/login-code.html). Signing in with a code skips the temporary-password step (`skip_temp_password()`, migration `ryl_25_email_code_login`).
- **Member view for coaches**: the phone icon at the top of the Coach console opens the member app as members see it (a gold "Member view" bar with a *Coach console* link back). In Member view a coach sees every tracker open and can tick to try things; coaches never appear on leaderboards or in member counts (migration `ryl_26_coach_member_view`).
- **Floating To-do button** on member Home (bottom-right, above the menu, like WhatsApp's chat button) with a red count of today's open/overdue tasks. Tapping it opens To-do with the add box ready.
- **Tick rewards**: ticking ✓ plays a soft two-note chime, a short buzz (Android), a card pop and a floating "+10" with a small burst; finishing a whole tracker plays a longer chime. Members can turn the sound/buzz off in Profile → *Tick sound*. Sounds are generated in the browser (js/fx.js, no audio files). Respects "reduce motion".
- **Quick tick** on every tracker: a big "Quick tick · N left" button opens one habit at a time, full screen (big picture, Done / Not done, or swipe right / left), moves to the next by itself, and ends with a summary (+points). **Cards / List** switch next to the legend: List shows compact rows with the still-to-do habits first; the choice is remembered on the phone.
- **Profile photo crop**: choosing a photo opens "Adjust your photo" (drag to move, pinch or slider to zoom, round frame); the saved picture is exactly what was inside the circle (512px WebP).

## Shared demo login (Nov 2026)
- `demo@deepak10xlifecoach.com` — a member account with every tracker open, for group demos. Password is with the owner (not in the repo).
- `app_settings.demo_account` holds its user id; trigger `on_auth_demo_guard` blocks changing its email or password.
- Demo mode (js/supabase.js): the app never saves for this login. Ticks are answered on the phone (each person sees only their own, gone on reload); every other save shows "nothing is saved". A gold DEMO bar shows on every page. One-tap link: demo.html. Delete the account (or set `is_active = false`) after the demo.

## Membership dates (Nov 2026)
- `profiles.member_since`, `profiles.renews_on` — coach-only (members cannot update them; no column grant).
- Coach: Members → "Membership" button to set/change; "Renewals due" filter shows renewals within 30 days or overdue.
- `_queue_renewal_reminders()` (cron `ryl-renewal-reminder`, 9:10 am IST) notifies every active coach 7 days before, 1 day before and on the renewal day.

## Join form (Nov 2026)
- Public page `join.html`: Name, City, Contact number, Email → `submit_join_request()` (anon allowed; validates; one pending request per email; coaches get a notification). No account is made here.
- Coach: Members page → "Join form" panel lists waiting requests. Approve = pick batch + trackers (main 4 ticked by default) → `admin_approve_join()` makes the account (or adds an existing member), saves city, opens trackers, then shows a ready WhatsApp login message. ✕ = `admin_dismiss_join()`.
- Table `join_requests` (coach-read only), `profiles.city`. Migration `ryl_29_join_form`. Tests J1–J6 in the SQL suite.

## Family link (Nov 2026)
- Coach: Members page → "Family links" → New family (name, how many people, trackers — all ticked by default). Send the link on WhatsApp.
- `family.html#<key>`: first time a person types their name → `family_join()` makes a normal member account (hidden email `f-…@family.invalid`, no password to remember) with the family's trackers. Next time they tap their name → `family_enter()` gives a fresh login. The key is only in the `#` part, never sent to a server.
- Inside, Home shows a "My family" card → `member/family.html`: everyone's ticks today, points (today/week/total) and streak (`family_overview()`), and each person's habits for any of the last 31 days (`family_member_day()`). Journals and tick notes are never shown. Other families are never visible.
- Points still come only from `mark_activity()`; family people are normal members (they also appear in the main leaderboard).
- Anyone who has the family link can open any name in that family. If the link leaks: Edit → "Make a new link" (old one stops), or untick "Link is working" to pause. Taking a person out keeps their account and points.
- Tables `families`, `family_members` (coach-read only; members use the functions). Migration `ryl_30_family_link`. Tests: `test_family.sql` F1–F8.

## App setup help (Nov 2026)
- Home shows "Finish setting up" (js/setup.js) until the app is installed AND notifications are on. "Later" hides it for one day only.
- Each step has a one-tap button when the browser allows it, otherwise "How?" / "Fix" opens steps for that phone: Chrome, Samsung Internet, iPhone Safari, a link opened inside WhatsApp/Instagram/Facebook (open in Chrome first), and notifications blocked earlier (site settings / App info, then "Check again").
- Opening the installed app calls `mark_app_installed()` once per phone (profiles.app_installed_at). Coaches: Members → filter "App not set up", chips No app / No alerts, and a "Setup help" WhatsApp button (`admin_setup_status()`). Migration `ryl_31_app_setup`, test S1.
- "No app" only turns ✓ after the person opens the installed icon once (installs from before this update show as "No app" until then).

## Home tracker posters (Nov 2026)
- Home "Habit trackers" is a sideways-scrolling row of picture posters (like movie posters); tap opens the tracker. Picture from `js/covers.js` (shared with the tracker page); trackers without a picture get a coloured poster with their icon. Ring, "In progress" label, bar and "x/16 done" update live after a tick.
- Coach-added trackers tidied (Nov 2026): slugs `attraction` (Law of Attraction - 16 Basics) and `money` (Psychology of Money - 16 Techniques), tagline, icons, habit names spaced like the others; covers `attraction-cover.webp`, `money-cover.webp`. Their habit pictures stay in Supabase Storage (`activity-images`). Habit names are normally locked by `activities_guard`; it was switched off only inside that one update and switched back on.
- Posters are all the same size and scroll sideways (a centre-big cover-flow was tried and removed at the coach's request).
- Coach can change any tracker's cover: Admin → Batches → Trackers → pick a tracker → "Change picture" (made 640×480 WebP in the browser, uploaded to `activity-images/cover-<slug>-<time>.webp`, saved with `admin_set_tracker_cover()`); "Use the original" goes back to the built-in one. Column `tracker_categories.cover_path`, migration `ryl_32_tracker_cover`, test C1.
- Home "words for today" band (js/quotes.js): a gold rounded strip under the greeting with motivating lines; each stays long enough to read (4.5–11 s by length, the active dot fills like a timer) and then moves on by itself (swipe works; 6 s pause after a touch; no auto-slide with reduced motion). Starts on a different line each day. Lines are a sample list in the file for now; easy to move to the database later so the coach can edit them.

## Time in the app (Nov 2026)
- js/usage.js (started from memberNav on every member page): counts seconds only while the app is on screen AND the person touched/typed/scrolled with a finger in the last 2 minutes; keeps them on the phone and sends about once a minute (and when the app goes to the background) via `log_app_time()`. The server adds at most the real time since the last report (+5 s), max 5 min per report and 24 h a day, so the phone cannot pump the number. Demo login is not counted.
- Member: Home → "This week" card shows "Time in the app · Today … · This week …" (`my_app_time()`).
- Coach: Members list shows "⏱ … today · … this week" per member and a "Not opened 3+ days" filter (`admin_app_time()`); a member's page shows a 14-day minutes chart (reads `app_usage`, coach RLS).
- Table `app_usage(member_id, day, seconds, opens, last_at)`; migration `ryl_33_app_time`; tests T1–T2. Time before this update is not known (starts from 0).
- Home posters are movie-poster style (2:3, ~164px wide): the tracker name is printed on the picture in Anton (bundled `assets/fonts/anton-latin-400.woff2`, SIL OFL licence in `assets/fonts/OFL-Anton.txt`); text after " - " shows as a small gold line (e.g. 16 BASICS). Size picks itself from the longest word.
- Home posters (Nov 2026): tall 2:3 pictures with the title already on them, separate from the cover inside the tracker. Built-in: `assets/posters/<slug>.webp` (480×720, map `POSTER` in js/covers.js) for wealth, conscious, karma, couple, mugilan, nithilla, secret, money, attraction, champion (all 10). Coach: Admin → Batches → Trackers → "Home poster" (Add/Change poster, Use the original / Remove). Column `tracker_categories.poster_path`, `admin_set_tracker_poster()`, migration `ryl_34_tracker_poster`, test C2. A tracker with a poster shows it as-is (no printed name); without one, Home uses the cover + printed name.
- Home posters move along by themselves (one poster every 3.5 s, back to the start at the end, only while on screen); a touch stops it for 8 s; on phones with "remove animations" it jumps instead of gliding (`autoRail()` in js/dashboard.js). The quote band does the same.
- Track page (member/trackers.html) shows the same posters in a 2-column grid (3–4 on wide screens) like a cinema 'Now showing' page, with done/not-done under each; locked trackers show the poster greyed with a lock (`posterArt()` in js/tracker.js, `posterTitle()` now in js/covers.js).
- Quick tick (one habit at a time): the habit picture is shown whole (object-fit: contain) with a blurred copy filling the space around it, so nothing is cut off on tall phones.

## Daily report (Nov 2026)
- Coach overview → "Daily report" card (js/report.js): a WhatsApp-ready message from `admin_daily_report(p_date)` (one row per active member, demo login left out): ticked / not yet / never logged in / not opened 3+ days, time in the app, top 5, and everyone's line. Two versions: "For Deepak sir" (full detail with phone numbers) and "For the group" (friendly: who did well, who is still to tick, who has not logged in + login link; no phones or time). Today or yesterday, and a batch filter. Copy and Send on WhatsApp buttons. Migration `ryl_35_daily_report`, test R1.
- Links that are SENT (WhatsApp login messages, join/family links, setup help, daily report) use `shareLink()` (js/supabase.js): always https://deepak10xlifecoach.vercel.app/ even when a coach uses an old address (deepak10xlife.vercel.app or github.io). Email templates in supabase/email-templates point to the new address too (paste them again in Supabase if you use them).
- Logo (Nov 2026): Deepak's gold round logo is the app icon (icon-192/512, maskable on black, apple-touch, favicon) and the logo in the app header, login/join/family pages, start screen, guides and the login-code email. Round crests use border-radius 50%. Full-size copies: assets/brand/logo-gold.webp and logo-red.webp (red kept for print/marketing).
- Link previews: public pages (index, login, join, demo, family, forgot, guides) have og:image tags with assets/brand/og.jpg (gold logo on dark green), so WhatsApp shows the logo when a link is shared. Guide screenshots (assets/guide) were retaken with the new logo and new Home/Track design.
- Icon files are renamed with -2 (icon-192-2.png etc.) because /assets is cached for 30 days as immutable: phones and Chrome kept the old 10X icon under the old names. Next time an icon changes, give it a new file name again. Install texts now say 'Deepak's 10X Life icon'.
- Leaderboard: members always see Everyone (no My batch tab), so newcomers see the top people (Deepak sir's choice). Coaches can still pick one batch on admin/leaderboard.html.

## Energy meter (Nov 2026)
- A fuel-gauge per tracker (js/energy.js): 5 zones red Empty 😞 / orange Running low 🙁 / yellow Half tank 😐 / light green Good 🙂 / green Full tank 😄, short needle that never covers the faces, 7-day colour strip and a one-line tip.
- Numbers from `tracker_energy(p_member)` (server, read-only; members only their own, coaches anyone; coaches also see their own in Member view — migration ryl_37): each day's % = done ÷ habits in the tracker; energy = 75% weighted last 7 days (yesterday counts most) + 25% average since the tracker started (max 90 days). Today is added only when it lifts the needle; missed days pull it down after they pass. Start = when the tracker was opened for them or their first tick. Points and streaks are not touched.
- Shown: big meter on each tracker page (refreshes ~1 s after ticks), "My energy" row on Home, "Energy meters" on the coach's member page. Migration `ryl_36_tracker_energy`, tests E1–E2.
- 16 Manifestation Techniques tracker (slug manifest, migration ryl_38): Deepak's poster wording; habit pictures cut from his poster (assets/images/manifest-NN.webp, numbered as on the poster: 12 Live Vision Board, 13 Prefrontal Cortex), cover = top of the poster, Home poster = the whole poster. Opened for everyone who has Psychology of Money (49).

## Coming up + event poster popup (sw ryl-v104)
- Edit `EVENTS` in `js/site-content.js` (the one place). Each event: `start`/`end` dates hide it automatically after the last day;
  `soon: true` shows "Coming soon" with no dates; `popup: true` opens its poster full screen once each time the app is opened, until `end`.
- Code: `js/events.js` (Home "Coming up" list, poster sheet, popup). Posters live in `assets/events/` — use a new file name when a poster changes (30-day cache).
- Now: CTC (28–29 Nov, Coimbatore, popup, WhatsApp "CTC"), The One & Only Secret (coming soon), 10X 7-day online (coming soon).
  `WORKSHOP.start` is empty, so the old "Happening now" card is hidden.

## NOW — The One & Only Secret (sw ryl-v106, migration ryl_40_now)
- Not a habit tracker: no habits, no points, not in the daily totals or leaderboard. Deepak's 21 lines + pictures are in `js/now.js` (`LINES`, pictures `assets/now/now-01..21.webp`).
- Home (below Today's progress) and Track (top) show a red wax seal. Tap → two red doors swing open onto warm light while the whole NOW seal glows, comes forward and fades (never cut; sw ryl-v113) → 21 full-screen stories (tap/swipe, hold to pause; 4 has a breathing circle, 20 a gold glow, 21 confetti).
- Last story: "I was in the NOW today 🙏" → `mark_now()` saves the day in `now_moments` (private, own rows only). `now_state()` = open / done today / days.
- Open/close: the tracker row `onlysecret` (sort 0). Coaches (Member view) can always open it (ryl_41). Coach opens it per batch in Trackers like any program tracker. Closed = seal with a lock, "Opens soon".
- Energy meters skip it (`loadEnergy` filter); the Track locked list skips it.
- Sound (`js/now-sound.js`, sw ryl-v108): made on the phone with Web Audio, no music files. Seal-crack + thud + shimmer when it opens; Gemini bansuri track `assets/now/now-music.mp3` (Mohanam at dawn, 3 min, looped, starts during the seal break) during the stories, with the phone-made flute as fallback; a small bell per line; a happy arpeggio on the last line. Follows Profile → Sounds; 🔊/🔇 button on the NOW screen. Quiet when the app goes to the background.
- Volume (sw ryl-v111): tap 🔊 on the NOW screen → slider (remembered on the phone, `ryl.now.vol`) + small speaker to turn music on/off. Line changes slide like stories (new picture comes in from the swipe side, old moves back and darkens; never blended; sw ryl-v114), slow 6% zoom; the seal light is a soft warm glow.

## CTC - Corporate Theri Champions tracker (sw ryl-v116, migration ryl_44_ctc)
- slug `ctc`, 21 short tick lines (10 pts each, Deepak's "1 minute every day for 21 days"); each line's description holds the fuller point.
- Deepak's whole CTC message is in `js/keynotes.js` (`KEYNOTES.ctc`) and shows at the top of the tracker's Notes → Learn ("Key notes · Audio · Ask" button). Add another tracker's key notes the same way.
- Poster/cover from the CTC event poster (assets/posters/ctc.webp, assets/images/ctc-cover.webp). Locked (show_locked) until the coach opens it.

## Points: ✓ 20, ✗ 10 (4 Dec 2026)
- Deepak sir's rule: ✓ done = +20 (every habit's `points` is now 20), ✗ not done = +10 for being honest (setting `not_done_points`, capped so it is never more than ✓). Unmarked = 0. Never negative.
- `mark_activity` writes the ✗ points into `score_history` too (reason "<habit> (not done)") and returns `awarded`. Changing ✗ to ✓ the same day replaces 10 with 20 (not 30).
- Migration `ryl_47_points_done20_notdone10` also moved that day's (4 Dec) ticks to the new rate; earlier days stay as they were.
- Done counts, streaks, energy meter and badges still count only ✓ ticks.

## CTC: 33 lines (4 Dec 2026)
- Deepak sir approved 33 tick lines (his CTC message split point by point). Migration `ryl_48_ctc_33_lines` kept the 21 old rows (same ids, so members' ticks since 28 Nov stay), renumbered and renamed them, and added 12 new lines: 3, 5, 6, 7, 10, 12, 13, 14, 23, 26, 27, 29.
- The 21 old pictures moved with their lines (e.g. Meditation is now 16 but still shows ctc-12.webp). The 12 new lines use ctcb-NN.webp pictures (added 5 Dec 2026).

## Program registration form (5 Dec 2026)
- Public page `apply.html` (short link **/secret**, a rewrite in vercel.json). Shows the program posters (swipe), the facts, and a form: Name, City, WhatsApp Number, Email Id, timing. No account is made.
- Programs are set in `FORMS` in js/site-content.js. A program only accepts entries while its key is in the app setting `open_registrations` (now `["secret-1012"]`). To close it: `update app_settings set value = '[]' where key = 'open_registrations';`
- Data: table `event_registrations` (one row per program + WhatsApp number; the same number again updates the row). Only coaches can read it. People send through `submit_event_registration()` (migration `ryl_49_event_registrations`).
- Coach: Admin → Members → **Program registrations**: count, count per timing, copy/share link, **Download Excel**.
- The app's Home "Coming up" shows the Secret masterclass with a Register button and the poster pops up once per app open until 10 Dec.
- WhatsApp link preview image: assets/events/secret-1012-og.jpg.
- Coach page **admin/registrations.html** (menu: Registrations): everyone who registered, newest first, count per timing, search, timing filter, WhatsApp/Call buttons, Excel download, and an ✕ to delete one entry (test entries). Delete goes through `admin_delete_registration()` (migration `ryl_50_registration_delete`, coaches only, written to the audit log). The list refreshes every 30 seconds while open.

## NOW points (5 Dec 2026)
- DEEPAK sir: watching NOW fully gives **+100 points**, once a day (setting `now_points`, editable in Coach → Settings).
- Opening NOW calls `now_open()` (time saved in `now_opens`). "I was in the NOW today" (`mark_now()`) pays only if NOW was opened at least `now_min_seconds` (60) earlier, so skipping straight to the end gives no points ("Watch all 21 stories slowly, then tap again"). Points go to `score_history` kind `now_bonus` (one per day). Migration `ryl_51_now_points`.

## English / தமிழ் (8 Dec 2026)
- Members pick the language in **Profile → Language · மொழி** (or the English/தமிழ் switch on the login page). Saved per phone (`localStorage ryl.lang`), the page reloads in that language. Coach pages (/admin/) always stay English.
- How it works: the app stays written in English. `js/i18n.js` (loaded first, from supabase.js) swaps visible English text, placeholders, aria-labels/titles and page titles for Tamil as they appear (MutationObserver), using `js/i18n-ta.js`: `TA` = exact English line → Tamil, `TA_PATTERNS` = lines with numbers/names. Dates (en-IN) show in Tamil too.
- Not translated on purpose: habit names, tracker names, DEEPAK sir's own lines (NOW stories, CTC key notes `.kn`), people's names and anything members type. Add `data-no-i18n` to any element that must stay as it is.
- New English text in the member app: add its Tamil line to `js/i18n-ta.js`, or it simply stays English.
- Every page has `translate="no"` + `<meta name="google" content="notranslate">` so Chrome's own Google Translate does not change the app.

## Background song (sw ryl-v133, migration ryl_53_bg_song)
- Deepak's request: "Money is Coming to Me" plays softly on every member page, on a loop (`assets/audio/bg-money-1.mp3`, 96 kbps, loudness-levelled; from the YouTube lyric video Deepak sent, he chose to use it).
- `js/bgsong.js`, loaded by `js/pwa.js` on /member/ pages only. Phones allow sound only after a tap, so it starts at the first touch on each page (an installed Android app may start at once). Carries on from the same spot across pages (sessionStorage `ryl.bg.pos`). Quiet during NOW (`ryl:quiet` event from now.js), while any page audio/video plays, and in the background.
- Coach console → Settings → **Background song**: on/off for everyone + volume (0–60%, default 15%), *Listen at this volume*. Setting `bg_song` = `{ on, vol }`; only super admins can save.
- Member's own off switch (not shown on screens): press and hold the 10X logo for 1.5 s (again = on), or Profile → Sounds → *Play the background song*. Stored on the phone (`ryl.bg.off`).
- Now `assets/audio/bg-mix-1.mp3` (4 min 46 s): "Money is Coming to Me" → "Om Namah Shivaya" → "Achamillai" (Deepak, 16 Dec), each loudness-levelled, joined with 2–2.5 s cross-fades, made with ffmpeg.
- To change the song: add a new file with a new name (e.g. bg-mix-2.mp3) and change `SRC` in js/bgsong.js and `SONG` in js/admin.js.

### Song plays on between pages: member frame (sw ryl-v134)
- Every member page now opens inside **member/app.html** (`js/shell.js`): `js/theme-init.js` turns member/x.html into member/app.html?p=x.html, and the page runs in a full-screen frame. The song plays in app.html, so moving between pages no longer stops or restarts it, and iPhones need only the first tap.
- A page outside the member area (login, coach console, home) always leaves the frame (theme-init + shell.js). `?solo=1` opens a member page on its own (it then plays the song itself, as before).
- The address bar shows app.html?p=<page>, so refresh and back keep the same page. Title and theme colour follow the page inside.
- Safe areas (notch, home bar) are handled by app.html around the frame (env() is 0 inside a frame).
- "Install app" is caught by app.html and shared with the page inside (js/pwa.js). Push notification clicks open the top window.
- vercel.json now allows our own pages to frame each other (X-Frame-Options SAMEORIGIN, frame-ancestors 'self'); other sites still cannot.

## The One & Only Secret — 23 & 24 Dec 2026 (event secret-2312)
- 2 Days Zoom Live Masterclass, 5.45 AM to 7.30 AM, Rs 999. Form: FORMS['secret-2312'] in js/site-content.js, 9 posters assets/events/secret-2312-1..9.webp, link preview secret-2312-og.jpg.
- Own short link **/madurai** → madurai.html (a copy of apply.html with this event's link preview; keep the two in step). Shown on a QR code at Deepak's Madurai event. The seal image (secret-1012-0) is the first poster. WhatsApp group: https://chat.whatsapp.com/LrFGG7YvXNP3ZX0p9vwTQr
- /secret still opens the 10 Dec form (secret-1012), as Deepak asked. open_registrations = ["secret-1012", "secret-2312"]. Admin → Registrations has a chip per program.
- The form only collects details; payment of Rs 999 is taken separately.
- /madurai plays a song on a loop (FORMS['secret-2312'].song = assets/audio/song-ennam-1.mp3: two versions of "எண்ணம் போல் வாழ்க்கை", 29 s, cross-faded). Starts at the first touch; the round 🔊 button at the top right turns it off/on (localStorage ryl.apsong.off). Any form can get a song the same way (`song:` in FORMS).
- Member top bar now has a speaker button (🔊/🔇, `#song-btn`, js/ui.js) next to the theme button, shown while the coach has the song on. It flips localStorage ryl.bg.off through setBgOff (js/bgsong.js), the same switch as the logo hold and Profile → Sounds; all three stay in step (event `ryl:bgchange`).
- **Song picker (18 Dec):** the 🔊 button opens a list (SONGS in js/bgsong.js): All songs (bg-mix-2.mp3, all four cross-faded, 5 min 13 s), Money is Coming to Me, GRATITUDE (the 1-min Om Namah Shivaya short, song-om-1.mp3), Achamillai (20 s clip), Ennam Pol Vazhkai (29 s, same file as /madurai: song-ennam-1.mp3), Aum Namah Shivaya (Sadhguru, 21 min, 64 kbps, 10 MB; not in the All mix), No song. The member's pick: localStorage ryl.bg.song; No song = ryl.bg.off. Coach default: Settings → Background song → "Song for members who have not picked one" (bg_song.song). Add a song = new mp3 in assets/audio + one line in SONGS (+ Tamil title in js/i18n-ta.js).
- **19 Dec:** /secret now opens **secret-2312f** — the same 23 & 24 Dec masterclass, *FREE for the first 25 early birds* (Rs 999 struck), WhatsApp "10X" to 95666 64565; posters: seal, the two FREE posters (secret-2312-free1/2), then Promise and the quote posters. Link preview secret-2312-free-og.jpg. The app's Coming-up card and popup now point to /secret. /madurai (YES members, Rs 999) starts with Deepak's photo at the YES stall (secret-2312-yes.webp). The 10 Dec form is apply.html?e=secret-1012 (closed). open_registrations = ["secret-2312", "secret-2312f"].
- **20 Dec:** /secret got Deepak's WHY ATTEND, 10X MENTOR and DEEPAK'S PROMISE sections (FORMS[...].extra, raw HTML under the details) and its WhatsApp group is back to https://chat.whatsapp.com/KgentBP4rdN4trKqznn3Dw. /madurai keeps LrFGG7… .
- **20 Dec (2):** form pages in CAPITAL letters (css/apply.css, not the typed values), bigger Rs 999 / FREE, Deepak's award photos (deepak-award-1..4.webp) under 10X MENTOR on /secret.
- **21 Dec:** after registering, step 2 'Join WhatsApp group': warning that the Zoom link is only in the group, a big pulsing join button, and WhatsApp opens by itself after 5 s unless they tap it or 'Stay here' (js/apply.js joinCountdown).
- **21 Dec (2):** /secret: Rs 999/- / FREE!, WHY ATTEND? with STOP CHASING on top and 'Not growing 10X?' at the bottom, DEEPAK RAJKUMAR BE MBA, PROMISE (100% guaranteed results, 8,872+) above the photos. After registering: a pop-up (✕ closes; a 'Registered · Join the WhatsApp group' button reopens it) with a scrolling Zoom-link warning, blinking JOIN DEEPAK'S 10X COMMUNITY GROUP, 5 s auto-open, WhatsApp "10X" @ 95666 64565, GIFT YOUR FRIENDS! SHARE LINK. 'Your details were updated' removed.
- **21 Dec (3):** pop-up 1 = big REGISTERED! + scrolling note + blinking join button (no steps/thank-you text). 'For enquiries, WhatsApp 10X @ 95666 64565' sits under the form. Pop-up 2 'GIFT YOUR FRIENDS!' with the share link shows when they come back after the join button opened WhatsApp (sessionStorage ryl.apgift.<event>, also after the 5 s auto-open).
- **22 Dec:** songs start on a real tap (pointerup / touchend / click as well as pointerdown — phones don't count a scroll or the first touch-down); the form pages show a '🎵 Tap for music' chip beside the speaker until the song plays.
- **23 Dec:** 7 Days Zoom workshop 'Science & Psychology of 10X' (camp-2201), short link **/10x** (10x.html = apply.html + its link preview). Pay mode (FORMS[...].pay): no form, a blinking button to Deepak's Razorpay page https://rzp.io/rzp/4cOo5Sq. Razorpay should redirect to https://deepak10xlifecoach.vercel.app/10x?paid=1 → REGISTERED! pop-up + WhatsApp auto-open; if they only come back to the tab → 'Payment done?' pop-up with the join button. Payers are listed in Razorpay, not in Admin. App Coming-up/pop-up has the workshop after the Secret masterclass.
- **23 Dec:** Deepak's 55 s promo video (camp-2201-video.mp4, 5.4 MB, cover camp-2201-video.webp) above 10X MENTOR on /10x. The page song pauses while the video plays and comes back after. sw.js now leaves .mp4 to the browser (streaming).
- **23 Dec:** /10x also shows the 4 award photos (same ap-photos block as /secret) under DEEPAK'S PROMISE.
- **23 Dec (2):** no mixing with the video: once the video starts, the page song stays off for the visit (pausing/ending the video doesn't bring it back; only the 🔊 button, which also pauses the video). Video now keeps its original sound (camp-2201-video-2.mp4, audio copied from the source).
- **23 Dec (3):** title now DEEPAK'S SCIENCE & PSYCHOLOGY OF 10X everywhere (form, app event, WORKSHOP, link preview). 2nd video (camp-2201-video-b, 25 s) under the first one above 10X MENTOR; The One & Only Secret video (camp-2201-video-secret, 1:26, 960 px) right above REGISTER NOW. Only one video plays at a time.
- **23 Dec (4):** sticky Register bar at the bottom of /10x (pay mode, Deepak's reference page). Not on arrival; slides up after scrolling 60% of a screen; hidden at the top, while #ap-paybox is on screen, while a pop-up is open or a video plays. Sets the same 'came back from Razorpay' flag.
- **23 Dec (5):** F.headline: big gold title above the posters on /10x ('YOUR SEARCH FOR 10X GROWTH ENDS HERE!'); the card then skips the tag line (tag still used in share text).
- **23 Dec (6):** brand look from the Secret poster (deep red + gold glow + white script, Deepak 'our brand colour') on the form pages: red hero/background, headline in Great Vibes script (self-hosted assets/fonts/great-vibes-1.woff2, OFL) + gold '10X GROWTH' between gold lines; sticky bar red with gold button 'REGISTER NOW · ₹99' (F.pay.short).
- **23 Dec (7):** whole app moved from green to the brand red + gold (Deepak OK'd the 3-page preview): tokens.css light+dark, hard-coded greens in pages/manifest/theme-color/offline/404/landing/stadium swapped (same mapping: #173F35→#9E1014, #F7F8F5→#FBF6F2, dark #83C5A2→#F08A80, #101713→#170A0B …). Success green (done) and gold kept.
- **23 Dec (8):** pop-ups in brand red (circle, heading, blinking join button); on /10x the circle shows '?' with 'Payment done?' and '✓' with 'Registered!' (?paid=1).
- **24 Dec:** WHY ATTEND? and 'ABOUT YOUR 10X MENTOR' (renamed from 10X MENTOR) as big bold red headings with a gold underline on /10x and /secret.
- **24 Dec:** sticky bar line → '7 DAYS 10X LIFE TRANSFORMATION - 22/01/27 ONWARDS' (Deepak), font scales to stay on one line from ~360 px.
- **24 Dec (2):** posters 6 ('Not growing 10X?') and 11 (customer reviews) left the slider; shown whole (camp-2201-full6/full11.webp): 6 above WHY ATTEND?, 11 between DEEPAK'S PROMISE and the award photos. Tap any of them or an award photo → full-screen view (.ap-lb, ✕/Esc/tap outside closes).
- **24 Dec (3):** poster 3 (உங்கள் வளர்ச்சியை தடுப்பது எது?) also out of the slider; shown whole (camp-2201-full3.webp) right above poster 6. Slider now 1,2,4,5,7,8,9,10.
- **24 Dec (4):** Admin → Batches → a batch: new 'WhatsApp messages' box (coach writes a message, {name} = first name, saved per batch in localStorage) → every person gets a WhatsApp button with it (ticked 'sent', reset when the message changes). People not logged in also get 'Login': Gmail → Google login message (no password change); others → makes a fresh temp password (admin_reset_temp_password) and shows it in 'Send logins' with its WhatsApp button. Filter Everyone / Not logged in / Logged in + search.
- **24 Dec (5):** Deepak sir's message board: https://deepak10xlifecoach.vercel.app/msgs#<key> (msgs.html + js/msgs.js + js/supabase-config.js). Content lives in table public.coach_board (id, date_label, title, note, items jsonb [{to, phone, shown, text, warn}], created_at; newest first), read only via board_get(key); key in coach_board_key (never in git). Add a section with an INSERT into coach_board. RLS on, no policies.
- **24 Dec (6):** /10x Razorpay link changed to https://rzp.io/rzp/iAG3XDF (Deepak's new page).
- **24 Dec (7):** next Secret masterclass 29 & 30 Dec (Tue & Wed): form secret-2912f, /secret now points to it (ALIAS), open_registrations = [secret-2312, secret-2912f] (23 Dec form closed, kept for Admin). Posters secret-2912-1 (red) / -2 (blue) first, then seal + quotes; ₹999 strike; /10x look carried over: gold script headline, reviews poster (full11) under the promise, Secret video under the award photos, sticky bar (F.sticky, form mode: scrolls to the form). The two 7-day videos left out. apply.html link preview → secret-2912-og.jpg, 29 & 30 Dec. App event secret-2912 (popup until 30 Dec).
- **24 Dec (8):** Admin → Registrations: each form shows its short name with dates (FORMS[k].admin) sorted by FORMS[k].rank (current program first); pay-mode pages (/10x) are left out of the list.
- **25 Dec:** F.countdown (ISO time) → live Days/Hours/Minutes/Seconds box under the date box (secret-2912f: 29 Dec 5.45 AM IST, camp-2201: 22 Jan 5.45 AM); after start it says the program has started. F.freeNote → '₹999 (cut) FREE · You got this ₹999 masterclass FREE as an Early Bird 🎁' in the Registered pop-up (secret-2912f).
- **25 Dec (2):** HOE · Heaven On Earth New Year retreat (Jan 1–3 2027, Treetop Resort Thekkady): enquiry form hoe-0101, short link /hoe (hoe.html, og hoe-0101-og.jpg). F.words lets a form change its wording (Enquiry form / Send enquiry / Thank you! …); F.countdownLabel. Posters hoe-0101-1..4, Art & Science poster whole (hoe-0101-full, tap to enlarge), WHAT ALL COVERED / WHY ATTEND / Thekkady experiences, mentor + promise + reviews + awards, sticky 'Enquire now'. Needs 'hoe-0101' in open_registrations. App event hoe-0101.
- **26 Dec:** poster strip drifts left continuously (22 px/s, rAF) with 78%-wide posters so the next peeks in; set drawn twice for a seamless loop; touch/press stops it, it resumes 3 s after release; reduced-motion keeps the old 3.5 s step. All form pages.
- **26 Dec (2):** reviews block ([data-reviews] in F.extra, REVIEWS in site-content.js): 'WHAT OUR MEMBERS SAY · Excellent ★★★★★ · 8,872+', a row of 6 member photos (assets/events/review-*.webp, cut from the reviews poster), the selected member's quote below; changes every 5 s, tap a photo to pick. Replaces the reviews poster on /10x, /secret, /hoe.
- **26 Dec (3):** review photos: no names under them; the row drifts left for ever (driftRow, 18 px/s, pauses on touch), photos 96 px wide.
- **26 Dec (4):** bullet points in WHY ATTEND / WHAT ALL COVERED / MENTOR get a matching icon in a gold circle (ICONS keyword table in apply.js, ✅ when nothing matches).
- **26 Dec (5):** countdown also right above the form (cdBox(' ap-cd-form'); both boxes tick together; not on pay pages); /secret sticky button 'FREE · Join now'.
- **26 Dec (6):** HOE: WHY ATTEND before WHAT ALL COVERED, 'Trekking & Time for Sightseeing', 25 s video above the mentor, top countdown removed (F.countdownTop: false; the one above the form stays). Title 2027 New Year · The Art & Science of Living · 2 Days · Family & Friends; facts say 2 Days.
- **26 Dec (7):** HOE thank-you pop-up: green tick + green THANK YOU! (F.doneGreen), one simple line 'Our team will contact you shortly.', no scrolling ticker (W.ticker '' hides it).
- **26 Dec (8):** HOE: gold pulsing 'New Year Gift: Bulk Package Special Price Available!' under '2 Days · Family & Friends'; WHY ATTEND? subline 'NEW YEAR. NEW YOU!'; enquiry line 'For more details, WhatsApp HOE @ 95666 64565'.
- **26 Dec (9):** 'OTHER UPCOMING PROGRAMS' cards (UPCOMING in site-content.js: Secret /secret, 10X /10x, HOE /hoe; current page left out) inserted just above DEEPAK'S PROMISE, under the mentor points. Edit UPCOMING when programs change.
- **26 Dec (10):** posters drift faster (48 px/s; review photos 36 px/s) and move again right after the finger lifts (0.3 s). NOW story: holding a finger really pauses it (bar + timer stop and resume from the same point; the click after a hold no longer jumps to the next line; touch-action none, no long-press menu).
- **26 Dec (11):** posters 80 px/s; tapping a poster opens it big (lightbox) instead of jumping to the form; the strip waits while it is open and moves on after ✕.
- **26 Dec (12):** long press on the poster strip / review photos: no browser 'Copy/Download/Share image' menu (contextmenu blocked, touch-callout none, not draggable) and the strip stays still until touchend (pointercancel no longer counts as letting go).
- **26 Dec (13):** reviews v2: round avatar stack + 'Excellent ★★★★★ · 8,872+', then one card at a time (round photo, name, stars, 'Member, DEEPAK'S 10X Life', quote) in a snap carousel; auto-next every 5 s, swipe, finger holds it, dots. Replaces the drifting photo row.
- **26 Dec (14):** review cards now drift left continuously (driftRow 45 px/s, cards 84% wide), no dots; caption '10X Life Member'.
- **26 Dec (15):** reviews header: '4.8' + 5 orange stars, last star half filled with outline (ref: shop rating), replaces green 'Excellent' box.
- **26 Dec (16):** promise box: DEEPAK'S PROMISE biggest, 100% GUARANTEED RESULTS smaller, 8,872+ pill removed (reviews header shows it).
- **26 Dec (17):** promise box: both lines same big size.
- **26 Dec (18):** reviews heading 'WHAT OUR MENTEES SAY', card caption '10X Life Mentee'.
- **26 Dec (19):** notification ask redesigned (bell picture, one big 'Yes, turn on notifications', X closes for a day). DB trigger tracker_assigned_notify: assigning trackers sends one push per member. 55/377 members had push on at this time.
- **26 Dec (20):** HOE sticky bar: 'Heaven On Earth · 2 Days · Jan 1–3 · Thekkady' (Family & Friends removed).
- **26 Dec (21):** HOE headline: '2027' on its own line, 'New Year' kept together below.
- **26 Dec (22):** Upcoming programs card for 10X (camp-2201) shows the DEEPAK'S 10X Life logo (assets/brand/logo-red-300.webp).
- **26 Dec (23):** app Coming-up list: removed duplicate '10X · Coming soon · next batch' card; Secret line now '₹999 → FREE' (no '25 early birds').
- **28 Dec (1):** promise text box replaced on all forms by Deepak's 'It's my Promise to you!' photo (assets/events/promise-deepak.webp: his poster cropped at the hand, Secret seal removed).
- **28 Dec (2):** FORMS.logo: program logo shown under the heading, above the slider (secret-2912f: secret-1012-0-logo.webp; hoe-0101: hoe-0101-4-logo.webp); both removed from the slider.
- **28 Dec (3):** /10x: 10X Life logo (camp-2201-1-logo.webp) under the heading, out of the slider.
- **28 Dec (4):** HOE slider: new Deepak poster first (hoe-0101-5.webp). All form sliders: floating 'Tap to view full poster' pill (.ap-tapzoom: tapping finger + gold rings + shine) on the strip's bottom edge; hides after the first poster tap.
- **28 Dec (5):** HOE: gift box (F.beforeTimer) moved right above the timer; timer label 'HOE Retreat starts in'.
- **28 Dec (6):** reviews: fast-drifting award photo strip under the cards (AWARDS in site-content.js, award-01..12.webp 480x640; cups first, then Buddha, then Enlightened Millionaire), 2 at a time, tap to zoom.
- **28 Dec (7):** reviews: 'Program moments' video strip under the award photos (MOMENTS, mv-01..10.mp4 re-encoded 720p crf28 + .webp thumbs), same speed; tap opens the video in the lightbox. Back button now closes a picture/video popup and stops an inline video instead of leaving the page (history step on open/play).
- **28 Dec (8):** program-video strip moved: now between the Secret video and the timer (before the HOE gift box).
- **28 Dec (9):** Deepak answered: HOE stays '2 Days'; no separate HOE WhatsApp group for now; the 'For more details, WhatsApp' line on every page (added to Madurai).
- **28 Dec (10):** story-style viewer for posters, award photos and program videos: swipe or ‹ › for next/previous, '3 / 10' + Instagram bars, video auto-plays the next when it ends; single pictures open alone; Back still closes.
- **28 Dec (11):** viewer ‹ › moved to a bar under the picture/video so they never cover the poster.
- **28 Dec (12):** fix: 'Other upcoming programs' cards vanished after the promise became a photo (they anchor before .ap-promise-img now).
- **28 Dec (13):** HOE: Art & Science of Living poster (hoe-0101-full) moved from the bottom into the top slider as 5th.
- **28 Dec (14):** /secret: full red Secret poster (secret-2912-1-full.webp) above WHY ATTEND (also stays in the slider). /hoe: Welcome 2027 Deepak poster (hoe-0101-5) above WHAT ALL COVERED (also first in the slider).
- **28 Dec (15):** /secret form button: 'FREE! Register Now!'.
- **30 Dec (1):** HOE → Lucky Draw: form title 'LUCKY DRAW - SUBMIT FORM', button 'YES, I AM LUCKY!', sticky 'Lucky Draw - Submit form', ₹3,000 voucher poster (hoe-0101-lucky.webp) first in slider + right above the timer, app popup uses it, admin label 'HOE · Thekkady Lucky Draw (entries)'.
- **30 Dec (2):** HOE order: gift box → timer → Lucky Draw poster (F.afterTimer) → form.
- **30 Dec (3):** next FREE Secret batch: FORMS 'secret-2001f' (20 & 21 Jan 2027 · Wed & Thu, 5.45 AM, countdown 2027-01-20 05:45), /secret → secret-2001f; old secret-2912f kept (rank 1.5, path apply.html?e=secret-2912f). Dated 29 & 30 Dec posters removed from the slider/top until new posters arrive. App event secret-2001. NEEDS DB: add 'secret-2001f' to app_settings open_registrations.
