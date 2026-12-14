/* ============================================================
   Scout's Test Trek Jr. (KG): Reading (Level 6 readiness)
   The child reads these words alone, so every item is quiet:
   Scout reads the question, never the words to be read.
   show = the word, sentence or tiny story to read.
   ============================================================ */
(function (root) {
  "use strict";
  var IP = root.IP || require("./data.js");
  if (!IP.kg) require("./kg-data.js");
  function R(id, skill, d, q, o, hint, why, x) {
    var it = { id: id, sub: "kread", skill: skill, d: d, fmt: "kpic", q: q, o: o, a: 0, hint: hint, why: why, quiet: true };
    if (x) Object.keys(x).forEach(function (k) { it[k] = x[k]; });
    return it;
  }
  var NL = { nolab: true };
  function s(text, x) { x = x || {}; x.show = text; return x; }

  IP.kg.addItems([
    /* picture words: which word goes with the picture? */
    R("krw1", "kr-word", "e", "Which word goes with the picture?", ["cat", "cot", "hat"], "Say the sounds: c-a-t.", "c-a-t spells cat.", s("🐱")),
    R("krw2", "kr-word", "e", "Which word goes with the picture?", ["sun", "sit", "run"], "Say the sounds: s-u-n.", "s-u-n spells sun.", s("☀️")),
    R("krw3", "kr-word", "e", "Which word goes with the picture?", ["dog", "dig", "log"], "Say the sounds: d-o-g.", "d-o-g spells dog.", s("🐶")),
    R("krw4", "kr-word", "m", "Which word goes with the picture?", ["pig", "peg", "big"], "Say the sounds: p-i-g.", "p-i-g spells pig.", s("🐷")),
    R("krw5", "kr-word", "m", "Which word goes with the picture?", ["bed", "bad", "red"], "Say the sounds: b-e-d.", "b-e-d spells bed.", s("🛏️")),
    R("krw6", "kr-word", "m", "Which word goes with the picture?", ["bus", "bug", "but"], "Look at the last letter too!", "b-u-s spells bus.", s("🚌")),
    R("krw7", "kr-word", "h", "Which word goes with the picture?", ["fish", "dish", "fist"], "sh says /sh/.", "f-i-sh spells fish.", s("🐟")),
    R("krw8", "kr-word", "h", "Which word goes with the picture?", ["frog", "flag", "from"], "Say every sound: f-r-o-g.", "f-r-o-g spells frog.", s("🐸")),
    R("krw9", "kr-word", "h", "Which word goes with the picture?", ["duck", "dock", "luck"], "ck says /k/ at the end.", "d-u-ck spells duck.", s("🦆")),

    /* sight words: Scout says the word, the child finds it */
    R("krs1", "kr-sight", "e", "Find the word: the.", ["the", "then", "she"], "t-h-e. Look at every letter.", "That word is the.", {}),
    R("krs2", "kr-sight", "e", "Find the word: and.", ["and", "an", "ant"], "a-n-d.", "That word is and."),
    R("krs3", "kr-sight", "e", "Find the word: I.", ["I", "in", "if"], "A big, tall letter all by itself.", "I is a word all by itself!"),
    R("krs4", "kr-sight", "m", "Find the word: is.", ["is", "it", "in"], "i-s.", "That word is is."),
    R("krs5", "kr-sight", "m", "Find the word: you.", ["you", "your", "yes"], "y-o-u, just three letters.", "That word is you."),
    R("krs6", "kr-sight", "m", "Find the word: said.", ["said", "sad", "sand"], "Said is a tricky word: s-a-i-d.", "That word is said."),
    R("krs7", "kr-sight", "h", "Find the word: was.", ["was", "saw", "has"], "Careful! saw has the same letters backwards.", "w-a-s is was. s-a-w is saw!"),
    R("krs8", "kr-sight", "h", "Find the word: what.", ["what", "that", "want"], "It starts with wh.", "w-h-a-t is what."),
    R("krs9", "kr-sight", "h", "Find the word: they.", ["they", "then", "the"], "t-h-e-y: four letters.", "t-h-e-y is they."),

    /* little sentences: read, then tap the matching picture */
    R("krn1", "kr-sent", "e", "Read the sentence. Which picture goes with it?", ["🍎", "🍌", "🍇"], "Find the color word.", "A red apple!", s("I see a red apple.", NL)),
    R("krn2", "kr-sent", "e", "Read the sentence. Which picture goes with it?", ["🐶", "🐱", "🐟"], "Who says woof?", "The dog!", s("The dog can run.", NL)),
    R("krn3", "kr-sent", "e", "Read the sentence. Which picture goes with it?", ["☀️", "🌙", "⭐"], "Which one is hot?", "The sun is hot.", s("The sun is hot.", NL)),
    R("krn4", "kr-sent", "m", "Read the sentence. Which picture goes with it?", ["🐸", "🐰", "🐦"], "Which one says ribbit?", "A frog can hop on a log.", s("A frog is on a log.", NL)),
    R("krn5", "kr-sent", "m", "Read the sentence. Which picture goes with it?", ["🚗", "🚲", "✈️"], "Which one is a car?", "The car is red.", s("My car is red.", NL)),
    R("krn6", "kr-sent", "m", "Read the sentence. Which picture goes with it?", ["🧢", "👟", "🧦"], "What goes on your head?", "A cap goes on your head.", s("Put the cap on your head.", NL)),
    R("krn7", "kr-sent", "h", "Read the sentence. Which picture goes with it?", ["🛁", "🛏️", "🍽️"], "Where do you get wet and clean?", "You take a bath in a tub.", s("Sam is in the tub.", NL)),
    R("krn8", "kr-sent", "h", "Read the sentence. Which picture goes with it?", ["🌧️", "☀️", "❄️"], "Which one is wet?", "It is wet when it rains.", s("It is wet. We need a hat and a coat.", NL)),

    /* tiny stories */
    R("krt1", "kr-story", "e", "Read the story. What is blue?", ["🎩 the hat", "🐶 the dog", "🚗 the car"], "Find the word blue. What is it about?", "Max has a hat. It is blue.", s("Max has a hat.\nIt is blue.")),
    R("krt2", "kr-story", "e", "Read the story. Who is sad?", ["🐱 the cat", "🐶 the dog", "🐟 the fish"], "Find the word sad.", "The cat is sad.", s("The cat is sad.\nThe dog is not.")),
    R("krt3", "kr-story", "m", "Read the story. Where did Pam go?", ["🏞️ the park", "🏫 school", "🛒 the shop"], "Look for a place word.", "Pam went to the park.", s("Pam ran to the park.\nShe got on a swing.")),
    R("krt4", "kr-story", "m", "Read the story. What did Ben get?", ["🐶 a pup", "🐱 a kitten", "🐦 a bird"], "Find what Ben got.", "Ben got a pup.", s("Ben got a pup.\nThe pup licks Ben.")),
    R("krt5", "kr-story", "m", "Read the story. What is in the box?", ["🧸 a bear", "🎈 a balloon", "🍰 a cake"], "Read the second line.", "In the box is a bear.", s("I have a big box.\nIn it is a bear.")),
    R("krt6", "kr-story", "h", "Read the story. What did the hen do?", ["🥚 sat on an egg", "🏊 swam", "🌳 sat in a tree"], "Read what the hen did.", "The hen sat on an egg.", s("The red hen sat on an egg.\nThen a chick got out!")),
    R("krt7", "kr-story", "h", "Read the story. Why is Kim wet?", ["🌧️ it rained", "🏊 she swam", "🚿 she had a bath"], "Find the word that tells why.", "It rained on Kim, so she got wet.", s("Kim went out.\nIt rained, and Kim got wet!")),
    R("krt8", "kr-story", "h", "Read the story. What did the bug do last?", ["😴 had a nap", "🍃 ate a leaf", "🧗 went up a stem"], "Find the word last.", "Last, the bug had a nap.", s("The bug went up a stem.\nIt ate a leaf.\nLast, it had a nap."))
  ]);
})(typeof window !== "undefined" ? window : this);
