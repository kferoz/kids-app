# 🧪 Pip's Word Builder Lab

Grade 3 word parts with Professor Pip the penguin: prefixes, suffixes, root words, and a few Greek and Latin "super roots" (CCSS L.3.4b–c, RF.3.3a–b). Plain HTML/CSS/JS, works offline, no build step. You'll find it:
- on the Hub's AdHoc page
- in Academy G3 English → "Decode Long Words"
- in All My Apps

## Experiments (each opens after the one before, easy → grade level)

| # | Experiment |
|---|---|
| 1 | un- |
| 2 | re- |
| 3 | pre- and dis- |
| 4 | mis- and non- |
| 5 | -ful and -less |
| 6 | -er and -or |
| 7 | -ly and -y (sun → sunny) |
| 8 | -able and -ness (happy → happiness) |
| 9 | Double Builders (un- + help + -ful) |
| 10 | Super Roots (tele-, auto-, photo-, trans-, ex-) |
| 11 | Master Challenge |

## An experiment
1. **🧪 Build.** First, a card shows the new blocks and what each one means. Then, for each word, the blocks sit apart with their meanings, and **⚡ Snap it!** joins them. Pip shows the formula (un- (not) + happy), the meaning, the example sentence and any spelling trick. After the words come a memory trick and a joke.
2. **🎯 Quiz.** 6–7 questions, with two tries each:
   - `build`: tap blocks into the slots to make the word for a meaning
   - `split`: where do the blocks join?
   - `meaning`: what does the word mean?
   - `affix`: what does this block mean?
   - `blank`: which word fits the sentence?
   - `family`: one root, many words. Tap every block that makes a real word with the root, then test it. Fake words are crossed out. This game starts at experiment 5.
3. **🎉 Party.** Stars, a sticker, and the joke goes into the Joke Box.

The **Master Challenge** has 10 questions and needs 8 right on the first try. Winning it gives the `master` trophy, which is a **$1** challenge in `js/dollars.js`. 3 stars on every experiment gives `allstars`. **🧰 My Blocks** lists every block opened so far with its meaning.

## Files
- `js/data.js`:
  - experiments `W(parts, word, emoji, meaning, sentence, tip?)`. Parts are written `"un-|help|-ful"`: a trailing `-` marks a prefix, a leading `-` marks a suffix.
  - word families `F(root, {affix: word}, [fake affixes])`
  - `MORPH`, the meaning of each block
- `js/app.js`: screens and games.
- Test: `node test/wordlab.js`. It requires the parts to join into the word, unless a spelling `tip` explains the change.

Storage (per learner): `wl_points`, `wl_lessons`, `wl_stickers`, `wl_trophies`, `wl_jokes`, `wl_stats`, `wl_mute`.
