// Wobble's Silly Books: checks the stories, the art and the page itself. Run: node test/sillybooks.js
// Rules: sillybooks/PROMPTS.md (Prompt 6 items 1-5 + the contract).
const fs = require('fs'), path = require('path'), vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '../sillybooks/index.html'), 'utf8');
let bad = 0;
const err = m => { bad++; console.error('✗ ' + m); };
const norm = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');

/* ---------- the spec, written here on purpose so the data cannot change its own rules ---------- */
const BOOKS = {
  me: 'i me my we you he she is am',
  go: 'go see look play get do can here to up',
  colors: 'red blue green yellow orange purple pink black brown white',
  tiny: 'a at in it not and but for with has',
  ask: 'what where this that the have like said was are little',
  count: 'one two three four five six seven eight nine ten',
  tent: 'who our all they out her there no so',
  wig: 'come want make find down away funny now',
  eat: 'eat ate good please too soon new say',
  over: 'over under into around by very some old'
};
const VOICES = ['narrator', 'squeaky', 'deep', 'bouncy', 'chatty'];

/* ---------- can a 5-year-old sound it out? one closed syllable: start + short vowel + end ---------- */
const set = s => new Set(s.split(' '));
const START = set('b c d f g h j k l m n p r s t v w y z ch sh th bl br cl cr dr fl fr gl gr pl pr sc sk sl sm sn sp st sw tr tw scr shr spl spr str thr');
const END = set('b d f g k l m n p s t x z ff ll ss zz bb dd gg nn tt ck ng nk sh ch th nch ct ft lf lk lp lt mp nd nt pt sk sp st xt');
const PLURAL = set('b d f g k l m n p t ff ll dd gg tt ck ng nk ct ft lf lk lp lt mp nd nt pt sk sp st');   // ends that take a plain -s
// Spelling patterns where the vowel is not short. (ar, er, ir, or, ur, silent e and vowel teams never match at all.)
const NOT_SHORT = /wa|al[lfkt]|ol[lfkt]|o(st|th)s?$|inds?$|^c[ei]|^sc[ei]/;
// The exceptions: words that LOOK decodable but are said another way. This list only ever forbids words.
const IRREGULAR = set('of from front son ton won month monk put pull full bull push bush gem gel gin gist gross pint truth chef chic');
function decodable(w) {
  const m = /^([^aeiou]*)([aeiou])([^aeiou]+)$/.exec(w);
  if (!m || IRREGULAR.has(w) || NOT_SHORT.test(w)) return false;
  if (m[1] && !START.has(m[1])) return false;
  return END.has(m[3]) || (m[3].endsWith('s') && PLURAL.has(m[3].slice(0, -1)));
}
// the checker checks itself first
'cat hop big sun pip splat crunch tusks asks king snack off is can it not this that with jumps thud'.split(' ')
  .forEach(w => { if (!decodable(w)) err(`checker: "${w}" should be decodable`); });
'penguin the to go said he she me my we you i a was what where have like are little for her ball want wash find cold most both of put push full gem cent knock wrap thumb when play see look here cookie ant\'s race funny hopping jumped rain boat bee car'.split(' ')
  .forEach(w => { if (decodable(w)) err(`checker: "${w}" should NOT be decodable`); });

/* ---------- one sentence? returns a problem or '' ---------- */
function sentenceProblem(t) {
  if (t !== t.trim() || /\s\s/.test(t)) return 'stray spaces';
  if (/['’\-–—…;"0-9]/.test(t)) return 'contraction, dash, digit, ellipsis or straight quote';
  if (!/^“?[A-Z]/.test(t)) return 'must start with a capital letter';
  if (!/[.!?]”?$/.test(t)) return 'must end with . ! or ?';
  if ((t.match(/“/g) || []).length !== (t.match(/”/g) || []).length) return 'unbalanced quotes';
  // inside, a stop may only close a quote that the same sentence carries on from: “What is it?” said Gus.
  const inside = t.replace(/[.!?]”?$/, '');
  if (/[.!?]/.test(inside.replace(/[!?]” (?=(said|asks|yells|huffs|hums|grins|tells|(?:[A-Z][a-z]+|he|she) (?:said|asks|yells|tells))\b)/g, ' '))) return 'more than one sentence';
  return '';
}
['Gus ran. Gus hid.', 'Bam! Gus hid.', '“Hop!” The pig ran.', 'Gus ran', 'It is Gus’s hat.'].forEach(t => { if (!sentenceProblem(t)) err(`checker: "${t}" should fail`); });
if (sentenceProblem('“What is it?” said Gus.')) err('checker: a quote with a tag is one sentence');

/* ---------- pull the blocks out of the page ---------- */
const block = id => { const m = html.match(new RegExp('<script id="' + id + '">([\\s\\S]*?)</script>')); if (!m) err('no block ' + id); return m ? m[1] : ''; };
const order = ['<style>', '<script id="sb-books">', '<script id="sb-art">', '<script id="sb-app">'].map(s => html.indexOf(s));
if (order.some((x, i) => x < 0 || (i && x < order[i - 1]))) err('blocks missing or out of order');
const box = { window: {} };
vm.createContext(box);
['sb-books', 'sb-art'].forEach(id => { try { vm.runInContext(block(id), box, { filename: id }); } catch (e) { err(id + ' does not run alone: ' + e.message); } });
try { new vm.Script(block('sb-app')); } catch (e) { err('sb-app: ' + e.message); }
const data = box.window.SILLY_BOOKS || [], art = box.window.SILLY_ART || {};

/* ---------- books ---------- */
if (data.map(b => b.id).join() !== Object.keys(BOOKS).join()) err('book ids/order: ' + data.map(b => b.id));
const names = new Set(), svgs = new Set();
let pages = 0, words = 0;
const stickerOk = (s, at) => {
  if (!s || !s.emoji || !s.name) return err(at + ': sticker needs emoji and name');
  if (names.has(s.name)) err(`${at}: sticker name "${s.name}" is used twice`);
  names.add(s.name);
};
data.forEach(b => {
  const T = (BOOKS[b.id] || '').split(' '), uses = {}, frames = {}, focus = new Set(), shapes = new Set(), emojis = new Set();
  T.forEach(t => { uses[t] = 0; frames[t] = new Set(); });
  if (b.targets.map(norm).join(' ') !== T.join(' ')) err(`${b.id}: targets are not the ones in PROMPTS.md`);
  ['title', 'emoji', 'hero'].forEach(k => { if (!b[k]) err(`${b.id}: missing ${k}`); });
  if (!/^#[0-9a-f]{6}$/i.test(b.color)) err(b.id + ': color');
  stickerOk(b.trophy, b.id + ' trophy'); stickerOk(b.gameSticker, b.id + ' game');
  if (b.pages.length !== 10) err(`${b.id}: ${b.pages.length} pages, not 10`);
  b.pages.forEach((p, i) => {
    const at = `${b.id}-${i + 1}`, W = p.text.split(/\s+/).map(norm).filter(Boolean);
    pages++; words += W.length;
    if (W.length < 4 || W.length > 8) err(`${at}: ${W.length} words "${p.text}"`);
    const s = sentenceProblem(p.text); if (s) err(`${at}: ${s} "${p.text}"`);
    W.forEach(w => { if (!T.includes(w) && !decodable(w)) err(`${at}: "${w}" is not a target word and cannot be sounded out`); });
    W.forEach((w, k) => { if (T.includes(w)) frames[w].add((W[k - 1] || '^') + '_' + (W[k + 1] || '$')); });
    T.forEach(t => { if (W.includes(t)) uses[t]++; });          // once per sentence, however often it repeats
    const shape = W.map(w => T.includes(w) ? '_' : w).join(' ');
    if (shapes.has(shape)) err(`${at}: same sentence frame as another page`); shapes.add(shape);
    if (!T.includes(norm(p.focus))) err(`${at}: focus "${p.focus}" is not a target`);
    if (!W.includes(norm(p.focus))) err(`${at}: focus "${p.focus}" is not in the sentence`);
    focus.add(norm(p.focus));
    if (!VOICES.includes(p.voice)) err(`${at}: voice ${p.voice}`);
    if (!p.note || p.note.length < 40) err(`${at}: needs a real illustration note`);
    stickerOk(p.sticker, at);
    if (p.sticker && emojis.has(p.sticker.emoji)) err(`${at}: sticker emoji twice in one book`); emojis.add(p.sticker && p.sticker.emoji);
    let svg = ''; try { svg = art.page(b.id, i); } catch (e) { err(`${at}: art: ${e.message}`); }
    checkSvg(svg, at); svgs.add(svg);
  });
  T.forEach(t => {
    if (uses[t] < 3) err(`${b.id}: "${t}" is in ${uses[t]} sentences, needs 3`);
    if (frames[t].size < 3) err(`${b.id}: "${t}" sits between the same words each time, vary the sentence`);
  });
  if (focus.size < Math.min(10, T.length)) err(`${b.id}: only ${focus.size} words get a "Tap the word" turn, missing ${T.filter(t => !focus.has(t))}`);
  let c = ''; try { c = art.cover(b.id); } catch (e) { err(b.id + ' cover: ' + e.message); }
  checkSvg(c, b.id + ' cover');
});
function checkSvg(s, at) {
  if (typeof s !== 'string' || !/^\s*<svg[\s>]/.test(s) || !/<\/svg>\s*$/.test(s)) return err(at + ': art is not an SVG string');
  if (!s.includes('viewBox="0 0 800 500"')) err(at + ': art viewBox');
  if (/<(text|tspan|textPath|foreignObject)\b/i.test(s)) err(at + ': art has text in it');
  if (/<(image|script|a)\b|url\(\s*["']?(?!#)|https?:(?!\/\/www\.w3\.org\/)/i.test(s)) err(at + ': art loads or links something');
}

/* ---------- word game and voices: run the app on a pretend page (no browser needed) ---------- */
(function () {
  const store = {}, el = () => ({ style: { setProperty() {} }, classList: { add() {}, remove() {}, toggle() {} }, setAttribute() {}, addEventListener() {}, focus() {}, querySelectorAll: () => [], querySelector: () => null });
  const els = {}, doc = { getElementById: id => els[id] || (els[id] = el()), documentElement: el(), querySelector: () => null, querySelectorAll: () => [], addEventListener() {} };
  const w = { document: doc, addEventListener() {}, setTimeout: () => 0, clearTimeout() {}, SILLY_BOOKS: data, SILLY_ART: art,
    localStorage: { getItem: k => k in store ? store[k] : null, setItem: (k, v) => { store[k] = String(v); } } };
  w.window = w; vm.createContext(w);
  try { vm.runInContext(block('sb-app'), w, { filename: 'sb-app' }); } catch (e) { return err('sb-app does not start: ' + e.message); }
  const g = w.SillyApp.test, stat = k => JSON.parse(store.wsb_words || '{}')[k];
  const all = new Set(Object.values(BOOKS).join(' ').split(' '));
  Object.entries(g.SAY).forEach(([k, t]) => t.split(' ').map(norm).forEach(x => { if (all.has(x)) err(`prompt "${t}" (${k}) shows the sight word "${x}"`); }));
  if (new Set(g.LOOKS).size < 5) err('the game needs 5 different color themes');
  g.LOOKS.forEach(l => { if (!html.includes('.look-' + l + '{')) err('no style for theme ' + l); });
  data.forEach(b => {
    const T = BOOKS[b.id].split(' ');
    T.forEach(t => { for (let n = 0; n < 20; n++) {
      const c = g.choicesFor(b, t, 3).map(norm);
      if (c.length !== 3 || new Set(c).size !== 3 || !c.includes(t) || c.some(x => !T.includes(x))) err(`${b.id}: bad choices for "${t}": ${c}`);
    } });
    const five = () => { const p = Array.from(g.plan(b), norm); if (p.length !== 5 || new Set(p).size !== 5 || p.some(x => !T.includes(x))) err(`${b.id}: bad game plan ${p}`); return p; };
    const first = five(); first.forEach(x => g.recordWord(b.id, x, true, true));
    const second = five(), left = T.filter(t => !first.includes(t));
    if (!left.slice(0, 5).every(t => left.length > 5 || second.includes(t))) err(`${b.id}: two games in a row should cover all the words`);
    // a missed word comes back, also when a page quiz went well in between, and leaves after a good game
    const m = first[0], k = b.id + ':' + m;
    g.recordWord(b.id, m, false, true);
    for (let n = 0; n < 10; n++) if (!five().includes(m)) { err(`${b.id}: missed word "${m}" did not come back`); break; }
    g.recordWord(b.id, m, true, false); if (!stat(k).due) err(`${b.id}: a page quiz should not clear a missed word`);
    g.recordWord(b.id, m, true, true); if (stat(k).due) err(`${b.id}: a good game should clear a missed word`);
    if (stat(k).miss !== 1 || stat(k).ok !== 3) err(`${b.id}: wrong counts ${store.wsb_words}`);
  });
  const V = g.VOICES;
  if (Object.keys(V).sort().join() !== VOICES.slice().sort().join()) err('voices: ' + Object.keys(V));
  if (V.narrator.rate !== 0.8) err('the narrator should read at 0.8');
  if (g.SLOW > 0.7) err('Slow is not clearly slower');
  if (!(V.deep.pitch < V.narrator.pitch && V.narrator.pitch < V.chatty.pitch && V.chatty.pitch < V.bouncy.pitch && V.bouncy.pitch < V.squeaky.pitch)) err('voices should differ in pitch');
  Object.keys(V).forEach(v => { if (V[v].rate < 0.6 || V[v].rate > 1 || V[v].pitch < 0.1 || V[v].pitch > 2) err('voice out of range: ' + v); });
})();

/* ---------- no links, ads, logins or outside content ---------- */
const urls = (html.match(/(?:https?:)?\/\/[a-z0-9-]+\.[a-z][^\s"'<)]*/gi) || []).filter(u => !/^http:\/\/www\.w3\.org\//.test(u));
if (urls.length) err('outside address: ' + urls.join(' '));
[[/<a[\s>]/i, 'link'], [/<(iframe|embed|object|form|input|textarea)[\s>]/i, 'form or embed'], [/\b(fetch|XMLHttpRequest|sendBeacon|WebSocket|EventSource|window\.open)\b/, 'network call'], [/@import/, '@import']]
  .forEach(([re, what]) => { if (re.test(html)) err('page has a ' + what); });
(html.match(/<(?:script|link|img)\b[^>]*?(?:src|href)="[^"]*"/g) || []).forEach(t => { if (!/="(\.\.\/(js|fonts)\/|data:)[^"]*"$/.test(t)) err('outside file: ' + t); });

if (process.argv.includes('--print')) data.forEach(b => console.log(b.title + '\n' + b.pages.map((p, i) => `  ${i + 1}. ${p.text}  [${p.focus}]`).join('\n')));
console.log(bad ? 'sillybooks: ' + bad + ' problems' : `sillybooks ok: ${data.length} books, ${pages} pages, ${words} words, ${svgs.size} different pictures`);
process.exit(bad ? 1 : 0);
