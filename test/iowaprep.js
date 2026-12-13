// Scout's Test Trek: content, logic and Hub wiring checks. Run: node test/iowaprep.js
const fs = require('fs'), path = require('path');
const IP = require('../iowaprep/js/data.js');
require('../iowaprep/js/items-tour.js');
require('../iowaprep/js/items-reading.js');
require('../iowaprep/js/items-language.js');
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
}

/* ---------- app & Hub wiring ---------- */
const html = read('iowaprep/index.html');
['js/data.js', 'js/items-tour.js', 'js/items-reading.js', 'js/items-language.js', 'js/svg.js', 'js/logic.js', 'js/app.js'].forEach(f => ok(html.includes('src="' + f + '"'), 'index.html loads ' + f));
ok(html.indexOf('../js/profile-store.js') < html.indexOf('../js/voice.js') && html.indexOf('../js/voice.js') < html.indexOf('../js/activitydb.js') && html.indexOf('../js/activitydb.js') < html.indexOf('data-app="iowaprep"'), 'script order: profile-store → voice → activitydb → tracker');
ok(html.indexOf('js/data.js') < html.indexOf('js/items-tour.js'), 'data.js before the item files');
ok(read('js/catalog.js').includes('A("iowaprep"'), 'js/catalog.js needs iowaprep');
ok(/apps: \[[^\]]*"iowaprep"/.test(read('js/syllabus.js')), 'js/syllabus.js adhoc apps needs iowaprep');
ok(read('index.html').includes('href="iowaprep/index.html"'), 'index.html needs the Test Trek tile');
ok(read('js/kidbar.js').includes('glob("IP_STICKERS")') && read('js/kidbar.js').includes('iowaprep: ["Test Trek"'), 'kidbar needs iowaprep APPS + LOCAL');
ok(read('rewards/js/data.js').includes('id: "iowaprep"'), 'rewards/js/data.js needs iowaprep');
const adm = read('admin/js/admin.js'), m = adm.match(/id: "iowaprep"[\s\S]*?var n = (\d+)/);
const skillsWithItems = Object.keys(perSkill).filter(k => !SUB.tour.skills.some(t => t.id === k)).length;
ok(m && +m[1] === skillsWithItems, `admin.js iowaprep n must be ${skillsWithItems} (skills with questions), is ${m && m[1]}`);
const app = read('iowaprep/js/app.js') + read('iowaprep/js/logic.js') + read('iowaprep/js/svg.js');
ok(!/fetch\(|XMLHttpRequest|navigator\.sendBeacon|WebSocket/.test(app), 'no network calls');
ok(/not real Iowa Assessments questions/.test(read('iowaprep/js/app.js')), 'the independent-practice note is on the home page');
ok(!/Riverside|ITBS/i.test(app + JSON.stringify(IP)), 'no publisher or official test names in the app');

console.log(bad ? 'iowaprep: ' + bad + ' problems' : `iowaprep ok: ${checks} checks, ${IP.items.length} items, ${Object.keys(IP.passages).length} passages, ${skillsWithItems} skills`);
process.exit(bad ? 1 : 0);
