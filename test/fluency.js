// Fern's Fluency Flyer: checks the flights. Run: node test/fluency.js
const D = require('../fluency/js/data.js');
const fs = require('fs'), path = require('path');
let bad = 0;
const err = m => { bad++; console.error('✗ ' + m); };
const RANGE = { hops: [60, 75], cross: [78, 90], long: [85, 110] };
const ids = new Set();
if (D.flights.length !== 12) err('expected 12 flights (Admin counts 12)');
D.levels.forEach(Lv => {
  D.flights.slice(Lv.from, Lv.to).forEach(f => {
    if (ids.has(f.id)) err('duplicate ' + f.id); ids.add(f.id);
    ['title', 'emoji', 'text'].forEach(k => { if (!f[k]) err(`${f.id}: missing ${k}`); });
    if (!['story', 'facts'].includes(f.kind)) err(`${f.id}: kind must be story or facts`);
    const words = f.text.replace(/ \/ /g, ' ').split(/\s+/).filter(Boolean);
    const [lo, hi] = RANGE[Lv.id];
    if (words.length < lo || words.length > hi) err(`${f.id}: ${words.length} words, ${Lv.name} wants ${lo}–${hi}`);
    // phrases: " / " separated, no empty scoops, none too long to say in one breath
    f.text.split(' / ').forEach(p => {
      const n = p.split(/\s+/).filter(Boolean).length;
      if (!n) err(`${f.id}: empty phrase`);
      if (n > 9) err(`${f.id}: phrase "${p}" has ${n} words (max 9 for one scoop)`);
    });
    if (/\/\S|\S\//.test(f.text)) err(`${f.id}: a "/" must have spaces on both sides`);
    // the recogniser writes numbers as digits; passages spell small ones out
    if (/\d/.test(f.text)) err(`${f.id}: write numbers as words`);
    const c = f.check;
    if (!c || !c.q || !c.a || !Array.isArray(c.no) || c.no.length !== 2) err(`${f.id}: check needs q, a and 2 wrong answers`);
    else if (c.no.includes(c.a)) err(`${f.id}: right answer is also a wrong one`);
  });
});
if (!(D.norms.fall < D.norms.winter && D.norms.winter < D.norms.spring)) err('norms must rise fall → spring');
const admin = fs.readFileSync(path.join(__dirname, '../admin/js/admin.js'), 'utf8');
if (!admin.includes('id: "fluency"')) err('admin.js has no Fluency Flyer card');
console.log(bad ? 'fluency: ' + bad + ' problems' : `fluency ok: ${ids.size} flights`);
process.exit(bad ? 1 : 0);
