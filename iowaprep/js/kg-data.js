/* ============================================================
   Scout's Test Trek Jr.: the Kindergarten track (IP.kg)
   ------------------------------------------------------------
   Iowa Levels 5–6 style practice for Kindergarten: camps for
   Vocabulary, Letters & Sounds (Word Analysis), Listening,
   Language, Math and Reading. Same engine as the Grade 3 trek
   (app.js picks the track: #g=kg, or a Pre-K/K/Grade 1 learner).

   KG questions use fmt "kpic": 3 big picture (or letter/number)
   choices. Every question is read aloud; the child only taps.
     o      ["🐶 dog", …]  emoji + a word Scout says; or plain "b", "7"
     show   what sits big above the question ("🍎🍎🍎", "m", a word)
     say    a little story Scout tells first (Listening)
     quiet  Scout does NOT read the choices (letters, words to read)
     nolab  hide the word under each picture (it would give it away)
   Items live in kg-items-*.js and call IP.kg.addItems.
   Storage is separate from Grade 3: ipk_v1, ipk_stickers,
   hub_iowa_kg; ⭐ ip_points and 🏆 ip_trophies (kg-…) are shared.
   ============================================================ */
(function (root) {
  "use strict";
  var IP = root.IP || require("./data.js");

  function K(id, name, t, l, ex) { return { id: id, name: name, trick: t ? { t: t, l: l, ex: ex } : null }; }
  function L(name, emoji, href) { return { name: name, emoji: emoji, href: href }; }

  var SUBTESTS = [
    { id: "tour", name: "Test Tour", emoji: "🧭", color: "#7048e8", phase: 1, tour: true,
      blurb: "Learn how test time works: listen, look, tap.",
      skills: [
        K("kt-tap", "Tap your answer", "Look, then tap", ["Scout reads every question to you.", "Look at ALL the pictures.", "Tap the one that matches. A bubble fills in!"], "Which one can fly? 🐦 bird ✔"),
        K("kt-listen", "Listen first", "Ears on!", ["Sit still and listen to the whole question.", "Tap 🔊 to hear it again.", "Then choose your answer."], "\"Find the red one.\" Listen for RED. 🍎 ✔"),
        K("kt-tips", "Smart tricks", "Scout's smart tricks", ["Look at every picture before you tap.", "Not sure? Pick your best guess.", "Then get ready for the next one!"], "Which is a fruit? 🍌 banana ✔ (not 🚗 or 👟)")
      ] },
    { id: "kvocab", name: "Vocabulary", emoji: "🔤", color: "#2f9e44", phase: 1,
      blurb: "Know the words: names, groups, opposites, actions and feelings.",
      links: [L("Phonics Pals", "📚", "../phonics/index.html"), L("Koa's Reading Gym", "🐨", "../readgym/index.html#g=kg")],
      skills: [
        K("kv-name", "Naming things", "Find the picture", ["Listen for the thing's name.", "Look at all three pictures.", "Tap the one with that name."], "\"Find the kite.\" 🪁 ✔"),
        K("kv-cat", "Groups of things", "Things that go together", ["Some things are in the same group.", "Fruits, animals, clothes, things that go.", "Ask: which one belongs?"], "Which is a fruit? 🍌 ✔ (🚗 and 👟 are not fruits)"),
        K("kv-opp", "Opposites", "Opposite words", ["Opposites are as different as can be.", "Hot ↔ cold. Big ↔ little. Up ↔ down.", "Think: what is the other side?"], "The opposite of HOT is ❄️ cold."),
        K("kv-act", "Action words", "Doing words", ["Action words tell what someone DOES.", "Run, jump, eat, sleep, swim.", "Look for the picture that is doing it."], "Who is swimming? 🏊 ✔"),
        K("kv-feel", "Feelings & describing", "How does it feel?", ["Faces show feelings: happy, sad, mad.", "Describing words tell how things look or feel.", "Match the word to the picture."], "Find the happy face. 😀 ✔")
      ] },
    { id: "kword", name: "Letters & Sounds", emoji: "🔡", color: "#ae3ec9", phase: 2,
      blurb: "Letter names, first sounds, last sounds and rhymes.",
      links: [L("Phonics Pals", "📚", "../phonics/index.html"), L("Write & Trace", "✏️", "../tracewrite/index.html"), L("Syllable Beats", "🥁", "../syllables/index.html#kg")],
      skills: [
        K("kw-letter", "Letter names", "Know your letters", ["Every letter has a name.", "Some look alike: b and d, p and q, m and n.", "Look closely at which way it faces!"], "b has its tummy on the right side: b ✔"),
        K("kw-start", "First sounds", "Listen to the start", ["Say the word slowly.", "What sound comes FIRST?", "Find the picture that starts the same way."], "ball and bat both start with /b/ ✔"),
        K("kw-sound", "Letters and sounds", "Letters make sounds", ["Each letter makes a sound.", "M says /m/ like in moon.", "Match the letter to the first sound."], "S says /s/: 🐍 snake ✔"),
        K("kw-rhyme", "Rhyming words", "Rhymes sound alike", ["Rhymes have the same ending sound.", "cat, hat, bat all end in -at.", "Say both words. Do they sound alike at the end?"], "cat rhymes with 🎩 hat ✔"),
        K("kw-end", "Last sounds", "Listen to the end", ["Say the word and stretch the END.", "What sound do you hear last?", "Find the picture that ends the same way."], "bus ends with /s/ ✔")
      ] },
    { id: "klisten", name: "Listening", emoji: "👂", color: "#0c8599", phase: 1,
      blurb: "Scout tells a little story or gives a direction. Listen, then tap!",
      links: [L("Echo's Story Listener", "🎧", "../listen/index.html"), L("Koa's Reading Gym", "🐨", "../readgym/index.html#g=kg")],
      skills: [
        K("kl-dir", "Following directions", "Do just what Scout says", ["Listen to EVERY word.", "Little words matter: on, under, next to, first.", "Picture it in your head, then tap."], "\"Find the cat that is sleeping.\" 😴🐱 ✔"),
        K("kl-detail", "Story details", "Remember who and what", ["Listen for WHO is in the story.", "Listen for WHAT they did.", "Make a picture in your head."], "\"Sam ate a pear.\" What did Sam eat? 🍐 ✔"),
        K("kl-think", "Thinking about a story", "Use the clues", ["The story gives clues.", "Clues + what you know = a smart guess.", "Ask: what makes the most sense?"], "\"Mia put on mittens and a hat.\" It is ❄️ cold ✔"),
        K("kl-order", "What happened first", "First, next, last", ["Stories happen in order.", "Listen for first, then, last.", "What happened at the very start?"], "First plant the seed 🌱, then it grows 🌻.")
      ] },
    { id: "klang", name: "Language", emoji: "💬", color: "#d6336c", phase: 2,
      blurb: "Position words, one or many, who words and size words.",
      links: [L("Koa's Reading Gym", "🐨", "../readgym/index.html#g=kg"), L("Phonics Pals", "📚", "../phonics/index.html")],
      skills: [
        K("kg-pos", "Position words", "Where is it?", ["On, under, in, next to, behind, over.", "Look where the thing is.", "Match the word to the place."], "The ball is UNDER the table."),
        K("kg-many", "One or many", "One or more than one", ["One cat. Two cats: we add -s!", "Many means more than one.", "Count, then choose."], "Find the CATS: 🐱🐱🐱 ✔"),
        K("kg-who", "He, she, they", "Who is it?", ["He is for one boy or man.", "She is for one girl or woman.", "They is for more than one."], "\"They are playing.\" 👧👦 ✔"),
        K("kg-size", "Size and compare words", "Big, bigger, biggest", ["Big → bigger → biggest.", "Small → smaller → smallest.", "Compare all the pictures first."], "The biggest animal: 🐘 ✔")
      ] },
    { id: "kmath", name: "Math", emoji: "🔢", color: "#3b5bdb", phase: 3,
      blurb: "Count, compare, shapes, patterns and little number stories.",
      links: [L("Learning Speedway", "🏎️", "../speedway/index.html"), L("Homeschool Academy", "🎓", "../homeschool/index.html")],
      skills: [
        K("km-count", "Counting", "Touch and count", ["Touch each thing one time.", "Say one number for each touch.", "The last number tells how many."], "🍎🍎🍎 → 1, 2, 3 → 3 apples"),
        K("km-num", "Numbers", "Know your numbers", ["Numbers have names: 1 one, 2 two, 3 three…", "Look closely: 6 and 9 are different!", "Count up to check."], "seven = 7"),
        K("km-more", "More and fewer", "Which has more?", ["Count each group.", "MORE is the bigger number.", "FEWER is the smaller number."], "🍓🍓🍓 has more than 🍓"),
        K("km-shape", "Shapes", "Know your shapes", ["Triangle: 3 sides. Square: 4 same sides.", "Circle: round, no corners.", "Cube, ball (sphere), can (cylinder)!"], "🔺 has 3 sides: triangle"),
        K("km-pattern", "Patterns", "What comes next?", ["Say the pattern out loud.", "Find the part that repeats.", "Keep it going!"], "🔴🔵🔴🔵 → 🔴 next"),
        K("km-story", "Number stories", "Add and take away", ["More come → add, the number grows.", "Some go away → take away, it gets smaller.", "Use your fingers to help."], "2 birds + 1 more bird = 3 birds"),
        K("km-measure", "Compare and measure", "Long, tall, heavy", ["Longer and taller: line them up.", "Heavier is harder to lift.", "Look at the ends to compare."], "A 🦒 is taller than a 🐱.")
      ] },
    { id: "kread", name: "Reading", emoji: "📖", color: "#1c7ed6", phase: 4,
      blurb: "First words, sight words and tiny sentences you read yourself.",
      links: [L("Phonics Pals", "📚", "../phonics/index.html"), L("Read-Aloud Rocket", "🚀", "../readrocket/index.html")],
      skills: [
        K("kr-word", "Picture words", "Sound it out", ["Look at the picture. Say its name.", "Say each sound in the word: c-a-t.", "Find the word that matches."], "🐱 → c-a-t → cat ✔"),
        K("kr-sight", "Sight words", "Words you just know", ["Some words show up everywhere: the, and, is, I.", "Know them fast, like a friend's face.", "Look at every letter!"], "Find \"the\": the ✔ (not then, she)"),
        K("kr-sent", "Little sentences", "Read and match", ["Read the sentence one word at a time.", "Point to each word.", "Find the picture that shows it."], "\"I see a red apple.\" → 🍎 ✔"),
        K("kr-story", "Tiny stories", "Read, then think", ["Read the story slowly.", "Who is it about? What happened?", "Look back to check!"], "\"Max has a hat. It is blue.\" What is blue? the hat ✔")
      ] }
  ];

  var STICKERS = [
    { id: "kq1", e: "🐣", name: "Little Hiker", why: "Finish your first Jr. quest" },
    { id: "kq5", e: "🎈", name: "Happy Trails", why: "Finish 5 Jr. quests" },
    { id: "kq10", e: "🧸", name: "Trail Buddy", why: "Finish 10 Jr. quests" },
    { id: "kq25", e: "🌈", name: "Rainbow Ranger", why: "Finish 25 Jr. quests" },
    { id: "kcamp-tour", e: "🧭", name: "Tour Star", why: "Finish the Jr. Test Tour" },
    { id: "kcamp-kvocab", e: "🔤", name: "Word Finder", why: "Grow every Vocabulary skill to 🌿" },
    { id: "kcamp-kword", e: "🔡", name: "Sound Sleuth", why: "Grow every Letters & Sounds skill to 🌿" },
    { id: "kcamp-klisten", e: "👂", name: "Big Ears", why: "Grow every Listening skill to 🌿" },
    { id: "kcamp-klang", e: "💬", name: "Word Talker", why: "Grow every Language skill to 🌿" },
    { id: "kcamp-kmath", e: "🔢", name: "Count Champ", why: "Grow every Math skill to 🌿" },
    { id: "kcamp-kread", e: "📖", name: "First Reader", why: "Grow every Reading skill to 🌿" }
  ];

  var JOKES = [
    ["What do you call a sleepy bull?", "A bull-dozer!"],
    ["Why did the cow cross the road?", "To get to the moo-vies!"],
    ["What do you call a dog magician?", "A labra-cadabra-dor!"],
    ["What is a cat's favorite color?", "Purr-ple!"],
    ["Why are fish so smart?", "They live in schools!"],
    ["What do you call a bear with no teeth?", "A gummy bear!"],
    ["What do frogs drink?", "Croak-a-cola!"],
    ["Why did the banana go to the doctor?", "It wasn't peeling well!"],
    ["What says \"Ooo, ooo\"?", "A cow with no lips!"],
    ["What do you call a sleeping dinosaur?", "A dino-snore!"],
    ["Where do pencils go on vacation?", "Pencil-vania!"],
    ["What did the owl say to the duck?", "Hoo are you?"],
    ["Why did the teddy bear skip dessert?", "It was already stuffed!"],
    ["What has ears but cannot hear?", "A corn cob!"],
    ["What do you call a pig that knows karate?", "A pork chop!"],
    ["What animal is always at a baseball game?", "A bat!"]
  ];

  // 🎮 Brain breaks for little ones
  // Sound Builder: which letter goes in front to make a real word?  ___ + "at" = cat
  var BUILDER = [
    { part: "at", pre: false, good: "c", word: "cat", bad: ["j", "z", "x"], emoji: "🐱" },
    { part: "og", pre: false, good: "d", word: "dog", bad: ["k", "v", "z"], emoji: "🐶" },
    { part: "un", pre: false, good: "s", word: "sun", bad: ["k", "v", "z"], emoji: "☀️" },
    { part: "ig", pre: false, good: "p", word: "pig", bad: ["k", "v", "y"], emoji: "🐷" },
    { part: "ed", pre: false, good: "b", word: "bed", bad: ["j", "v", "y"], emoji: "🛏️" },
    { part: "en", pre: false, good: "h", word: "hen", bad: ["j", "v", "x"], emoji: "🐔" },
    { part: "up", pre: false, good: "c", word: "cup", bad: ["j", "v", "z"], emoji: "🥤" },
    { part: "ox", pre: false, good: "b", word: "box", bad: ["j", "k", "z"], emoji: "📦" },
    { part: "ug", pre: false, good: "b", word: "bug", bad: ["k", "z", "y"], emoji: "🐛" },
    { part: "an", pre: false, good: "v", word: "van", bad: ["j", "k", "z"], emoji: "🚐" },
    { part: "ot", pre: false, good: "p", word: "pot", bad: ["k", "v", "z"], emoji: "🍲" },
    { part: "et", pre: false, good: "n", word: "net", bad: ["k", "z", "x"], emoji: "🥅" }
  ];
  // Pizza Party: put cheese on N slices. [N, slices, words]
  var PIZZA = [[1, 4, "1 slice"], [2, 4, "2 slices"], [3, 4, "3 slices"], [2, 6, "2 slices"], [4, 6, "4 slices"], [5, 6, "5 slices"],
    [3, 8, "3 slices"], [6, 8, "6 slices"], [1, 3, "1 slice"], [2, 3, "2 slices"], [4, 8, "4 slices"], [3, 6, "3 slices"]];

  var KG = {
    track: "kg", name: "Scout's Test Trek Jr.", grade: "Kindergarten", level: "Levels 5–6",
    subtests: SUBTESTS, stickers: STICKERS, jokes: JOKES, builder: BUILDER, pizza: PIZZA,
    praise: ["Hoo-ray! You got it!", "Super!", "Great listening!", "Yes! Well done!", "Wise owl!", "You found it!", "Wow, good job!"],
    kind: ["Hmm, not that one. Look again!", "Good try! Listen one more time.", "Almost! Try another one.", "That's okay! Here's the answer."],
    items: [], passages: {},
    addItems: function (list) { KG.items.push.apply(KG.items, list); },
    addPassages: function () {}
  };
  IP.kg = KG;
  // kidbar's 🎒 pocket reads one global list: both tracks' stickers
  root.IP_STICKERS = (root.IP_STICKERS || []).concat(STICKERS);
  if (typeof module !== "undefined" && module.exports) module.exports = KG;
})(typeof window !== "undefined" ? window : this);
