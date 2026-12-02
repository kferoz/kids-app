// Echo's Story Listener: checks the stories. Run: node test/listen.js
const D = require('../listen/js/data.js');
const fs = require('fs'), path = require('path');
let bad = 0;
const err = m => { bad++; console.error('✗ ' + m); };
const ids = new Set();
D.stories.forEach((L, i) => {
  if (L.id !== 'e' + (i + 1)) err(`story ${i + 1}: id must be e${i + 1}`);
  if (ids.has(L.id)) err('duplicate ' + L.id); ids.add(L.id);
  ['title', 'emoji', 'mission'].forEach(k => { if (!L[k]) err(`${L.id}: missing ${k}`); });
  if (![1, 2, 3].includes(L.level)) err(`${L.id}: level 1–3`);
  if (i && L.level < D.stories[i - 1].level) err(`${L.id}: levels must not go down`);
  if (!!L.master !== (i === D.stories.length - 1)) err(`${L.id}: only the last story is the master`);
  if (!L.voices.n) err(`${L.id}: needs the narrator voice "n"`);
  Object.entries(L.voices).forEach(([k, v]) => { if (!v.name || !v.e || !(v.pitch > 0 && v.pitch <= 2) || !(v.rate > 0.5 && v.rate <= 1.5)) err(`${L.id}: voice ${k} needs name, emoji, pitch 0–2, rate 0.5–1.5`); });
  if (L.scenes.length < 4) err(`${L.id}: needs 4+ scenes (the order game uses 4)`);
  const used = new Set();
  L.scenes.forEach((s, si) => {
    if (!s.e || !s.cap || !s.say.length) err(`${L.id} scene ${si + 1}: needs picture, caption and lines`);
    s.say.forEach(([v, t]) => { used.add(v); if (!L.voices[v]) err(`${L.id} scene ${si + 1}: unknown voice "${v}"`); if (!t) err(`${L.id} scene ${si + 1}: empty line`); });
  });
  Object.keys(L.voices).forEach(k => { if (!used.has(k)) err(`${L.id}: voice "${k}" never speaks`); });
  if (new Set(L.scenes.map(s => s.cap)).size !== L.scenes.length) err(`${L.id}: scene captions must differ (order game)`);
  // the mission is the first question, so it gets asked first
  if (!L.qs.length || L.qs[0].q !== L.mission) err(`${L.id}: qs[0] must be the mission question`);
  L.qs.forEach(q => {
    if (!q.q || !q.a || !Array.isArray(q.no) || q.no.length !== 2 || q.no.includes(q.a)) err(`${L.id}: "${q.q}" needs an answer and 2 different wrong ones`);
    if (!(q.s >= 0 && q.s < L.scenes.length)) err(`${L.id}: "${q.q}" points to a scene that doesn't exist`);
  });
  if (!L.main || !L.main.a || L.main.no.length !== 2) err(`${L.id}: main idea needs an answer and 2 wrong ones`);
  const total = L.qs.length + 2;
  if (L.master ? total !== 10 : total < 6) err(`${L.id}: ${total} questions (the champion needs exactly 10, others 6+)`);
  // stories are heard, never shown, so no on-screen-only symbols in what is spoken
  L.scenes.forEach(s => s.say.forEach(([, t]) => { if (/\d/.test(t)) err(`${L.id}: write numbers as words: ${t}`); }));
});
const admin = fs.readFileSync(path.join(__dirname, '../admin/js/admin.js'), 'utf8');
if (!admin.includes('id: "listen"') || !admin.includes(`n = ${ids.size}, l = r.obj("ls_lessons")`)) err(`admin.js Story Listener must count ${ids.size} stories`);
console.log(bad ? 'listen: ' + bad + ' problems' : `listen ok: ${ids.size} stories, ${D.stories.reduce((a, L) => a + L.scenes.length, 0)} scenes`);
process.exit(bad ? 1 : 0);
