// Dash's Dictionary Dash: checks the races and the built dictionary. Run: node test/dictionary.js
const D = require('../dictionary/js/data.js');
const fs = require('fs'), path = require('path');
let bad = 0;
const err = m => { bad++; console.error('✗ ' + m); };
const KINDS = ['order1', 'order2', 'order3', 'guide', 'find', 'entry', 'multi', 'spell'];
const ids = new Set();
D.races.forEach((L, i) => {
  if (L.id !== 'r' + (i + 1)) err(`race ${i + 1}: id must be r${i + 1}`);
  if (ids.has(L.id)) err('duplicate ' + L.id); ids.add(L.id);
  ['title', 'emoji', 'intro'].forEach(k => { if (!L[k]) err(`${L.id}: missing ${k}`); });
  if (!Array.isArray(L.how) || L.how.length < 2) err(`${L.id}: needs how-to steps`);
  if (!L.sticker || !L.sticker.emoji || !L.sticker.name) err(`${L.id}: sticker`);
  if (!L.joke || !L.joke.q || !L.joke.a) err(`${L.id}: joke`);
  if (!!L.master !== (i === D.races.length - 1)) err(`${L.id}: only the last race is the master`);
  L.quiz.forEach(k => { if (!KINDS.includes(k)) err(`${L.id}: unknown quiz kind ${k}`); });
});
const d = D.dict, E = d.entries;
// built from Word Garden + Word Twins: if either file breaks, the dictionary shrinks
if (E.length < 160) err(`dictionary has only ${E.length} entries (Word Garden + Word Twins should give 168)`);
const words = E.map(e => e.w);
if (words.join() !== words.slice().sort().join()) err('entries are not in ABC order');
if (new Set(words).size !== words.length) err('duplicate entries');
E.forEach(e => {
  if (!/^[a-z]+$/.test(e.w)) err(`"${e.w}": entries are one lowercase word`);
  e.defs.forEach(x => { if (!D.pos[x.pos] || !x.mean || !x.ex) err(`"${e.w}": definition needs pos, meaning and example`); });
  if (e.defs.length > 1 && e.defs.some(x => !x.ex2)) err(`"${e.w}": multi-meaning entries need a 2nd sentence for "which meaning?"`);
  if (d.pages[e.page].entries.indexOf(e) < 0) err(`"${e.w}": page index is wrong`);
});
Object.keys(D.lookPos).forEach(w => { if (!d.byWord[w] || d.byWord[w].defs.length !== 2) err(`look word "${w}" should have 2 meanings`); });
d.pages.forEach((P, i) => {
  if (P.first !== P.entries[0].w || P.last !== P.entries[P.entries.length - 1].w) err(`page ${i + 1}: guide words wrong`);
  if (i && d.pages[i - 1].last >= P.first) err(`page ${i + 1}: overlaps the page before`);
});
// ABC-order questions need groups: 4 distinct 1st letters; a first letter with 4 distinct 2nd letters; 2 letters with 3 distinct 3rd letters
function groups(n, need) { const g = {}; E.forEach(e => { const k = e.w.slice(0, n - 1), c = e.w[n - 1]; if (c) (g[k] = g[k] || new Set()).add(c); }); return Object.values(g).filter(s => s.size >= need).length; }
if (!groups(1, 4) || groups(2, 4) < 3 || groups(3, 3) < 3) err('not enough word groups for ABC-order questions');
if (d.pages.length < 12) err('the page-flip race needs a book of 12+ pages');
const admin = fs.readFileSync(path.join(__dirname, '../admin/js/admin.js'), 'utf8');
if (!admin.includes('id: "dictionary"') || !admin.includes(`n = ${ids.size}, l = r.obj("dd_lessons")`)) err(`admin.js Dictionary Dash must count ${ids.size} races`);
const html = fs.readFileSync(path.join(__dirname, '../dictionary/index.html'), 'utf8');
const iWG = html.indexOf('../wordgarden/js/data.js'), iWT = html.indexOf('../wordtwins/js/data.js'), iDD = html.indexOf('"js/data.js"');
if (iWG < 0 || iWT < 0 || !(iWG < iDD && iWT < iDD)) err('index.html must load the Word Garden and Word Twins data before js/data.js');
console.log(bad ? 'dictionary: ' + bad + ' problems' : `dictionary ok: ${ids.size} races, ${E.length} entries on ${d.pages.length} pages`);
process.exit(bad ? 1 : 0);
