# 🌼 Dr. Dandy's Life Cycle Lab (Grade 3 science, AdHoc page)

Unit 3 test review: life cycles, traits, classifying, survival. Built from `docs/Science Module Tech Spec.md`
and `docs/Unit3 Science Content.json` (2026-12-18).

- `content/unit3.js`: all learning content, the JSON unchanged inside a `.js` wrapper (`fetch` cannot read files on `file://`).
- `js/logic.js`: rules (`RULES`), question building, scoring, badges, activity list, content validator. No DOM.
- `js/app.js`: screens and read-aloud, `mountLifeLab(container, ctx)`.
- `index.html`: Hub glue (learner, storage, Tracker, parent PIN).

Wrong answers cost 3 points and the score stops at zero. Both can be changed in the lab's Parent corner.
The $1 challenge is 18 of 20 first try in Mega Mix (`MEGA_GOAL`).

## Next unit
1. Copy `content/unit3.js` to `content/unit4.js`, rename the key, replace the content.
2. Add its `<script>` to `index.html`; it opens at `index.html#u=unit4`. Progress is kept per unit.
3. A new table picture (`vis`) goes in `VISUALS` in `js/logic.js`.
4. Run `node test/lifelab.js` (validator) and `node test/lifelab-ui.js` (plays every activity).
