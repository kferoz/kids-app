# 📖 Dash's Dictionary Dash

Grade 3 dictionary skills with Dash the cheetah (CCSS L.3.2g: check spellings in a dictionary; L.3.4d: find word meanings in a glossary or dictionary). Plain HTML/CSS/JS, works offline, no build step. You'll find it on the Hub's AdHoc page, in Academy G3 English → "Speech Marks and Figurative Language", and in All My Apps.

## The pretend dictionary
It is **built from words the kid already meets**, so the lists never get out of step:
- **Hazel's Word Garden:** 150 words, each with its part of speech, meaning and example.
- **Bo & Jo's Word Twins:** 18 look-alike words, each with 2 numbered meanings.

That gives 168 entries on 28 pages of 6, with guide words at the top of each page. `index.html` loads `../wordgarden/js/data.js` and `../wordtwins/js/data.js` before `js/data.js`. Words the kid has planted in Word Garden get a 🌱 badge.

**📖 My Dictionary** on the home screen lets the kid browse freely with letter tabs and ◀ ▶. Tap a word to read its entry aloud.

## Races (each opens after the one before)

| # | Race | What the kid does |
|---|---|---|
| 1 | ABC Warm-Up | Order words by their first letter |
| 2 | Second-Letter Sprint | Order words by their second letter |
| 3 | Third-Letter Turbo | Order words by their third letter |
| 4 | Guide Word Gates | Is the word before, on, or after this page? |
| 5 | Page Flip Race | Timed: flip the book to the word and tap it |
| 6 | Reading an Entry | Part of speech, meaning, and which guide words |
| 7 | Which Meaning? | Pick meaning 1 or 2 for a sentence |
| 8 | Spelling Detective | Pick the dictionary spelling from two believable misspellings |
| 9 | Championship | Everything mixed |

In the ABC-order races, the deciding letter is highlighted.

The misspellings are generated, never a real entry. They come from changes like these:
- dropping or doubling a letter
- adding or removing a silent e
- ie/ei swaps, c→k, ph→f
- swapping a vowel

**Scoring:** each race shows a race clock and stars, and keeps a best time. In the Page Flip Race, the first-try point is lost on a wrong tap or on 🆘 help. The app also records the fastest find.

**Trophies:**
- Championship (8 of 10 right on the first try) → `master`, the **$1** challenge.
- 3 stars on every race → `allstars`.

## Files
- `js/data.js`: the races and the dictionary builder (`LOOK_POS` gives the part of speech for each Word Twins meaning).
- `js/app.js`: the screens, the book, the question makers and `misspell()`.
- Test: `node test/dictionary.js`. It checks:
  - ABC order and that pages don't overlap
  - the guide words
  - that multi-meaning entries have a 2nd sentence
  - that there are enough word groups for each ABC-order level
  - that the script order in `index.html` is right
  - the Admin count

Storage (per learner): `dd_points`, `dd_lessons` (with `bestMs`), `dd_stickers`, `dd_trophies`, `dd_jokes`, `dd_stats` (`found`, `fastMs`), `dd_mute`. Read-only: `wg_words`, for the 🌱 badge.
