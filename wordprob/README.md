# 🦦 Ozzy's Story Problem Theater (wordprob/)

A Grade 3 AdHoc app that teaches math **word problems** for addition, subtraction,
multiplication and division, from Starter (add within 10) to the end of Grade 3
(two-step problems with all four operations). Ozzy the Otter acts out every story
on a little stage, then draws it as a bar model. Plain HTML/CSS/JS, no build, runs
offline from `file://`.

## Lesson ladder (15 stones on the river map)

| Band | Stones |
|---|---|
| 🐣 Starter | w01 Join within 10 · w02 Take away within 10 |
| 🌱 Grade 1 | w03 Part-part-whole · w04 Compare · w05 Mystery number (change/start unknown), all within 20 |
| 🌊 Grade 2 | w06 2-digit add/subtract · w07 Money ¢ and length · w08 Two-step add/subtract, all within 100 |
| 🏔️ Grade 3 | w09 Equal groups · w10 Arrays & area · w11 Sharing ÷ · w12 Making groups ÷ · w13 Times as many / missing factor · w14 Two-step, 4 operations (within 1000) · w15 💰 Master Challenge |

Stone N+1 opens when stone N is done. Grown-ups can open every stone from the
link under the map (it asks for the Hub's parent PIN from `js/adminpin.js`).

## Lesson flow

1. **📚 Learn**: Ozzy reads the teach lines aloud, clue-word chips (tap to hear),
   the caution ("clue words help, but always picture the story"), then one worked
   example on the Story Theater with Ozzy's explain lines.
2. **🛶 Practice**: 3 problems with Ozzy's 4 steps:
   📖 Read it → 🎬 Picture it (animation + bar model) → 🔧 Pick the tool (+ − × ÷;
   a wrong tool gives a hint and replays the scene; two-step problems pick both
   tools; `altOps` such as + for a missing addend also count) → ✅ Solve (number
   pad or keyboard; wrong → hint and try again; the third miss shows the answer
   worked out step by step). Then a brain break.
3. **🎯 Quiz**: `quizCount` problems (5; w15 has 10). The scene and bar model stay
   as picture support, no tool step, first try counts for stars (2 tries, then the
   explain steps).
4. **🎉 Party**: stars, confetti, the sticker, the stone's joke goes into the Joke
   Box (tap for the punchline), a compliment read aloud.

Stars = quiz first-try correct ÷ quizCount: ≥ 90 % ⭐⭐⭐, ≥ 70 % ⭐⭐, otherwise ⭐.

## Story Theater

One animation per `scene.kind`: join (slide in and land), separate (wiggle and float
away, ghosts stay), partwhole (two coloured groups merge into a box), compare
(two rows matched one-to-one, extras glow), groups (plates fill one by one),
array (grid fills row by row), share (items dealt round-robin to plates),
measure (coins, or ruler bars that grow), twostep (Act 1 → curtain → Act 2).
Any collection over 20 is drawn as base-ten blocks (tens rods + ones cubes).
`scene.hide` turns the mystery number into a ❓ bag until it is solved. Every
play is squeezed to about 3 s; 🔁 Replay plays it again; with
prefers-reduced-motion the finished picture shows at once.

## Fun layer

Ozzy splashes on a right answer and takes a thinking pose on a wrong one; never a
red ✗ screen. 🔥 streak flames; a joke card after every 3 first-try answers in a
row; brain-break facts now and then; compliments name the skill ("sharing fairly,
so that's division thinking!"). The 😂 Joke Box lists the unlocked stone jokes and
has a "Tell me one!" button that reads a random joke aloud.

## Files

| File | What |
|---|---|
| `index.html` | shell and shared script order: profile-store → voice → activitydb → tracker (`data-app="wordprob"`) → settings → rewardkit → dollars → kidbar → adminpin → `js/data.js` → `js/app.js` |
| `css/styles.css` | river/ocean theme (cloned from idioms/), Story Theater, bar model, number pad |
| `js/data.js` | `window.WP` lessons + generators, jokes, compliments, tryAgain, brainBreaks; `WP_LESSONS` for the kidbar |
| `js/app.js` | river map, lesson flow, Story Theater engine, bar model, fun layer |
| `PROMPTS.md` | the prompt sequence and the Build contract |

## Storage (per learner via profile-store)

`wp_lessons` `{w01: {done, stars, best, last}}` · `wp_stickers` · `wp_points` ·
`wp_trophies` (`master`, `starter`, `grade1`, `grade2`, `grade3`) · `wp_jokes`
(unlocked lesson ids) · `wp_stats` `{answered, first, streak, bestStreak}` ·
`wp_mute` · `wp_unlock` (grown-up "unlock every stone").

## $1 rule

Only the **Master Challenge** (w15) pays: 8 of 10 right on the first try puts
`master` into `wp_trophies`, and `js/dollars.js` turns that into the $1 Dollar
Bank challenge. Band trophies are for pride only. Every answer goes to
`Tracker.answer`, every finished stone to `Tracker.complete`, so RewardKit stars
and the Admin activity log work as in the other apps.
