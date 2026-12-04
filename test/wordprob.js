// Ozzy's Story Problem Theater: checks lessons and every generator. Run: node test/wordprob.js
const D = require('../wordprob/js/data.js');
const fs = require('fs'), path = require('path');
let bad = 0;
const err = m => { if (bad < 60) console.error('✗ ' + m); bad++; };
const once = new Set();
const errOnce = (key, m) => { if (once.has(key)) return; once.add(key); err(m); };

function mulberry32(a) {
  return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

const OPS = ['+', '-', '×', '÷'];
const KINDS = ['join', 'separate', 'partwhole', 'compare', 'groups', 'array', 'share', 'measure', 'twostep'];
const BANDS = { w01: 'Starter', w02: 'Starter', w03: 'Grade 1', w04: 'Grade 1', w05: 'Grade 1', w06: 'Grade 2', w07: 'Grade 2', w08: 'Grade 2' };
// max for every number in expr and the answer; ×/÷ lessons also check factor ranges below
const MAX = { w01: 10, w02: 10, w03: 20, w04: 20, w05: 20, w06: 100, w07: 100, w08: 100, w09: 100, w10: 100, w11: 100, w12: 100, w13: 100, w14: 1000, w15: 1000 };
const nums = expr => (String(expr).match(/\d+/g) || []).map(Number);
const BADTXT = /\b(undefined|NaN|null)\b|\[object/;

const lessons = D.lessons || [];
if (lessons.length !== 15) err(`need 15 lessons, found ${lessons.length}`);
const ids = new Set();
let problems = 0;
lessons.forEach((L, i) => {
  const want = 'w' + String(i + 1).padStart(2, '0');
  if (L.id !== want) err(`lesson ${i + 1}: id must be ${want}, is ${L.id}`);
  if (ids.has(L.id)) err('duplicate ' + L.id); ids.add(L.id);
  ['band', 'title', 'emoji', 'skill', 'std', 'goal', 'caution'].forEach(k => { if (!L[k] || typeof L[k] !== 'string') err(`${L.id}: missing ${k}`); });
  if (!['Starter', 'Grade 1', 'Grade 2', 'Grade 3'].includes(L.band)) err(`${L.id}: bad band ${L.band}`);
  if (BANDS[L.id] && L.band !== BANDS[L.id]) err(`${L.id}: band should be ${BANDS[L.id]}`);
  if (!BANDS[L.id] && L.band !== 'Grade 3') err(`${L.id}: band should be Grade 3`);
  if (!Array.isArray(L.teach) || L.teach.length < 3 || L.teach.length > 4 || L.teach.some(t => !t)) err(`${L.id}: teach needs 3–4 lines`);
  if (!Array.isArray(L.clues) || (!L.master && L.clues.length < 4)) err(`${L.id}: needs 4+ clue words`);
  if (!L.sticker || !L.sticker.emoji || !L.sticker.name) err(`${L.id}: sticker`);
  if (!L.joke || !L.joke.q || !L.joke.a) err(`${L.id}: joke`);
  const isMaster = L.id === 'w15';
  if (!!L.master !== isMaster) err(`${L.id}: only w15 is the master`);
  if (L.quizCount !== (isMaster ? 10 : 5)) err(`${L.id}: quizCount must be ${isMaster ? 10 : 5}`);
  if (typeof L.gen !== 'function') { err(`${L.id}: gen is not a function`); return; }

  const rng = mulberry32(1000 + i * 7919);
  const stories = new Set();
  for (let n = 0; n < 500; n++) {
    let P;
    try { P = L.gen(rng); } catch (e) { errOnce(L.id + 'throw', `${L.id}: gen threw ${e.message}`); continue; }
    problems++;
    const tag = `${L.id} #${n} "${P && P.story}"`;
    if (!P || typeof P !== 'object') { errOnce(L.id + 'obj', `${L.id}: gen returned no object`); continue; }
    ['story', 'question', 'expr', 'equation', 'hint'].forEach(k => { if (!P[k] || typeof P[k] !== 'string') errOnce(L.id + k, `${tag}: missing ${k}`); });
    if (!Number.isInteger(P.answer) || P.answer < 0) errOnce(L.id + 'ans', `${tag}: answer ${P.answer} must be a whole number ≥ 0`);
    let v;
    try { v = eval(String(P.expr).replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-')); } catch (e) { v = NaN; }
    if (/[×÷−]/.test(P.expr)) errOnce(L.id + 'exprsym', `${tag}: expr must use * / - not × ÷ −`);
    if (v !== P.answer) errOnce(L.id + 'eval', `${tag}: eval(${P.expr}) = ${v}, answer ${P.answer}`);
    if (!OPS.includes(P.op)) errOnce(L.id + 'op', `${tag}: op ${P.op} not in + - × ÷`);
    if (!Array.isArray(P.ops) || !P.ops.length || P.ops[0] !== P.op || P.ops.some(o => !OPS.includes(o))) errOnce(L.id + 'ops', `${tag}: ops must start with op and use + - × ÷`);
    if (!Array.isArray(P.explain) || !P.explain.length) errOnce(L.id + 'exp', `${tag}: explain needs lines`);
    const text = [P.story, P.question, P.equation, P.hint].concat(P.explain || []).join(' | ');
    if (BADTXT.test(text)) errOnce(L.id + 'txt', `${tag}: text has undefined/NaN/null: ${text}`);
    // scene
    const S = P.scene || {};
    if (!KINDS.includes(S.kind)) errOnce(L.id + 'kind', `${tag}: bad scene.kind ${S.kind}`);
    if (S.kind === 'twostep' && (!Array.isArray(S.acts) || S.acts.length !== 2 || S.acts.some(a => !a || !KINDS.includes(a.kind) || a.kind === 'twostep'))) errOnce(L.id + 'acts', `${tag}: twostep scene needs 2 acts`);
    if (S.kind === 'twostep' && P.ops.length !== 2) errOnce(L.id + 'twoops', `${tag}: twostep needs 2 ops`);
    // bar model: the "?" must sit on the answer
    const B = P.bar || {};
    if (!Array.isArray(B.rows) || !B.rows.length || B.rows.length > 2) errOnce(L.id + 'bar', `${tag}: bar needs 1–2 rows`);
    else {
      let uv;
      if (B.unknown === 'total') uv = B.total && B.total.v;
      else if (Array.isArray(B.unknown)) { const r = B.rows[B.unknown[0]]; uv = r && r[B.unknown[1]] && r[B.unknown[1]].v; }
      if (uv !== P.answer) errOnce(L.id + 'unk', `${tag}: bar.unknown holds ${uv}, answer ${P.answer}`);
    }
    // bounds
    const all = nums(P.expr).concat([P.answer]);
    if (all.some(x => x > MAX[L.id])) errOnce(L.id + 'max', `${tag}: number over ${MAX[L.id]} in ${P.expr} = ${P.answer}`);
    if (L.id === 'w01' && P.answer > 10) errOnce('w01sum', `${tag}: sum over 10`);
    if (['w09', 'w10'].includes(L.id)) {
      const f = nums(P.expr);
      if (f.length !== 2 || f.some(x => x < 2 || x > 10)) errOnce(L.id + 'fac', `${tag}: factors must be 2–10 (${P.expr})`);
    }
    if (['w11', 'w12'].includes(L.id)) {
      const f = nums(P.expr);
      if (f.length !== 2 || f[1] < 2 || f[1] > 10 || P.answer < 2 || P.answer > 10 || f[0] % f[1]) errOnce(L.id + 'div', `${tag}: divisor and quotient 2–10, no remainder (${P.expr})`);
    }
    if (L.id === 'w01' && P.op !== '+') errOnce('w01op', `${tag}: w01 is addition`);
    if (L.id === 'w02' && P.op !== '-') errOnce('w02op', `${tag}: w02 is subtraction`);
    if (['w09', 'w10'].includes(L.id) && P.op !== '×') errOnce(L.id + 'mop', `${tag}: ${L.id} is multiplication`);
    if (['w11', 'w12'].includes(L.id) && P.op !== '÷') errOnce(L.id + 'dop', `${tag}: ${L.id} is division`);
    stories.add(P.story);
  }
  if (stories.size < 10) err(`${L.id}: only ${stories.size} different stories in 500 — needs more variety`);
});

const cnt = k => (Array.isArray(D[k]) ? D[k].length : 0);
if (cnt('jokes') < 40) err(`jokes: need 40+, have ${cnt('jokes')}`);
(D.jokes || []).forEach((j, i) => { if (!j || !j.q || !j.a) errOnce('joke' + i, `jokes[${i}] needs q and a`); });
if (cnt('compliments') < 30) err(`compliments: need 30+, have ${cnt('compliments')}`);
if (cnt('tryAgain') < 12) err(`tryAgain: need 12+, have ${cnt('tryAgain')}`);
if (cnt('brainBreaks') < 10) err(`brainBreaks: need 10+, have ${cnt('brainBreaks')}`);
if (!D.names || (Array.isArray(D.names) && D.names.length < 10)) err('names pool missing or small');
if (!D.steps) err('steps missing');

const dollars = fs.readFileSync(path.join(__dirname, '../js/dollars.js'), 'utf8');
if (!dollars.includes('trophy("wordprob", "wp_trophies", "master"')) err('js/dollars.js must have the wordprob master rule');
const admin = fs.readFileSync(path.join(__dirname, '../admin/js/admin.js'), 'utf8');
if (!admin.includes('id: "wordprob"') || !admin.includes(`n = ${ids.size}, l = r.obj("wp_lessons")`)) err(`admin.js Story Problem Theater must count ${ids.size} lessons`);
const kidbar = fs.readFileSync(path.join(__dirname, '../js/kidbar.js'), 'utf8');
if (!kidbar.includes('glob("WP_LESSONS")')) err('js/kidbar.js must read stickers from WP_LESSONS');

console.log(bad ? 'wordprob: ' + bad + ' problems' : `wordprob ok: ${ids.size} lessons, ${problems} problems checked, ${cnt('jokes')} jokes`);
process.exit(bad ? 1 : 0);
