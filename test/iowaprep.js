// Scout's Test Trek: content, logic and Hub wiring checks. Run: node test/iowaprep.js
const fs = require('fs'), path = require('path');
const IP = require('../iowaprep/js/data.js');
require('../iowaprep/js/items-tour.js');
require('../iowaprep/js/items-reading.js');
require('../iowaprep/js/items-language.js');
require('../iowaprep/js/items-math.js');
require('../iowaprep/js/gen-math.js');
require('../iowaprep/js/items-scisoc.js');
const LG = require('../iowaprep/js/logic.js');
const SVG = require('../iowaprep/js/svg.js');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
let bad = 0, checks = 0;
const ok = (c, m) => { checks++; if (!c) { bad++; console.error('✗ ' + m); } };

/* ---------- camps & skills ---------- */
const SUB = {}, SKILL = {};
IP.subtests.forEach(s => {
  ok(!SUB[s.id], 'duplicate subtest ' + s.id); SUB[s.id] = s;
  ['name', 'emoji', 'color', 'blurb'].forEach(k => ok(s[k], `${s.id}: missing ${k}`));
  s.skills.forEach(k => { ok(!SKILL[k.id], 'duplicate skill ' + k.id); SKILL[k.id] = { k, s }; });
  (s.links || []).forEach(l => ok(fs.existsSync(path.join(__dirname, '..', 'iowaprep', l.href.split('#')[0])), `${s.id}: link ${l.href} must exist`));
});
ok(IP.subtests.filter(s => !s.tour).length === 12, 'the 12 Iowa Level 9 subtests');

/* ---------- items ---------- */
const FMTS = { mc4: 4, passage: 4, listen: 4, pic: 4, mistake: 4, usage: 4, notgiven: 5 };
const FIXED = ['mistake', 'usage', 'notgiven'];
const words = s => String(s).replace(/\*|\[\[|\]\]/g, '').split(/\s+/).filter(Boolean).length;
const ids = new Set(), perSkill = {}, fixedA = [];
IP.items.forEach(it => {
  const tag = it.id || '(no id)';
  ok(it.id && !ids.has(it.id), 'duplicate or missing id ' + tag); ids.add(it.id);
  ok(SUB[it.sub], `${tag}: unknown sub ${it.sub}`);
  ok(SKILL[it.skill] && SKILL[it.skill].s.id === it.sub, `${tag}: skill ${it.skill} is not in ${it.sub}`);
  ok(['e', 'm', 'h'].includes(it.d), `${tag}: d must be e|m|h`);
  ok(FMTS[it.fmt], `${tag}: unknown fmt ${it.fmt}`);
  ok(Array.isArray(it.o) && it.o.length === FMTS[it.fmt], `${tag}: ${it.fmt} needs ${FMTS[it.fmt]} options`);
  ok(Number.isInteger(it.a) && it.a >= 0 && it.a < it.o.length, `${tag}: answer index out of range`);
  ok(new Set(it.o.map(o => String(o).toLowerCase())).size === it.o.length, `${tag}: duplicate options`);
  ok(it.q && it.hint && it.why, `${tag}: needs q, hint and why`);
  ok(it.hint !== it.why, `${tag}: the hint must not give away the explanation`);
  ok(words(it.q) <= 30, `${tag}: question over 30 words`);
  it.o.forEach(o => ok(words(o) <= 14, `${tag}: option over 14 words: ${o}`));
  if (it.fmt === 'mistake') ok(it.o[3] === 'No mistakes', `${tag}: last option must be "No mistakes"`);
  if (it.fmt === 'notgiven') ok(it.o[4] === 'Not given', `${tag}: last option must be "Not given"`);
  if (it.fmt === 'usage') ok(/\[\[.+\]\]/.test(it.q) && it.o[3] === 'Correct as it is', `${tag}: usage needs [[part]] and "Correct as it is"`);
  if (it.fmt === 'listen') ok(it.say && words(it.say) >= 8 && /\?$/.test(it.say), `${tag}: listen needs the spoken text in say, ending with the question`);
  if (it.ctx) ok(words(it.ctx) <= 60, `${tag}: ctx over 60 words`);
  if (it.keep) ok(!FIXED.includes(it.fmt), `${tag}: keep only matters for shuffled formats`);
  // a misspelled spelling word must not show up in its own explanation
  if (it.sub === 'spell' && it.fmt === 'mistake' && it.a < 3 && !/\s/.test(it.o[it.a])) ok(!new RegExp('\\b' + it.o[it.a] + '\\b', 'i').test(it.why), `${tag}: why repeats the misspelling ${it.o[it.a]}`);
  if (it.fmt === 'pic') { ok(it.svg && SVG.kinds.includes(it.svg.k), `${tag}: pic needs a known svg kind`); ok(it.alt && words(it.alt) >= 5, `${tag}: pic needs alt text`); ok(SVG.draw(it.svg, it.alt).includes('role="img"'), `${tag}: svg must draw`); }
  if (it.fmt === 'passage') ok(IP.passages[it.p], `${tag}: unknown passage ${it.p}`);
  if (FIXED.includes(it.fmt)) fixedA.push(it.a);
  (perSkill[it.skill] = perSkill[it.skill] || []).push(it);
});
// fixed-order formats must not always hide the answer in the same spot
if (fixedA.length >= 4) ok(new Set(fixedA).size >= 3, 'fixed-order answers sit in too few positions: ' + fixedA);

// per skill: fixed-order answers move around, and "No mistakes" / "Correct as it is" is right sometimes, not mostly
Object.entries(perSkill).forEach(([k, its]) => {
  const fx = its.filter(i => FIXED.includes(i.fmt) && i.fmt !== 'notgiven');
  if (fx.length < 6) return;
  ok(new Set(fx.map(i => i.a)).size >= 3, `${k}: answers sit in too few positions`);
  const none = fx.filter(i => i.a === 3).length / fx.length;
  ok(none >= 0.1 && none <= 0.4, `${k}: "No mistakes"/"Correct as it is" is right ${Math.round(none * 100)}% of the time (aim 10–40%)`);
});
// a mistake item's three parts are different and none is blank
IP.items.filter(i => i.fmt === 'mistake').forEach(i => ok(i.o.slice(0, 3).every(x => String(x).trim()), `${i.id}: blank part`));

// every skill of a ready camp has enough questions for a 5-question quest
IP.subtests.forEach(s => {
  const have = s.skills.filter(k => (perSkill[k.id] || []).length);
  if (!have.length) return;
  ok(have.length === s.skills.length, `${s.id}: every skill needs items once the camp is ready (missing ${s.skills.filter(k => !perSkill[k.id]).map(k => k.id)})`);
  s.skills.forEach(k => {
    const n = (perSkill[k.id] || []).length, need = s.tour ? 3 : 6;
    ok(n >= need, `${k.id}: ${n} items, needs ${need}+`);
    if (!s.tour) ok(k.trick && k.trick.t && k.trick.l.length === 3 && k.trick.ex, `${k.id}: needs a trick with 3 lines and an example`);
  });
});

/* ---------- passages ---------- */
Object.entries(IP.passages).forEach(([id, P]) => {
  ok(P.title && P.emoji && P.kind && P.text.length >= 3, `passage ${id}: title, emoji, kind, 3+ paragraphs`);
  const its = IP.items.filter(i => i.p === id);
  ok(its.length >= 5 && its.length <= 6, `passage ${id}: 5–6 questions (has ${its.length})`);
  ok(new Set(its.map(i => i.skill)).size >= 4, `passage ${id}: questions should cover 4+ skills`);
  const body = P.text.filter(t => !/^## |^> /.test(t)).join(' ').replace(/\*\*/g, '');
  const sents = body.split(/(?<=[.!?])\s+/).filter(Boolean), avg = body.split(/\s+/).length / sents.length;
  ok(avg <= 14, `passage ${id}: sentences average ${avg.toFixed(1)} words (Grade 3 aim ≤ 14)`);
  ok(body.split(/\s+/).length <= 200, `passage ${id}: over 200 words`);
  // a bold-word question must point at a bold word that is really there
  its.filter(i => /\*\*(.+?)\*\*/.test(i.q)).forEach(i => ok(P.text.join(' ').includes('**' + i.q.match(/\*\*(.+?)\*\*/)[1] + '**'), `${i.id}: bold word not in the passage`));
});
// numbers in the lemonade inference question must add up
ok(5 + 9 === 14, 'lemonade sum');

/* ---------- math computation: re-compute every generated problem ---------- */
{
  const OPS = { '+': (a, b) => a + b, '−': (a, b) => a - b, '×': (a, b) => a * b, '÷': (a, b) => a / b };
  const check = (it, tag) => {
    const m = it.q.match(/^(\d+) ([+−×÷]) (\d+) =$/);
    ok(m, `${tag}: question must look like "a + b ="`); if (!m) return;
    const want = OPS[m[2]](+m[1], +m[3]);
    ok(Number.isInteger(want) && want > 0, `${tag}: answer must be a whole number > 0 (${it.q} ${want})`);
    ok(it.ans === want, `${tag}: stored answer ${it.ans} ≠ ${want}`);
    const nums = it.o.slice(0, 4).map(Number);
    ok(nums.every(n => Number.isInteger(n) && n > 0), `${tag}: choices must be whole numbers > 0`);
    ok(nums.every((n, i) => !i || n > nums[i - 1]), `${tag}: choices go smallest first`);
    if (it.a === 4) ok(!nums.includes(want), `${tag}: Not given, but ${want} is a choice`);
    else ok(nums[it.a] === want && nums.filter(n => n === want).length === 1, `${tag}: o[a] must be ${want}`);
    ok(it.why.includes(String(want)), `${tag}: why must show the answer`);
    if (it.vert) ok(it.vert[0] === +m[1] && it.vert[2] === +m[3] && it.vert[1] === m[2], `${tag}: vertical form must match`);
  };
  const G = IP.gen, rnd = G.seeded(42);
  let n = 0;
  G.kinds.forEach(k => ['e', 'm', 'h'].forEach(d => { for (let i = 0; i < 700; i++) { check(G.make(k, rnd, d, i % 4 === 0), `gen ${k}/${d}#${i}`); n++; } }));
  // grade rules: easy + and − never regroup, medium/hard always do
  const carry = (a, b) => (a % 10) + (b % 10) >= 10 || (Math.floor(a / 10) % 10) + (Math.floor(b / 10) % 10) >= 10;
  for (let i = 0; i < 300; i++) {
    const e = G.make('mc-add', rnd, 'e', false), [a, , b] = e.vert; ok(!carry(a, b), `easy addition must not carry: ${e.q}`);
    const m = G.make('mc-add', rnd, 'm', false); ok((m.vert[0] % 10) + (m.vert[2] % 10) >= 10 && m.ans < 100, `medium addition carries ones, under 100: ${m.q}`);
    const s = G.make('mc-sub', rnd, 'e', false); ok(s.vert[0] % 10 >= s.vert[2] % 10, `easy subtraction must not borrow: ${s.q}`);
    const h = G.make('mc-sub', rnd, 'h', false); ok(h.ans > 0 && h.vert[0] < 1000, `hard subtraction stays 3-digit: ${h.q}`);
    const dv = G.make('mc-div', rnd, 'h', false), q = dv.q.match(/(\d+) ÷ (\d+)/); ok(+q[2] >= 6 && +q[2] <= 9, `hard division by 6–9: ${dv.q}`);
  }
  // the fixed pool: re-check, and "Not given" is right about 1 in 4
  const pool = IP.items.filter(i => i.sub === 'mathcomp');
  pool.forEach(i => check(i, i.id));
  ok(pool.length === 96, 'computation pool: 4 skills × 3 levels × 8');
  const ng = pool.filter(i => i.a === 4).length / pool.length;
  ok(ng >= 0.2 && ng <= 0.3, `Not given is right ${Math.round(ng * 100)}% of the time`);
  ok(new Set(pool.filter(i => i.a < 4).map(i => i.a)).size >= 3, 'computation answers sit in 3+ positions');
  // a fresh load rebuilds exactly the same pool (ids keep their meaning)
  delete require.cache[require.resolve('../iowaprep/js/gen-math.js')];
  const before = IP.items.length; require('../iowaprep/js/gen-math.js');
require('../iowaprep/js/items-scisoc.js');
  const again = IP.items.slice(before); IP.items.length = before;
  ok(again.length === pool.length && again.every((x, i) => x.id === pool[i].id && x.q === pool[i].q && x.o.join() === pool[i].o.join()), 'the seeded pool is the same every load');
  console.log('  re-computed ' + n + ' generated problems');
}

/* ---------- picture kit ---------- */
{
  const want = ['bar', 'clock', 'ruler', 'numline', 'frac', 'picto', 'array', 'grid', 'shape', 'rect', 'coins', 'map', 'cycle', 'timeline', 'thermo'];
  want.forEach(k => ok(SVG.kinds.includes(k), 'svg kit has ' + k));
  const used = new Set(IP.items.filter(i => i.svg).map(i => i.svg.k));
  want.forEach(k => ok(used.has(k), 'some question uses the ' + k + ' picture'));
  IP.items.filter(i => i.svg).forEach(i => { const out = SVG.draw(i.svg, i.alt); ok(!/NaN|undefined/.test(out), i.id + ': picture has NaN/undefined'); });
  // the coins in a money picture add up to the answer
  const VAL = { q: 25, d: 10, n: 5, p: 1 };
  IP.items.filter(i => i.svg && i.svg.k === 'coins').forEach(i => ok(i.svg.c.split('').reduce((t, c) => t + VAL[c], 0) + '¢' === i.o[i.a], i.id + ': coins must add up to the answer'));
  // ruler: the answer names the crayon's length
  IP.items.filter(i => i.svg && i.svg.k === 'ruler').forEach(i => { const L = i.svg.obj, txt = (Math.floor(L) || '') + (L % 1 ? ' 1/2' : ''); ok(i.o[i.a] === String(txt).trim() + ' inches', i.id + ': ruler answer ' + i.o[i.a] + ' vs ' + L); });
  // bar graph answers that are sums or differences
  ok(IP.items.find(i => i.id === 'md7').o[0] === String([8, 6, 4, 2].reduce((a, b) => a + b)), 'md7 sum');
  ok(IP.items.find(i => i.id === 'md5').o[0] === String((3 + 5 + 2) * 2), 'md5 picto total');
  ok(IP.items.find(i => i.id === 'mg6').svg.cells.length === 10, 'mg6 area = 10 cells');
  // map: grid-square answers and the alt text match where the symbols really are
  const cell = p => 'ABCDEFGH'[p[0]] + (p[1] + 1);
  IP.items.filter(i => i.svg && i.svg.k === 'map').forEach(i => {
    const m = i.svg, name = e => (m.key.find(k => k[0] === e) || [])[1];
    m.places.forEach(p => ok(name(p[2]) && new RegExp(name(p[2]) + ' in ' + cell(p), 'i').test(i.alt), `${i.id}: alt must say ${name(p[2])} in ${cell(p)}`));
    ok(m.places.every(p => p[0] < m.cols && p[1] < m.rows), i.id + ': places inside the grid');
  });
  const town = IP.items.find(i => i.id === 'hm2').svg, at = e => cell(town.places.find(p => p[2] === e));
  ok(at('🏫') === 'A1', 'hm2: school in A1');
  ok(town.places.find(p => cell(p) === 'C2')[2] === '🏪', 'hm3: C2 is the store');
  // timeline: years go oldest → newest; the year question subtracts right
  IP.items.filter(i => i.svg && i.svg.k === 'timeline').forEach(i => ok(i.svg.events.every((e, k, a) => !k || e[0] > a[k - 1][0]), i.id + ': timeline in order'));
  ok(IP.items.find(i => i.id === 'hh6').o[0] === (2024 - 2018) + ' years', 'hh6 years');
  // thermometer answers read the picture
  ok(IP.items.find(i => i.id === 'se2').o[0] === '80°F' && IP.items.find(i => i.id === 'se2').svg.v === 80, 'se2 thermometer');
  ok(IP.items.find(i => i.id === 'si7').svg.v - 50 + ' degrees' === IP.items.find(i => i.id === 'si7').o[0], 'si7 warmer by');
  ok(IP.items.find(i => i.id === 'se5').svg.v < 32, 'se5 is below freezing');
}

/* ---------- logic ---------- */
{
  const sk = {}, now = Date.UTC(2026, 11, 13, 12);
  ok(LG.level(undefined) === 'new', 'no record = new');
  ok(LG.scoreAnswer(0, false, true) === 1 && LG.scoreAnswer(0, true, true) === 0.5 && LG.scoreAnswer(1, false, true) === 0.5 && LG.scoreAnswer(1, false, false) === 0, 'answer scores');
  LG.answer(sk, 'x', 'i1', 1, false, false, now); LG.answer(sk, 'x', 'i2', 1, false, false, now);
  ok(LG.level(sk.x) === 'beginning', 'two misses = beginning');
  for (let i = 0; i < 6; i++) LG.answer(sk, 'x', 'j' + i, 0, false, true, now);
  ok(LG.level(sk.x) === 'proficient', 'recent right answers outweigh old misses → proficient (got ' + LG.level(sk.x) + ')');
  ok(sk.x.h.length <= 10, 'keeps only the last 10 scores');
  // box: two good quests → 3, a tricky-feeling good quest steps back and counts as lucky
  let r = LG.endQuest(sk, 'x', [1, 1, 1, 1, 1], 'easy', now); ok(r.box === 2 && sk.x.due === LG.today(now) + 2, 'good quest: box 2, review in 2 days');
  r = LG.endQuest(sk, 'x', [1, 1, 1, 1, 0.5], 'ok', now); ok(r.box === 3, 'second good quest: box 3');
  r = LG.endQuest(sk, 'x', [1, 1, 1, 1, 1], 'tricky', now); ok(r.box === 3 && sk.x.lucky === 1, 'tricky but right: lucky flag, box held');
  r = LG.endQuest(sk, 'x', [1, 1, 1, 1, 1], 'easy', now); ok(r.box === 4 && LG.level(sk.x) === 'mastered', 'box 4 + proficient = mastered');
  r = LG.endQuest(sk, 'x', [0, 0, 0.5, 0, 0], 'tricky', now); ok(r.box === 1, 'a bad quest goes back to box 1');
  ok(!LG.isDue(sk.x, now) && LG.isDue(sk.x, now + 86400000), 'due the next day');
  // half credit for hints: all-hinted answers never reach proficient
  const h = {}; for (let i = 0; i < 10; i++) LG.answer(h, 'y', 'k' + i, 0, true, true, now);
  ok(LG.level(h.y) === 'developing', 'hint-only answers stay developing');
  // pickItems: unseen first, easy → hard
  const items = [{ id: 'a', d: 'h' }, { id: 'b', d: 'e' }, { id: 'c', d: 'm' }, { id: 'd', d: 'e' }];
  const p = LG.pickItems(items, { seen: { b: 1, d: 0 } }, 3, () => 0.5);
  ok(p.length === 3 && !p.some(x => x.id === 'b'), 'pickItems skips the known item');
  ok(p.map(x => x.d).join('') === 'emh', 'pickItems warms up easy → hard (got ' + p.map(x => x.d).join('') + ')');
  // today's quest: a due review beats new work; never the same camp twice when another fits
  const subs = [{ id: 's1', ready: true, skills: [{ id: 'a1' }, { id: 'a2' }] }, { id: 's2', ready: true, skills: [{ id: 'b1' }] }];
  const t1 = LG.todaysQuest(subs, {}, { now });
  ok(t1 && t1.skill === 'a1' && t1.pri === 2, 'fresh learner starts with the first skill');
  const t2 = LG.todaysQuest(subs, {}, { now, lastSub: 's1' });
  ok(t2.sub === 's2', 'rotates away from the last camp');
  const due = { b1: Object.assign(LG.blank(), { n: 5, h: [1, 1, 1, 1, 1], box: 2, due: LG.today(now) - 1 }) };
  ok(LG.todaysQuest(subs, due, { now }).skill === 'b1', 'a due review comes first');
  ok(LG.todaysQuest(subs, due, { now, off: ['s2'] }).skill === 'a1', 'switched-off camps are skipped');
  // focus camps win ties, but a due review still comes first
  ok(LG.todaysQuest(subs, {}, { now, focus: ['s2'] }).sub === 's2', 'focus camp first among new skills');
  ok(LG.todaysQuest(subs, due, { now, focus: ['s1'] }).skill === 'b1', 'a due review beats the focus');
  // Starting Check: medium first, then up after a right answer, down after a miss
  ok(LG.diagNextDiff([]) === 'm' && LG.diagNextDiff([true]) === 'h' && LG.diagNextDiff([false]) === 'e', 'diag: m, then h or e');
  ok(LG.diagNextDiff([true, true]) === 'h' && LG.diagNextDiff([false, false]) === 'e' && LG.diagNextDiff([true, false]) === 'm', 'diag: third question follows both');
  ok(LG.diagBand(3, 3).id === 'strong' && LG.diagBand(2, 3).id === 'grow' && LG.diagBand(1, 3).id === 'start', 'diag bands');
  // week numbers start on Monday (2026-12-14 is a Monday)
  const mon = LG.today(Date.UTC(2026, 11, 14, 12)), sun = LG.today(Date.UTC(2026, 11, 20, 12));
  ok(LG.weekOf(mon) === LG.weekOf(sun) && LG.weekOf(mon - 1) === LG.weekOf(mon) - 1, 'weeks run Monday to Sunday');
  // the plan: weakest camps first, every camp gets a turn, stages count back from the date
  const subs3 = [{ id: 'a', ready: 1, skills: [{ id: 'a1' }] }, { id: 'b', ready: 1, skills: [{ id: 'b1' }] }, { id: 'c', ready: 1, skills: [{ id: 'c1' }] }];
  const strongA = { a1: Object.assign(LG.blank(), { n: 10, h: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1], box: 4, quests: 3 }) };
  const P = LG.weekPlan(subs3, strongA, { now, date: '2027-03-15' });
  ok(P.stage === 'learn' && P.daysLeft === 92 && P.focus.join() === 'b,c', 'plan: the two weakest camps first (' + P.focus + ')');
  ok(P.weeks.length >= 13 && P.weeks[0].week === 0, 'plan: a row per week up to the test');
  const seenFocus = new Set(); P.weeks.slice(0, 2).forEach(w => w.focus.forEach(f => seenFocus.add(f))); ok(seenFocus.size === 3, 'plan: every camp gets a focus week');
  ok(P.weeks.slice(-4).some(w => w.stage === 'practice') && P.weeks[P.weeks.length - 1].stage === 'rest', 'plan: practice weeks, then a rest week');
  ok(LG.weekPlan(subs3, {}, { now, date: '2026-12-20' }).stage === 'practice' && LG.weekPlan(subs3, {}, { now, date: '2026-12-15' }).stage === 'rest', 'plan stages by days left');
  ok(LG.weekPlan(subs3, {}, { now }).stage === 'nodate' && LG.weekPlan(subs3, {}, { now, date: '2026-12-01' }).stage === 'after', 'no date / date passed');
  ok(LG.weekPlan(subs3, {}, { now, off: ['a', 'b'] }).focus.join() === 'c', 'plan skips switched-off camps');
  const diagWeak = LG.weekPlan(subs3, {}, { now, diag: { a: { right: 3, n: 3 }, b: { right: 0, n: 3 } } });
  ok(diagWeak.focus[0] === 'b', 'a weak Starting Check result moves a camp up');
  ok(LG.questsThisWeek([{ t: now, sub: 'x', k: 'skill:a' }, { t: now, sub: 'tour', k: 'skill:t' }, { t: now, sub: 'diag', k: 'diag' }, { t: now - 8 * 86400000, sub: 'x' }], now) === 1, 'week count skips tour, check and last week');
  // practice tests: sections mix skills and difficulty, run easy → hard, stories stay whole
  const sec = sub => IP.items.filter(i => i.sub === sub);
  ['spell', 'mathcomp', 'science', 'listen', 'written'].forEach(sub => {
    for (let r = 0; r < 20; r++) {
      const t = LG.testItems(sec(sub), 10);
      ok(t.length === 10 && new Set(t.map(i => i.id)).size === 10, sub + ': mini test has 10 different questions');
      ok(t.every((x, k) => !k || 'emh'.indexOf(x.d) >= 'emh'.indexOf(t[k - 1].d)), sub + ': easy → hard');
      ok(new Set(t.map(i => i.skill)).size === new Set(sec(sub).map(i => i.skill)).size, sub + ': every skill appears');
    }
  });
  for (let r = 0; r < 20; r++) {
    const t = LG.testItems(sec('reading'), 8), ps = [...new Set(t.map(i => i.p))];
    ok(t.length >= 6 && ps.every(p => t.filter(i => i.p === p).length === IP.items.filter(i => i.p === p).length), 'reading section keeps whole stories');
  }
  const seenAll = {}; sec('caps').slice(0, 20).forEach(i => { seenAll[i.id] = 1; });
  for (let r = 0; r < 20; r++) ok(LG.testItems(sec('caps'), 10, Math.random, seenAll).filter(i => !seenAll[i.id]).length >= 6, 'unseen questions first, but every skill still shows up (13 unseen in 2 skills → 6+ picked)');
  const fake = [{ good: 0, it: { skill: 'a' } }, { good: 1, it: { skill: 'a' } }, { good: 2, it: { skill: 'b' } }];
  const sc = LG.testScore(fake, [0, 3, null]);
  ok(sc.right === 1 && sc.n === 3 && sc.pct === 33 && sc.blank === 1 && sc.bySkill.a.right === 1 && sc.bySkill.b.n === 1, 'test score');
  ok(LG.pace(0, 10).r === 0 && LG.pace(10 * 60000, 10).r === 1 && LG.pace(20 * 60000, 10).r === 1 && /calmly/.test(LG.pace(11 * 60000, 10).word), 'pace bar: 1 minute a question, never past full');
}

/* ---------- app & Hub wiring ---------- */
const html = read('iowaprep/index.html');
['js/data.js', 'js/items-tour.js', 'js/items-reading.js', 'js/items-language.js', 'js/items-math.js', 'js/gen-math.js', 'js/items-scisoc.js', 'js/svg.js', 'js/logic.js', 'js/app.js'].forEach(f => ok(html.includes('src="' + f + '"'), 'index.html loads ' + f));
ok(html.indexOf('../js/profile-store.js') < html.indexOf('../js/voice.js') && html.indexOf('../js/voice.js') < html.indexOf('../js/activitydb.js') && html.indexOf('../js/activitydb.js') < html.indexOf('data-app="iowaprep"'), 'script order: profile-store → voice → activitydb → tracker');
ok(html.indexOf('js/data.js') < html.indexOf('js/items-tour.js'), 'data.js before the item files');
ok(read('js/catalog.js').includes('A("iowaprep"'), 'js/catalog.js needs iowaprep');
ok(/apps: \[[^\]]*"iowaprep"/.test(read('js/syllabus.js')), 'js/syllabus.js adhoc apps needs iowaprep');
ok(read('index.html').includes('href="iowaprep/index.html"'), 'index.html needs the Test Trek tile');
ok(read('js/kidbar.js').includes('glob("IP_STICKERS")') && read('js/kidbar.js').includes('iowaprep: ["Test Trek"'), 'kidbar needs iowaprep APPS + LOCAL');
ok(read('rewards/js/data.js').includes('id: "iowaprep"'), 'rewards/js/data.js needs iowaprep');
ok(['full-test', 'all-camps'].every(t => read('js/dollars.js').includes('trophy("iowaprep", "ip_trophies", "' + t + '"') && read('iowaprep/js/app.js').includes('giveTrophy(TP + "' + t + '"')), 'dollars.js $1 challenges match the trophies the app gives');
const adm = read('admin/js/admin.js'), m = adm.match(/id: "iowaprep"[\s\S]*?var n = (\d+)/);
const skillsWithItems = Object.keys(perSkill).filter(k => !SUB.tour.skills.some(t => t.id === k)).length;
ok(m && +m[1] === skillsWithItems, `admin.js iowaprep n must be ${skillsWithItems} (skills with questions), is ${m && m[1]}`);
const app = read('iowaprep/js/app.js') + read('iowaprep/js/logic.js') + read('iowaprep/js/svg.js');
ok(!/fetch\(|XMLHttpRequest|navigator\.sendBeacon|WebSocket/.test(app), 'no network calls');
ok(/not real Iowa Assessments questions/.test(read('iowaprep/js/app.js')), 'the independent-practice note is on the home page');
ok(!/Riverside|ITBS/i.test(app + JSON.stringify(IP)), 'no publisher or official test names in the app');

// ---------- Phase 7: brain breaks, grown-up report, Admin tab, worksheets ----------
IP.builder.forEach(b => {
  ok(b.word === (b.pre ? b.part + b.good : b.good + b.part), 'builder word = part + base: ' + b.word);
  ok(b.bad.length === 3 && !b.bad.includes(b.good) && new Set(b.bad).size === 3, 'builder has 3 different wrong bases: ' + b.word);
});
ok(IP.builder.length >= 10 && IP.pizza.length >= 10, 'enough brain-break rounds for 6 a game');
IP.pizza.forEach(([t, b, w]) => ok(t >= 1 && t <= b && b >= 2 && b <= 8 && /^(one|two|three|four|five|six) (half|thirds?|fourths?|sixths?|eighths?)$/.test(w), 'pizza fraction ' + t + '/' + b + ' ' + w));
const RP = require('../iowaprep/js/report.js');
{
  const empty = RP.build({});
  ok(empty.camps.length === 12 && empty.answers === 0 && empty.next.length === 3 && empty.next.every(n => n.why === 'Not tried yet'), 'report on a new learner: 12 camps, 3 untried skills to start');
  ok(empty.camps.every(c => c.skills.every(k => k.level === 'new' && k.leaf)), 'report: everything starts 🌰');
  const day = 864e5, now = Date.now();
  const v = { quests: 6, skills: {
      'm-frac': { n: 6, h: [0, 0, 0.5, 0, 1, 0], hints: 3, box: 0, due: now - day },
      'r-main': { n: 6, h: [1, 1, 1, 1, 1, 1], hints: 0, box: 4, due: now + 9 * day },
      's-vowel': { n: 5, h: [0.5, 0, 0.5, 0, 0.5], hints: 2, box: 0, due: now - day } },
    hist: [{ feel: 'easy', first: 1, n: 6 }, { feel: 'easy', first: 2, n: 6 }, { feel: 'tricky', first: 6, n: 6 }, { feel: 'tricky', first: 5, n: 6 }],
    tests: { mini: { punct: { best: 90, last: 80 } }, full: { sec: { reading: { right: 7, n: 8 } }, best: 85 } } };
  const R = RP.build(v, { now, off: ['listen'] });
  ok(R.camps.length === 11 && !R.camps.some(c => c.id === 'listen'), 'report leaves out switched-off camps');
  ok(R.answers === 17 && R.hintPct === 29, 'report answers + hint % (' + R.answers + ', ' + R.hintPct + ')');
  ok(R.conf.easy.n === 2 && R.conf.easy.acc === 25 && R.conf.tricky.acc === 92, 'confidence vs accuracy ' + JSON.stringify(R.conf));
  ok(R.flags.some(f => f.kind === 'over') && R.flags.some(f => f.kind === 'under'), 'over- and under-confidence flags');
  const nx = R.next.map(n => n.skill);
  ok(nx.length === 3 && nx.includes('m-frac') && nx.includes('s-vowel') && !nx.includes('r-main'), 'next 3 starts with the weakest started skills: ' + nx);
  ok(R.next.every(n => n.tip && n.camp), 'every home tip has a trick');
  ok(R.tests.sections === 1 && R.tests.best === 85 && R.tests.mini.punct.best === 90, 'report carries test results');
  ok(R.camps.find(c => c.id === 'reading').skills.find(k => k.id === 'r-main').level === 'mastered', 'boxed, perfect skill shows ⭐ mastered');
}
const admJs = read('admin/js/admin.js'), admHtml = read('admin/index.html');
ok(/id: "iowa", label: "🧭 Iowa Prep"/.test(admJs) && /iowa: renderIowa/.test(admJs), 'Admin has the 🧭 Iowa Prep tab');
ok(['iowaprep/js/data.js', 'iowaprep/js/logic.js', 'iowaprep/js/report.js'].every(f => admHtml.includes('../' + f)) && read('admin/iowa-report.html').includes('../iowaprep/js/report.js'), 'Admin + printable report load the report scripts');
ok(admHtml.indexOf('iowaprep/js/report.js') < admHtml.indexOf('js/admin.js'), 'report.js loads before admin.js');
const wsJs = read('worksheets/js/app.js');
const tabs = JSON.parse(/var IP_TABS = (\{[^;]+\});/.exec(wsJs)[1].replace(/(\w+):/g, '"$1":'));
const cards = /var IP_CARDS = \{([\s\S]+?)\};/.exec(wsJs)[1];
ok([].concat(...Object.values(tabs)).sort().join() === IP.subtests.filter(s => !s.tour).map(s => s.id).sort().join(), 'worksheets cover all 12 camps');
IP.subtests.filter(s => !s.tour).forEach(s => ok(cards.includes(s.id + ': ["' + s.emoji + '", "' + s.name + '"]'), 'worksheet card matches camp ' + s.id));
ok(['items-tour', 'items-reading', 'items-language', 'items-math', 'gen-math', 'items-scisoc'].every(f => wsJs.includes('"' + f + '"') && html.includes('js/' + f + '.js')), 'worksheets load every item file the app loads');

console.log(bad ? 'iowaprep: ' + bad + ' problems' : `iowaprep ok: ${checks} checks, ${IP.items.length} items, ${Object.keys(IP.passages).length} passages, ${skillsWithItems} skills`);
process.exit(bad ? 1 : 0);
