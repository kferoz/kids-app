# Scout's Test Trek Jr.: Kindergarten track (Iowa Levels 5–6 style)

The same app as the Grade 3 trek (`iowaprep/`), with its own camps, questions and saved progress.
- **Who gets it:** `#g=kg` opens it. Without a hash, a Pre-K, Kindergarten or Grade 1 learner gets it automatically; `#g=g3` forces the Grade 3 trek. Grown-ups can switch from the 👪 corner.
- **Data:** `js/kg-data.js` defines `IP.kg` (camps, stickers, jokes, brain-break rounds). Questions live in `js/kg-items-*.js` and call `IP.kg.addItems`.
- **Saved data:** progress is kept apart from Grade 3: `ipk_v1`, `ipk_stickers`, and the Grown-ups settings in `hub_iowa_kg`. Stars (`ip_points`) and trophies (`ip_trophies`, ids `kg-…`) are shared.
- **Checks:** `node test/iowaprep-kg.js`.

## Phases (all in one run, each tested, APK, committed)
1. ✅ **Foundation + Vocabulary + Listening:**
   - the track switch and the `kpic` picture format; everything is read aloud
   - the KG Test Tour, plus Vocabulary (5 skills) and Listening (4 skills)
   - Hub wiring: catalog `iowaprep-kg`, the AdHoc page, the Admin progress (`nk`) and the kidbar stickers
2. ✅ **Letters & Sounds + Language:** Word Analysis (letters, first sounds, letter-sound match, rhymes, last sounds) and Language (position words, one or many, he/she/they, size words).
3. ✅ **Math:** counting, numbers, more/fewer, shapes, patterns, number stories and measurement, plus seeded counting and number-story generators that are re-computed in the tests.
4. ✅ **Reading (Level 6 readiness):** picture-word matching, sight words, little sentences and tiny stories. The child reads these words alone (`quiet`).
5. ✅ **Starting Check + planner:** the KG `DIAG_PARTS` (Words & Letters, Listening & Language, Math). KG Math asks 6 questions (`diagN`), because it has 7 skills. Then the weekly plan and "practice more" links.
6. ✅ **Practice tests + $1:** mini tests of 6 questions and full sections of 5; the pace bar is off by default; trophies `kg-full-test` and `kg-all-camps`.
7. ✅ **Breaks + grown-ups:** Sound Builder and Pizza Party; the Admin 🧭 tab and printable report pick each learner's track (`IPReport.build(v, {track: "kg"})`); worksheets `#ip=k…` on the KG English/Math tabs (8 picture questions, a grown-up read-aloud line, "do not read the choices" for quiet items).

## Question contract (`fmt: "kpic"`)
`{ id, sub, skill, d: e|m|h, fmt: "kpic", q, o: [3], a: 0, hint, why, show?, say?, quiet?, nolab? }`
- **`o`:** 3 choices. A picture choice is `"🐶 dog"`: emoji plus the word Scout says. A text choice is plain, like `"b"` or `"7"`. All 3 choices are pictures, or all 3 are text. Author the right answer first; the app shuffles.
- **`show`:** the big thing above the question, such as `"🍎🍎🍎"`, `"m"` or a word.
- **`say`:** a short story told before the question (Listening), at most 45 words.
- **`quiet`:** Scout does not read the choices, because that would give the answer away (letters, numbers, words to read, unlabeled faces).
- **`nolab`:** the word under each picture is hidden. Screen readers still get it through `aria-label`.
- **Every skill:** at least 6 questions, with easy, medium and hard ones.
