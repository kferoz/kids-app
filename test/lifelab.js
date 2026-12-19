// Dr. Dandy's Life Cycle Lab: content validator, scoring, rounds, badges and Hub wiring.
// Run: node test/lifelab.js
const fs = require('fs'), path = require('path');
const L = require('../lifelab/js/logic.js');
const DIR = path.join(__dirname, '../lifelab/content');
let bad = 0, checks = 0;
const ok = (c, m) => { checks++; if (!c) { bad++; console.error('✗ ' + m); } };
const eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), `${m}: got ${JSON.stringify(a)}, want ${JSON.stringify(b)}`);

// ---------- every unit's content ----------
const units = fs.readdirSync(DIR).filter(f => f.endsWith('.js')).map(f => [f.replace('.js', ''), require(path.join(DIR, f))]);
units.forEach(([id, m]) => { ok(m[id], `${id}.js must define ${id}`); L.validate(m[id]).forEach(p => ok(false, `${id}: ${p}`)); checks++; });
const C = require('../lifelab/content/unit3.js').unit3;
// the validator really catches mistakes
const broken = fn => { const c = JSON.parse(JSON.stringify(C)); fn(c); return L.validate(c).length; };
ok(broken(c => c.main[0].bad.push(c.main[0].good[0])), 'validator: right answer also listed as wrong');
ok(broken(c => { c.main[0].bad = ['Birth']; }), 'validator: one wrong answer');
ok(broken(c => { c.main[0].good = []; }), 'validator: no right answer');
ok(broken(c => c.main[5].alts.push('Pick a clue.')), 'validator: pick-TWO wording without TWO');
ok(broken(c => { c.sorters.moose.items[0][1] = 2; }), 'validator: bin out of range');
ok(broken(c => { c.lifecycles[0].stages = []; }), 'validator: empty life cycle');
ok(broken(c => { c.data[0].vis = 'nope'; }), 'validator: unknown picture');
// the table on screen says the same as the read-aloud text
L.VISUALS.lifespan.rows.forEach(r => C.data.forEach(q => ok(q.say.includes(`${r[1]}: ${r[2]}`), `table row "${r[1]}" vs say text`)));

// ---------- scoring ----------
const R = L.RULES;
eq([R.FIRST, R.RETRY, R.PENALTY, R.CARD, R.MATCH, R.STAGE, R.CYCLE, R.SORT_FIRST, R.SORT_RETRY, R.IDEA, R.TRY], [10, 5, 3, 2, 5, 2, 5, 5, 2, 3, 2], 'spec section 7 points');
eq(L.right(0, 0), { points: 10, bonus: 0, streak: 1 }, 'first try');
eq(L.right(0, 2), { points: 10, bonus: 5, streak: 3 }, 'third in a row');
eq(L.right(0, 5), { points: 10, bonus: 5, streak: 6 }, 'sixth in a row');
eq(L.right(1, 2), { points: 5, bonus: 0, streak: 0 }, 'after a miss');
eq([L.add(10, -3), L.add(2, -3), L.add(0, -3), L.add(2, -3, { FLOOR: false })], [7, 0, 0, -1], 'penalty and floor');
eq([L.roundTitle(18, 20), L.roundTitle(17, 20), L.roundTitle(12, 20), L.roundTitle(0, 20)], ['Life Cycle CHAMPION', 'Super Scientist', 'Brave Explorer', 'Brave Explorer'], 'titles at 90/85/60/0%');

// ---------- questions and rounds ----------
const two = L.ask(L.listSet(C, 'main')[5]);
ok(two.need === 2, 'moose question needs two');
const good = two.opts.map((o, i) => o.ok ? i : -1).filter(i => i >= 0), wrong = two.opts.findIndex(o => !o.ok);
eq([L.tap(two, good[0]), L.tap(two, good[0]), L.tap(two, wrong), L.tap(two, good[1]), L.tap(two, wrong)], ['more', '', 'wrong', 'done', ''], 'pick TWO taps');
const all = L.allQuestions(C);
eq(all.length, L.QUIZ_SETS.reduce((n, s) => n + C[s].length, 0), 'all questions');
ok(new Set(all.map(x => x.id)).size === all.length, 'question ids are unique');
eq([L.round(C, 'quiz').length, L.round(C, 'mega').length], [C.main.length + C.data.length, 20], 'round sizes');
ok(new Set(L.round(C, 'mega').map(x => x.id)).size === 20, 'mega mix has no repeats');
const seen = new Set(), orders = new Set();
for (let i = 0; i < 200; i++) { const a = L.ask(all[0]); seen.add(a.text); orders.add(a.opts.map(o => o.t).join()); }
ok(seen.size === 1 + C.main[0].alts.length && orders.size > 10, 'wording and answer order vary');
for (let i = 0; i < 200; i++) ok(L.scramble([0, 1, 2]).join() !== '0,1,2', 'scramble never starts solved');
ok(L.speakable('A ____ grows. 🌱') === 'A blank grows.', 'speakable: ' + L.speakable('A ____ grows. 🌱'));

// ---------- badges ----------
const acts = L.activities(C), u = L.newUnitState();
eq(L.newBadges([], u, C), [], 'no badges at the start');
L.finish(u, 'mega', 17, 20); eq(L.newBadges([], u, C), ['sprout'], '17 of 20 is not champion');
L.finish(u, 'mega', 18, 20); ok(L.newBadges([], u, C).includes('champion'), '18 of 20 is champion');
L.finish(u, 'mega', 3, 20); ok(u.acts.mega.best === 18 && u.acts.mega.n === 3, 'best score is kept');
acts.forEach(a => L.finish(u, a.id, 1, 1)); ok(L.newBadges([], u, C).includes('explorer'), 'all activities = explorer');

// ---------- Hub wiring ----------
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
ok(read('js/catalog.js').includes('A("lifelab"'), 'catalog');
ok(/apps: \[[^\]]*"lifelab"/.test(read('js/syllabus.js')), 'AdHoc page');
ok(read('js/dollars.js').includes('trophy("lifelab", "lcl_trophies", "champion", "Get ' + R.MEGA_GOAL + ' of ' + R.MEGA), 'dollar goal text matches RULES');
ok(read('js/kidbar.js').includes('glob("LCL_BADGES")'), 'pocket');
ok(read('rewards/js/data.js').includes('id: "lifelab"'), 'rewards');
ok(read('index.html').includes('href="lifelab/index.html"'), 'hub tile');
ok(read('admin/js/admin.js').includes(`of ${acts.length} activities`), `admin card must say ${acts.length} activities`);
ok(!/fetch\(|XMLHttpRequest|sendBeacon|WebSocket|https?:\/\//.test(read('lifelab/js/app.js') + read('lifelab/js/logic.js')), 'no network calls');

console.log(bad ? `lifelab: ${bad} problems` : `lifelab ok: ${checks} checks, ${all.length} questions, ${acts.length} activities`);
process.exit(bad ? 1 : 0);
