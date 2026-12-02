// Hazel's Word Garden: checks the word bank. Run: node test/wordgarden.js
const D = require('../wordgarden/js/data.js');
const fs = require('fs'), path = require('path');
let bad = 0;
const err = m => { bad++; console.error('✗ ' + m); };
const POS = ['noun', 'verb', 'adj', 'adv'];
const ids = new Set(), words = new Set();
if (D.beds.length !== 15) err(`expected 15 beds, got ${D.beds.length} (Admin and the Master Gardener trophy count 150 words)`);
D.beds.forEach((B, i) => {
  if (B.id !== 'b' + (i + 1)) err(`bed ${i + 1}: id must be b${i + 1}`);
  if (ids.has(B.id)) err('duplicate bed id ' + B.id); ids.add(B.id);
  ['title', 'emoji', 'intro'].forEach(k => { if (!B[k]) err(`${B.id}: missing ${k}`); });
  if (!B.sticker || !B.sticker.emoji || !B.sticker.name) err(`${B.id}: sticker`);
  if (!B.joke || !B.joke.q || !B.joke.a) err(`${B.id}: joke`);
  if (B.words.length !== 10) err(`${B.id}: needs 10 words (2 packets of 5), has ${B.words.length}`);
  B.words.forEach(w => {
    const tag = `${B.id} "${w.w}"`;
    if (!/^[a-z]+$/.test(w.w)) err(`${tag}: words are one lowercase word`);
    if (words.has(w.w)) err(`${tag}: word is in two beds`); words.add(w.w);
    if (!POS.includes(w.pos)) err(`${tag}: pos must be ${POS.join('/')}`);
    ['e', 'mean', 'sent', 'syn', 'silly'].forEach(k => { if (!w[k]) err(`${tag}: missing ${k}`); });
    if (typeof w.ant !== 'string') err(`${tag}: ant must be a string ("" for none)`);
    const re = new RegExp('\\b' + w.w + '\\b', 'i');
    // fill-in-the-blank blanks the exact word out of the sentence
    if (!re.test(w.sent)) err(`${tag}: sentence must contain the exact word`);
    // "which sentence uses it right?" shows the word in the silly sentence too
    if (!re.test(w.silly)) err(`${tag}: silly sentence must contain the exact word`);
    if (w.sent === w.silly) err(`${tag}: silly sentence must differ`);
    // the meaning must not give the answer away
    if (re.test(w.mean)) err(`${tag}: meaning uses the word itself`);
    if (w.syn === w.w || w.ant === w.w || w.syn === w.ant) err(`${tag}: syn/ant clash`);
  });
});
// the app uses the same 150 words in Admin's label and the "Master Gardener" trophy
const admin = fs.readFileSync(path.join(__dirname, '../admin/js/admin.js'), 'utf8');
if (!admin.includes(`total: ${words.size}`)) err(`admin.js Word Garden total must be ${words.size}`);
console.log(bad ? 'wordgarden: ' + bad + ' problems' : `wordgarden ok: ${ids.size} beds, ${words.size} words`);
process.exit(bad ? 1 : 0);
