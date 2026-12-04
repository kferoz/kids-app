# Ozzy's Story Problem Theater: build prompts

This is the prompt sequence for a word-problem app that runs from Starter (add within 10) to the end of Grade 3 (two-step problems with all four operations). It covers addition, subtraction, multiplication and division. The mascot is **Ozzy the Otter 🦦**, who acts out every story on a little stage.

Each prompt can be given to Claude on its own, in order. Prompts marked **∥** don't depend on each other's output, so they can run at the same time, for example with `/workflows`. That is how this app was first built: 6 ∥ 7 ∥ 9, then 10.

The final section, **Build contract**, is the shared spec. Every prompt assumes it.

---

## How we teach (the pedagogy behind the prompts)

- **Problem types come from Cognitively Guided Instruction (CGI) and Common Core.** The ladder is: Join (result unknown) → Separate → Part-Part-Whole → Compare → Change/Start unknown → two-digit → two-step add/subtract → Equal Groups → Arrays/Area → Sharing (partitive ÷) → Grouping (measurement ÷) → "times as many" and missing factor → two-step with all four operations and a letter for the unknown (CCSS 3.OA.3, 3.OA.4, 3.OA.8).
- **Ozzy's 4 steps, used on every problem:**
  1. 📖 **Read it.** Ozzy reads it aloud.
  2. 🎬 **Picture it.** The story is animated, then drawn as a bar model.
  3. 🔧 **Pick the tool.** Choose + − × ÷.
  4. ✅ **Solve & check.** Enter the answer, then ask: "Does it make sense?"
- **Clue words help, but they are not rules.** "More" sometimes means subtract, so the app always says *picture the story first*.
- **Concrete → pictorial → abstract.** Emoji objects come first, base-ten blocks are used for big numbers, the bar model (Singapore tape diagram) appears next, and the equation comes last.
- **Kind feedback.** First try earns a big compliment. A wrong answer gets a gentle hint that replays the picture, never a red ✗ wall. Jokes act as brain breaks.

---

## Prompt 1: App shell and Ozzy
> Create a new standalone app `wordprob/` in the kidsapp collection: "Ozzy's Story Problem Theater", for the Grade 3 login.
> - Use plain HTML/CSS/JS with no build step and the same structure as `idioms/`:
>   - `index.html` with the shared script order: profile-store → voice → activitydb → tracker (`data-app="wordprob"`) → settings → rewardkit → dollars → kidbar → `js/data.js` → `js/app.js`;
>   - `css/styles.css`;
>   - `js/data.js`;
>   - `js/app.js`;
>   - `README.md`.
> - Ozzy the Otter 🦦 is the host.
> - Home is a winding "river map" of 15 lesson stones, grouped Starter / Grade 1 / Grade 2 / Grade 3. Lesson N+1 unlocks after lesson N, and grown-ups can unlock all.
> - The top bar has: ⭐ points, 🏅 stickers, 😂 Joke Box, 🏆 trophies and 🔊 mute.
> - Big touch targets; responsive from phone to whiteboard.

## Prompt 2: Lessons 1–5 (Starter and Grade 1)
> In `wordprob/js/data.js`, add these lessons following the Build contract:
> - w01 Join within 10;
> - w02 Take away within 10;
> - w03 Put together / part-part-whole within 20;
> - w04 Compare (how many more / fewer) within 20;
> - w05 Mystery number (change-unknown and start-unknown) within 20.
>
> Each lesson needs:
> - a 3–4 line "teach" script in simple words;
> - 4–6 clue words with a caution note;
> - a problem generator with varied names, objects and contexts (snacks, pets, sports, space, garden);
> - a sticker and its own joke.

## Prompt 3: Lessons 6–8 (Grade 2)
> Add these lessons:
> - w06 Add & subtract within 100 (with and without regrouping);
> - w07 Money (¢ and $) and length (inches, cm) stories within 100;
> - w08 Two-step add/subtract within 100.
>
> When a number is above 20, the scene shows base-ten blocks (tens rods + ones cubes) instead of single emoji.

## Prompt 4: Lessons 9–13 (Grade 3 × and ÷)
> Add these lessons:
> - w09 Equal groups (×);
> - w10 Arrays & area (rows × columns, square units);
> - w11 Sharing fairly (÷ how many in each group);
> - w12 Making groups (÷ how many groups);
> - w13 "Times as many" comparisons and missing factor (3 × ? = 24).
>
> Facts stay within 10 × 10, with no remainders (CCSS 3.OA.3–4).

## Prompt 5: Lessons 14–15 (Grade 3 two-step and Master Challenge)
> Add these lessons:
> - w14 Two-step problems with all four operations, including add/subtract within 1000. Show the equation with a letter for the unknown (`n`), and ask "Is it reasonable?" with rounding (CCSS 3.OA.8).
> - w15 Master Challenge: 10 mixed problems from w03–w14. Winning takes 8 of 10 correct on the first try, which earns the `master` trophy, worth $1 in the Dollar Bank.

## Prompt 6 ∥: All lesson content in one go (combines Prompts 2–5)
> Write the full `wordprob/js/data.js` per the Build contract: 15 lessons, generators, ≥40 kid-safe math jokes, ≥30 compliments, ≥12 gentle try-again lines, ≥10 brain-break "silly facts", the names/objects pools, and the `module.exports` for Node. Every generated problem's `expr` must evaluate to its `answer`.

## Prompt 7 ∥: Story Theater engine and animations
> Build `wordprob/index.html`, `css/styles.css` and `js/app.js` against the Build contract. Use CSS keyframes plus small JS timing; no libraries.
>
> **Animate each `scene.kind`:**
> - `join`: items slide in and land.
> - `separate`: items wiggle and fly off.
> - `partwhole`: two coloured groups merge into a box.
> - `compare`: two rows match one-to-one, and the extras glow.
> - `groups`: plates or bags fill one by one.
> - `array`: a grid fills row by row.
> - `share`: items are dealt round-robin into plates.
> - `measure`: coins or a ruler bar grows.
> - `twostep`: two acts with a curtain between them.
>
> **Below the scene,** draw the bar model from `bar` with a "?" on the unknown, then the equation.
>
> **Lesson flow:**
> - Learn: Ozzy teaches, then shows one worked example.
> - Practice: 3 guided problems using the 4 steps.
>   - Wrong operation → hint, then replay the scene.
>   - Wrong answer → hint, then a second try. On the third miss, show the answer worked out step by step.
> - Quiz: 5 problems, answer only; the first try counts for stars.
> - Party: 1–3 stars, confetti, the sticker, the lesson's joke added to the Joke Box, and a compliment.
>
> **Also include:**
> - read-aloud for every story;
> - an on-screen number pad;
> - `Tracker.answer`/`Tracker.complete` hooks;
> - progress in `wp_*` keys.

## Prompt 8: Fun layer polish
> Add these:
> - a random joke card after every 3 correct in a row (tap to reveal the punchline);
> - Ozzy reactions (a happy splash animation, a thinking pose);
> - a Joke Box page with all unlocked jokes and a "tell me one" button that reads aloud;
> - streak flames.
>
> Compliments name the skill, for example "You spotted it was sharing — that's division thinking!". Never use harsh red screens.

## Prompt 9 ∥: Wire into the Hub (Grade 3 AdHoc)
> Wire `wordprob` into the Hub following KNOWLEDGE.md "Wiring a new ready-made app into the Hub (checklist)":
> - `js/catalog.js` A() (subject math, grades ["g3"]);
> - `js/syllabus.js`: the adhoc `apps` list, plus Academy G3 math units "Two-Step Word Problems", "Multiplication Meaning" and "Division";
> - `index.html` G3 tile;
> - `js/kidbar.js` APPS + LOCAL (stickers from `WP_LESSONS`);
> - `rewards/js/data.js`;
> - `js/dollars.js` `trophy("wordprob", "wp_trophies", "master", …)`;
> - `admin/js/admin.js` APPS progress card (15 lessons).
>
> Add `test/wordprob.js`: re-compute every generated problem, check grade bounds, the counts, and that Admin's hardcoded 15 matches.

## Prompt 10: Integrate, test, QA on all devices
> Do these:
> - Run `node test/wordprob.js` and the related hub tests.
> - Drive the app in headless Chrome:
>   - open each lesson;
>   - finish one lesson end-to-end;
>   - win the Master Challenge with seeded answers to check that the $1 trophy shows in the Dollar Bank.
> - Check there are no console errors.
> - Check phone, tablet and PC widths.
> - Fix what breaks, then rebuild the APK, update KNOWLEDGE.md, and commit + push.

## Later ideas (one per request)
- **Write your own story problem:** the kid picks an equation and Ozzy helps write the story.
- **Grown-up problem sets:** Admin tab with custom stories.
- **Grade 4 pack:** multi-digit ×, remainders, fractions of a set.
- **Spoken answers:** speak the answer via the mic.

---

## Build contract (shared spec)

**Files:**
- `wordprob/index.html`, `css/styles.css`, `js/data.js`, `js/app.js`, `README.md`.
- Storage keys all start with `wp_` (the profile-store shim makes them per-learner).

**Globals from data.js:**
- `window.WP` = `{ lessons, jokes, compliments, tryAgain, brainBreaks, names, steps }`.
- `window.WP_LESSONS = WP.lessons` (used by the kidbar sticker pocket).
- Under Node: `module.exports = WP`.
- data.js must not touch the DOM.

**Lesson object:**
```js
{ id: "w01",                // w01..w15, w15 = master
  band: "Starter" | "Grade 1" | "Grade 2" | "Grade 3",
  title: "Join the Party", emoji: "🎈", skill: "Addition: join (result unknown)",
  std: "CCSS K.OA.2",
  goal: "I can add when more join in.",
  teach: ["...", "...", "..."],          // 3–4 short lines Ozzy says
  clues: ["in all", "altogether", ...],  // clue words
  caution: "Clue words help, but always picture the story!",
  sticker: { emoji: "🎈", name: "Party Balloon" },
  joke: { q: "...", a: "..." },
  master: false,                          // true only for w15
  quizCount: 5,                           // w15: 10
  gen: function (rng) { return Problem }  // rng() → [0,1), deterministic when seeded
}
```

**Problem object** (returned by `gen`):
```js
{ story: "Mia has 5 🍎. Leo gives her 3 more.",  // emoji allowed
  question: "How many apples does Mia have now?",
  answer: 8,                     // whole number ≥ 0
  unit: "apples",
  op: "+",                       // the FIRST tool to pick: "+", "-", "×", "÷"
  ops: ["+"],                    // all steps' operations, in order (two-step → 2)
  expr: "5 + 3",                 // JS-evaluable with + - * / ( ); eval(expr) === answer
  equation: "5 + 3 = ?",         // kid display; two-step uses "n" e.g. "24 − 6 = 18, 18 ÷ 3 = n"
  hint: "Picture 5 apples, then 3 more join them.",
  explain: ["5 apples and 3 more apples.", "5 + 3 = 8.", "Mia has 8 apples."],
  scene: { kind: "join" | "separate" | "partwhole" | "compare" | "groups" | "array" | "share" | "measure" | "twostep",
           item: "🍎",           // emoji for objects
           a: 5, b: 3,           // main numbers (meaning by kind, below)
           groups: 0, per: 0,    // groups/share: groups × per
           rows: 0, cols: 0,     // array
           labels: ["Mia", "Leo"],
           unit: "¢" | "in" | "cm" | "",  // measure only
           acts: [ Scene, Scene ] // twostep only: two sub-scenes
         },
  bar: { rows: [ [ { v: 5, label: "Mia" }, { v: 3, label: "Leo" } ] ],  // one or two rows (compare = 2)
         total: { v: 8, label: "in all" },  // optional bracket over row 0
         unknown: "total" | [rowIndex, partIndex] } // which value shows "?"
}
```

**`scene.kind` meanings:**

| kind | What the numbers mean |
|---|---|
| join | a = start, b = joining |
| separate | a = start, b = leaving |
| partwhole | a, b = the two parts |
| compare | a = bigger row, b = smaller row |
| groups | groups × per |
| array | rows × cols |
| share | a = total, dealt into `groups` |
| measure | a, b = lengths or coin amounts with `unit` |
| twostep | `acts` = two sub-scenes |

If any number is over 20, the app draws base-ten blocks instead of emoji.

**Lessons and bounds** (the test enforces these):

| id | band | type | bounds |
|---|---|---|---|
| w01 | Starter | join | sum ≤ 10 |
| w02 | Starter | separate | ≤ 10 |
| w03 | Grade 1 | partwhole (whole or part unknown) | ≤ 20 |
| w04 | Grade 1 | compare (difference, bigger or smaller unknown) | ≤ 20 |
| w05 | Grade 1 | change/start unknown | ≤ 20 |
| w06 | Grade 2 | add/sub, 2-digit | ≤ 100 |
| w07 | Grade 2 | money ¢ / length | ≤ 100 |
| w08 | Grade 2 | two-step add/sub | ≤ 100 |
| w09 | Grade 3 | equal groups × | factors 2–10 |
| w10 | Grade 3 | arrays & area × | 2–10 |
| w11 | Grade 3 | share ÷ partitive | quotient & divisor 2–10, no remainder |
| w12 | Grade 3 | grouping ÷ quotitive | same |
| w13 | Grade 3 | times-as-many ×, missing factor | ≤ 100 |
| w14 | Grade 3 | two-step, 4 operations | ≤ 1000 |
| w15 | Grade 3 | master: mixed w03–w14 | — |

**Storage:**

| Key | Contents |
|---|---|
| `wp_lessons` | `{ w01: { stars: 0–3, best: n, done: true } }` |
| `wp_stickers` | `[ids]` |
| `wp_points` | number |
| `wp_trophies` | `[ids]`: "master", "starter", "grade1", "grade2", "grade3" (finish each band) |
| `wp_jokes` | `[lesson ids]`: unlocked jokes |
| `wp_stats` | `{ answered, first, streak, bestStreak }` |

**Stars:** quiz first-try correct / quizCount: ≥ 90% = 3 stars, ≥ 70% = 2, otherwise 1.

**$1 (Dollar Bank):** only `master` (w15, 8 of 10 first try).
