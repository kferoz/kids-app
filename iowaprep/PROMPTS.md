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
2. Language block:
   - Word Analysis
   - Listening (`listen`)
   - Spelling (`mistake`)
   - Capitalization and Punctuation (`mistake`)
   - Written Expression (`usage`)
3. Math:
   - Concepts & Problems items
   - Computation generators with "Not given", re-computed in the test
   - SVG kit: ruler, number line, fraction strip, pictograph, array, area grid
4. Science + Social Studies, with SVG maps and diagrams.
5. Diagnostic + planner:
   - a 36-item adaptive diagnostic
   - the weekly plan from the test date
   - "Practice more" deep links for weak skills
6. Practice tests:
   - mini sections and a full practice test split over days
   - the pace bar, bubble sheet and mistake review
   - $1 challenges: a full test at ≥80%, and all 12 camps 🌳
7. Rewards and breaks + Admin Iowa tab:
   - 2 brain-break games
   - the heatmap
   - a printable report
   - an Iowa-style set in worksheets/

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
  svg? IP_SVG spec, alt (fmt pic) }
```

| fmt | options | order | notes |
|---|---|---|---|
| mc4 | 4 | shuffled | `*word*` underlines |
| passage | 4 | shuffled | 5–6 items per passage, 4+ skills |
| listen | 4 | shuffled | `say` is hidden until "Show the words" |
| pic | 4 | shuffled | `svg` + `alt` (5+ words) |
| mistake | 3 parts + "No mistakes" | fixed | spelling, capitals, punctuation |
| usage | 3 + "Correct as it is" | fixed | `[[underlined part]]` in q |
| notgiven | 4 + "Not given" | fixed | computation |

- In shuffled formats, write the right answer first (`a: 0`). For fixed formats, vary `a`; the test checks that the answers sit in different positions.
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
