// Coach's full key notes for a tracker, shown at the top of Notes → Learn (point.js).
// The tick lines are short; everything Deepak sir wrote stays here to open and read.
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const KEYNOTES = {
  ctc: {
    title: "DEEPAK'S CTC · CORPORATE THERI CHAMPIONS 🏆",
    sub: 'Transformational Upskill Retreat · Summa Therika Vidalaamaa?',
    sections: [
      { h: 'Why UPSKILL?', items: [
        'Be Ready for the Future now itself',
        'AI taking away Jobs',
        'Skills make you Rich. Rajini',
        'Cuppu mukkiyam Bigiluuu...'
      ] },
      { h: 'DAY 1', items: [
        '<b>People Management Skills</b> – Family / Spouse / Boss / Subordinate. Avoid Blaming. Avoid Finding Faults. Accept / Appreciate / Help / Support. Stop Trying to Impress others. Avoid EMI. No Ego, Neeya Naanaa. You take Responsibility.',
        '<b>High Performance Team Building</b> – 1 + 1 = ? Sivan + Shakthi = Mass. Rabbit & Tortoise. Indian Cricket Team: Country First / Team Next / Me Last. Watch Chakde Movie.',
        '<b>Problem Solving</b> – Define / 5 Why – Jefferson Pigeon. Fix Deadline like Elon Musk.',
        '<b>Decision Making</b> – First Create Multiple Options, then Choose the Best. Ask Everyone. Ask Experts. Learn from others who already solved your problem. Make decisions without procrastination.'
      ] },
      { h: 'DAY 2', items: [
        '<b>Emotional Intelligence</b> – Meditation',
        '<b>Exercise</b> – Preparation – Sweat',
        '<b>Forgiveness</b> – Remove Waste in Sub Conscious Mind. Jesus – They don\'t know what they did.',
        '<b>Gratitude</b>',
        '<b>AUM</b>',
        '<b>AUM NAMAH SHIVAYA</b>',
        '<b>Meditation</b> – Observe: Body / Breath / Mind / Breath / Sounds / Breath / Repeat / Breath / Silence / Wifi Connected with Nature / Creative Ideas / Solutions / Decisions / What to do next Guidance.',
        '<b>Walking</b>',
        '<b>Goal Setting</b> – Dream Big. Target Achievement: Run / Walk / Crawl. Siruthuli Peru Vellam – Kohli. Oru Kanavu Kandaal... Athai Thinam Muyandral... Oru Naalil Neejamagum.',
        '<b>Sales Excellence</b> – Sales Funnel – Bill Gates. Sell yourself. Use Every Opportunity to prove yourself.',
        '<b>Soft Skills</b> – Public Speaking. Leadership: Be a Follower & Role Model for others. Think Long Term / Pre Plan.',
        '<b>Productivity Multiplier</b> – Time is Money. Focus without Distractions. Mobile in Silent. Avoid Social Media. Use Technology, Systems & Process. Automate. Try to complete an 8 hours job in 4 hours. Earn Double & Triple by Saving your Precious Time.'
      ] },
      { h: 'GAMES', items: [
        'Long Cone Vision – Strike Bottle Cap',
        'Selfie Camera Video On – Insert pen inside bottle',
        'Marker pen – put cap with eyes closed',
        '4 Corner Men – Collect Cones – Play to Win – Full of Speed & Energy',
        'Rope Tug of War',
        'Balloon – One Finger Hold – Right Left Jump Squat',
        'Hoola Loop Ring – Right Left Centre',
        'Don\'t Smile Challenge – Make others Happy. Be useful to the maximum for others. Karnan Story after his death.'
      ] }
    ],
    foot: '4 Colour Cards in your Purse · <b>1 minute Everyday for 21 Days</b> 🏆'
  }
};

// items above are written here (not typed by users), so the small <b> tags are allowed; everything else is escaped
export function keynotesHTML(slug) {
  const k = KEYNOTES[slug]; if (!k) return '';
  return `<details class="kn" open><summary><span class="kn-ic">📜</span><span><b>Key notes</b><small>${esc(k.sub)}</small></span></summary>
    <div class="kn-b"><h3>${esc(k.title)}</h3>
      ${k.sections.map((s) => `<section><h4>${esc(s.h)}</h4><ul>${s.items.map((t) => `<li>${t}</li>`).join('')}</ul></section>`).join('')}
      <p class="kn-foot">${k.foot}</p></div></details>`;
}
