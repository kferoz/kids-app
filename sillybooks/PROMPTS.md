# Wobble's Silly Books: prompt sequence + contract

Kindergarten (ages 4-6) sight-word storybooks. Built by running the six prompts below in order.
The whole app is ONE file, `sillybooks/index.html`: CSS, book data, SVG art and code are all inline.

## Prompt 1: Master build
Kid-friendly phonics storybook app for a kindergartner, a single HTML file that works offline.

| # | id | Title | Target words |
|---|----|-------|--------------|
| 1 | `me` | Me, Myself & I | I, Me, My, We, You, He, She, Is, Am |
| 2 | `go` | Let's Go, Let's Play | Go, See, Look, Play, Get, Do, Can, Here, To, Up |
| 3 | `colors` | Colors Gone Wild | Red, Blue, Green, Yellow, Orange, Purple, Pink, Black, Brown, White |
| 4 | `tiny` | Tiny Words, Big Fun | A, At, In, It, Not, And, But, For, With, Has |
| 5 | `ask` | Silly Questions | What, Where, This, That, The, Have, Like, Said, Was, Are, Little |

Second shelf (added 2026-12-15, same rules):

| # | id | Title | Target words |
|---|----|-------|--------------|
| 6 | `count` | Ten Silly Chicks | One, Two, Three, Four, Five, Six, Seven, Eight, Nine, Ten |
| 7 | `tent` | Who Is in Our Tent? | Who, Our, All, They, Out, Her, There, No, So |
| 8 | `wig` | Come Back, Wig! | Come, Want, Make, Find, Down, Away, Funny, Now |
| 9 | `eat` | Bill Ate It! | Eat, Ate, Good, Please, Too, Soon, New, Say |
| 10 | `over` | Over, Under, Tug! | Over, Under, Into, Around, By, Very, Some, Old |

Reading: tap any word to hear it. "Read to me" highlights each word as it is spoken. Target words are
colored and bold. One sentence per page, 4-8 words, 28px minimum. Tap targets at least 64px, large
page-turn arrows. Page turns make silly sounds (boing, squeak, splat).

Games: after each page a quick "Tap the word" with 3 choices. Wrong answers get a gentle "Try again!",
never a fail screen. A sticker for every finished page, a trophy for every finished book.

Safety: no ads, external links, logins, purchases or data collection. Everything stays on the device.

Style: bright, playful, funny. Wobbly characters, big expressions, jokes a 5-year-old laughs at. Andika font.

## Prompt 2: Story writer (one per book)
Funny 10-page picture book. Rules: one sentence per page, 4 to 8 words. Only this book's target words plus
simple words a 5-year-old can sound out (cat, hop, big, sun). Every target word at least 3 times, each time
in a different sentence structure. Silly actions, sound effects, rhymes, a surprise ending on the last page.
Nothing scary, mean or gross; slapstick is fine. Each page: sentence + one-line illustration note.

1. A bashful penguin keeps trying to introduce himself, but his hat falls over his eyes every time.
2. A sleepy bear refuses to do anything but nap, until a bouncy snail challenges him to a race.
3. A crayon box where the crayons argue about who is the best color.
4. A tiny ant tries to carry a giant cookie while a chatty ladybug gives bad advice.
5. A curious giraffe asks "What? Where? Why?" about everything and gets ridiculous answers.
6. A mother hen puts ten chicks to bed, but chick ten is suspiciously big.
7. A fox wants a quiet night in her red tent, and everybody squeezes in. Whose tent is it?
8. A lion's mane is a wig, the wind takes it, and everybody wants it.
9. A goat eats everything in the house except his lunch.
10. A pup follows a red string that never ends. Who is on the other end?

## Prompt 3: Illustrations (one per page)
Thick black outlines, flat bright colors, cartoon proportions, big heads, expressive faces. One main
character in the center, the target word's object large and easy to recognize, open sky or wall at the top
for text. No text, letters or numbers in the image. Simple background.

## Prompt 4: Mini-game (one per book, only its target words)
Say one word, show 3 word buttons, one matches. A different color theme each round. Correct: cheering
animation and a sound. Wrong: "Oops! Try again!" and a wobble. After 5 rounds, show a sticker. Never show
a score or failure message. Track right/missed words and quietly repeat missed ones next session.

## Prompt 5: Voice and audio
Friendly voice at about 80% speed with a "Slow" toggle. Silly pages use a character voice (high and
squeaky, or deep). Tapped target words are spoken alone. A short sound for each page turn and each
sticker. A "Replay" button on every page.

## Prompt 6: Quality check
1. Sentences use only the book's target words or simple decodable words.
2. Every target word appears at least 3 times in its book.
3. No page has more than one sentence or more than 8 words.
4. No text in the art.
5. No links, ads, logins or outside content.
6. Every button is at least 64px and works with finger or mouse.
7. Works with no internet.

---

# Contract

`index.html` has these inline blocks, in order, so each prompt edits only its own block:
`<style>` · `<script id="sb-books">` (Prompt 2) · `<script id="sb-art">` (Prompt 3) · `<script id="sb-app">` (Prompts 1, 4, 5).

```js
window.SILLY_BOOKS = [{
  id: "me", title: "Me, Myself & I", emoji: "🐧", color: "#1971c2",
  hero: "Pip the penguin",                       // grown-up/label text, never read by the child
  targets: ["I","me","my","we","you","he","she","is","am"],   // display casing for word buttons
  trophy: { emoji: "🎩", name: "Hat Hero" },
  gameSticker: { emoji: "🐟", name: "..." },      // 5-round game reward
  pages: [{                                      // exactly 10
    text: "I am Pip!",                           // one sentence, 4-8 words
    focus: "am",                                 // target word IN this sentence, asked after the page
    voice: "narrator",                           // narrator | squeaky | deep | bouncy | chatty
    note: "illustration note",
    sticker: { emoji: "🐧", name: "Pip" }        // unique name per page
  }]
}];
window.SILLY_ART = { page: function (bookId, pageIndex) {}, cover: function (bookId) {} };  // SVG strings, viewBox 0 0 800 500
```

- Decodable words: short-vowel words built from regular consonants, blends, digraphs (sh ch th ck ng) and
  double letters, plus plain -s endings, and short made-up sound effects that follow the same rules (bam, pop, plop, zip).
  A target word of ANOTHER book is allowed only when it is itself decodable (is, can, it, not). `the`, `to`, `go`,
  `said`, `he` and the like stay out of books that don't teach them. Character names must be decodable too
  (Pip, not Penguin).
- More books go on a NEW shelf (`SETS` in sb-app, a line in `js/dollars.js`, totals in `admin/js/admin.js`). Never add to a
  finished shelf: its big trophy pays a real $1, and the goal must not move.
- Word tokens are compared lower case with punctuation stripped.
- Hub scripts (`../js/*.js`) are loaded with plain script tags as an optional extra: the file must also work alone,
  opened from another folder where they are missing. Guard every use (`window.Tracker && ...`).
- `../fonts/fonts.css` supplies Andika, with a local fallback stack. Nothing loads from the internet.
- Browser storage, all JSON, prefix `wsb_`: `wsb_points` (number, +1 per new sticker, +10 per new trophy),
  `wsb_stickers` (array of ids: page = `me-1`..`me-10`, game = `me-game`), `wsb_trophies` (array: book ids, plus
  one big trophy per shelf when its 5 books AND 5 games are done: `all-books` for books 1-5, `all-books-2` for 6-10), `wsb_words` (`{ "<bookId>:<word>": { ok, miss, due } }`),
  `wsb_pos` (`{bookId: pageIndex}`), `wsb_slow`, `wsb_mute`. Never clear existing progress.
- Activity log: `Tracker.answer(ok, "sight word: was", {item})`, `Tracker.complete("Book: ...", 10, 10)`.
- Element hooks for tests: `[data-book]`, `#readBtn`, `#replayBtn`, `#slowBtn`, `#nextBtn`, `#prevBtn`, `.w[data-w]` (a word in
  the sentence, `.target` when it is a target), `.choice[data-w]` in games.
- The shared kidbar (`../js/kidbar.js`) adds a floating Home button and sticker pocket: leave its corner free.
