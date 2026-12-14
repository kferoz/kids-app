# 🐤 Gigglebeak Bar Model Quest (Grade 3, AdHoc page)

Gigglebeak the silly bird teaches word problems with bar models (tape diagrams):
equal parts, "twice as many", "N times as many", finding the bigger part, and (Chapter 6)
groups and totals, "find them all" and two-step stories.
Built from the module spec `docs/Gigglebeak-Bar-Model-Quest-Module-Spec.md` (2026-12-10; Chapter 6 update 2026-12-14).

## Files
- `js/logic.js`: pure logic (generators, step builder, scoring, stars, mastery, levels, badges). `window.GBLogic` / node `require`.
  Chapter 6 kinds use one generic `chain` problem: `GEN[name](rng, args?)` returns `{ type:"chain", text, final, steps, bars }`,
  where `bars[stage]` is the picture after that step. A new kind of problem = a new generator; the UI does not change.
- `js/data.js`: content (23 worksheet problems on 4 pages, jokes, praise, oops, tips, lesson slides). `window.GB_DATA`.
- `js/app.js`: the UI module, `mountBarModelQuest(container, { profile, storage, onEvent, onExit, exitHref })` → `{ unmount() }`.
- `index.html`: the Hub host. It mounts the module, mirrors `gb_points` / `gb_trophies` for the Rewards Center, the 🎒 pocket and the Dollar Bank, and maps events to the Tracker.
- `css/styles.css`: everything scoped to `.gb-`, sized in rem (the host sets the root size).

## Adding a day's worksheet
Add rows to `D.worksheets` in `js/data.js` with a new `sheet` letter, and add its name to `D.sheets`.
Equal and ratio rows give their numbers; any other kind is `{ type:"chain", gen, args, text, note? }` (see the C rows).
Then run `node test/barquest.js`. It re-checks every row's numbers and the expected answers.
Add the new answers to the `ANS` table in the test, and update "23" in the Admin card (admin/js/admin.js) if the total changes.

## Storage
`gigglebeak_v1` (per learner through profile-store): name, points, solved, streaks, jokes, mastery, worksheet stars, badges, lessons seen, settings.
`gb_points`, `gb_trophies` are mirrors for the Hub. Nothing leaves the device.

## $1
The 🦅 Sky-High Legend badge is the Dollar Bank challenge: the original five quests (Equal Parts, Twice, Times,
Bigger Part, Mystery Mix) mastered to 10. `LEGEND` in logic.js; the three Chapter 6 quests are deliberately not in it.
