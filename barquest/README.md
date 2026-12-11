# 🐤 Gigglebeak Bar Model Quest (Grade 3, AdHoc page)

Gigglebeak the silly bird teaches word problems with bar models (tape diagrams):
equal parts, "twice as many", "N times as many" and finding the bigger part.
Built from the module spec `Gigglebeak-Bar-Model-Quest-Module-Spec.md` (2026-12-10).

## Files
- `js/logic.js`: pure logic (generators, step builder, scoring, stars, mastery, levels, badges). `window.GBLogic` / node `require`.
- `js/data.js`: content (14 worksheet problems, jokes, praise, oops, tips, lesson slides). `window.GB_DATA`.
- `js/app.js`: the UI module, `mountBarModelQuest(container, { profile, storage, onEvent, onExit, exitHref })` → `{ unmount() }`.
- `index.html`: the Hub host. It mounts the module, mirrors `gb_points` / `gb_trophies` for the Rewards Center, the 🎒 pocket and the Dollar Bank, and maps events to the Tracker.
- `css/styles.css`: everything scoped to `.gb-`, sized in rem (the host sets the root size).

## Adding a day's worksheet
Add rows to `D.worksheets` in `js/data.js` with a new `sheet` letter, and add its name to `D.sheets`.
Then run `node test/barquest.js`. It re-checks every row's numbers and the expected answers.
Add the new answers to the `ANS` table in the test, and update "14" in the Admin card and the Homework Hero count if the total changes.

## Storage
`gigglebeak_v1` (per learner through profile-store): name, points, solved, streaks, jokes, mastery, worksheet stars, badges, lessons seen, settings.
`gb_points`, `gb_trophies` are mirrors for the Hub. Nothing leaves the device.

## $1
The 🦅 Sky-High Legend badge (all five practice quests mastered to 10) is the Dollar Bank challenge.
