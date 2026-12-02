// Bo & Jo's Word Twins: checks the lessons. Run: node test/wordtwins.js
const D = require('../wordtwins/js/data.js');
const fs = require('fs'), path = require('path');
let bad = 0;
const err = m => { bad++; console.error('✗ ' + m); };
const KINDS = { sound: ['pick', 'spot', 'match'], look: ['meaning', 'sort'], shade: ['ladder', 'best', 'compare'] };
const ALLK = [].concat(...Object.values(KINDS));
const ids = new Set(), seen = new Set();
D.lessons.forEach((L, i) => {
  if (L.id !== 't' + (i + 1)) err(`lesson ${i + 1}: id must be t${i + 1}`);
  if (ids.has(L.id)) err('duplicate ' + L.id); ids.add(L.id);
  ['title', 'emoji', 'intro', 'trick'].forEach(k => { if (!L[k]) err(`${L.id}: missing ${k}`); });
  if (!L.sticker || !L.sticker.emoji || !L.sticker.name) err(`${L.id}: sticker`);
  if (!L.joke || !L.joke.q || !L.joke.a) err(`${L.id}: joke`);
  if (!!L.master !== (i === D.lessons.length - 1)) err(`${L.id}: only the last lesson is the master`);
  L.quiz.forEach(k => { if (!(L.master ? ALLK : KINDS[L.type] || []).includes(k)) err(`${L.id}: quiz kind ${k} not for ${L.type}`); });
  if (L.type === 'sound') L.sets.forEach(s => {
    if (!s.trick || s.twins.length < 2) err(`${L.id}: a set needs a trick and 2+ twins`);
    s.twins.forEach(t => {
      if (seen.has(t.w)) err(`${L.id}: "${t.w}" taught twice`); seen.add(t.w);
      if (!t.e || !t.mean || t.s.length !== 2) err(`${L.id} "${t.w}": needs emoji, meaning, 2 sentences`);
      t.s.forEach(x => { if ((x.match(/___/g) || []).length !== 1) err(`${L.id} "${t.w}": sentence needs exactly one ___: ${x}`); });
    });
    // twins in a set must sound alike but be spelled differently
    if (new Set(s.twins.map(t => t.w)).size !== s.twins.length) err(`${L.id}: duplicate twin spelling`);
  });
  if (L.type === 'look') L.words.forEach(m => {
    if (seen.has(m.w)) err(`${L.id}: "${m.w}" taught twice`); seen.add(m.w);
    if (m.ab.length !== 2) err(`${L.id} "${m.w}": needs exactly 2 meanings`);
    if (m.ab[0].e === m.ab[1].e || m.ab[0].mean === m.ab[1].mean) err(`${L.id} "${m.w}": the two meanings must look different`);
    m.ab.forEach(x => x.s.forEach(s => { if (!new RegExp('\\b' + m.w + '\\b', 'i').test(s)) err(`${L.id} "${m.w}": sentence must hold the word: ${s}`); }));
  });
  if (L.type === 'shade') L.ladders.forEach(l => {
    if (!l.q || !l.more || l.words.length < 3) err(`${L.id}: ladder "${l.q}" needs question, more and 3+ words`);
    const ws = l.words.map(w => w.w);
    if (new Set(ws).size !== ws.length) err(`${L.id}: ladder "${l.q}" repeats a word`);
    l.best.forEach(b => {
      if (!ws.includes(b.a)) err(`${L.id}: best answer "${b.a}" is not on ladder "${l.q}"`);
      if ((b.s.match(/___/g) || []).length !== 1) err(`${L.id}: best sentence needs one ___`);
      // there must be a clearly wrong option (2+ rungs away), or the question is a coin toss
      const ti = ws.indexOf(b.a);
      if (!ws.some((w, i) => Math.abs(i - ti) >= 2)) err(`${L.id}: "${b.a}" has no word 2+ rungs away`);
    });
  });
});
const admin = fs.readFileSync(path.join(__dirname, '../admin/js/admin.js'), 'utf8');
if (!admin.includes('id: "wordtwins"') || !admin.includes(`n = ${ids.size}, l = r.obj("wt_lessons")`)) err(`admin.js Word Twins must count ${ids.size} lessons`);
console.log(bad ? 'wordtwins: ' + bad + ' problems' : `wordtwins ok: ${ids.size} lessons, ${seen.size} twin words`);
process.exit(bad ? 1 : 0);
