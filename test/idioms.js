// Captain Coral's Idiom Island: checks the islands. Run: node test/idioms.js
const D = require('../idioms/js/data.js');
const fs = require('fs'), path = require('path');
let bad = 0;
const err = m => { bad++; console.error('✗ ' + m); };
const KINDS = ['real', 'finish', 'use', 'match', 'kind'];
const ids = new Set(), seen = new Set(), means = new Map();
const seenTypes = new Set();
D.islands.forEach((L, i) => {
  if (L.id !== 'i' + (i + 1)) err(`island ${i + 1}: id must be i${i + 1}`);
  if (ids.has(L.id)) err('duplicate ' + L.id); ids.add(L.id);
  ['title', 'emoji', 'intro', 'trick'].forEach(k => { if (!L[k]) err(`${L.id}: missing ${k}`); });
  if (!L.sticker || !L.sticker.emoji || !L.sticker.name) err(`${L.id}: sticker`);
  if (!L.joke || !L.joke.q || !L.joke.a) err(`${L.id}: joke`);
  if (!!L.master !== (i === D.islands.length - 1)) err(`${L.id}: only the last island is the master`);
  L.quiz.forEach(k => { if (!KINDS.includes(k)) err(`${L.id}: unknown quiz kind ${k}`); });
  if (L.master) return;
  if (!D.types[L.type]) err(`${L.id}: unknown type ${L.type}`);
  seenTypes.add(L.type);
  // "which kind?" needs at least two kinds to choose between
  if (L.quiz.includes('kind') && seenTypes.size < 2) err(`${L.id}: a kind question needs 2+ kinds met so far`);
  if (L.phrases.length !== 6) err(`${L.id}: needs 6 phrases`);
  L.phrases.forEach(p => {
    const tag = `${L.id} "${p.text}"`;
    const parts = p.text.split(' | ');
    if (parts.length !== 2 || !parts[0] || !parts[1]) err(`${tag}: text needs exactly one " | "`);
    const fullT = parts.join(' ').toLowerCase();
    if (seen.has(fullT)) err(`${tag}: duplicate phrase`); seen.add(fullT);
    ['lit', 'says', 'mean', 'meanE', 'sent', 'sit'].forEach(k => { if (!p[k]) err(`${tag}: missing ${k}`); });
    if (!Array.isArray(p.no) || p.no.length !== 2 || p.no.includes(parts[1])) err(`${tag}: needs 2 wrong endings that differ from "${parts[1]}"`);
    // the sentence uses the phrase: at least its ending appears
    if (!p.sent.toLowerCase().includes(parts[1].toLowerCase())) err(`${tag}: sentence must use the phrase ending "${parts[1]}"`);
    // the story moment must not give the phrase away
    if (p.sit.toLowerCase().includes(parts[1].toLowerCase()) && parts[1].length > 4) err(`${tag}: situation gives away "${parts[1]}"`);
    if (means.has(p.mean)) err(`${tag}: same meaning as "${means.get(p.mean)}" makes "use" questions ambiguous`); means.set(p.mean, p.text);
    if (L.type === 'simile' && !/\b(like|as)\b/.test(fullT)) err(`${tag}: a simile needs LIKE or AS`);
    if (L.type === 'metaphor' && /\b(like|as)\b/.test(fullT)) err(`${tag}: a metaphor must not use LIKE or AS`);
  });
});
const admin = fs.readFileSync(path.join(__dirname, '../admin/js/admin.js'), 'utf8');
if (!admin.includes('id: "idioms"') || !admin.includes(`n = ${ids.size}, l = r.obj("id_lessons")`)) err(`admin.js Idiom Island must count ${ids.size} islands`);
console.log(bad ? 'idioms: ' + bad + ' problems' : `idioms ok: ${ids.size} islands, ${seen.size} phrases`);
process.exit(bad ? 1 : 0);
