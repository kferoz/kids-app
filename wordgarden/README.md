# 🌱 Hazel's Word Garden

A Grade 3 vocabulary builder with Hazel the hedgehog. Plain HTML/CSS/JS, works offline, no build step. It is on the Hub's AdHoc page, in the Academy G3 English unit "Speech Marks and Figurative Language", and in All My Apps.

## How it works
- **150 words** for Grade 3 ("Tier 2" words, more common in books than in chat). They sit in **15 themed beds** (Feelings, Ways to Move, Weather, Smart Words…), and each bed has 10 words planted as 2 seed packets of 5.
- **🌱 Plant** (up to 2 packets a day) has four steps:
  1. 👀 **Meet** each word: meaning, example sentence, same-as and opposite.
  2. 🎯 **Practice**: 8 questions. Kinds: meaning, word-from-meaning, listen-and-pick, fill-the-blank, synonym, and "which sentence uses it right?" (against a silly sentence).
  3. 🎤 **Say it**: the kid makes up their **own sentence** with the word. The mic checks that the word was said in a sentence of 3+ words. Without a mic, a grown-up taps ✅.
  4. 🎉 **Plant**: the words become seeds. Finishing a whole bed gives its sticker and its joke for the Joke Box.
- **💧 Water** is spaced repetition with Leitner boxes. Up to 10 "thirsty" words come up per session:
  - right on the first try: the word grows one stage
  - right on the second try: it stays and comes back tomorrow
  - missed: it shrinks one stage and comes back tomorrow
- **Stages and waiting time.** After a first-try right answer, the word waits this long before its next watering:

  | Stage | Days until next watering |
  |---|---|
  | 🌰 Seed | 1 |
  | 🌱 Sprout | 2 |
  | 🌿 Leafy | 4 |
  | 🌸 Flower | 7 |
  | 🌳 Tree | 14 |

- **Planting is blocked while 10 or more words are thirsty.** That keeps review ahead of new words.
- **Trophies:**
  - 🌸 Flower Patch: 10 flowers
  - 💐 Blooming Garden: 50 flowers. This is the **$1** challenge in `js/dollars.js`.
  - 🌳 Master Gardener: all 150 words planted

## Files
- `js/data.js`: the word bank. `W(word, emoji, pos, meaning, sentence, syn, ant, silly)`. Both `sentence` and `silly` must contain the exact word.
- `js/app.js`: screens, quiz and the watering schedule.
- `js/listener.js`: a copy of `syllables/js/listener.js`. Only its sound-alike list is different.
- Test: `node test/wordgarden.js`.
- `?day=+N` moves "today" forward, for testing watering only.

Storage (per learner): `wg_points`, `wg_words` (`{word: {b, due, at, r, x}}`), `wg_stickers`, `wg_jokes`, `wg_trophies`, `wg_stats`, `wg_days`, `wg_mute`.
