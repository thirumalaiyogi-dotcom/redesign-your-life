// =====================================================================
// Coach & program content — the ONE place to edit DEEPAK'S details.
// Used by the landing page, the sign-in screens, Home and Profile.
// After editing, push to GitHub; the site updates in 1–2 minutes.
// =====================================================================

// Landing page (index.html) on/off.
//   false → the site opens straight on the login screen; program/coach details are hidden.
//   true  → the full landing page with DEEPAK'S details comes back. Nothing else to change.
export const LANDING_PAGE = false;

export const COACH = {
  name: 'DEEPAK Rajkumar',
  title: 'Certified EFT Tapping Specialist',
  org: 'SKSCA Billionaire Research Foundation',
  photo: 'assets/coach/deepak-portrait.webp',
  face: 'assets/coach/deepak-face.webp',
  tagline_ta: 'சிந்தனையை மாற்று, வாழ்க்கையை மாற்று.',
  tagline_en: 'Transform your thinking. Transform your life.',
  intro: 'DEEPAK helps people stop overthinking, laziness, procrastination and stress, scientifically, with simple tools you can use every day.',
  successStories: '8872+',
  pillars: [
    ['crown', 'Millionaire Mindset', 'Think and act like the person you want to become.'],
    ['sparkles', 'Law of Attraction', 'Money psychology and focused intention, made practical.'],
    ['hand', 'Wealth EFT Tapping', 'Release stress and blocks with guided tapping.']
  ],
  awards: [
    ['assets/coach/award-1.webp', 'Recognised at Rise of 4IR, Revolution in Business'],
    ['assets/coach/award-2.webp', 'Honoured on stage for his work'],
    ['assets/coach/award-3.webp', 'Award presentation']
  ],
  community: 'assets/coach/community.webp'
};

export const CONTACT = {
  email: 'dee_deepak2000@yahoo.co.uk',
  phone: '9566664565',
  whatsapp: '919566664565'          // country code + number, no "+"
};

// What members said (shared by DEEPAK; shown on the landing page).
export const TESTIMONIALS = [
  ['Bala', 'assets/coach/t-bala.webp', 'Scientific approach is amazing… I broke all my limitations in just 7 days!'],
  ['Ponraj', 'assets/coach/t-ponraj.webp', 'You helped me to identify what has been stopping me all these years.'],
  ['Dr Ananth', 'assets/coach/t-ananth.webp', 'No more stress! True financial freedom has finally become my reality now.'],
  ['Anu Nair', 'assets/coach/t-anu.webp', 'I have been to so many expensive workshops before, but this is an unbelievable, life-changing experience for me.'],
  ['Sangeetha', 'assets/coach/t-sangeetha.webp', 'Finally I have found scientific answers to my overthinking, laziness and procrastination.'],
  ['Raghupathi', 'assets/coach/t-raghupathi.webp', 'Scaling up my business has become so easy now with easy-to-apply Millionaire Mindset tools and techniques.']
];

// Next workshop. Shown from today until the last day, then hidden automatically.
// Set to null to hide it. registerUrl: paste the Razorpay page link here when you have it.
export const WORKSHOP = {
  title: "DEEPAK'S Science & Psychology of 10X",
  title_ta: 'ஏன் கடினமாக உழைத்தும் எதிர்பார்த்த வளர்ச்சி கிடைப்பதில்லை?',
  days: 7,
  start: '',                        // yyyy-mm-dd (first day). Empty = no dates yet (Nov 18 batch is over; shown as "Coming soon" in EVENTS)
  time: '5:45 AM – 7:30 AM',
  where: 'Zoom (online)',
  whatsappText: '10X',
  registerUrl: ''                   // e.g. 'https://pages.razorpay.com/pl_XXXX/view'
};

// Home "Coming up" list + the poster that pops up when the app opens (js/events.js).
//   start/end: yyyy-mm-dd. A dated event hides itself after its end day (India time).
//   soon: true → no dates yet, shows "Coming soon" until you remove it.
//   popup: true → its poster opens full screen once each time the app is opened, until the end day.
//   whatsappText: the word members send on WhatsApp to book (leave out if there is none yet).
export const EVENTS = [
  { id: 'ctc-2611', title: 'Corporate Theri Champions', sub: '2-day residential boot camp · Winners Hill Resort, Coimbatore',
    when: 'This weekend · Sat 28 & Sun 29 Nov', start: '2026-11-28', end: '2026-11-29',
    poster: 'assets/events/ctc-2611.webp', whatsappText: 'CTC', cta: 'WhatsApp “CTC” to block your seat', popup: true },
  // link: the full page name (short links like /secret work only on Vercel, not on the old github.io address)
  { id: 'secret-2001', title: "DEEPAK'S The One & Only Secret", sub: '2 Days Zoom Live Masterclass · ₹999 → FREE', when: 'Wed 20 & Thu 21 Jan · 5.45 AM to 7.30 AM',
    start: '2027-01-20', end: '2027-01-21', poster: 'assets/events/secret-2001-1.webp', link: 'apply.html?e=secret-2001f', cta: 'Register now · FREE', popup: true },
  { id: 'hoe-0101', title: "DEEPAK'S HOE · Heaven On Earth", sub: 'New Year Ultimate Happiness Retreat · Treetop Resort, Thekkady', when: 'Fri 1 – Sun 3 Jan 2027',
    start: '2027-01-01', end: '2027-01-03', poster: 'assets/events/hoe-0101-lucky.webp', link: 'apply.html?e=hoe-0101', cta: 'Lucky Draw · Submit form', popup: true },
  { id: 'camp-2201', title: "DEEPAK'S Science & Psychology of 10X", sub: '7 Days Zoom Online Workshop · Early Bird ₹99', when: 'From Fri 22 Jan 2027 · 5.45 AM to 7.30 AM',
    start: '2027-01-22', end: '2027-01-28', poster: 'assets/events/camp-2201-5.webp', link: 'apply.html?e=camp-2201', cta: 'Register now · Early Bird ₹99', popup: true }
  // 26 Dec: removed the old "Coming soon · next batch" 10X card; the dated 22 Jan batch above replaces it
];

// ---- helpers ----
export const waLink = (text = '') => `https://wa.me/${CONTACT.whatsapp}${text ? '?text=' + encodeURIComponent(text) : ''}`;

// 'upcoming' | 'live' | null (finished or not set). Uses India time.
export function workshopState(today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })) {
  if (!WORKSHOP?.start) return null;
  const end = new Date(WORKSHOP.start + 'T00:00:00Z'); end.setUTCDate(end.getUTCDate() + (WORKSHOP.days || 1) - 1);
  const last = end.toISOString().slice(0, 10);
  if (today > last) return null;
  return today >= WORKSHOP.start ? 'live' : 'upcoming';
}
export const workshopDate = () => new Date(WORKSHOP.start + 'T00:00:00Z').toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });

// Program registration forms (apply.html, short link /secret). The program's name (key) must also be in the
// app setting open_registrations, or the form says it is closed. Coaches download the list in Admin → Members.
export const FORMS = {
  // HOE · Heaven On Earth, Ultimate Happiness Retreat (Deepak 25 Dec): New Year 2027 at Treetop Resort, Thekkady.
  // An enquiry form (F.words): the team calls them with package & stay details. Short link /hoe (hoe.html).
  'hoe-0101': {
    admin: 'HOE · Thekkady Lucky Draw (entries)', rank: 0,
    title: "DEEPAK'S HOE · HEAVEN ON EARTH",
    subtitle: 'The Art & Science of Living',   // small line under the title (Deepak 26 Dec)
    tag: 'Ultimate Happiness Retreat · The Art and Science of Living',
    headline: '<span class="ap-script">Celebrate</span><b>2027<br><span class="ap-nw">New Year</span></b><span class="ap-script">Like Never Before!</span>',  // Deepak 26 Dec
    logo: 'assets/events/hoe-0101-4-logo.webp',   // 28 Dec (Deepak): logo sits under the heading, not in the slider
    posters: ['assets/events/hoe-0101-lucky.webp', ...[5, 1, 2, 3].map((n) => `assets/events/hoe-0101-${n}.webp`), 'assets/events/hoe-0101-full.webp'],   // 30 Dec: Lucky Draw poster first;   // 28 Dec: new Deepak poster first; the Art & Science poster moved up from the bottom as 5th
    facts: [
      ['🗓️', 'January 1 – 3, 2027 · Friday to Sunday'],
      ['📍', 'Treetop Resort, Thekkady'],
      ['🌿', '2 Days Ultimate Happiness Retreat'],
      ['👨‍👩‍👧‍👦', 'New Year Celebration with Family &amp; Friends']
    ],
    countdown: '2027-01-01T00:00:00+05:30', countdownLabel: 'HOE Retreat starts in', countdownTop: false,  // Deepak 26 Dec: only above the form
    beforeTimer: '<p class="ap-gift-box">🎁 New Year Gift: Bulk Package Special Price Available!</p>',   
    afterTimer: '<figure class="ap-fig ap-lucky"><img class="ap-zoom" src="assets/events/hoe-0101-lucky.webp" width="900" height="1350" loading="lazy" alt="Congratulations! Lucky Draw Winner: ₹3,000 voucher for Deepak\'s HOE, Thekkady"></figure>',   // 30 Dec (Deepak): timer, then the Lucky Draw poster, then the form   // 28 Dec: right above the timer
    extra: `      <section class="ap-why"><h2>WHY ATTEND?</h2>
      <p class="ap-why-top">NEW YEAR. NEW YOU!</p>
      <ul class="ap-tools"><li>Body Detox. Mind &amp; Soul Rejuvenation</li><li>Reset, Recharge &amp; Rediscover 24/7 Happiness Within You</li><li>Unlock your True Potential for 10X Growth</li><li>Wealth Multiplying Personal Transformation</li><li>Unstoppable Energy Blast</li><li>Say Goodbye to Stress</li></ul></section>
      <figure class="ap-fig"><img class="ap-zoom" src="assets/events/hoe-0101-5.webp" width="900" height="1350" loading="lazy" alt="Welcome 2027 New Year celebration at Thekkady with Deepak"></figure>
      <section class="ap-why"><h2>WHAT ALL COVERED?</h2>
      <ul class="ap-tools"><li>7 Powerful Mind Mastery Techniques</li><li>3 Dream Life Manifestation Tools</li><li>New Year Celebrations: Music, Dance, Fun Games &amp; Family Entertainment</li><li>Pranayama, Laughing Yoga &amp; Himalayan Meditation</li><li>Trekking &amp; Time for Sightseeing</li><li>Festive Buffet Feast</li></ul></section>
      <section class="ap-why"><h2>THEKKADY SPECIAL EXPERIENCES</h2>
      <div class="ap-chips"><span>🚤 Boating</span><span>🚙 Jeep Safari</span><span>🐘 Elephant Ride</span><span>🎭 Kathakali</span><span>⚔️ Kalaripayattu</span></div></section>
      <section class="ap-video"><video controls playsinline preload="metadata" width="478" height="850" poster="assets/events/camp-2201-video-b.webp" src="assets/events/camp-2201-video-b.mp4"></video></section>
      <section class="ap-mentor"><h2>ABOUT YOUR 10X MENTOR</h2>
      <p><b>DEEPAK RAJKUMAR</b>, BE, MBA</p>
      <ul><li>Certified EFT Tapping MINDSET Specialist</li><li>India's First 10X LIFE COACH</li><li>Ex Marketing Manager: TATA, FIAT &amp; ENFIELD</li></ul>
      <figure class="ap-promise-img"><img class="ap-zoom" src="assets/events/promise-deepak.webp" width="800" height="1190" loading="lazy" alt="It's my Promise to you! Deepak, India's first 10X Life Coach. 100% Guaranteed Results"></figure>
      <div class="ap-rev" data-reviews></div>
      <div class="ap-photos">
        <img class="wide" src="assets/events/deepak-award-1.webp" alt="Deepak receiving an award on stage" loading="lazy" width="760" height="506">
        <img src="assets/events/deepak-award-2.webp" alt="Deepak with an award shield" loading="lazy" width="360" height="498">
        <img src="assets/events/deepak-award-4.webp" alt="Deepak at the YES event stall" loading="lazy" width="700" height="716">
        <img class="wide" src="assets/events/deepak-award-3.webp" alt="Deepak receiving an award at Rise of 4IR" loading="lazy" width="760" height="760">
      </div></section>
      <section class="ap-video"><video controls playsinline preload="metadata" width="960" height="540" poster="assets/events/camp-2201-video-secret.webp" src="assets/events/camp-2201-video-secret.mp4"></video></section>`,
    doneGreen: true,   // tick + Thank you in green (Deepak 26 Dec)
    words: { form: 'LUCKY DRAW - SUBMIT FORM', go: 'YES, I AM LUCKY!', busy: 'Submitting…', done: 'Thank you!',   // 30 Dec: enquiry → Lucky Draw (Deepak)
      doneLine: 'You are in the Lucky Draw 🎉 Our team will contact you shortly.', ticker: '',   // Deepak 26 Dec: keep it simple
      reopen: '✅ Lucky Draw entry sent · Join the WhatsApp group', gift: 'Share this New Year retreat with your family &amp; friends. Celebrate 2027 together!', shareHead: 'Enquire here 👇' },
    sticky: { bar: 'Heaven On Earth · 2 Days · Jan 1–3 · Thekkady', label: 'Lucky Draw - Submit form' },
    motto: '',
    blurb: 'Reset, recharge & rediscover 24/7 happiness within you.',
    stories: { label: 'View 8,872+ Success Stories', url: 'https://rzp.io/l/oKIz21WC8N' },
    group: 'https://chat.whatsapp.com/KgentBP4rdN4trKqznn3Dw',
    song: 'assets/audio/song-ennam-1.mp3',
    after: '📲 For more details, WhatsApp <b>“HOE”</b> @ <a href="https://wa.me/919566664565?text=HOE" target="_blank" rel="noopener">95666 64565</a>',
    path: 'hoe'
  },
  // 7 Days Zoom workshop (Deepak, 22 Dec). No form: the Razorpay page takes the details and the ₹99 (pay below).
  // Short link /10x (10x.html: apply.html with this program's link preview).
  'camp-2201': {
    title: "DEEPAK'S SCIENCE & PSYCHOLOGY OF 10X",
    tag: 'Your Search for 10X GROWTH ends here!',
    // Deepak 23 Dec: "Top most... Bold, Big & Stylish Title" above the posters (the card no longer repeats the tag)
    headline: '<span class="ap-script">Your Search for</span><b>10X Growth</b><span class="ap-script">Ends Here!</span>',
    // 3, 6 and 11 are shown whole on the page instead (Deepak 24 Dec), tap to enlarge
    logo: 'assets/events/camp-2201-1-logo.webp?v2',   // 28 Dec (Deepak): logo sits under the heading, not in the slider
    posters: [2, 4, 5, 7, 8, 9, 10].map((n) => `assets/events/camp-2201-${n}.webp`),
    facts: [
      ['👨🏻‍💻', '7 Days Zoom Online Workshop'],
      ['🗓️', '22/01/27 · Friday Onwards'],
      ['⏰', '5.45 AM to 7.30 AM'],
      ['🎟️', 'Investment <s class="ap-old">Rs 4,999</s> <span class="ap-slash">/</span> Early Bird <b class="ap-free">Rs 99</b>']
    ],
    extra: `<figure class="ap-fig"><img class="ap-zoom" src="assets/events/camp-2201-full3.webp" width="1080" height="1432" loading="lazy" alt="What is stopping your growth? Poster"></figure>
      <figure class="ap-fig"><img class="ap-zoom" src="assets/events/camp-2201-full6.webp" width="1080" height="1432" loading="lazy" alt="Not growing 10X? Poster"></figure>
      <section class="ap-why"><h2>WHY ATTEND?</h2>
      <p class="ap-why-top">STOP CHASING. START ATTRACTING!</p>
      <p class="ap-why-sub"><b>7 Scientific 10X Tools in 7 Days!</b></p>
      <ol class="ap-tools"><li>Millionaire Mindset</li><li>Peak Performance Blueprint</li><li>Neuroscientific Law of Attraction</li>
        <li>Billionaire Money Psychology</li><li>Profit First Habits</li><li>Wealth Multiplier EFT Tapping</li><li>Energy Healing Zen Meditation</li></ol>
      <p class="ap-why-lead">Not Growing 10X? This program is for you!</p></section>
      <section class="ap-video"><video controls playsinline preload="metadata" width="720" height="1280" poster="assets/events/camp-2201-video.webp" src="assets/events/camp-2201-video-2.mp4"></video>
        <video controls playsinline preload="metadata" width="478" height="850" poster="assets/events/camp-2201-video-b.webp" src="assets/events/camp-2201-video-b.mp4"></video></section>
      <section class="ap-mentor"><h2>ABOUT YOUR 10X MENTOR</h2>
      <p><b>DEEPAK RAJKUMAR</b>, BE, MBA</p>
      <ul><li>Certified EFT Tapping MINDSET Specialist</li><li>India's First 10X LIFE COACH</li><li>Ex Marketing Manager: TATA, FIAT &amp; ENFIELD</li></ul>
      <figure class="ap-promise-img"><img class="ap-zoom" src="assets/events/promise-deepak.webp" width="800" height="1190" loading="lazy" alt="It's my Promise to you! Deepak, India's first 10X Life Coach. 100% Guaranteed Results"></figure>
      <div class="ap-rev" data-reviews></div>
      <div class="ap-photos">
        <img class="wide" src="assets/events/deepak-award-1.webp" alt="Deepak receiving an award on stage" loading="lazy" width="760" height="506">
        <img src="assets/events/deepak-award-2.webp" alt="Deepak with an award shield" loading="lazy" width="360" height="498">
        <img src="assets/events/deepak-award-4.webp" alt="Deepak at the YES event stall" loading="lazy" width="700" height="716">
        <img class="wide" src="assets/events/deepak-award-3.webp" alt="Deepak receiving an award at Rise of 4IR" loading="lazy" width="760" height="760">
      </div></section>
      <section class="ap-video"><video controls playsinline preload="metadata" width="960" height="540" poster="assets/events/camp-2201-video-secret.webp" src="assets/events/camp-2201-video-secret.mp4"></video></section>`,
    // the big button opens Deepak's Razorpay page; coming back (or Razorpay's redirect to /10x?paid=1) opens the join pop-up
    countdown: '2027-01-22T05:45:00+05:30',
    pay: { url: 'https://rzp.io/rzp/iAG3XDF', label: 'Register now · Early Bird ₹99', short: 'Register now · ₹99', bar: '7 Days 10X Life Transformation - 22/01/27 Onwards', note: 'Secure payment by Razorpay · UPI / GPay / Card' },
    motto: '',
    blurb: 'Scientific tools for real-time results only.',
    stories: { label: 'View 8,872+ Success Stories', url: 'https://rzp.io/l/oKIz21WC8N' },
    group: 'https://chat.whatsapp.com/KgentBP4rdN4trKqznn3Dw',
    song: 'assets/audio/song-ennam-1.mp3',
    after: '📲 For more details, WhatsApp <b>“10X”</b> @ <a href="https://wa.me/919566664565?text=10X" target="_blank" rel="noopener">95666 64565</a>',
    path: '10x'
  },
  'secret-2312': {
    after: '📲 For more details, WhatsApp <b>“10X”</b> @ <a href="https://wa.me/919566664565?text=10X" target="_blank" rel="noopener">95666 64565</a>',   // 28 Dec: on every page
    admin: 'Secret · YES Madurai (₹999)', rank: 2,   // name in Admin → Registrations
    title: "DEEPAK'S The One & Only Secret",
    tag: 'கனவு மெய்ப்பட · Your Search for 10X Growth Ends here!',
    // first: Deepak at the YES stall (Deepak, 19 Dec: "as first picture in YES Registration form only")
    posters: ['assets/events/secret-2312-yes.webp', 'assets/events/secret-1012-0.webp', ...['1', '2b', '8', '3', '4', '5', '6', '7', '9'].map((n) => `assets/events/secret-2312-${n}.webp`)],
    facts: [
      ['👨🏻‍💻', '2 Days Zoom Live Masterclass'],
      ['🗓️', '23 & 24 Dec 2026 · Wednesday & Thursday'],
      ['⏰', '5.45 AM to 7.30 AM'],
      ['💰', 'Investment <b class="ap-big">Rs 999</b>'],
      ['🎁', '<b>10X GIFT</b> - FREE for all YES Members'],
      ['🛡️', "Deepak's Promise: 100% Guaranteed Results"]
    ],
    timings: ['5.45 AM to 7.30 AM'],
    motto: 'STOP CHASING. START ATTRACTING',
    blurb: 'Scientific tools for real-time results only.',
    stories: { label: 'View 8,872+ Success Stories', url: 'https://rzp.io/l/oKIz21WC8N' },
    group: 'https://chat.whatsapp.com/LrFGG7YvXNP3ZX0p9vwTQr',
    song: 'assets/audio/song-ennam-1.mp3',          // "எண்ணம் போல் வாழ்க்கை" (two versions), plays on a loop (js/apply.js)
    path: 'madurai'
  },
  // Same 23 & 24 Dec masterclass for everyone: FREE for the first 25 early birds. Short link /secret (Deepak, 19 Dec).
  // 29 & 30 Dec 2026 masterclass (Deepak 24 Dec): /secret now points here; same page as 23 Dec + the /10x look
  // (big title, reviews poster, Secret video, sticky bar). The 7-day videos are left out.
  // Next batch (Deepak 30 Dec): 20 & 21 Jan 2027 · Wed & Thu, same page as 29 & 30 Dec; /secret points here. New posters to come.
  'secret-2001f': {
    admin: 'Secret · 20 & 21 Jan (FREE)', rank: 1,   // name in Admin → Registrations
    title: "DEEPAK'S The One & Only Secret",
    tag: 'கனவு மெய்ப்பட · Your Search for 10X Growth Ends here!',
    headline: '<span class="ap-script">Transform your Thinking.</span><b class="ap-hl-2">Transform your Life</b>',  // Deepak 26 Dec
    logo: 'assets/events/secret-1012-0-logo.webp',   // 28 Dec (Deepak): logo sits under the heading, not in the slider
    posters: ['assets/events/secret-2001-2.webp', 'assets/events/secret-2001-1.webp', ...   // 30 Dec: same posters with the date changed to 20 & 21 Jan
      ['8', '3', '4', '5', '6', '7', '9'].map((n) => `assets/events/secret-2312-${n}.webp`)],
    facts: [
      ['👨🏻‍💻', '2 Days Zoom Live Masterclass'],
      ['🗓️', '20 & 21 Jan 2027 · Wednesday & Thursday'],
      ['⏰', '5.45 AM to 7.30 AM'],
      ['🎟️', '<s class="ap-old">₹999/-</s> <span class="ap-slash">/</span> <b class="ap-free">FREE!</b> for the first 25 Early Birds']
    ],
    // Deepak's text, 20 Dec 2026 (shown under the details, above the form)
    extra: `<figure class="ap-fig"><img class="ap-zoom" src="assets/events/secret-2001-1-full.webp" width="1283" height="1600" loading="lazy" alt="The One and Only Secret: 2 days live masterclass, 20 and 21 January, free"></figure>
      <section class="ap-why"><h2>WHY ATTEND?</h2>
      <p class="ap-why-top">STOP CHASING. START ATTRACTING</p>
      <ul><li>Scientific Mind Mastery Techniques to develop <b>Lazer Sharp Focus, Creativity &amp; Problem Solving Skills</b></li>
        <li>Achieve <b>10X Growth &amp; Wealth</b> to Manifest your Dream Life effortlessly</li>
        <li><b>Stop</b> Overthinking, Laziness, Procrastination &amp; Stress <b>permanently</b></li></ul>
      <p class="ap-why-lead">Not Growing 10X? This program is for you!</p></section>
      <section class="ap-video"><video controls playsinline preload="metadata" width="478" height="850" poster="assets/events/camp-2201-video-b.webp" src="assets/events/camp-2201-video-b.mp4"></video></section>
      <section class="ap-mentor"><h2>ABOUT YOUR 10X MENTOR</h2>
      <p><b>DEEPAK RAJKUMAR</b>, BE, MBA</p>
      <ul><li>Certified EFT Tapping MINDSET Specialist</li><li>India's First 10X LIFE COACH</li><li>Ex Marketing Manager: TATA, FIAT &amp; ENFIELD</li></ul>
      <figure class="ap-promise-img"><img class="ap-zoom" src="assets/events/promise-deepak.webp" width="800" height="1190" loading="lazy" alt="It's my Promise to you! Deepak, India's first 10X Life Coach. 100% Guaranteed Results"></figure>
      <div class="ap-rev" data-reviews></div>
      <div class="ap-photos">
        <img class="wide" src="assets/events/deepak-award-1.webp" alt="Deepak receiving an award on stage" loading="lazy" width="760" height="506">
        <img src="assets/events/deepak-award-2.webp" alt="Deepak with an award shield" loading="lazy" width="360" height="498">
        <img src="assets/events/deepak-award-4.webp" alt="Deepak at the YES event stall" loading="lazy" width="700" height="716">
        <img class="wide" src="assets/events/deepak-award-3.webp" alt="Deepak receiving an award at Rise of 4IR" loading="lazy" width="760" height="760">
      </div></section>
      <section class="ap-video"><video controls playsinline preload="metadata" width="960" height="540" poster="assets/events/camp-2201-video-secret.webp" src="assets/events/camp-2201-video-secret.mp4"></video></section>`,
    countdown: '2027-01-20T05:45:00+05:30', countdownTop: false,  // Deepak 26 Dec: only above the form
    // shown in the "Registered!" pop-up (Deepak 25 Dec): it's a paid program, free for them
    freeNote: { was: '₹999', line: 'You got this ₹999 masterclass FREE as an Early Bird 🎁' },
    sticky: { bar: 'The One & Only Secret · 20 & 21 Jan · 5.45 AM', label: 'FREE · Join now' },
    words: { go: 'FREE! Register Now!' },   // 28 Dec (Deepak): the button says FREE! then Register Now!
    timings: ['5.45 AM to 7.30 AM'],
    motto: '',                                      // already at the top of WHY ATTEND? (Deepak, 21 Dec)
    blurb: 'Scientific tools for real-time results only.',
    stories: { label: 'View 8,872+ Success Stories', url: 'https://rzp.io/l/oKIz21WC8N' },
    group: 'https://chat.whatsapp.com/KgentBP4rdN4trKqznn3Dw',   // Deepak, 20 Dec
    song: 'assets/audio/song-ennam-1.mp3',          // same song as /madurai
    // shown only after they register (Deepak, 19 Dec)
    after: '📲 For more details, WhatsApp <b>“10X”</b> @ <a href="https://wa.me/919566664565?text=10X" target="_blank" rel="noopener">95666 64565</a>',
    path: 'secret'
  },
  'secret-2912f': {
    admin: 'Secret · 29 & 30 Dec (FREE)', rank: 1.5,   // name in Admin → Registrations
    title: "DEEPAK'S The One & Only Secret",
    tag: 'கனவு மெய்ப்பட · Your Search for 10X Growth Ends here!',
    headline: '<span class="ap-script">Transform your Thinking.</span><b class="ap-hl-2">Transform your Life</b>',  // Deepak 26 Dec
    logo: 'assets/events/secret-1012-0-logo.webp',   // 28 Dec (Deepak): logo sits under the heading, not in the slider
    posters: ['assets/events/secret-2912-2.webp', 'assets/events/secret-2912-1.webp', ...['8', '3', '4', '5', '6', '7', '9'].map((n) => `assets/events/secret-2312-${n}.webp`)],
    facts: [
      ['👨🏻‍💻', '2 Days Zoom Live Masterclass'],
      ['🗓️', '29 & 30 Dec 2026 · Tuesday & Wednesday'],
      ['⏰', '5.45 AM to 7.30 AM'],
      ['🎟️', '<s class="ap-old">₹999/-</s> <span class="ap-slash">/</span> <b class="ap-free">FREE!</b> for the first 25 Early Birds']
    ],
    // Deepak's text, 20 Dec 2026 (shown under the details, above the form)
    extra: `<figure class="ap-fig"><img class="ap-zoom" src="assets/events/secret-2912-1-full.webp" width="1283" height="1600" loading="lazy" alt="The One and Only Secret: 2 days live masterclass, 29 and 30 December, free"></figure>
      <section class="ap-why"><h2>WHY ATTEND?</h2>
      <p class="ap-why-top">STOP CHASING. START ATTRACTING</p>
      <ul><li>Scientific Mind Mastery Techniques to develop <b>Lazer Sharp Focus, Creativity &amp; Problem Solving Skills</b></li>
        <li>Achieve <b>10X Growth &amp; Wealth</b> to Manifest your Dream Life effortlessly</li>
        <li><b>Stop</b> Overthinking, Laziness, Procrastination &amp; Stress <b>permanently</b></li></ul>
      <p class="ap-why-lead">Not Growing 10X? This program is for you!</p></section>
      <section class="ap-video"><video controls playsinline preload="metadata" width="478" height="850" poster="assets/events/camp-2201-video-b.webp" src="assets/events/camp-2201-video-b.mp4"></video></section>
      <section class="ap-mentor"><h2>ABOUT YOUR 10X MENTOR</h2>
      <p><b>DEEPAK RAJKUMAR</b>, BE, MBA</p>
      <ul><li>Certified EFT Tapping MINDSET Specialist</li><li>India's First 10X LIFE COACH</li><li>Ex Marketing Manager: TATA, FIAT &amp; ENFIELD</li></ul>
      <figure class="ap-promise-img"><img class="ap-zoom" src="assets/events/promise-deepak.webp" width="800" height="1190" loading="lazy" alt="It's my Promise to you! Deepak, India's first 10X Life Coach. 100% Guaranteed Results"></figure>
      <div class="ap-rev" data-reviews></div>
      <div class="ap-photos">
        <img class="wide" src="assets/events/deepak-award-1.webp" alt="Deepak receiving an award on stage" loading="lazy" width="760" height="506">
        <img src="assets/events/deepak-award-2.webp" alt="Deepak with an award shield" loading="lazy" width="360" height="498">
        <img src="assets/events/deepak-award-4.webp" alt="Deepak at the YES event stall" loading="lazy" width="700" height="716">
        <img class="wide" src="assets/events/deepak-award-3.webp" alt="Deepak receiving an award at Rise of 4IR" loading="lazy" width="760" height="760">
      </div></section>
      <section class="ap-video"><video controls playsinline preload="metadata" width="960" height="540" poster="assets/events/camp-2201-video-secret.webp" src="assets/events/camp-2201-video-secret.mp4"></video></section>`,
    countdown: '2026-12-29T05:45:00+05:30', countdownTop: false,  // Deepak 26 Dec: only above the form
    // shown in the "Registered!" pop-up (Deepak 25 Dec): it's a paid program, free for them
    freeNote: { was: '₹999', line: 'You got this ₹999 masterclass FREE as an Early Bird 🎁' },
    sticky: { bar: 'The One & Only Secret · 29 & 30 Dec · 5.45 AM', label: 'FREE · Join now' },
    words: { go: 'FREE! Register Now!' },   // 28 Dec (Deepak): the button says FREE! then Register Now!
    timings: ['5.45 AM to 7.30 AM'],
    motto: '',                                      // already at the top of WHY ATTEND? (Deepak, 21 Dec)
    blurb: 'Scientific tools for real-time results only.',
    stories: { label: 'View 8,872+ Success Stories', url: 'https://rzp.io/l/oKIz21WC8N' },
    group: 'https://chat.whatsapp.com/KgentBP4rdN4trKqznn3Dw',   // Deepak, 20 Dec
    song: 'assets/audio/song-ennam-1.mp3',          // same song as /madurai
    // shown only after they register (Deepak, 19 Dec)
    after: '📲 For more details, WhatsApp <b>“10X”</b> @ <a href="https://wa.me/919566664565?text=10X" target="_blank" rel="noopener">95666 64565</a>',
    path: 'apply.html?e=secret-2912f'
  },
  // 23 & 24 Dec form (over): kept so its list stays in Admin
  'secret-2312f': {
    admin: 'Secret · 23 & 24 Dec (FREE)', rank: 3,   // name in Admin → Registrations
    title: "DEEPAK'S The One & Only Secret",
    tag: 'கனவு மெய்ப்பட · Your Search for 10X Growth Ends here!',
    posters: ['assets/events/secret-1012-0.webp', ...['free1', 'free2', '8', '3', '4', '5', '6', '7', '9'].map((n) => `assets/events/secret-2312-${n}.webp`)],
    facts: [
      ['👨🏻‍💻', '2 Days Zoom Live Masterclass'],
      ['🗓️', '23 & 24 Dec 2026 · Wednesday & Thursday'],
      ['⏰', '5.45 AM to 7.30 AM'],
      ['🎟️', '<s class="ap-old">Rs 999/-</s> <span class="ap-slash">/</span> <b class="ap-free">FREE!</b> for the first 25 Early Birds']
    ],
    // Deepak's text, 20 Dec 2026 (shown under the details, above the form)
    extra: `<section class="ap-why"><h2>WHY ATTEND?</h2>
      <p class="ap-why-top">STOP CHASING. START ATTRACTING</p>
      <ul><li>Scientific Mind Mastery Techniques to develop <b>Lazer Sharp Focus, Creativity &amp; Problem Solving Skills</b></li>
        <li>Achieve <b>10X Growth &amp; Wealth</b> to Manifest your Dream Life effortlessly</li>
        <li><b>Stop</b> Overthinking, Laziness, Procrastination &amp; Stress <b>permanently</b></li></ul>
      <p class="ap-why-lead">Not Growing 10X? This program is for you!</p></section>
      <section class="ap-mentor"><h2>ABOUT YOUR 10X MENTOR</h2>
      <p><b>DEEPAK RAJKUMAR</b>, BE, MBA</p>
      <ul><li>Certified EFT Tapping MINDSET Specialist</li><li>India's First 10X LIFE COACH</li><li>Ex Marketing Manager: TATA, FIAT &amp; ENFIELD</li></ul>
      <figure class="ap-promise-img"><img class="ap-zoom" src="assets/events/promise-deepak.webp" width="800" height="1190" loading="lazy" alt="It's my Promise to you! Deepak, India's first 10X Life Coach. 100% Guaranteed Results"></figure>
      <div class="ap-photos">
        <img class="wide" src="assets/events/deepak-award-1.webp" alt="Deepak receiving an award on stage" loading="lazy" width="760" height="506">
        <img src="assets/events/deepak-award-2.webp" alt="Deepak with an award shield" loading="lazy" width="360" height="498">
        <img src="assets/events/deepak-award-4.webp" alt="Deepak at the YES event stall" loading="lazy" width="700" height="716">
        <img class="wide" src="assets/events/deepak-award-3.webp" alt="Deepak receiving an award at Rise of 4IR" loading="lazy" width="760" height="760">
      </div></section>`,
    timings: ['5.45 AM to 7.30 AM'],
    motto: '',                                      // already at the top of WHY ATTEND? (Deepak, 21 Dec)
    blurb: 'Scientific tools for real-time results only.',
    stories: { label: 'View 8,872+ Success Stories', url: 'https://rzp.io/l/oKIz21WC8N' },
    group: 'https://chat.whatsapp.com/KgentBP4rdN4trKqznn3Dw',   // Deepak, 20 Dec
    song: 'assets/audio/song-ennam-1.mp3',          // same song as /madurai
    // shown only after they register (Deepak, 19 Dec)
    after: '📲 For more details, WhatsApp <b>“10X”</b> @ <a href="https://wa.me/919566664565?text=10X" target="_blank" rel="noopener">95666 64565</a>',
    path: 'apply.html?e=secret-2312f'
  },
  // The 10 Dec 2026 masterclass form (over) — kept so its list stays in Admin
  'secret-1012': {
    admin: 'Secret · 10 Dec', rank: 4,   // name in Admin → Registrations
    title: "DEEPAK'S The One & Only Secret",
    tag: 'Your Search for 10X Growth Ends here!',
    posters: ['assets/events/secret-1012-0.webp', 'assets/events/secret-1012-e1.webp', 'assets/events/secret-1012-e2.webp', 'assets/events/secret-1012-e3.webp', 'assets/events/secret-1012-e4.webp'],
    facts: [
      ['👨🏻‍💻', 'Zoom Online Workshop'],
      ['🗓️', '10 Dec 2026 · Thursday'],
      ['⏰', '7.30 PM to 9.15 PM (Evening)'],
      ['💰', 'Investment Rs 999'],
      ['🎁', '<b>FREE</b> for the first 25 Early Birds']
    ],
    timings: ['7.30 PM to 9.15 PM'],
    motto: 'STOP CHASING. START ATTRACTING',
    blurb: 'Scientific tools for real-time results only.',
    stories: { label: 'View 8,872+ Success Stories', url: 'https://rzp.io/l/oKIz21WC8N' },
    group: 'https://chat.whatsapp.com/KgentBP4rdN4trKqznn3Dw',
    path: 'apply.html?e=secret-1012'
  }
};

// Member reviews with their photos (Deepak 26 Dec, Trustpilot-style row): faces on top, the chosen one's words below.
export const REVIEWS = [
  { name: 'Bala', img: 'review-bala', text: 'Scientific Approach is Amazing… I broke all my limitations in just 7 Days!' },
  { name: 'Ponraj', img: 'review-ponraj', text: 'You helped me to identify what has been stopping me all these years.' },
  { name: 'Dr Ananth', short: 'Ananth', img: 'review-ananth', text: 'No more Stress! True Financial Freedom has finally become my reality now.' },
  { name: 'Anu Nair', short: 'Anu', img: 'review-anu', text: 'I have been to so many expensive workshops before, but this is an unbelievable life-changing experience for me.' },
  { name: 'Sangeetha', img: 'review-sangeetha', text: 'Finally I have found Scientific Answers to my Overthinking, Laziness & Procrastination.' },
  { name: 'Raghupathi', short: 'Raghu', img: 'review-raghupathi', text: 'Scaling up my Business has become so easy now with easy to apply Millionaire Mindset Tools & Techniques.' }
];


// "Other upcoming programs" on every form page, between the mentor points and DEEPAK'S PROMISE (Deepak 26 Dec).
// The page you are on is left out (matched by form key).
// Award photos shown under "What our mentees say" (Deepak 28 Dec): cups (Millionaire Money Miracle) first, then the
// Buddha awards (Avatar retreat), then Enlightened Millionaire. Files: assets/events/award-NN.webp (480x640).
export const AWARDS = Array.from({ length: 12 }, (_, i) => `award-${String(i + 1).padStart(2, '0')}`);

// Program videos under the award photos (Deepak 28 Dec): assets/events/mv-NN.mp4 + mv-NN.webp (480x640 cover)
export const MOMENTS = Array.from({ length: 10 }, (_, i) => `mv-${String(i + 1).padStart(2, '0')}`);

export const UPCOMING = [
  { key: 'secret-2001f', path: 'secret', img: 'assets/events/secret-1012-0.webp', title: "DEEPAK'S THE ONE & ONLY SECRET", sub: '2 Days Life Transformation · Online' },
  { key: 'camp-2201', path: '10x', img: 'assets/brand/logo-red-300.webp', title: "DEEPAK'S SCIENCE & PSYCHOLOGY OF 10X", sub: '7 Days 10X Growth Journey · Online' },
  { key: 'hoe-0101', path: 'hoe', img: 'assets/events/hoe-0101-4.webp', title: "DEEPAK'S HOE · HEAVEN ON EARTH", sub: '2 Days Ultimate Happiness Retreat · New Year Celebrations @ Thekkady' }
];
