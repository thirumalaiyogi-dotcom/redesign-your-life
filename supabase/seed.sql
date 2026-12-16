-- =====================================================================
-- DEEPAK'S Redesign Your Life — seed.sql  (run last)
-- Production reference data only: trackers, the 58 activities with the
-- client's original names, badges and point settings.
-- No members or scores are seeded. Safe to run more than once.
-- =====================================================================

insert into public.app_settings(key, value, description) values
  ('timezone',               '"Asia/Kolkata"', 'Day boundary for check-ins'),
  ('daily_completion_bonus', '20', 'Points when every activity is done in a day'),
  ('streak7_bonus',          '30', 'Points on every 7th day of an unbroken streak'),
  ('perfect_week_bonus',     '50', 'Points when every activity is done every day Mon-Sun'),
  ('streak_min_daily',       '1',  'Ticks needed in a day for it to count toward a streak'),
  ('not_done_points',        '10', 'Points for an honest ✗ Not done (never more than ✓)'),
  ('now_points',             '100', 'Points for watching NOW fully, once a day'),
  ('bg_song',                '{"on": true, "vol": 15}', 'Background song on member pages: on/off and volume 0-100'),
  ('now_min_seconds',        '60', 'NOW must be open at least this long before I was in the NOW gives points'),
  ('open_registrations',     '["secret-1012"]', 'Program registration forms that are open (apply.html?e=<name>)')
on conflict (key) do nothing;

insert into public.tracker_categories(slug, name, tagline, color, icon, sort_order) values
  ('wealth', 'Wealth Habits', 'Small daily habits that build health, focus and abundance.', '#e7b54a', 'sun', 1),
  ('conscious', 'Conscious Habits', 'Stop | Reduce | Take control.', '#e0605a', 'eye', 2),
  ('karma', 'Karma Activities', 'Aware > Apply > Reflect > Transform.', '#f08a3c', 'infinity', 3),
  ('champion', 'Champion Mindsets', 'Train your mind like a champion.', '#5b8cf0', 'trophy', 4)
on conflict (slug) do update set name = excluded.name, tagline = excluded.tagline,
  color = excluded.color, icon = excluded.icon, sort_order = excluded.sort_order;

insert into public.activities(category_id, number, default_name, description, icon, image_path, points)
select c.id, v.number, v.default_name, v.description, v.icon, v.image_path, 20
from (values
  ('wealth', 1, 'E Wakeup', 'Rise early, before the day starts rushing you.', 'sunrise', 'wealth-01.webp'),
  ('wealth', 2, 'E Bowel', 'Clear your system early. A light body starts a light day.', 'leaf', 'wealth-02.webp'),
  ('wealth', 3, 'Hydrate', 'Drink water first thing, then through the day.', 'glass-water', 'wealth-03.webp'),
  ('wealth', 4, 'Forgiveness', 'Release one grudge and free that energy.', 'heart-handshake', 'wealth-04.webp'),
  ('wealth', 5, 'Gratitude', 'Write three things you are thankful for.', 'heart', 'wealth-05.webp'),
  ('wealth', 6, 'Affirmations', 'Speak your affirmations aloud with feeling.', 'mic', 'wealth-06.webp'),
  ('wealth', 7, 'Journaling', 'Write today’s page, honestly.', 'notebook-pen', 'wealth-07.webp'),
  ('wealth', 8, 'Revision', 'Revise what you learned. Learn, revise, grow.', 'book-open', 'wealth-08.webp'),
  ('wealth', 9, 'Move Body EFT', 'Move, stretch and tap through EFT points.', 'activity', 'wealth-09.webp'),
  ('wealth', 10, 'Meditate CBV', 'Sit still and breathe for your set minutes.', 'flower-2', 'wealth-10.webp'),
  ('wealth', 11, 'E Be Happy', 'Choose one moment of joy on purpose.', 'smile', 'wealth-11.webp'),
  ('wealth', 12, 'Live VBS', 'Look at your vision board and feel it real.', 'image', 'wealth-12.webp'),
  ('wealth', 13, 'Ikigai L', 'Take one action toward your purpose.', 'compass', 'wealth-13.webp'),
  ('wealth', 14, 'Unique Skill', 'Practise the skill only you can offer.', 'lightbulb', 'wealth-14.webp'),
  ('wealth', 15, 'Giving', 'Give something: time, help, money or kindness.', 'gift', 'wealth-15.webp'),
  ('wealth', 16, '80/20 To Do List', 'Finish the 20% of tasks that move 80%.', 'list-checks', 'wealth-16.webp'),
  ('conscious', 1, 'Late Night Sleep', 'Slept on time and protected tomorrow’s energy.', 'moon', 'conscious-01.webp'),
  ('conscious', 2, 'Mobile Distractions', 'Used the phone with intention, not on autopilot.', 'smartphone', 'conscious-02.webp'),
  ('conscious', 3, 'News', 'Chose what to take in instead of doom-scrolling.', 'newspaper', 'conscious-03.webp'),
  ('conscious', 4, 'Sugar', 'Kept sugar in check today.', 'candy', 'conscious-04.webp'),
  ('conscious', 5, 'Environment', 'Kept your space clean and supportive.', 'house', 'conscious-05.webp'),
  ('conscious', 6, 'Friends', 'Spent time with people who lift you.', 'users', 'conscious-06.webp'),
  ('conscious', 7, 'False Identity', 'Acted as your true self, not a mask.', 'venetian-mask', 'conscious-07.webp'),
  ('conscious', 8, 'Mental Diarrhea - FAW', 'Caught fear, anxiety and worry loops early.', 'cloud-lightning', 'conscious-08.webp'),
  ('conscious', 9, 'Excuses', 'Did it now instead of later.', 'clock', 'conscious-09.webp'),
  ('conscious', 10, 'Chasing Money', 'Chased value and purpose, and let money follow.', 'coins', 'conscious-10.webp'),
  ('karma', 1, 'Cycle - Desire + Action + Memory - Repeat', 'Notice one desire-action-memory loop you repeated.', 'infinity', 'karma-01.webp'),
  ('karma', 2, 'Action Reaction', 'Pause before reacting. Choose the response.', 'repeat', 'karma-02.webp'),
  ('karma', 3, 'Cause & Effect', 'Trace one result back to its cause.', 'refresh-cw', 'karma-03.webp'),
  ('karma', 4, 'What Is in Your Cup', 'What spilled out when you were shaken today?', 'coffee', 'karma-04.webp'),
  ('karma', 5, 'Thought Pattern', 'Catch a repeating thought and question it.', 'brain', 'karma-05.webp'),
  ('karma', 6, 'Intention', 'Set a clear intention before you act.', 'target', 'karma-06.webp'),
  ('karma', 7, 'Tathastu', 'Speak only what you want to come true.', 'hand', 'karma-07.webp'),
  ('karma', 8, 'Accounts - Karmic Debt', 'Settle one pending account: word, money or apology.', 'scale', 'karma-08.webp'),
  ('karma', 9, 'Forgiveness & Gratitude', 'Forgive one person and thank another.', 'sun', 'karma-09.webp'),
  ('karma', 10, 'Responsibility', 'It starts with you. Own one outcome fully.', 'shield-check', 'karma-10.webp'),
  ('karma', 11, 'Conscious Choice', 'Make one choice slowly and on purpose.', 'signpost', 'karma-11.webp'),
  ('karma', 12, 'God Vs Free Will', 'Reflect on what is yours to do and what to surrender.', 'sparkles', 'karma-12.webp'),
  ('karma', 13, 'Mango Seed', 'Plant a seed today whose fruit others will eat.', 'sprout', 'karma-13.webp'),
  ('karma', 14, 'Salliyan Vs Karma Veerar Kamarajar', 'Act like Kamarajar: serve without seeking credit.', 'crown', 'karma-14.webp'),
  ('karma', 15, 'Offering - Liberation', 'Offer your work and let go of the result.', 'flame', 'karma-15.webp'),
  ('karma', 16, 'Benevolence - Selflessness', 'Do one good deed that expects nothing back.', 'hand-heart', 'karma-16.webp'),
  ('champion', 1, 'Winning Cup - Be Your Best Self', 'Play to your own best, not someone else’s.', 'trophy', 'champion-01.webp'),
  ('champion', 2, 'Challenges / Risks - Part of Game', 'Take on one challenge you’d usually avoid.', 'mountain', 'champion-02.webp'),
  ('champion', 3, 'Burning Desire - Dream Big', 'Revisit your big dream and act on it.', 'rocket', 'champion-03.webp'),
  ('champion', 4, 'Willpower - Never Give Up', 'Push through one moment you wanted to quit.', 'zap', 'champion-04.webp'),
  ('champion', 5, 'Nothing Is Impossible - Keep Trying New', 'Try one new approach today.', 'sparkle', 'champion-05.webp'),
  ('champion', 6, 'Process - Steps - Don''t Cut Corners', 'Follow every step. No shortcuts.', 'trending-up', 'champion-06.webp'),
  ('champion', 7, 'Enjoy Pain - No Pain No Gain', 'Welcome the discomfort of growth.', 'dumbbell', 'champion-07.webp'),
  ('champion', 8, 'Collective Responsibility', 'Lift your team, not just yourself.', 'users', 'champion-08.webp'),
  ('champion', 9, 'Sportsmanship - Learn from Competitors', 'Learn one thing from someone ahead of you.', 'handshake', 'champion-09.webp'),
  ('champion', 10, 'Preparation - Practice - Push Consistently', 'Practise your craft, even on a slow day.', 'target', 'champion-10.webp'),
  ('champion', 11, 'No Ego - No Fear - Make Country Proud', 'Act for something bigger than yourself.', 'flag', 'champion-11.webp'),
  ('champion', 12, 'Physical Fitness - Diet', 'Train your body and eat clean.', 'apple', 'champion-12.webp'),
  ('champion', 13, 'Perform Under Pressure - Last Minute Comeback', 'Stay calm when the clock is against you.', 'timer', 'champion-13.webp'),
  ('champion', 14, 'Self Worth - Emotional Detachment', 'Know your worth without needing approval.', 'gem', 'champion-14.webp'),
  ('champion', 15, 'Focus Next Ball - Present Moment - Meditation', 'Let go of the last ball. Focus on this one.', 'circle-dot', 'champion-15.webp'),
  ('champion', 16, 'Self Awareness - Self Control', 'Notice your urges and choose your actions.', 'eye', 'champion-16.webp')
) as v(slug, number, default_name, description, icon, image_path)
join public.tracker_categories c on c.slug = v.slug
on conflict (category_id, number) do nothing;   -- never overwrite names or coach edits

insert into public.achievements(code, name, description, glyph, color_from, color_to, sort_order) values
  ('first_activity', 'First Activity', 'Tick your first habit', '1', '#f7e5a6', '#b8892f', 1),
  ('streak_7', '7-Day Streak', '7 days in a row', '7', '#ffd29a', '#e0782e', 2),
  ('consistency_30', '30-Day Consistency', '30 days in a row', '30', '#d4dcff', '#5b7fe0', 3),
  ('transformation_60', '60-Day Transformation', '60 days in a row', '60', '#c9f2dc', '#2f9a68', 4),
  ('champion_90', '90-Day Champion', '90 days in a row', '90', '#f7e5a6', '#9a7227', 5),
  ('wealth_master', 'Wealth Master', 'All 16 Wealth Habits done on 7 different days', 'W', '#f7e5a6', '#9a7227', 6),
  ('karma_star', 'Karma Star', 'All 16 Karma Activities done on 7 different days', 'K', '#ffc9a0', '#d0612b', 7),
  ('champion_mindset', 'Champion Mindset', 'All 16 Champion Mindsets done on 7 different days', 'C', '#bcd0ff', '#2d4aa8', 8),
  ('perfect_week', 'Perfect Week', 'Every habit, every day, Monday to Sunday', '★', '#c9f2dc', '#2f9a68', 9),
  ('monthly_champion', 'Monthly Champion', 'Finish a month at #1 on the leaderboard', 'M', '#f7e5a6', '#9a7227', 10)
on conflict (code) do update set name = excluded.name, description = excluded.description,
  glyph = excluded.glyph, color_from = excluded.color_from, color_to = excluded.color_to, sort_order = excluded.sort_order;

-- ---------------------------------------------------------------------
-- Assigned trackers (Nov 2026): only members the coach picks see these.
-- Names are DEEPAK'S wording from his tracker posters. No pictures yet:
-- the coach can add them in Coach console → Activities.
-- ---------------------------------------------------------------------
insert into public.tracker_categories(slug, name, tagline, color, icon, sort_order, audience) values
  ('couple', 'Conscious Couple', 'Husband & Wife Relationship Tracker', '#d9465f', 'heart-handshake', 5, 'assigned'),
  ('mugilan', 'Mugilan''s Habits', 'Get 1% Better Everyday', '#7a5cd6', 'rocket', 6, 'assigned'),
  ('nithilla', 'Nithilla''s Habits', 'Get 1% Better Everyday', '#d6559a', 'flower-2', 7, 'assigned'),
  ('secret', 'The Secret - 16 Basics', 'DEEPAK''S Science & Psychology of 10X', '#9b4dca', 'sparkles', 8, 'assigned')
on conflict (slug) do nothing;

insert into public.activities(category_id, number, default_name, description, icon, image_path, points)
select c.id, v.number, v.default_name, v.description, v.icon, null, 20
from (values
  ('couple', 1, 'Focus on Love', null, 'heart'),
  ('couple', 2, 'Believe 100%', null, 'shield-check'),
  ('couple', 3, 'Understand Physical Changes', null, 'flower-2'),
  ('couple', 4, 'Give Freedom', null, 'compass'),
  ('couple', 5, 'No Anger', null, 'flame'),
  ('couple', 6, 'No Scolding', null, 'ban'),
  ('couple', 7, 'No Shouting', null, 'mic'),
  ('couple', 8, 'No Blaming', null, 'hand'),
  ('couple', 9, 'No Long Talks', null, 'hourglass'),
  ('couple', 10, 'No Advise', null, 'message-square'),
  ('couple', 11, 'Not Always Right', null, 'scale'),
  ('couple', 12, 'Accept Mistakes', 'Mistake → Learn → Improve', 'check-circle-2'),
  ('couple', 13, 'Say Sorry', null, 'heart-handshake'),
  ('couple', 14, 'Say Thanks', null, 'gift'),
  ('mugilan', 1, 'Early Wakeup', null, 'sunrise'),
  ('mugilan', 2, 'Empty Bowel - Hydrate', null, 'glass-water'),
  ('mugilan', 3, 'Ready to School - On Time', null, 'clock'),
  ('mugilan', 4, 'Learn to Create & Solve', null, 'lightbulb'),
  ('mugilan', 5, 'Play - Friends', null, 'users'),
  ('mugilan', 6, 'Tiffin Box Wash', null, 'sparkle'),
  ('mugilan', 7, 'Avoid Mobile / TV', null, 'smartphone'),
  ('mugilan', 8, 'Prepare for Future Expert', null, 'rocket'),
  ('mugilan', 9, 'Help Mom & Nithilla - No Fighting', null, 'hand-heart'),
  ('mugilan', 10, 'Family Time / Hug Everyone', null, 'heart'),
  ('mugilan', 11, 'Eat Healthy - Early Dinner', null, 'apple'),
  ('mugilan', 12, 'Tofu Walking / Play', null, 'leaf'),
  ('mugilan', 13, 'Ready for Tomorrow', 'Homework, assignments, uniform ironing', 'book-open'),
  ('mugilan', 14, 'Early to Bed - Read Books', null, 'moon'),
  ('nithilla', 1, 'Early Wakeup', null, 'sunrise'),
  ('nithilla', 2, 'Empty Bowel - Hydrate', null, 'glass-water'),
  ('nithilla', 3, 'Ready to School - On Time', null, 'clock'),
  ('nithilla', 4, 'Learn to Create & Solve', null, 'lightbulb'),
  ('nithilla', 5, 'Play - Friends', null, 'users'),
  ('nithilla', 6, 'Tiffin Box Wash', null, 'sparkle'),
  ('nithilla', 7, 'Avoid Mobile / TV', null, 'smartphone'),
  ('nithilla', 8, 'Prepare for Future Expert', null, 'rocket'),
  ('nithilla', 9, 'Help Mom & Mugilan - No Fighting', null, 'hand-heart'),
  ('nithilla', 10, 'Family Time / Hug Everyone', null, 'heart'),
  ('nithilla', 11, 'Eat Healthy - Early Dinner', null, 'apple'),
  ('nithilla', 12, 'Tofu Walking / Play', null, 'leaf'),
  ('nithilla', 13, 'Ready for Tomorrow', 'Homework, assignments, uniform ironing', 'book-open'),
  ('nithilla', 14, 'Early to Bed - Read Books', null, 'moon'),
  ('secret', 1, 'Experience is the Only Source of Knowledge', null, 'mountain'),
  ('secret', 2, 'Learning Pyramid', null, 'book-open'),
  ('secret', 3, 'Repetition - Mother of Skill', 'Bruce Lee - 10,000 times', 'repeat'),
  ('secret', 4, 'Success - 95% Mindset, 5% Strategy', null, 'brain'),
  ('secret', 5, 'Financial Freedom - Time / Location Freedom', null, 'coins'),
  ('secret', 6, 'The Secret - Law of Attraction', null, 'sparkles'),
  ('secret', 7, 'Thoughts are Magnetic', null, 'zap'),
  ('secret', 8, 'Source of Thoughts?', null, 'lightbulb'),
  ('secret', 9, 'Perception = Reality (Mirror)', null, 'eye'),
  ('secret', 10, 'Dino / Mammal / Human Brain', 'Survival / Emotional / Creative', 'activity'),
  ('secret', 11, 'Thought Energy / Mental Diarrhea', null, 'cloud-lightning'),
  ('secret', 12, 'Negative Self Talk', null, 'message-square'),
  ('secret', 13, 'Worrying ≠ Thinking', null, 'hourglass'),
  ('secret', 14, 'Amygdala Hijack / Excuses', null, 'alert-triangle'),
  ('secret', 15, 'Car Accelerator / Brake', null, 'trending-up'),
  ('secret', 16, 'Captain Cool', null, 'crown')
) as v(slug, number, default_name, description, icon)
join public.tracker_categories c on c.slug = v.slug
on conflict (category_id, number) do nothing;

-- Redesign 2.2: every tracker is opened per member by the coach (Members → Trackers, or "Open for all").
-- (The live migration gave the 4 main trackers to everyone who had already joined, so nothing changed for them.)
update public.tracker_categories set audience = 'assigned' where slug in ('wealth','conscious','karma','champion') and audience <> 'assigned';
update public.tracker_categories set show_locked = true where slug in ('wealth','conscious','karma','champion','couple','mugilan','nithilla','secret') and not show_locked;

-- ---------- Redesign 2.4 ----------
-- open_signup: true = anyone can make an account on the Join page; false = only accounts the coach creates
-- (fresh installs start open so the first super admin can sign up; the live app is closed).
insert into public.app_settings(key, value, description) values
  ('open_signup', 'true', 'Anyone can create an account on the Join page (false = coach creates accounts)')
on conflict (key) do nothing;
insert into public.programs(name, kind, sort_order) values
  ('7-Day Online Program', 'online', 1),
  ('60-Day Membership', 'membership', 2),
  ('Physical Workshop', 'workshop', 3)
on conflict (name) do nothing;
insert into public.program_steps(program_id, day_no, title)
select p.id, g, 'Day ' || g from public.programs p, generate_series(1, 7) g
where p.name = '7-Day Online Program'
on conflict (program_id, day_no) do nothing;
-- Conscious Couple pictures (Nov 2026)
update public.activities a set image_path = 'couple-' || lpad(a.number::text, 2, '0') || '.webp'
from public.tracker_categories c where c.id = a.category_id and c.slug = 'couple' and a.image_path is null;
-- Mugilan's Habits pictures (Nov 2026)
update public.activities a set image_path = 'mugilan-' || lpad(a.number::text, 2, '0') || '.webp'
from public.tracker_categories c where c.id = a.category_id and c.slug = 'mugilan' and a.image_path is null;
-- Nithilla's Habits pictures (Nov 2026)
update public.activities a set image_path = 'nithilla-' || lpad(a.number::text, 2, '0') || '.webp'
from public.tracker_categories c where c.id = a.category_id and c.slug = 'nithilla' and a.image_path is null;
-- The Secret - 16 Basics pictures (Nov 2026)
update public.activities a set image_path = 'secret-' || lpad(a.number::text, 2, '0') || '.webp'
from public.tracker_categories c where c.id = a.category_id and c.slug = 'secret' and a.image_path is null;

-- 16 Manifestation Techniques (Nov 2026): DEEPAK'S poster wording; pictures cut from his poster
insert into public.tracker_categories(slug, name, tagline, color, icon, sort_order, audience, show_locked) values
  ('manifest', 'Manifestation - 16 Techniques', 'Transform your Thinking, Transform your Life!', '#e07b24', 'target', 11, 'assigned', true)
on conflict (slug) do nothing;
insert into public.activities(category_id, number, default_name, description, icon, image_path, points)
select c.id, v.number, v.default_name, v.description, v.icon, 'manifest-' || lpad(v.number::text, 2, '0') || '.webp', 20
from (values
  (1, 'Miracle vs Process', null, 'flag'),
  (2, 'Conceive + Believe + Achieve', null, 'brain'),
  (3, 'Baby Conceived', null, 'heart'),
  (4, '100% Believe?', null, 'check-circle-2'),
  (5, 'Possession of Anything Begins in the Mind', null, 'house'),
  (6, 'Taj Mahal - 22 Years', null, 'clock'),
  (7, 'Everything is Created Twice', 'First in Mind, then in Reality', 'copy'),
  (8, 'SMART Goals', 'Specific, Measurable, Achievable, Relevant, Time-bound', 'target'),
  (9, 'END Goals - Experience / Growth / Contribution', null, 'mountain'),
  (10, 'How Vision Board Works?', null, 'image'),
  (11, 'Amygdala - Vadikettuna Muttal. Fool.', null, 'alert-triangle'),
  (12, 'Live Vision Board Sample Today', null, 'sparkles'),
  (13, '3 Functions of Prefrontal Cortex', 'GPS, Google, Filter', 'eye'),
  (14, 'Tomorrow NEVER Comes. Take Action NOW!', null, 'zap'),
  (15, 'Importance of Mentor. Who is your Mentor?', null, 'users'),
  (16, 'Surya Jyotika Workout', null, 'dumbbell')
) as v(number, default_name, description, icon)
join public.tracker_categories c on c.slug = 'manifest'
on conflict (category_id, number) do nothing;
-- new Gen Z pictures (12 and 14 keep the first ones)
update public.activities a set image_path = 'manifestb-' || lpad(a.number::text, 2, '0') || '.webp'
from public.tracker_categories c
where c.id = a.category_id and c.slug = 'manifest' and a.number in (1,2,3,4,5,6,7,8,9,10,11,13,15,16)
  and a.image_path = 'manifest-' || lpad(a.number::text, 2, '0') || '.webp';

-- Mugilan: new "rich mindset" pictures (Dec 2026). Only replaces the built-in pictures, never a coach's own upload.
update public.activities a set image_path = 'mugilanb-' || lpad(a.number::text, 2, '0') || '.webp'
from public.tracker_categories c
where c.id = a.category_id and c.slug = 'mugilan' and a.image_path = 'mugilan-' || lpad(a.number::text, 2, '0') || '.webp';

-- Nithilla: new "rich mindset" pictures (Dec 2026). Only replaces the built-in pictures.
update public.activities a set image_path = 'nithillab-' || lpad(a.number::text, 2, '0') || '.webp'
from public.tracker_categories c
where c.id = a.category_id and c.slug = 'nithilla' and a.image_path = 'nithilla-' || lpad(a.number::text, 2, '0') || '.webp';

-- The One & Only Secret - NOW (Dec 2026): not a habit tracker. No habits, no points; the 21 lines and pictures
-- are in js/now.js. This row only lets the coach open/close it per batch (Trackers tab), like any program tracker.
insert into public.tracker_categories(slug, name, tagline, color, icon, sort_order, audience, show_locked) values
  ('onlysecret', 'The One & Only Secret - NOW', 'Live the Moment. Be Happy Always.', '#c0262b', 'sparkles', 0, 'assigned', true)
on conflict (slug) do nothing;

-- CTC - Corporate Theri Champions (DEEPAK'S 2-day upskill retreat, Nov 2026): 33 short lines to revise and tick
-- for 21 days ("1 minute every day"); 21 lines at first, split into 33 on 4 Dec 2026 (DEEPAK sir's OK).
-- Full key notes are in js/keynotes.js (Notes → Learn). Locked until the coach opens it.
insert into public.tracker_categories(slug, name, tagline, color, icon, sort_order, audience, show_locked) values
  ('ctc', 'CTC - Corporate Theri Champions', 'Summa Therika Vidalaamaa? 1 minute every day for 21 days.', '#d4a017', 'trophy', 13, 'assigned', true)
on conflict (slug) do nothing;
insert into public.activities(category_id, number, default_name, description, icon, image_path, points)
select c.id, v.number, v.default_name, v.description, v.icon, v.image_path, 20
from (values
  (1, 'Upskill – Be Future Ready', 'Be ready for the future now itself. AI is taking away jobs. Skills make you rich (Rajini). Cuppu mukkiyam Bigiluuu...', 'rocket', 'ctc-01.webp'),
  (2, 'No Blaming', 'People Management: family, spouse, boss, subordinate. Avoid blaming.', 'users', 'ctc-02.webp'),
  (3, 'No Fault Finding', 'Avoid finding faults in your family, spouse, boss or subordinate.', 'eye-off', 'ctcb-03.webp'),
  (4, 'Accept & Appreciate', 'Accept people as they are. Appreciate them.', 'heart-handshake', 'ctc-03.webp'),
  (5, 'Help & Support', 'Help and support the people around you.', 'hand-heart', 'ctcb-05.webp'),
  (6, 'Stop Impressing Others', 'Stop trying to impress others. Just be yourself.', 'sparkles', 'ctcb-06.webp'),
  (7, 'Avoid EMI', 'Avoid EMI. Do not buy things on loans to show off.', 'coins', 'ctcb-07.webp'),
  (8, 'No Ego – I Take Responsibility', 'No ego, no "Neeya Naanaa". You take responsibility.', 'shield-check', 'ctc-04.webp'),
  (9, 'Team First: Country · Team · Me Last', 'High Performance Team: Indian cricket team. Country first, Team next, Me last. Watch Chakde.', 'trophy', 'ctc-05.webp'),
  (10, 'Rabbit + Tortoise = Your Team', 'Rabbit + Tortoise = Your Team: everyone''s strength together. Sivan + Shakthi = Mass. Win together, not alone.', 'handshake', 'ctcb-10.webp'),
  (11, 'Define the Problem – 5 Why', 'Problem Solving: define the problem. Ask 5 Why (Jefferson pigeon story).', 'search', 'ctc-06.webp'),
  (12, 'Fix a Deadline', 'Fix a deadline like Elon Musk, and finish before it.', 'clock', 'ctcb-12.webp'),
  (13, 'Create Many Options', 'Decision Making: first create many options, then choose the best.', 'list-checks', 'ctcb-13.webp'),
  (14, 'Ask Everyone & Experts', 'Ask everyone. Ask experts. Learn from people who already solved your problem.', 'users', 'ctcb-14.webp'),
  (15, 'Decide Without Delay', 'Make the decision without procrastination.', 'check-circle-2', 'ctc-07.webp'),
  (16, 'Meditation', 'Emotional Intelligence. Observe body, breath, mind, breath, sounds, breath, repeat, silence. Wifi connected with nature: creative ideas, solutions, decisions, guidance for what to do next.', 'flower-2', 'ctc-12.webp'),
  (17, 'Exercise – Sweat', 'Prepare and sweat every day.', 'dumbbell', 'ctc-08.webp'),
  (18, 'Forgive', 'Remove the waste in your subconscious mind. Jesus: ''They don''t know what they did.''', 'heart', 'ctc-09.webp'),
  (19, 'Gratitude', 'Feel grateful. Count what you already have.', 'hand-heart', 'ctc-10.webp'),
  (20, 'AUM · Aum Namah Shivaya', 'Chant AUM and Aum Namah Shivaya.', 'sun', 'ctc-11.webp'),
  (21, 'Walking', 'Walk every day.', 'activity', 'ctc-13.webp'),
  (22, 'Dream Big – Set the Goal', 'Goal Setting: dream big. To reach the target, run, walk or crawl, but keep moving.', 'target', 'ctc-14.webp'),
  (23, 'Small Step Daily – சிறுதுளி பெருவெள்ளம்', 'சிறுதுளி பெருவெள்ளம் (Kohli). Oru Kanavu Kandaal... Athai Thinam Muyandral... Oru Naalil Neejamagum.', 'sprout', 'ctcb-23.webp'),
  (24, 'Sell Yourself – Prove Yourself', 'Sales Excellence: sales funnel (Bill Gates). Sell yourself. Use every opportunity to prove yourself.', 'trending-up', 'ctc-15.webp'),
  (25, 'Public Speaking', 'Soft Skills: speak in public. Every chance to speak is practice.', 'mic', 'ctc-16.webp'),
  (26, 'Lead – Be a Role Model', 'Leadership: be a follower and a role model for others.', 'crown', 'ctcb-26.webp'),
  (27, 'Think Long Term – Pre Plan', 'Think long term. Plan ahead.', 'calendar', 'ctcb-27.webp'),
  (28, 'Focus – Mobile in Silent', 'Productivity: time is money. Focus without distractions. Mobile in silent.', 'smartphone', 'ctc-17.webp'),
  (29, 'Avoid Social Media', 'Avoid social media while you work. Save your precious time.', 'ban', 'ctcb-29.webp'),
  (30, 'Automate – Complete 8 Hours Work in 4', 'Use technology, systems and process. Automate. Complete an 8-hour job in 4 hours. Earn double and triple by saving your precious time.', 'settings', 'ctc-18.webp'),
  (31, 'Play a Focus Game', 'Games: bottle-cap strike, pen in bottle on selfie video, marker cap with eyes closed, 4-corner cones, tug of war, balloon one-finger hold, hoola hoop. Play to win, full of speed and energy.', 'zap', 'ctc-19.webp'),
  (32, 'Don''t Smile Challenge – Make Others Happy', 'Make others happy. Be useful to the maximum for others. Remember Karnan''s story after his death.', 'smile', 'ctc-20.webp'),
  (33, '4 Colour Cards – 1 Minute', 'Keep the 4 colour cards in your purse. Read them 1 minute every day for 21 days.', 'book-open', 'ctc-21.webp')
) as v(number, default_name, description, icon, image_path)
join public.tracker_categories c on c.slug = 'ctc'
on conflict (category_id, number) do nothing;
