# 👯 Bo & Jo's Word Twins

Grade 3 word relationships with Bo and Jo, the twin bunnies. It covers CCSS L.3.2e (homophones), L.3.4a (multiple-meaning words from context) and L.3.5 (shades of meaning). Plain HTML/CSS/JS, works offline, no build step.

It appears on the Hub's AdHoc page, in Academy G3 English → "Speech Marks and Figurative Language", and in All My Apps.

## Lessons (each opens after the one before)

| Lessons | Kind of twin | What it covers |
|---|---|---|
| 1–5 | 🔊 **Sound-alike twins** (homophones) | there/their/they're, to/too/two, your/you're, its/it's, hear/here, see/sea, write/right, know/no, bear/bare, flour/flower, knight/night, pair/pear |
| 6–8 | 👀 **Look-alike twins** (multiple meanings) | bat, bark, ring, fair, light, trunk, bank, match, park, spring, wave, saw, fall, letter, watch, kind, rock, palm |
| 9–11 | 🪜 **Word ladders** (shades of meaning) | how hot, big, fast, loud, happy, mad, sure, many, good |
| 12 | 🏆 **Twin Master Challenge** | Everything mixed |

The Master Challenge needs 8 of 10 right on the first try. Winning it earns the `master` trophy, which is a **$1** challenge in `js/dollars.js`. Getting 3 stars on every lesson earns `allstars`.

## A lesson: 👀 Learn → 🎯 Quiz → 🎉 Party
- **Learn** depends on the kind of twin:
  - Sound twins appear as side-by-side cards with a spelling trick.
  - Look twins show one word with its two meaning cards.
  - Ladders show the words from weak to strong, plus a **slider**. Drag it and the word and picture grow stronger.
- **Quiz** gives 2 tries per question. The games are:

  | Twin kind | Game | What the kid does |
  |---|---|---|
  | Sound | `pick` | Choose which twin fits the blank |
  | Sound | `spot` | Find the sentence with the wrong twin; it's then shown corrected |
  | Sound | `match` | Flip cards to pair each twin with its meaning |
  | Look | `meaning` | Say which meaning the word has in a sentence |
  | Look | `sort` | Tap the right picture for 4 sentences |
  | Ladder | `ladder` | Put the words in order |
  | Ladder | `best` | Choose the word of just the right strength. Wrong options are always 2+ rungs away |
  | Ladder | `compare` | Say which word is hotter, louder, and so on |

## Files
- `js/data.js` holds the lessons: `H`/`T` for sound twins, `M`/`Mn` for look twins, and `S` for ladders.
- `js/app.js` runs the screens and games.
- Test: `node test/wordtwins.js`. It checks:
  - every sentence blank
  - each look word appears in its sentences
  - each ladder's best answer is on the ladder and has a clearly wrong option
  - the Admin lesson count

Storage (per learner): `wt_points`, `wt_lessons`, `wt_stickers`, `wt_trophies`, `wt_jokes`, `wt_stats`, `wt_mute`.
