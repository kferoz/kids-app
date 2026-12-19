// Dr. Dandy's Life Cycle Lab played start to finish in headless Chromium at phone size.
// Run: node test/lifelab-ui.js   (PLAYWRIGHT_CORE=<folder> if playwright-core isn't installed here; CHROME=<chrome.exe>, SHOTS=<folder> optional)
// Serves the repo on a spare port so the kids' real file:// data is never touched.
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const C = require('../lifelab/content/unit3.js').unit3, L = require('../lifelab/js/logic.js');
const ROOT = path.join(__dirname, '..'), SHOTS = process.env.SHOTS || '';
const CHROME = process.env.CHROME || path.join(os.homedir(), 'AppData/Local/ms-playwright/chromium-1223/chrome-win64/chrome.exe');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.error('✗ ' + m); } };

const server = http.createServer((req, res) => {
  const f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  fs.readFile(f, (e, b) => { res.writeHead(e ? 404 : 200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(e ? '' : b); });
});

// right answers by any wording
const ANSWERS = {};
L.allQuestions(C).forEach(x => [x.src.q].concat(x.src.alts || []).forEach(t => { ANSWERS[t] = x.src.good; }));

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch({ executablePath: CHROME });
  const errors = [];
  async function open(o = {}) {
    const ctx = await browser.newContext({ viewport: { width: o.w || 390, height: o.h || 800 }, colorScheme: o.dark ? 'dark' : 'light' });
    const p = await ctx.newPage();
    p.on('pageerror', e => errors.push(e.message));
    p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
    p.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) errors.push(r.status() + ' ' + r.url()); });
    await p.addInitScript(noTts => {
      // close Hub gift / $1 popups as they appear
      addEventListener('DOMContentLoaded', () => new MutationObserver(() => document.querySelectorAll('.kb-ok').forEach(b => b.click())).observe(document.documentElement, { childList: true, subtree: true }));
      window.__said = [];
      if (noTts) { window.SpeechSynthesisUtterance = undefined; return; }
      speechSynthesis.speak = u => { window.__said.push(u.text); window.__mark = (document.querySelector('.lcl-reading') || {}).className || ''; setTimeout(() => u.onend && u.onend(), 5); };
    }, !!o.noTts);
    await p.goto(base + 'lifelab/index.html'); await p.waitForSelector('.lcl-tile');
    return p;
  }
  let page = await open();
  const act = (a, extra = '') => page.locator(`.lcl-main [data-act="${a}"]${extra}`).first().click();
  const pts = () => page.evaluate(() => +document.querySelector('.lcl-pts').textContent);
  const state = () => page.evaluate(() => JSON.parse(localStorage.getItem('lifelab_v1')));
  const has = s => page.locator(s).count();
  const text = s => page.locator(s).first().innerText();
  const home = () => page.click('.lcl-top [data-act="home"]');
  const shot = async n => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, n + '.png') }); };
  // no sideways scroll, every button 44px+ (spec says 48; 1px rounding), Home there
  async function screenOk(name) {
    const r = await page.evaluate(() => ({ wide: document.documentElement.scrollWidth > innerWidth + 1, home: !!document.querySelector('.lcl-top a[href="../index.html"]'),
      small: [...document.querySelectorAll('.lcl-app button, .lcl-app a')].filter(b => b.offsetParent && (b.offsetHeight < 47.5 || b.offsetWidth < 47.5)).map(b => b.textContent + ' ' + b.offsetWidth + 'x' + b.offsetHeight),
      cut: [...document.querySelectorAll('.lcl-main button')].filter(b => b.scrollWidth > b.clientWidth + 2).map(b => b.textContent) }));
    ok(!r.wide, name + ': scrolls sideways'); ok(r.home, name + ': no Home'); ok(!r.small.length, name + ': small targets ' + r.small.join(' | ')); ok(!r.cut.length, name + ': cut-off text ' + r.cut.join(' | '));
    await shot(name);
  }
  // answers one question; wrongFirst taps a wrong answer before
  async function question(good, wrongFirst) {
    const opts = await page.locator('.lcl-opt span').allInnerTexts();
    if (wrongFirst) {
      const b = await pts(); await act('opt', `[data-i="${opts.findIndex(o => !good.includes(o))}"]`);
      ok(await pts() === Math.max(0, b - 3), `wrong tap: ${b} → ${await pts()}`);
      ok((await text('.lcl-fb')).includes('💡'), 'wrong answer shows the hint');
    }
    const b = await pts();
    for (const g of good) await act('opt', `[data-i="${opts.indexOf(g)}"]`);
    ok(await has('.lcl-next button'), 'Next appears after: ' + good.join());
    return await pts() - b;
  }
  async function playQuiz(id, wrongAt = []) {
    let n = 0, jokes = 0;
    for (; ;) {
      if (await has('.lcl-s-joke')) { jokes++; await act('punch'); await act('qgo'); continue; }
      if (await has('.lcl-s-end')) break;
      const g = ANSWERS[await text('.lcl-qt')]; ok(g, 'unknown question on screen');
      if (n === 0) await screenOk('quiz-' + id);
      const got = await question(g, wrongAt.includes(n));
      ok(wrongAt.includes(n) ? got === 5 : got === 10 || got === 15, `${id} q${n + 1}: +${got}`);
      if (n === 0 && wrongAt.length) await shot('quiz-answered');
      n++; await act('qnext');
    }
    await screenOk('end-' + id);
    return { n, jokes };
  }

  await screenOk('home');
  // --- cards
  await act('open', '[data-id="learn"]'); await screenOk('learn');
  for (let i = 0; i < C.cards.length; i++) { await act('got'); await act('got'); if (i < C.cards.length - 1) await act('cnext'); }
  ok(await pts() === 2 * C.cards.length, 'cards give +2 once each: ' + await pts());
  await act('cdone');
  // --- quizzes
  await act('open', '[data-id="quiz"]');
  let r = await playQuiz('quiz', [0, 5]);
  ok(r.n === 19 && r.jokes === 4, `quiz: ${r.n} questions, ${r.jokes} joke breaks`);
  ok((await text('.lcl-s-end h2')).includes('17 of 19'), 'quiz end score');
  ok(Object.keys((await state()).units.unit3.missed).length === 2, 'two trouble spots saved');
  await act('retry'); r = await playQuiz('retry'); ok(r.n === 2, 'retry asks the missed ones');
  ok(Object.keys((await state()).units.unit3.missed).length === 0 && (await state()).units.unit3.acts.quiz.best === 17, 'retry clears trouble spots, not the score');
  await home();
  for (const id of ['data', 'tf', 'blank', 'keyword', 'bonus']) { await act('open', `[data-id="${id}"]`); r = await playQuiz(id); ok(r.n === C[id].length, id + ' length'); await home(); }
  // read-aloud controls
  await act('open', '[data-id="data"]');
  await page.evaluate(() => { window.__said = []; }); await act('hearall'); await page.waitForTimeout(400);
  const said = await page.evaluate(() => window.__said), nOpt = await has('.lcl-opt');
  ok(said.length === 2 + nOpt && /^Table/.test(said[1]) && /^A\. /.test(said[2]) && !(await has('.lcl-reading')), 'Hear it all: question, table, answers: ' + said.length);
  ok((await page.evaluate(() => window.__mark)).includes('lcl-reading'), 'spoken part is highlighted');
  await act('hearopt', '[data-i="1"]'); ok(/^B\. /.test((await page.evaluate(() => window.__said)).pop()), 'answer speaker');
  await act('auto'); await act('slow'); const st = (await state()).settings; ok(st.auto === false && st.slow === true, 'voice settings saved'); await act('auto'); await act('slow');
  await home();
  // --- match, with one wrong pair
  await act('open', '[data-id="match"]'); await screenOk('match');
  const words = await page.locator('[data-k="w"]').allInnerTexts(), means = await page.locator('[data-k="m"]').allInnerTexts(), V = Object.fromEntries(C.vocab);
  let b = await pts();
  await page.locator('[data-k="w"]').nth(0).click(); await page.locator('[data-k="m"]').nth(means.findIndex(m => m !== V[words[0]])).click(); ok(await pts() === b - 3, 'wrong pair −3');
  for (let i = 0; i < 6; i++) { await page.locator('[data-k="w"]').nth(i).click(); await page.locator('[data-k="m"]').nth(means.indexOf(V[words[i]])).click(); }
  ok(await pts() === b - 3 + 30, 'six pairs +30'); await shot('match-done'); await home();
  // --- builder
  await act('open', '[data-id="cycles"]'); await screenOk('cycle');
  for (const [i, lc] of C.lifecycles.entries()) {
    b = await pts(); await act('stage', '[data-i="2"]'); ok(await pts() === b - 3, 'wrong stage −3'); b = await pts();
    for (let s = 0; s < lc.stages.length; s++) await act('stage', `[data-i="${s}"]`);
    ok(await pts() === b + 2 * lc.stages.length + 5 && /pattern/.test(await text('.lcl-fb')), lc.name + ' points and message');
    if (i === 0) await shot('cycle-done');
    await act(i < 2 ? 'cyclenext' : 'home');
  }
  // --- sorters
  for (const k of Object.keys(C.sorters)) {
    const s = C.sorters[k], where = Object.fromEntries(s.items);
    await act('open', `[data-id="sort-${k}"]`); await screenOk('sort-' + k);
    for (let i = 0; i < s.items.length; i++) {
      const t = where[await text('.lcl-item')]; b = await pts();
      if (!i) { await act('bin', `[data-i="${(t + 1) % s.bins.length}"]`); ok(await pts() === b - 3, 'wrong bin −3'); }
      b = await pts(); await act('bin', `[data-i="${t}"]`); ok(await pts() === b + (i ? 5 : 2), 'bin points');
      await act(i < s.items.length - 1 ? 'sortnext' : 'home');
    }
  }
  // --- arguments
  await act('open', '[data-id="argue"]');
  for (const a of C.arguments) for (const [i, s] of a.steps.entries()) {
    if (i === 2) { ok((await text('.lcl-steps')).includes(a.steps[0].good[0]) && (await text('.lcl-steps')).includes(a.steps[1].good[0]), 'earlier choices stay visible'); await screenOk('argue'); }
    await question(s.good); await act(a === C.arguments[2] && i === 2 ? 'home' : 'argnext');
  }
  // --- explain out loud
  await act('open', '[data-id="talk"]');
  for (let i = 0; i < C.talk.length; i++) {
    b = await pts(); await act('said'); await page.locator('.lcl-ideas input').nth(0).check(); await page.locator('.lcl-ideas input').nth(1).check();
    if (!i) await screenOk('talk');
    await act('talkdone'); ok(await pts() === b + 8, '2 ideas + trying = 8'); await act(i < C.talk.length - 1 ? 'talknext' : 'home');
  }
  // --- mega mix: perfect round → $1 badge and Dollar Bank row
  await act('open', '[data-id="mega"]'); r = await playQuiz('mega'); ok(r.n === 20, 'mega mix 20'); await page.waitForTimeout(1500);
  let s = await state(); ok(['champion', 'explorer', 'cycles', 'talker', 'streak'].every(x => s.badges.includes(x)), 'badges: ' + s.badges);
  ok(await page.evaluate(() => JSON.parse(localStorage.getItem('kb_dollars') || '[]').some(x => x.ch === 'lifelab:champion')), 'Dollar Bank row');
  ok(await page.evaluate(() => JSON.parse(localStorage.getItem('lcl_points'))) === s.points, 'points mirror');
  await home(); await act('joke'); await act('punch'); await act('joke'); await screenOk('joke'); await home();
  // --- parent corner: penalty off, reload keeps it, reset
  await act('parent'); await screenOk('parent'); await act('pen', '[data-n="0"]'); await home();
  await page.reload(); await page.waitForSelector('.lcl-tile'); ok(await pts() === s.points, 'points survive a reload');
  await act('open', '[data-id="tf"]'); b = await pts(); const g = ANSWERS[await text('.lcl-qt')][0];
  await page.locator('.lcl-opt', { hasText: g === 'True' ? 'False' : 'True' }).click(); ok(await pts() === b && !(await has('.lcl-lost')), 'penalty 0 costs nothing'); await home();
  await act('parent'); ok(await has('.lcl-trouble li') === 1, 'trouble spot listed'); await act('reset'); await act('reset'); ok(await pts() === 0, 'reset');
  // PIN set → gate
  await page.evaluate(() => AdminPin.set('1234')); await act('parent'); ok(await has('.ap-veil') && !(await has('.lcl-s-parent')), 'PIN guards the Parent corner');

  // --- other sizes, dark mode, no speech
  for (const o of [{ w: 360, h: 640 }, { w: 800, h: 390 }, { w: 1440, h: 900 }, { w: 390, h: 800, dark: true }]) {
    page = await open(o); const tag = `${o.w}${o.dark ? '-dark' : ''}`; await screenOk('home-' + tag);
    for (const id of ['learn', 'data', 'match', 'cycles', 'sort-stage', 'argue']) { await act('open', `[data-id="${id}"]`); await screenOk(id + '-' + tag); await home(); }
    if (o.dark) { await act('open', '[data-id="data"]'); await question(ANSWERS[await text('.lcl-qt')], true); await page.waitForTimeout(200); await shot('dark-answered'); }
  }
  page = await open({ noTts: true }); await act('open', '[data-id="tf"]'); await act('hearall'); ok(/can't read aloud/.test(await text('.lcl-toast')), 'friendly message without speech');
  await browser.close(); server.close();
  errors.forEach(e => ok(false, 'page error: ' + e));
  console.log(bad ? `lifelab-ui: ${bad} problems` : 'lifelab-ui ok: every activity played to the end'); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
