// Scout's Test Trek Jr. (Kindergarten track): content, wiring and logic checks. Run: node test/iowaprep-kg.js
const fs = require('fs'), path = require('path');
const IP = require('../iowaprep/js/data.js');
const KG = require('../iowaprep/js/kg-data.js');
const FILES = fs.readdirSync(path.join(__dirname, '../iowaprep/js')).filter(f => /^kg-(items|gen)-.*\.js$/.test(f)).sort();
FILES.forEach(f => require('../iowaprep/js/' + f));
const LG = require('../iowaprep/js/logic.js');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
let checks = 0, bad = 0;
const ok = (c, m) => { checks++; if (!c) { bad++; console.error('✗ ' + m); } };

// camps & skills
const SUB = {}, SKILL = {};
KG.subtests.forEach(s => {
  ok(!SUB[s.id], 'unique camp ' + s.id); SUB[s.id] = s;
  ok(s.tour || /^k/.test(s.id), s.id + ': KG camp ids start with k (never clash with Grade 3)');
  ok(!IP.subtests.some(g => g.id === s.id && !s.tour), s.id + ': not a Grade 3 camp id');
  s.skills.forEach(k => { ok(!SKILL[k.id], 'unique skill ' + k.id); SKILL[k.id] = { k, s };
    ok(/^k[a-z]?-/.test(k.id), k.id + ': KG skill ids start with k');
    ok(k.trick && k.trick.l.length === 3 && k.trick.ex, k.id + ': trick with 3 lines + example'); });
  (s.links || []).forEach(l => ok(fs.existsSync(path.join(__dirname, '..', 'iowaprep', l.href.split('#')[0])), `${s.id}: link ${l.href} must exist`));
});
KG.subtests.forEach(s => ok(KG.stickers.some(t => t.id === 'kcamp-' + s.id), 'sticker for camp ' + s.id));
['kq1', 'kq5', 'kq10', 'kq25'].forEach(id => ok(KG.stickers.some(t => t.id === id), 'milestone sticker ' + id));
ok(KG.stickers.every(t => !IP.stickers.some(g => g.id === t.id)), 'KG sticker ids differ from Grade 3');

// items
const EMO = /^((?:[\p{Extended_Pictographic}‍️⃣\u{1F3FB}-\u{1F3FF}]|\s)+)(.*)$/u;
const split = o => { const m = EMO.exec(o); return m && /\p{Extended_Pictographic}/u.test(m[1]) ? { e: m[1].trim(), t: m[2].trim() } : { e: '', t: o }; };
const words = s => String(s).split(/\s+/).filter(Boolean).length;
const g3ids = new Set(IP.items.map(i => i.id)), ids = new Set(), per = {};
KG.items.forEach(it => {
  const tag = it.id + ': ';
  ok(!ids.has(it.id) && !g3ids.has(it.id), tag + 'unique id'); ids.add(it.id);
  ok(SKILL[it.skill] && SKILL[it.skill].s.id === it.sub, tag + 'skill belongs to its camp');
  ok(it.fmt === 'kpic', tag + 'fmt kpic');
  ok(['e', 'm', 'h'].includes(it.d), tag + 'difficulty');
  ok(Array.isArray(it.o) && it.o.length === 3 && new Set(it.o).size === 3, tag + '3 different choices');
  ok(it.a === 0 || (it.keep && it.a >= 0 && it.a < 3), tag + 'answer first (the app shuffles)');
  ok(it.q && /[?.!]$/.test(it.q) && words(it.q) <= 24, tag + 'short question ending in ? . or !');
  ok(it.hint && it.why, tag + 'hint + why');
  const sp = it.o.map(split), pics = sp.filter(x => x.e).length;
  ok(pics === 0 || pics === 3, tag + 'all pictures or all text');
  if (pics === 3 && !it.quiet && !it.nolab) ok(sp.every(x => x.t), tag + 'every picture has a word to read aloud (or nolab/quiet)');
  if (pics === 0) ok(it.o.every(o => o.length <= 30), tag + 'text choices are short');
  if (it.say) ok(words(it.say) <= 45 && /[.!?]$/.test(it.say), tag + 'story ≤ 45 words');
  if (it.sub === 'klisten' && it.skill !== 'kl-dir') ok(!!it.say, tag + 'listening stories need say');
  if (it.show) ok(String(it.show).length <= (it.sub === 'kread' ? 60 : 40), tag + 'show stays short');
  if (it.sub === 'kread') ok(it.quiet, tag + 'reading items never read the words aloud');
  // a picture's word must not be written in the question unless it is the thing being asked for
  (per[it.skill] = per[it.skill] || []).push(it);
});
Object.keys(SKILL).filter(k => per[k]).forEach(k => {
  const L = per[k];
  ok(L.length >= (SKILL[k].s.tour ? 4 : 6), k + ': at least 6 questions (' + L.length + ')');
  if (!SKILL[k].s.tour) ok(['e', 'm', 'h'].every(d => L.some(i => i.d === d)), k + ': easy, medium and hard questions');
});
const withItems = Object.keys(SKILL).filter(k => per[k] && !SKILL[k].s.tour).length;
const adm = read('admin/js/admin.js'), nk = /id: "iowaprep"[\s\S]*?nk = (\d+)/.exec(adm);
ok(nk && +nk[1] === withItems, `admin.js iowaprep nk must be ${withItems} (KG skills with questions), is ${nk && nk[1]}`);

// generated math: re-compute every answer from what the child sees
const PIC = /\p{Extended_Pictographic}/u, NUMW = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
const pics = s => Array.from(String(s)).filter(c => PIC.test(c)).length;
let gens = 0;
KG.items.filter(it => it.calc).forEach(it => {
  gens++; const c = it.calc, tag = it.id + ': ';
  if (c[0] === 'count') ok(pics(it.show) === c[1] && it.o[0] === String(c[1]) && it.o.every(o => +o >= 1), tag + 'count matches the picture');
  if (c[0] === 'num') ok(it.q === 'Find the number ' + NUMW[c[1]] + '.' && it.o[0] === String(c[1]) && it.quiet, tag + 'number name matches');
  if (c[0] === 'more' || c[0] === 'fewer') { const n = it.o.map(pics); ok(n[0] === c[1] && n.every((x, i) => !i || (c[0] === 'more' ? x < n[0] : x > n[0])) && new Set(n).size === 3, tag + c[0] + ' group is right'); }
  if (c[0] === '+' || c[0] === '-') {
    const [, a, b, ans] = c, nums = (it.say.match(/\d+/g) || []).map(Number);
    ok(nums[0] === a && nums[1] === b && ans === (c[0] === '+' ? a + b : a - b) && it.o[0] === String(ans) && ans >= 0 && ans <= 10, tag + 'story sum re-computed');
    ok(c[0] === '+' ? /more come/.test(it.say) : /away/.test(it.say), tag + 'story words match the operation');
  }
  ok(new Set(it.o).size === 3, tag + '3 different choices');
});
ok(gens === 72, 'generated 4 skills × 3 levels × 6 (' + gens + ')');
// the same seed always gives the same questions (progress is saved by id)
const before = KG.items.filter(i => i.calc).map(i => i.id + i.o.join()).join('|');
delete require.cache[require.resolve('../iowaprep/js/kg-gen-math.js')]; const n0 = KG.items.length; require('../iowaprep/js/kg-gen-math.js');
ok(KG.items.slice(n0).filter(i => i.calc).map(i => i.id + i.o.join()).join('|') === before, 'math generator is seeded (same ids, same numbers)');
KG.items.splice(n0);

// brain breaks
KG.builder.forEach(b => {
  ok(!b.pre && b.word === b.good + b.part && b.emoji, 'sound builder ' + b.word);
  ok(b.bad.length === 3 && !b.bad.includes(b.good) && b.bad.every(x => /^[a-z]$/.test(x)), 'sound builder wrong letters ' + b.word);
});
const REAL = ['vat', 'jot', 'yet', 'vet', 'zen', 'ken', 'yen', 'jab', 'zap', 'yap', 'kit', 'jug', 'vug', 'yum', 'jam', 'van', 'jet', 'jig', 'zip', 'yak', 'zag', 'jog', 'vex', 'zit', 'yip', 'yon', 'zed', 'yes', 'jun', 'kin', 'kid'];
KG.builder.forEach(b => b.bad.forEach(x => ok(!REAL.includes(x + b.part), 'wrong letter makes no word: ' + x + b.part)));
ok(KG.builder.length >= 10 && KG.pizza.length >= 10, 'enough brain-break rounds');
KG.pizza.forEach(([t, n, w]) => ok(t >= 1 && t < n && n <= 8 && w === t + (t === 1 ? ' slice' : ' slices'), 'pizza ' + t + '/' + n));

// logic works on the KG camps
const camps = KG.subtests.filter(s => !s.tour); camps.forEach(s => { s.ready = KG.items.some(i => i.sub === s.id); });
const P = LG.weekPlan(camps, {}, { date: '', now: Date.now() });
ok(P && Array.isArray(P.focus), 'week plan runs on KG camps');
camps.forEach(s => { const pool = KG.items.filter(i => i.sub === s.id); if (pool.length) { const t = LG.testItems(pool, 6); ok(t.length === Math.min(6, pool.length), s.id + ': mini test of 6'); } });

const app_ = read('iowaprep/js/app.js');
// Starting Check + plan on KG camps
ok(LG.diagNextDiff([1, 1, 0, 1]) === 'm' && LG.diagNextDiff([0, 0, 1, 1]) === 'h' && LG.diagNextDiff([1, 0, 0]) === 'e', 'longer checks follow the last two answers');
{
  const diag = { kvocab: { right: 3, n: 3 }, kword: { right: 0, n: 3 }, klisten: { right: 2, n: 3 }, klang: { right: 3, n: 3 }, kmath: { right: 2, n: 6 }, kread: { right: 1, n: 3 } };
  const P2 = LG.weekPlan(camps, {}, { diag, date: new Date(Date.now() + 70 * 864e5).toISOString().slice(0, 10), now: Date.now() });
  ok(P2.focus.length === 2 && P2.focus.includes('kword') && P2.focus.includes('kmath'), 'plan focuses the weakest Starting Check camps: ' + P2.focus);
  ok(P2.weeks.length >= 9 && P2.weeks.every(w => w.focus.every(id => SUB[id])), 'weekly plan uses KG camps only');
}
ok(/diagN\(sid\) \{ return KG && sid === "kmath" \? 6 : 3; \}/.test(app_), 'KG Math check asks 6');

// practice tests + $1
ok(['kg-full-test', 'kg-all-camps'].every(t => read('js/dollars.js').includes('trophy("iowaprep", "ip_trophies", "' + t + '"')), 'dollars.js has the KG $1 challenges');
ok(/var TP = KG \? "kg-" : ""/.test(app_) && /giveTrophy\(TP \+ "full-test"/.test(app_) && /giveTrophy\(TP \+ "all-camps"/.test(app_), 'the app gives kg- trophies on the KG track');
ok(/KG \? \(kind === "full" \? 5 : 6\)/.test(app_) && /V.pace = !KG/.test(app_), 'KG tests: 6-question minis, 5-question sections, pace bar off by default');
ok(/else if \(KG\) speakQ\(\);/.test(app_), 'KG test questions are read aloud');

// grown-ups: report, Admin tab, printable report, worksheets
const RP = require('../iowaprep/js/report.js');
{
  const R0 = RP.build({}, { track: 'kg' });
  ok(R0.camps.length === 6 && R0.camps.every(c => SUB[c.id]) && R0.next.length === 3 && R0.next.every(n => SUB[n.camp] || KG.subtests.some(s => s.name === n.camp)), 'report on the KG track: 6 KG camps, 3 things to start');
  const R1 = RP.build({ skills: { 'kw-rhyme': { n: 6, h: [0, 0, 0.5, 0, 0, 1], hints: 2, box: 0 } }, quests: 2 }, { track: 'kg', off: ['kread'] });
  ok(R1.camps.length === 5 && R1.next[0].skill === 'kw-rhyme' && R1.answers === 6, 'KG report: weakest skill first, switched-off camp hidden');
  ok(RP.build({}).camps.length === 12, 'the Grade 3 report is unchanged');
  ok(RP.build({}).next.concat(R0.next).every(n => !/[<>]/.test(n.example)), 'home tips never show raw markup');
}
const admH = read('admin/index.html'), repH = read('admin/iowa-report.html'), repJ = read('admin/js/iowa-report.js');
ok([admH, repH].every(h => h.indexOf('iowaprep/js/kg-data.js') > h.indexOf('iowaprep/js/data.js') && h.indexOf('iowaprep/js/kg-data.js') < h.indexOf('iowaprep/js/report.js')), 'Admin + printable report load kg-data.js before report.js');
ok(/function iowaTrack\(k\) \{ return \["pk", "kg", "g1"\]/.test(adm) && /track: tr \}/.test(adm), 'Admin 🧭 tab picks the track per learner');
ok(/"::ipk_v1"/.test(repJ) && /"hub_iowa_kg"/.test(repJ) && /track: kg \? "kg" : "g3"/.test(repJ), 'printable report reads the KG keys for KG learners');
const ws = read('worksheets/js/app.js');
const wsTabs = JSON.parse(/var IP_TABS_KG = (\{[^;]+\});/.exec(ws)[1].replace(/(\w+):/g, '"$1":'));
ok([].concat(...Object.values(wsTabs)).sort().join() === camps.map(s => s.id).sort().join(), 'worksheets cover all 6 KG camps');
const wsCards = /var IP_CARDS_KG = \{([^;]+)\};/.exec(ws)[1];
camps.forEach(s => ok(wsCards.includes(s.id + ': ["' + s.emoji + '", "' + s.name + '"]'), 'worksheet card matches KG camp ' + s.id));
FILES.forEach(f => ok(ws.includes('"' + f.replace('.js', '') + '"'), 'worksheets load ' + f));

// wiring
const html = read('iowaprep/index.html'), app = read('iowaprep/js/app.js');
ok(html.indexOf('js/kg-data.js') > html.indexOf('js/data.js') && html.indexOf('js/kg-data.js') < html.indexOf('js/app.js'), 'index.html loads kg-data.js after data.js');
FILES.forEach(f => ok(html.includes('js/' + f) && html.indexOf('js/' + f) > html.indexOf('js/kg-data.js'), 'index.html loads ' + f));
ok(/K = \{ v: "ipk_v1", pts: "ip_points", stk: "ipk_stickers", tro: "ip_trophies", mute: "ip_mute", cfg: "hub_iowa_kg" \}/.test(app), 'KG keeps its own progress keys');
ok(/\["pk", "kg", "g1"\]/.test(app) && /\["pk", "kg", "g1"\]/.test(adm), 'app and Admin agree which grades get the KG trek');
ok(read('js/catalog.js').includes('A("iowaprep-kg"') && read('js/catalog.js').includes('"iowaprep/index.html#g=kg"'), 'catalog has the KG trek');
ok(/apps: \[[^\]]*"iowaprep-kg"/.test(read('js/syllabus.js')), 'AdHoc page lists the KG trek');
ok(read('js/kidbar.js').includes('get("ipk_stickers")'), 'kidbar pocket shows KG stickers');

console.log(bad ? 'iowaprep-kg: ' + bad + ' problems' : `iowaprep-kg ok: ${checks} checks, ${KG.items.length} KG items, ${withItems} skills with questions`);
process.exit(bad ? 1 : 0);
