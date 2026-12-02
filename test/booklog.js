// Benny's Book Buddy: checks settings, prompts and badges. Run: node test/booklog.js
const D = require('../booklog/js/data.js');
const fs = require('fs'), path = require('path');
let bad = 0;
const err = m => { bad++; console.error('✗ ' + m); };
const ids = new Set();
D.badges.forEach(b => {
  if (ids.has(b.id)) err('duplicate badge ' + b.id); ids.add(b.id);
  if (!b.e || !b.name || !b.how || typeof b.test !== 'function') err(`${b.id}: needs emoji, name, how and test`);
});
// every badge is reachable, and none is won by an empty log
const zero = { minutes: 0, finished: 0, reports: 0, streak: 0, best: 0, genres: 0, sessions: 0, notes: 0 };
const lots = { minutes: 5000, finished: 50, reports: 50, streak: 40, best: 40, genres: 9, sessions: 500, notes: 100 };
D.badges.forEach(b => { if (b.test(zero)) err(`${b.id}: won with no reading at all`); if (!b.test(lots)) err(`${b.id}: can never be won`); });
// the $1 challenge (js/dollars.js) needs book reports, not just ticked boxes
const ten = D.badges.find(b => b.id === 'book-10');
if (!ten || ten.test(Object.assign({}, lots, { reports: 9 }))) err('book-10 must need 10 book REPORTS');
const dollars = fs.readFileSync(path.join(__dirname, '../js/dollars.js'), 'utf8');
if (!dollars.includes('trophy("booklog", "bl_trophies", "book-10"')) err('js/dollars.js must have the booklog book-10 rule');
['story', 'facts'].forEach(k => { if ((D.prompts[k] || []).length < 5) err(`prompts.${k} needs 5+ questions`); });
if (new Set(D.genres.map(g => g.id)).size !== D.genres.length) err('duplicate genre');
if (!(D.goalDefault >= 10 && D.maxMinutesPerDay >= 120)) err('goal / daily cap look wrong');
for (let i = 1; i < D.ranks.length; i++) if (D.ranks[i][0] <= D.ranks[i - 1][0]) err('ranks must rise');
const admin = fs.readFileSync(path.join(__dirname, '../admin/js/admin.js'), 'utf8');
if (!admin.includes('id: "booklog"')) err('admin.js has no Book Buddy card');
console.log(bad ? 'booklog: ' + bad + ' problems' : `booklog ok: ${ids.size} badges, ${D.genres.length} genres`);
process.exit(bad ? 1 : 0);
