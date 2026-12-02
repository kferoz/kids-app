// Pip's Word Builder Lab: checks the experiments. Run: node test/wordlab.js
const D = require('../wordlab/js/data.js');
const fs = require('fs'), path = require('path');
let bad = 0;
const err = m => { bad++; console.error('✗ ' + m); };
const KINDS = ['build', 'split', 'meaning', 'affix', 'blank', 'family'];
const kindOf = p => /-$/.test(p) ? 'pre' : /^-/.test(p) ? 'suf' : 'root';
const ids = new Set(), words = new Set();
D.lessons.forEach((L, i) => {
  if (L.id !== 'l' + (i + 1)) err(`lesson ${i + 1}: id must be l${i + 1} (Admin counts l-ids)`);
  if (ids.has(L.id)) err('duplicate id ' + L.id); ids.add(L.id);
  ['title', 'emoji', 'intro', 'trick'].forEach(k => { if (!L[k]) err(`${L.id}: missing ${k}`); });
  if (!L.sticker || !L.sticker.emoji || !L.sticker.name) err(`${L.id}: sticker`);
  if (!L.joke || !L.joke.q || !L.joke.a) err(`${L.id}: joke`);
  if (!!L.master !== (i === D.lessons.length - 1)) err(`${L.id}: only the last lesson is the master`);
  L.quiz.forEach(k => { if (!KINDS.includes(k)) err(`${L.id}: unknown quiz kind ${k}`); });
  if (L.master) return;
  if (L.words.length < 6) err(`${L.id}: needs 6 words`);
  L.parts.forEach(p => { if (!D.morph[p]) err(`${L.id}: part ${p} has no meaning in MORPH`); });
  L.words.forEach(w => {
    const tag = `${L.id} "${w.w}"`;
    if (words.has(w.w)) err(`${tag}: in two lessons`); words.add(w.w);
    if (!w.e || !w.mean || !w.sent) err(`${tag}: needs emoji, meaning, sentence`);
    if (w.p.length < 2) err(`${tag}: needs at least 2 parts`);
    if (w.p.filter(p => kindOf(p) === 'root').length < 1) err(`${tag}: needs a root`);
    // order: prefixes, root, suffixes
    const order = w.p.map(kindOf).map(k => ({ pre: 0, root: 1, suf: 2 })[k]);
    if (order.some((o, j) => j && o < order[j - 1])) err(`${tag}: parts out of order`);
    w.p.forEach(p => { if (kindOf(p) !== 'root' && !D.morph[p]) err(`${tag}: block ${p} has no meaning`); });
    // a lesson's words use the blocks it teaches
    if (!w.p.some(p => L.parts.includes(p))) err(`${tag}: uses none of the lesson's blocks ${L.parts}`);
    const join = w.p.map(p => p.replace(/-/g, '')).join('');
    if (join !== w.w && !w.tip) err(`${tag}: ${w.p.join('+')} = ${join}; a spelling change needs a tip`);
    if (!new RegExp('\\b' + w.w + '\\b', 'i').test(w.sent)) err(`${tag}: sentence must hold the exact word`);
    if (new RegExp('\\b' + w.w + '\\b', 'i').test(w.mean)) err(`${tag}: meaning gives the word away`);
  });
});
D.families.forEach(f => {
  const real = Object.keys(f.real);
  if (real.length < 2) err(`family ${f.root}: needs 2+ real words`);
  if (real.length + Math.min(f.fake.length, Math.max(2, 6 - real.length)) < 4) err(`family ${f.root}: too few blocks`);
  real.concat(f.fake).forEach(p => { if (!D.morph[p] || kindOf(p) === 'root') err(`family ${f.root}: ${p} is not a known affix`); });
  real.forEach(p => { if (f.fake.includes(p)) err(`family ${f.root}: ${p} is both real and fake`); });
});
const admin = fs.readFileSync(path.join(__dirname, '../admin/js/admin.js'), 'utf8');
if (!admin.includes(`id: "wordlab"`) || !admin.includes(`n = ${ids.size}`)) err(`admin.js Word Lab must count ${ids.size} lessons`);
console.log(bad ? 'wordlab: ' + bad + ' problems' : `wordlab ok: ${ids.size} experiments, ${words.size} words, ${D.families.length} families`);
process.exit(bad ? 1 : 0);
