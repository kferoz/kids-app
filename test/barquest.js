// Gigglebeak Bar Model Quest: generators, steps, scoring, badges, worksheets and Hub wiring.
// Run: node test/barquest.js
const L = require('../barquest/js/logic.js');
const D = require('../barquest/js/data.js');
const fs = require('fs'), path = require('path');
let bad = 0, checks = 0;
const once = new Set();
const ok = (cond, m, key) => { checks++; if (cond) return; if (key) { if (once.has(key)) return; once.add(key); } if (bad < 60) console.error('✗ ' + m); bad++; };
function mulberry32(a) {
  return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const whole = v => Number.isInteger(v) && v > 0;
const BADTXT = /\b(undefined|NaN|null)\b|\[object/;

// ---------- a bar picture is drawable ----------
function checkBar(b, tag) {
  ok(b && b.rows && b.rows.length, `${tag}: bar has rows`, tag + 'bar');
  if (!b || !b.rows) return;
  b.rows.forEach(r => {
    if (r.segs) ok(r.segs.length && r.segs.every(g => g.w > 0 && g.txt !== undefined && !BADTXT.test(String(g.txt))), `${tag}: segment row ${r.label}`, tag + 'seg');
    else ok(r.vals.length === (r.dashed ? 1 : r.n) && (!r.hl || r.hl < r.n), `${tag}: box row ${r.label} values`, tag + 'barv');
    ok(r.label && !BADTXT.test(r.label + (r.tag || '')), `${tag}: row label`, tag + 'rl');
  });
  ok(!BADTXT.test((b.brace || '') + (b.cap || '')), `${tag}: brace/caption text`, tag + 'bc');
}

// ---------- a chain problem (Chapter 6 kinds) ----------
const OPS = '+,−,×,÷';
function checkChain(p, tag) {
  ok(typeof p.text === 'string' && p.text.length > 20 && !BADTXT.test(p.text), `${tag}: text "${p.text}"`, tag + 'text');
  ok(whole(p.final) && p.answer === p.final, `${tag}: final ${p.final} must be whole and the answer`, tag + 'fin');
  const nums = p.steps.filter(s => s.kind === 'number');
  ok(nums.length >= 1 && nums.every(s => whole(s.answer)), `${tag}: every numeric answer is a whole number`, tag + 'nw');
  ok(nums[nums.length - 1].answer === p.final, `${tag}: last numeric step ${nums[nums.length - 1].answer} must equal final ${p.final}`, tag + 'last');
  ok(p.steps[p.steps.length - 1].kind === 'check', `${tag}: ends with a check`, tag + 'chk');
  // numbers in the equations are whole and the equation is true
  nums.forEach(s => {
    const m = s.eq.match(/^(\d+) ([+−×÷]) (\d+) = \?$/);
    ok(m, `${tag}: equation "${s.eq}"`, tag + 'eqf');
    if (!m) return;
    const a = +m[1], b = +m[3], v = { '+': a + b, '−': a - b, '×': a * b, '÷': a / b }[m[2]];
    ok(v === s.answer, `${tag}: ${s.eq} should be ${s.answer}, is ${v}`, tag + 'eqv');
    if (m[2] === '×' || m[2] === '÷') ok(/^Count by \d+s/.test(s.hints[1]), `${tag}: × ÷ hint 2 must be skip counting`, tag + 'skip');
  });
  p.steps.filter(s => s.kind === 'check').forEach(s => {
    const m = s.eq.match(/^(\d+) ([+−×÷]) (\d+) = (\d+)$/);
    ok(m && { '+': +m[1] + +m[3], '−': m[1] - m[3], '×': m[1] * m[3], '÷': m[1] / m[3] }[m[2]] === +m[4], `${tag}: check "${s.eq}" must be true`, tag + 'ceq');
  });
  p.steps.filter(s => s.op).forEach(s => ok(s.choices.map(c => c.value).join() === OPS && s.choices[0].label === 'Add (+)', `${tag}: operation choices in order + − × ÷`, tag + 'ops'));
  if (/^(groups_total|groups_count|times_total)$/.test(p.gen)) ok(p.steps[0].op, `${tag}: ${p.gen} starts with Pick the operation`, tag + 'op1');
  if (/^(short|divmult|subdiv|muldiv)$/.test(p.gen)) ok(/^Step 1:/.test(p.steps[0].q) && /^Step 2:/.test(p.steps[1].q), `${tag}: two-step titles Step 1 / Step 2`, tag + 'st12');
  if (p.gen === 'short') ok(/fewer than/i.test(p.steps[1].q) && /short of/i.test(p.steps[1].q), `${tag}: explains short of`, tag + 'shortof');
  if (p.gen === 'difference') {
    const c = p.steps[0], k = p.args.k;
    ok(c.answer === k - 1 && [k - 1, k, k + 1].every(v => c.choices.some(x => x.value === v)), `${tag}: difference offers k−1, k, k+1`, tag + 'diff');
  }
  for (let st = 0; st <= p.steps[p.steps.length - 1].stage; st++) checkBar(L.barRows(p, st), `${tag} stage ${st}`);
}

// ---------- a problem is internally consistent ----------
function checkProblem(p, tag) {
  if (p.type === 'chain') { checkChain(p, tag); checkSteps(p, tag); return; }
  ok(typeof p.text === 'string' && p.text.length > 20 && !BADTXT.test(p.text), `${tag}: text "${p.text}"`, tag + 'text');
  ok(whole(p.total) && whole(p.u) && whole(p.answer), `${tag}: numbers must be whole (${p.total}, ${p.u}, ${p.answer})`, tag + 'whole');
  ok(p.text.includes(String(p.total)), `${tag}: text must mention the total ${p.total}`, tag + 'tot');
  if (p.type === 'equal') {
    ok(whole(p.n) && p.n * p.u === p.total, `${tag}: n × u must equal total`, tag + 'eq');
    ok(p.answer === p.total / p.n, `${tag}: answer must be total ÷ n`, tag + 'eqa');
    ok(p.steps.length === 3 && p.steps.map(s => s.kind).join() === 'choice,number,check', `${tag}: equal steps choice,number,check`, tag + 'eqs');
    ok(p.steps[0].answer === p.n && p.steps[1].answer === p.u, `${tag}: equal step answers`, tag + 'eqsa');
    ok(p.text.includes(String(p.n)), `${tag}: text must mention ${p.n} units`, tag + 'eqn');
  } else {
    ok(whole(p.k) && p.k >= 2 && (p.k + 1) * p.u === p.total, `${tag}: (k+1) × u must equal total`, tag + 'r');
    ok(p.answer === (p.ask === 'large' ? p.k * p.u : p.u), `${tag}: answer for ask=${p.ask}`, tag + 'ra');
    ok(p.text.includes(p.k === 2 ? 'twice' : p.k + ' times'), `${tag}: says ${L.kText(p.k)}`, tag + 'rk');
    if (p.k === 2) ok(!/2 times/.test(p.text), `${tag}: k=2 must say twice`, tag + 'r2');
    const kinds = p.steps.map(s => s.kind).join();
    ok(kinds === (p.ask === 'large' ? 'choice,choice,number,number,check' : 'choice,choice,number,check'), `${tag}: ratio steps ${kinds}`, tag + 'rs');
    ok(p.steps[0].answer === 'small', `${tag}: step 1 finds the small one`, tag + 'rs1');
    const units = p.steps[1];
    ok(units.answer === p.k + 1, `${tag}: step 2 answer k+1`, tag + 'rs2');
    ok(units.choices.some(c => c.value === p.k), `${tag}: step 2 must offer k (${p.k}) as a distractor`, tag + 'rk1');
    ok(units.choices.some(c => c.value === p.k + 1), `${tag}: step 2 must offer k+1`, tag + 'rk2');
    ok(p.steps[2].answer === p.u && p.steps[2].eq === `${p.total} ÷ ${p.k + 1} = ?`, `${tag}: divide step`, tag + 'rs3');
    if (p.ask === 'large') ok(p.steps[3].answer === p.k * p.u, `${tag}: multiply step`, tag + 'rs4');
    ok(p.small.label && p.large.label && p.small.label !== p.large.label, `${tag}: labels`, tag + 'lbl');
  }
  const stage = checkSteps(p, tag);
  // bar model at every stage
  for (let st = 0; st <= stage; st++) {
    const b = L.barRows(p, st);
    ok(b.rows.length && b.brace === p.total + ' in all', `${tag}: bar brace at stage ${st}`, tag + 'bar');
    b.rows.forEach(r => ok(r.vals.length === (r.dashed ? 1 : r.n), `${tag}: bar row ${r.label} values at stage ${st}`, tag + 'barv'));
  }
  if (p.type === 'ratio') {
    const b1 = L.barRows(p, 1);
    ok(b1.rows[0].n === 1 && b1.rows[1].n === p.k, `${tag}: stage 1 small=1 box, large=k boxes`, tag + 'b1');
    const b3 = L.barRows(p, 3);
    ok(b3.rows.every(r => r.vals.every(v => v === p.u)), `${tag}: stage 3 boxes show the unit`, tag + 'b3');
    const b5 = L.barRows(p, 5);
    ok(b5.rows[0].tag === '= ' + p.u && b5.rows[1].tag === '= ' + p.k * p.u, `${tag}: checked bar shows both totals`, tag + 'b5');
    ok(L.barRows(p, 0).rows.every(r => r.dashed), `${tag}: placeholders before step 1`, tag + 'b0');
  } else {
    ok(L.barRows(p, 1).rows[0].vals.every(v => v === '?') && L.barRows(p, 2).rows[0].vals.every(v => v === p.u), `${tag}: equal bar stages`, tag + 'be');
  }
}

// every step: answers are offered, stages climb, hints exist, choices unique → highest stage
function checkSteps(p, tag) {
  let stage = 0;
  p.steps.forEach((s, i) => {
    ok(s.stage > stage, `${tag}: step ${i + 1} stage must climb`, tag + 'stage'); stage = s.stage;
    ok(s.q && !BADTXT.test(s.q + s.explain + s.hints.join()), `${tag}: step ${i + 1} text`, tag + 'stxt' + i);
    ok(L.isRight(s, s.answer), `${tag}: step ${i + 1} own answer must be right`, tag + 'own');
    if (s.kind !== 'check') ok(s.hints.length === 2 && s.hints.every(h => h && h.length > 10), `${tag}: step ${i + 1} needs 2 hints`, tag + 'h' + i);
    if (s.kind === 'number') {
      ok(L.isRight(s, String(s.answer)) && L.isRight(s, ' ' + s.answer + ' ') && !L.isRight(s, '') && !L.isRight(s, String(s.answer + 1)), `${tag}: number check`, tag + 'num');
      if (p.type !== 'chain') ok(/^Count by \d+s/.test(s.hints[1]), `${tag}: hint 2 must be skip counting`, tag + 'skip');
    }
    if (s.kind === 'choice') {
      const vals = s.choices.map(c => c.value);
      ok(new Set(vals).size === vals.length && vals.includes(s.answer) && vals.length >= 2, `${tag}: step ${i + 1} choices`, tag + 'ch');
      ok(vals.every(v => typeof v === 'string' || v > 0), `${tag}: no zero/negative choices`, tag + 'neg');
    }
  });
  return stage;
}

// ---------- generators ----------
const want = { units: { type: 'equal' }, twice: { k: [2, 2], ask: 'small' }, times: { k: [3, 6], ask: 'small' }, bigger: { k: [2, 6], ask: 'large' } };
let generated = 0;
// Chapter 6 generator ranges (spec section 9)
const inR = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
const RANGE = {
  groups_total: a => inR(a.per, 2, 12) && inR(a.n, 2, 9), groups_count: a => inR(a.per, 2, 12) && inR(a.n, 2, 9),
  times_total: a => inR(a.k, 2, 6) && inR(a.u, 2, 15), difference: a => inR(a.k, 2, 4) && inR(a.u, 2, 9),
  short: a => inR(a.a, 2, 6) && inR(a.b, 2, 6) && inR(a.s, 1, 6) && a.s < a.a * a.b,
  divmult: a => inR(a.n, 3, 8) && inR(a.u, 2, 12) && inR(a.m, 2, a.n - 1),
  subdiv: a => inR(a.n, 3, 9) && inR(a.u, 2, 9) && inR(a.g, 5, 40) && a.total === a.g + a.n * a.u,
  muldiv: a => inR(a.a, 2, 12) && inR(a.b, 2, 5) && inR(a.n, 2, 9) && (a.a * a.b) % a.n === 0
};
['units', 'twice', 'times', 'bigger', 'groups', 'total', 'twostep', 'mix'].forEach((cat, ci) => {
  const rng = mulberry32(42 + ci * 101), texts = new Set(), ks = new Set(), seenTypes = new Set();
  for (let i = 0; i < 1500; i++) {
    const p = L.generate(cat, rng); generated++;
    ok(p.cat === cat, `${cat}: cat tag ${p.cat}`, cat + 'cat');
    checkProblem(p, cat);
    texts.add(p.text); seenTypes.add(p.gen || (p.type + (p.ask || ''))); if (p.k) ks.add(p.k);
    if (p.gen) ok(RANGE[p.gen](p.args), `${cat}: ${p.gen} args out of range ${JSON.stringify(p.args)}`, cat + p.gen + 'rng');
    const w = want[cat];
    if (w && w.type) { ok(p.type === 'equal' && p.n >= 3 && p.n <= 9 && p.u >= 2 && p.u <= 12, `${cat}: n 3..9, u 2..12 (${p.n}, ${p.u})`, cat + 'rng'); }
    else if (w) { ok(p.type === 'ratio' && p.k >= w.k[0] && p.k <= w.k[1] && p.ask === w.ask && p.total <= 100, `${cat}: k ${p.k}, ask ${p.ask}, total ${p.total}`, cat + 'rng'); }
  }
  ok(texts.size > 200, `${cat}: only ${texts.size} different problems`);
  if (cat === 'times') ok([3, 4, 5, 6].every(k => ks.has(k)), 'times: every k 3..6 appears');
  if (cat === 'bigger') ok([2, 3, 4, 5, 6].every(k => ks.has(k)), 'bigger: every k 2..6 appears');
  if (L.CAT_GENS[cat]) L.CAT_GENS[cat].forEach(g => ok(seenTypes.has(g), `${cat}: generator ${g} appears`));
  if (cat === 'mix') ok(['equal', 'ratiosmall', 'ratiolarge', ...Object.keys(L.GEN)].every(t => seenTypes.has(t)), 'mix: covers every kind');
  ok(L.round(cat, rng).length === 5, `${cat}: round has 5 problems`);
});

// ---------- worksheets: the 23 printed answers ----------
const ANS = { A1: 8, A2: 9, A3: 5, A4: 4, B1: 7, B2: 12, B3: 5, B4: 8, B5: 8, B6: 9, B7: 9, B8: 8, B9: 7, B10: 7,
  C1: 60, C2: 5, C3: 48, C4: 12, C5: 9, C6: 108, C7: 14, C8: 6, C9: 4 };
const NWS = Object.keys(ANS).length;
ok(D.worksheets.length === NWS, `need ${NWS} worksheet problems, have ${D.worksheets.length}`);
ok(new Set(D.worksheets.map(w => w.id)).size === D.worksheets.length, 'worksheet ids are unique');
D.worksheets.forEach(w => {
  const p = L.makeProblem(w, mulberry32(7));
  checkProblem(p, 'worksheet ' + w.id);
  ok(p.answer === ANS[w.id], `worksheet ${w.id}: answer ${p.answer}, expected ${ANS[w.id]}`);
  ok(D.sheets[w.sheet], `worksheet ${w.id}: sheet ${w.sheet} needs a name in D.sheets`);
  ok(p.text === w.text, `worksheet ${w.id}: keeps the printed text`);
  if (w.type === 'chain') { ok(L.GEN[w.gen], `worksheet ${w.id}: generator ${w.gen}`); return; }
  const t = w.type === 'equal' ? w.n : w.k + 1;
  ok(w.total % t === 0, `worksheet ${w.id}: total must split evenly`);
});
ok(D.worksheets.filter(w => w.note).map(w => w.id).join() === 'C7,C8', 'C7 and C8 carry the source-typo notes');
// C-sheet step answers from the spec (section 6)
const stepAns = id => L.makeProblem(D.worksheets.find(w => w.id === id), mulberry32(3)).steps.map(s => s.answer).join();
ok(stepAns('C1') === '×,60,true' && stepAns('C2') === '÷,5,true', 'C1/C2: op, then × or ÷');
ok(stepAns('C3') === '×,36,48,true' && stepAns('C6') === '×,81,108,true', 'C3/C6: op ×, bigger part, total');
ok(stepAns('C4') === '1,4,12,true', 'C4: difference 1 unit, unit 4, total 12');
ok(stepAns('C5') === '12,9,true' && stepAns('C7') === '7,14,true' && stepAns('C8') === '42,6,true' && stepAns('C9') === '24,4,true', 'two-step answers');

// ---------- scoring ----------
ok(L.stepPoints(1, false) === 10 && L.stepPoints(2, false) === 5 && L.stepPoints(3, false) === 2 && L.stepPoints(0, false) === 0, 'step points 10/5/2/0');
ok(L.stepPoints(1, true) === 5 && L.stepPoints(2, true) === 5 && L.stepPoints(3, true) === 2, 'a clue caps the step at 5');
let st = { streak: 0, bestStreak: 0 }, bonuses = 0;
for (let i = 1; i <= 10; i++) { const r = L.scoreStep(st, { tries: 1, clue: false, wrong: 0 }); st = { streak: r.streak, bestStreak: r.best }; bonuses += r.bonus; }
ok(st.streak === 10 && bonuses === 30, `streak 10 first tries = +30 bonus (got ${bonuses})`);
let r = L.scoreStep(st, { tries: 1, clue: true, wrong: 0 });
ok(r.streak === 10 && r.bonus === 0 && r.points === 5, 'clue on first try: no streak step, no reset');
r = L.scoreStep(st, { tries: 2, clue: false, wrong: 1 });
ok(r.streak === 0 && r.best === 10 && r.points === 5, 'a wrong answer resets the streak, best stays');
ok(L.problemStars(0, false) === 3 && L.problemStars(1, false) === 2 && L.problemStars(2, false) === 2 && L.problemStars(3, false) === 1 && L.problemStars(0, true) === 1, 'stars 3/2/2/1, reveal = 1');
ok(L.completionBonus(3) === 15, 'completion bonus stars × 5');
let m = {};
m = L.addMastery(m, 'twice', 2); m = L.addMastery(m, 'twice', 1); m = L.addMastery(m, 'hw', 3);
ok(m.twice === 1 && !m.hw, 'mastery +1 only for 2+ stars, worksheets do not count');
for (let i = 0; i < 20; i++) m = L.addMastery(m, 'twice', 3);
ok(m.twice === 10, 'mastery caps at 10');
ok(L.level(0).title === 'Hatchling' && L.level(99).title === 'Hatchling' && L.level(100).title === 'Fledgling' && L.level(250).title === 'Flyer' &&
  L.level(500).title === 'Soarer' && L.level(900).title === 'Sky Captain' && L.level(1400).title === 'Bar Model Legend' && L.level(5000).pct === 100, 'level titles');
ok(L.level(175).pct === 50, 'level progress percent');

// ---------- badges ----------
const ws = D.worksheets.map(w => w.id), allWs = Object.fromEntries(ws.map(id => [id, 1]));
const has = (s, id) => L.earnedBadges(s, ws).includes(id);
ok(L.earnedBadges({}, ws).length === 0, 'no badges at the start');
ok(has({ solved: 1 }, 'first') && !has({ solved: 9 }, 'boss') && has({ solved: 10 }, 'boss') && has({ solved: 25 }, 'crusher'), 'solved badges');
ok(has({ bestStreak: 5 }, 'streak5') && !has({ bestStreak: 5 }, 'streak10') && has({ bestStreak: 10 }, 'streak10'), 'streak badges');
ok(has({ points: 500 }, 'pointpro') && has({ jokes: 5 }, 'giggle') && !has({ jokes: 4 }, 'giggle'), 'points and jokes badges');
ok(has({ mastery: { times: 10 } }, 'questmaster') && !has({ mastery: { times: 10 } }, 'legend'), 'one mastery = Quest Master, not Legend');
ok(has({ mastery: { units: 10, twice: 10, times: 10, bigger: 10, mix: 10 } }, 'legend'), 'all five = Legend ($1)');
ok(has({ mastery: { twostep: 10 } }, 'questmaster') && !has({ mastery: { groups: 10, total: 10, twostep: 10 } }, 'legend'), 'new quests count for Quest Master, not the $1 Legend');
m = L.addMastery({}, 'twostep', 2); ok(m.twostep === 1 && L.addMastery({}, 'groups', 3).groups === 1, 'new quests gain mastery');
ok(!has({ ws: { A1: 3 } }, 'homework') && has({ ws: allWs }, 'homework'), 'Homework Hero needs every worksheet');
ok(L.newBadges({ solved: 1, badges: ['first'] }, ws).length === 0, 'newBadges skips badges already earned');
ok(L.BADGES.filter(b => b.dollar).map(b => b.id).join() === 'legend', 'only legend is the $1 badge');

// ---------- content ----------
ok(D.jokes.length >= 16 && D.jokes.every(j => j.q && j.a), '16+ jokes with q and a');
ok(D.praise.length >= 10 && D.oops.length >= 4 && D.tips.length >= 5, 'praise 10, oops 4, tips 5');
ok(L.CATS.map(c => c.id).join() === 'units,twice,times,bigger,groups,total,twostep,mix,hw', 'nine quest cards in order');
L.CATS.forEach(c => { if (c.lesson) ok(D.lessons[c.lesson] && D.lessons[c.lesson].slides.length >= 3 && D.lessons[c.lesson].slides.length <= 4, `lesson ${c.lesson}: 3–4 slides`); });
Object.values(D.lessons).forEach(les => les.slides.forEach((s, i) => {
  ok(s.say && s.bar && s.bar.rows.length && (!s.think || s.reveal), `${les.title} slide ${i + 1}`);
  checkBar(s.bar, `${les.title} slide ${i + 1}`);
}));

// ---------- Hub wiring ----------
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
ok(read('js/dollars.js').includes('trophy("barquest", "gb_trophies", "legend"'), 'js/dollars.js must have the barquest legend rule');
ok(read('admin/js/admin.js').includes('id: "barquest"'), 'admin.js needs the Bar Model Quest card');
ok(read('js/kidbar.js').includes('glob("GB_BADGES")'), 'js/kidbar.js must read badges from GB_BADGES');
ok(read('js/catalog.js').includes('A("barquest"'), 'js/catalog.js needs barquest');
ok(/apps: \[[^\]]*"barquest"/.test(read('js/syllabus.js')), 'js/syllabus.js adhoc apps needs barquest');
ok(read('rewards/js/data.js').includes('id: "barquest"'), 'rewards/js/data.js needs barquest');
ok(read('index.html').includes('href="barquest/index.html"'), 'index.html needs the barquest tile');
const css = read('barquest/css/styles.css').replace(/\/\*[\s\S]*?\*\//g, '');
// every selector list outside @keyframes must start with .gb-
const sels = css.replace(/@keyframes[^{]+\{([^{}]*\{[^{}]*\})*[^{}]*\}/g, '').match(/(^|[{}])\s*[^{}@]+\{/g) || [];
sels.map(x => x.replace(/^[{}]?\s*/, '').replace(/\{$/, '')).forEach(sel => sel.split(',').forEach(one =>
  ok(/^\.gb-/.test(one.trim()), `module CSS selector "${one.trim()}" must be scoped to .gb-`)));
// rem only; px allowed in @media breakpoints, the 1px screen-reader clip, 999px pill radius and SVG user units
ok(!/\d+px/.test(css.replace(/@media[^{]*/g, '').replace(/\b(1|999)px|60px 70px|translateY\(5px\)/g, '')), 'module CSS sizes in rem, not px');
const app = read('barquest/js/app.js');
ok(!/fetch\(|XMLHttpRequest|navigator\.sendBeacon|WebSocket/.test(app + read('barquest/js/logic.js')), 'no network calls');

console.log(bad ? 'barquest: ' + bad + ' problems' : `barquest ok: ${checks} checks, ${generated} generated problems, ${NWS} worksheet answers`);
process.exit(bad ? 1 : 0);
