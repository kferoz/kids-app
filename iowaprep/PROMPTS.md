# Scout's Test Trek: phases and data contract

Iowa-style test practice for Grade 3. It was planned on 2026-12-13 from the six AI answers in `docs/iowa/`.

The app is the **Iowa layer**: the test's question formats, a mastery map over the 12 Level 9 subtests, a study plan toward the test date, and mock tests. Deep skill teaching stays in the Hub's other apps. Each camp links to them under "More practice in the Hub".

Every question is original. The app says it is independent practice and gives no official scores.

## Decisions (user, 2026-12-13)
- Cover all 12 Level 9 subtests. Grown-ups switch off any camp the school doesn't test; this is saved in `hub_iowa.off`.
- The test is 3+ months away, so use a week-by-week plan counted back from `hub_iowa.date`.
- Lessons are never timed. Mock tests get an optional, gentle pace bar.
- Build one phase per request. Each phase ends with tests, the APK rebuild, KNOWLEDGE.md, then commit and push.

## Phases
1. ✅ Foundation + Reading/Vocabulary: Trail Map, engine for all 7 formats, answer-sheet bubbles, Test Tour, 8 passages, 5 vocabulary skills, Grown-up corner (date, camp switches, skill table).
2. ✅ Language block (`items-language.js`, 195 items, 24 skills):
   - Word Analysis: vowel sounds, blends and digraphs, prefixes and suffixes, syllables, compound words (`mc4`)
   - Listening: details, following directions, inference (`listen`; Scout reads the choices too)
   - Spelling: vowel patterns, adding endings, sound-alike words, tricky words (`mistake`)
   - Capitalization and Punctuation, 4 skills each (`mistake`)
   - Written Expression: usage and complete sentences (`usage`), topic sentences and order (`mc4` with `ctx`)
3. ✅ Math:
   - Concepts & Problems (`items-math.js`): 66 items over 8 skills (place value, fractions, geometry, measurement, time & money, graphs, estimation, word problems)
   - Computation (`gen-math.js`): a seeded pool of 96 "Not given" items (+ − × ÷, 3 levels × 8 each). The test re-computes 8,400 fresh problems.
   - SVG kit: ruler, number line, fraction strip/circle, pictograph, array, area grid, shapes, labeled rectangle, coins
4. ✅ Science + Social Studies (`items-scisoc.js`, 74 items, 9 skills), with new pictures: grid map (compass rose + key), life/water cycle, timeline, thermometer. All 12 camps are now open.
5. ✅ Diagnostic + planner:
   - 🔎 Starting Check: 4 parts (Reading & Words, Language, Math, Science & Social), 3 adaptive questions per camp (36 in all): medium first, then harder after a right answer or easier after a miss. One try, no hints, neutral feedback. Saved in `ip_v1.diag { subs: {camp: {right, n, at}}, parts, skipped }`.
   - Weekly plan (`IPLogic.weekPlan`): the 2 neediest camps are this week's focus, and Today's Quest prefers them. Stages: learn → practice (last 4 weeks) → rest (last 3 days). Week goal: 5 / 4 / 2 quests. Kids see "This week" and its dots, never a countdown.
   - Grown-ups: the plan table, Starting Check results, and "Needs a boost" skills with "practice more in…" links
6. ✅ Practice tests (📝 on the Trail Map):
   - Mini tests: 10 questions from one camp. The Big Practice Test: one 8-question section per camp, saved section by section over days (`ip_v1.tests { mini: {camp: {last, best, at}}, full: { sec: {camp: {right, n, at}}, best, last } }`).
   - Test rules: one changeable answer, no hints, skip and come back (a skipped-questions warning at Finish), a full answer-sheet row per question, a gentle pace bar (1 min per question, kid toggle `ip_v1.pace`, never stops), mistake review with the answer and why.
   - $1 challenges in `ip_trophies` and js/dollars.js: `full-test` (whole Big Practice Test ≥ 80%) and `all-camps` (every camp that is switched on at 🌳 or better).
7. ✅ Rewards and breaks + Admin Iowa tab:
   - 🎮 Brain Breaks (home button; offered after every 2nd quest): Word Builder (`IP.builder`: prefix/suffix + base, 3 non-word bases) and Fraction Pizza (`IP.pizza`: tap slices). A wrong tap only wiggles with a nudge. 6 rounds, +3 ⭐, counted in `ip_v1.breaks`.
   - `js/report.js` (`IPReport.build(ip_v1, {off, date})`, no DOM) feeds Admin → 🧭 Iowa Prep (skill heatmap, confidence vs. results with over/under flags, next 3 things to do at home, this week's focus) and `admin/iowa-report.html#<kid>` (printable).
   - worksheets/ `#ip=<camp>&v=n`: Grade 3 Iowa-style sections from this bank (bubbles, answer sheet, key; Listening prints the scripts for a grown-up; Reading = 2 whole stories). Cards on the g3 English/Math/Science/Social tabs.

## Data contract

### Camps: `js/data.js` → `IP.subtests`
```
{ id, name, emoji, color, phase, blurb, tour?, links: [{name, emoji, href}],
  skills: [{ id, name, trick: { t, l: [3 lines], ex } | null }] }
```
- Skill ids are prefixed per camp: `t-`, `r-`, `v-`, `wa-`, `l-`, `s-`, `c-`, `p-`, `we-`, `m-`, `mc-`, `sc-`, `ss-`.
- Never rename a skill id. Learner records are keyed by it.
- A camp is *ready* when its skills have items. Every skill of a ready camp needs 6+ items and a trick.

### Items: `js/items-<group>.js` → `IP.addItems([...])`
```
{ id, sub, skill, d: "e"|"m"|"h", fmt, q, o: [...], a, hint, why,
  p?   passage id (fmt passage)
  say? the text Scout reads aloud (fmt listen)
  svg? IP_SVG spec, alt (fmt pic)
  ctx? a short paragraph in a box above the question (≤ 60 words; "___" shows as a blank)
  vert? [a, op, b] shows + / − problems stacked (notgiven)
  ans? the generator's own answer (computation)
  keep? true = don't shuffle (numbered choices like "Sentence 1"…"Sentence 4"); a may be any index }
```

| fmt | options | order | notes |
|---|---|---|---|
| mc4 | 4 | shuffled | `*word*` underlines |
| passage | 4 | shuffled | 5–6 items per passage, 4+ skills |
| listen | 4 | shuffled | `say` ends with the question and stays hidden until "Show the words" |
| pic | 4 | shuffled | `svg` + `alt` (5+ words) |
| mistake | 3 parts + "No mistakes" | fixed | spelling, capitals, punctuation |
| usage | 3 + "Correct as it is" | fixed | `[[underlined part]]` in q |
| notgiven | 4 + "Not given" | fixed | computation |

- In shuffled formats, write the right answer first (`a: 0`), unless the item has `keep`. A `mistake` item whose 3 parts are single words (a spelling list) is mixed at runtime, with "No mistakes" kept last. For fixed formats, vary `a`; the test checks that the answers sit in different positions.
- In each fixed-format skill, "No mistakes" / "Correct as it is" should be right 10–40% of the time.
- Limits: questions ≤ 30 words, options ≤ 14 words, passages ≤ 200 words with an average sentence ≤ 14 words.

### Passages: `IP.addPassages({ id: { title, emoji, kind, poem?, text: [...] } })`
- `"## Heading"` is a heading.
- `"> text"` is a caption box.
- `**bold**` marks a text-feature word.

### Learner state (per learner through profile-store)
- `ip_v1`:
  ```
  { skills: { skillId: { n, h: [last 10 scores], box, due, last, hints, lucky, quests, seen } },
    quests, stickers, jokes, lastSub, done: { "skill:<id>" | "p:<passage>": best stars }, hist }
  ```
- `ip_points`, `ip_stickers`, `ip_trophies`, `ip_mute`
- Shared by all learners: `hub_iowa { off: [], date }`.
- Score per answer: 1 = first try with no hint, 0.5 = after a hint or on the second try, 0 = missed twice.
- Levels: Not started 🌰, Beginning 🌱, Developing 🌿, Proficient 🌳, Mastered ⭐. Mastered needs Leitner box 4+, which takes good results on several days.
- When a quest felt "tricky" but went well, the app adds a `lucky` flag and reviews the skill sooner.

## Checks
- `node test/iowaprep.js` covers content rules, the mastery logic and the Hub wiring. Admin's `n` must equal the number of skills that have questions.
