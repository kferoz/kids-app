/* ============================================================
   Dash's Dictionary Dash: races + the pretend dictionary
   ------------------------------------------------------------
   Grade 3 dictionary skills (CCSS L.3.2g, L.3.4d): ABC order to the
   1st, 2nd and 3rd letter, guide words, finding a word fast,
   reading an entry, picking the right meaning, and checking
   spelling.

   The dictionary is BUILT from words the kid already meets in other
   apps, so it never drifts out of step with them:
     • Hazel's Word Garden (../wordgarden/js/data.js): 150 words,
       each with its part of speech, meaning and example
     • Bo & Jo's Word Twins (../wordtwins/js/data.js): 18
       look-alike words with 2 numbered meanings (LOOK_POS below
       gives each meaning its part of speech)
   index.html loads both files BEFORE this one. Under Node they are
   require()d.

   Race: id r1…r9, title, emoji, sticker, intro, how (steps), joke,
         quiz (question kinds), master on the last.
   Quiz kinds: order1/order2/order3 (ABC order by the 1st/2nd/3rd
   letter), guide (before / on / after this page), find (flip the
   book to the word, timed), entry (read an entry), multi (which
   meaning number?), spell (which spelling is in the dictionary?).
   Checked by test/dictionary.js.
   ============================================================ */
(function (root) {
  "use strict";
  var req = typeof require === "function" && typeof module !== "undefined";
  var WG = root.WG_DATA || (req ? require("../../wordgarden/js/data.js") : null);
  var WT = root.WT_DATA || (req ? require("../../wordtwins/js/data.js") : null);

  var PER_PAGE = 6;
  // part of speech for each meaning of the Word Twins look-alike words
  var LOOK_POS = {
    bat: ["noun", "noun"], bark: ["verb", "noun"], ring: ["noun", "verb"], fair: ["adj", "noun"], light: ["noun", "adj"], trunk: ["noun", "noun"],
    bank: ["noun", "noun"], match: ["noun", "noun"], park: ["noun", "verb"], spring: ["noun", "noun"], wave: ["verb", "noun"], saw: ["verb", "noun"],
    fall: ["noun", "verb"], letter: ["noun", "noun"], watch: ["noun", "verb"], kind: ["adj", "noun"], rock: ["noun", "verb"], palm: ["noun", "noun"]
  };
  var POS = { noun: "noun", verb: "verb", adj: "adjective", adv: "adverb" };
  var POS_HINT = { noun: "a naming word", verb: "an action word", adj: "a describing word", adv: "tells how or when" };

  function build() {
    var map = {};
    function add(w, def) { (map[w] = map[w] || { w: w, defs: [] }).defs.push(def); }
    if (WG) WG.beds.forEach(function (B) { B.words.forEach(function (x) { add(x.w, { pos: x.pos, mean: x.mean, ex: x.sent, e: x.e }); }); });
    if (WT) WT.lessons.forEach(function (L) {
      (L.words || []).forEach(function (m) {
        var ps = LOOK_POS[m.w] || ["noun", "noun"];
        m.ab.forEach(function (a, i) { add(m.w, { pos: ps[i], mean: a.mean, ex: a.s[0], e: a.e, ex2: a.s[1] }); });
      });
    });
    var words = Object.keys(map).sort(), entries = words.map(function (w) { return map[w]; });
    var pages = [];
    for (var i = 0; i < entries.length; i += PER_PAGE) {
      var list = entries.slice(i, i + PER_PAGE);
      pages.push({ n: pages.length + 1, entries: list, first: list[0].w, last: list[list.length - 1].w });
    }
    entries.forEach(function (en) { en.page = Math.floor(entries.indexOf(en) / PER_PAGE); });
    return { entries: entries, pages: pages, byWord: map };
  }

  var RACES = [
    { id: "r1", title: "ABC Warm-Up", emoji: "🔤", sticker: { emoji: "🐆", name: "Dash the Cheetah" },
      intro: "Ready, set, DASH! Dictionaries put words in ABC order. Let's warm up by sorting words by their FIRST letter!",
      how: ["Look at the FIRST letter of each word.", "The letter closest to A goes first.", "apple → banana → cherry 🍎🍌🍒"],
      joke: { q: "Why did the dictionary go to the gym?", a: "To work on its definition! 💪" },
      quiz: ["order1", "order1", "order1", "order1", "order1"] },
    { id: "r2", title: "Second-Letter Sprint", emoji: "🏃", sticker: { emoji: "👟", name: "Speedy Sneaker" },
      intro: "What if two words start with the SAME letter? Then look at the SECOND letter!",
      how: ["Same first letter? Look at the SECOND letter.", "ba comes before be, be before bi.", "bat → bear → bird 🦇🐻🐦"],
      joke: { q: "What starts with P, ends with E, and has thousands of letters?", a: "The POST OFFICE! 📬" },
      quiz: ["order2", "order2", "order1", "order2", "order2"] },
    { id: "r3", title: "Third-Letter Turbo", emoji: "🚀", sticker: { emoji: "🏎️", name: "Turbo Car" },
      intro: "Turbo time! When the first TWO letters match, look at the THIRD letter!",
      how: ["First two letters the same? Look at the THIRD.", "sta comes before sti, sti before str.", "stare → sticky → stroll"],
      joke: { q: "What letter is always surprised?", a: "O! 😮" },
      quiz: ["order3", "order2", "order3", "order3", "order3"] },
    { id: "r4", title: "Guide Word Gates", emoji: "🚧", sticker: { emoji: "🧭", name: "Page Compass" },
      intro: "Every dictionary page has two GUIDE WORDS at the top: the first word and the last word on that page. They help you find words super fast!",
      how: ["The left guide word is the FIRST word on the page.", "The right guide word is the LAST word on the page.", "If your word comes between them in ABC order, it's on that page!"],
      joke: { q: "Why did the word get lost?", a: "It didn't follow its guide! 🗺️" },
      quiz: ["guide", "guide", "guide", "guide", "guide", "guide"] },
    { id: "r5", title: "Page Flip Race", emoji: "📖", sticker: { emoji: "⏱️", name: "Stopwatch" },
      intro: "Race time! Find the word in the dictionary as fast as you can. Use the guide words and the letter tabs!",
      how: ["Tap a LETTER TAB to jump near your word.", "Check the GUIDE WORDS: is your word on this page?", "Flip forward ▶ or back ◀, then TAP your word!"],
      joke: { q: "What do you call a dictionary on a race track?", a: "A word sprint-er! 🏁" },
      quiz: ["find", "find", "find", "find"] },
    { id: "r6", title: "Reading an Entry", emoji: "🔎", sticker: { emoji: "🔍", name: "Magnifying Glass" },
      intro: "Each word in a dictionary is called an ENTRY. It tells you lots of things: the meaning, the part of speech, and an example!",
      how: ["The ENTRY WORD is in bold at the start.", "Next comes the PART OF SPEECH: noun, verb, adjective or adverb.", "Then the MEANING, and an EXAMPLE sentence."],
      joke: { q: "What's a dictionary's favorite snack?", a: "Alpha-bits cereal! 🥣" },
      quiz: ["entry", "entry", "entry", "entry", "entry", "entry"] },
    { id: "r7", title: "Which Meaning?", emoji: "🔢", sticker: { emoji: "🦇", name: "Two-Meaning Bat" },
      intro: "Some words have MORE than one meaning! The dictionary numbers them 1 and 2. Read the sentence to pick the right one.",
      how: ["Read the sentence with the word.", "Read meaning 1 and meaning 2 in the entry.", "Pick the meaning that makes sense in the sentence!"],
      joke: { q: "Why did the bat go to the baseball game?", a: "It heard there would be lots of fly balls! ⚾" },
      quiz: ["multi", "multi", "multi", "multi", "multi", "multi"] },
    { id: "r8", title: "Spelling Detective", emoji: "🕵️", sticker: { emoji: "✏️", name: "Detective Pencil" },
      intro: "Not sure how to spell a word? Check the dictionary! Only the right spelling is in there.",
      how: ["Look at each spelling carefully, letter by letter.", "Only ONE is spelled the dictionary way.", "Tricky spots: double letters, silent e, and vowel sounds."],
      joke: { q: "How do you spell 'mouse trap' with three letters?", a: "C-A-T! 🐱" },
      quiz: ["spell", "spell", "spell", "spell", "spell", "spell"] },
    { id: "r9", title: "Dictionary Dash Championship", emoji: "🏆", sticker: { emoji: "🥇", name: "Gold Medal" }, master: true,
      intro: "The championship race! ABC order, guide words, page flipping, entries, meanings and spelling. Show what a Dictionary Dasher you are!",
      how: ["ABC order: 1st letter, then 2nd, then 3rd.", "Guide words show the first and last word on a page.", "Read the whole entry before you pick!"],
      joke: { q: "Why was the dictionary so confident?", a: "It knew all the words! 😎" },
      quiz: ["order2", "guide", "find", "entry", "multi", "spell", "order3", "guide", "find", "spell"] }
  ];

  var PRAISE = ["Zoom! You found it! 🐆", "Speedy and smart! ⚡", "Dash does a victory lap! 🏁", "Dictionary champion! 📖", "Super-fast thinking! 🚀",
    "Right on the page! 📄", "Word wizard! 🪄", "Paws-itively right! 🐾"];
  var KIND = ["Ooh, nice try! Check the letters again.", "Good thinking! Look letter by letter.", "Almost! Mistakes help our brains grow. 🌱", "Brave try! Here's the answer:"];

  var dict = build();
  var data = { races: RACES, dict: dict, pos: POS, posHint: POS_HINT, perPage: PER_PAGE, lookPos: LOOK_POS, praise: PRAISE, kind: KIND };
  root.DD_DATA = data;
  root.DD_RACES = RACES;               // kidbar.js reads stickers from here
  if (typeof module !== "undefined" && module.exports) module.exports = data;
})(typeof window !== "undefined" ? window : globalThis);
