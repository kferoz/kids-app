# 🏝️ Captain Coral's Idiom Island

Grade 3 figurative language with Captain Coral the crab (CCSS L.3.5a: literal vs. nonliteral meaning). Plain HTML/CSS/JS, works offline, no build step. You'll find it:
- on the Hub's AdHoc page
- in Academy G3 English → "Speech Marks and Figurative Language"
- in All My Apps

## Islands (each opens after the one before)

| Islands | Topic | Examples |
|---|---|---|
| 1–5 | **Idioms**: animal, body, food, weather and feelings, everyday | raining cats and dogs, break a leg, spill the beans, under the weather, in hot water |
| 6–7 | **Similes**, with LIKE and AS | sleeps like a log, as busy as a bee |
| 8 | **Metaphors** | the classroom was a zoo, Grandpa is a walking dictionary |
| 9 | **Super exaggerations** (hyperbole) | I'm so hungry I could eat a horse |
| 10 | **Master Challenge** | everything mixed; 8 of 10 right on the first try wins the `master` trophy, the **$1** challenge |

Getting 3 stars on every island earns the `allstars` trophy.

## An island
1. **👀 Learn: flip cards.** The front shows what the words **SAY**, a silly emoji picture such as cats and dogs falling from the sky. Flip it to see what it **REALLY** means, an example sentence, and the kind of saying it is. **Next** unlocks only after the card has been flipped.
2. **🎯 Quiz.** Two tries per question. The games are:
   - `real`: what it really means, choosing between the real meaning, the silly picture and another meaning
   - `finish`: complete the saying, with its meaning shown as a hint
   - `use`: pick the saying that fits a story moment
   - `match`: join three starts to their endings
   - `kind`: is it an idiom, simile, metaphor or exaggeration? The choices only include the kinds already met.
3. **🎉 Party.** Stars, a sticker, and the island's joke goes into the Joke Chest.

**🗺️ Kinds of sayings** explains the four kinds, with an example of each.

## Files
- `js/data.js`: islands and phrases. Write each one as `P(text, lit, says, mean, meanE, sentence, situation, wrongEndings)`. Inside `text`, `" | "` marks the ending.
- `js/app.js`: screens and games.
- Test: `node test/idioms.js`. It checks that:
  - every phrase has one ending marker
  - the sentence uses the phrase
  - the story moment doesn't give the answer away
  - no two phrases share a meaning
  - similes use like/as and metaphors don't
  - the Admin count is right

Storage (per learner): `id_points`, `id_lessons`, `id_stickers`, `id_trophies`, `id_jokes`, `id_stats`, `id_mute`.
