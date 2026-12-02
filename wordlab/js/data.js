/* ============================================================
   Pip's Word Builder Lab: experiments (Grade 3 morphology)
   ------------------------------------------------------------
   Grade 3 word parts (CCSS L.3.4b–c, RF.3.3a–b): prefixes,
   suffixes, root words, then a few "super roots" from Greek and
   Latin. Lessons go from easy to grade level, and the last one is
   the Master Challenge.

   Word: W(parts, word, emoji, meaning, sentence, tip?)
     parts    "un-|happy": a part ending in "-" is a prefix, a part
              starting with "-" is a suffix, anything else is a root
     word     the finished word. Pieces + spelling rule = word
              (sun + -y → sunny). When the plain join differs, `tip`
              names the spelling rule
     sentence holds the exact word (the blank game hides it)
   Family: F(root, {affix: realWord}, [affixes that make no real word])
     for the "one root, many words" game
   Lesson: id l1…l11, title, emoji, sticker {emoji,name}, intro,
     parts (the affixes it teaches), trick, joke {q,a}, words,
     quiz (question kinds), master: true on the last one
   Quiz kinds: build, split, meaning, affix, blank, family
   Checked by test/wordlab.js.
   ============================================================ */
(function (root) {
  "use strict";
  function W(parts, word, e, mean, sent, tip) { return { p: parts.split("|"), w: word, e: e, mean: mean, sent: sent, tip: tip || "" }; }
  function F(root, real, fake) { return { root: root, real: real, fake: fake }; }

  // what each part means (the lab's "label maker")
  var MORPH = {
    "un-": "not, or undo", "re-": "again", "pre-": "before", "dis-": "not, the opposite of", "mis-": "wrongly", "non-": "not",
    "-ful": "full of", "-less": "without", "-er": "a person who", "-or": "a person who", "-ly": "in a … way", "-y": "full of, or having",
    "-able": "can be done", "-ness": "being, the feeling of",
    "tele-": "far away", "auto-": "self", "photo-": "light", "trans-": "across", "ex-": "out",
    "phone": "sound", "vision": "seeing", "graph": "write or draw", "port": "carry"
  };

  var LESSONS = [
    { id: "l1", title: "un- Means NOT", emoji: "🙅", sticker: { emoji: "🔓", name: "Unlock Key" }, parts: ["un-"],
      intro: "Welcome to my lab! Our first block is un-. Snap it on the front of a word and it means NOT!",
      trick: "un- is a little NO sign. Unhappy? NOT happy. Unsafe? NOT safe. It can also mean undo: unlock, unpack.",
      joke: { q: "Why was the math book unhappy?", a: "It had too many problems! 📘" },
      words: [W("un-|happy", "unhappy", "😢", "not happy", "Max was unhappy when the rain ruined his picnic."),
              W("un-|kind", "unkind", "😠", "not kind", "It is unkind to laugh when someone falls down."),
              W("un-|fair", "unfair", "⚖️", "not fair", "It felt unfair that only one team got snacks."),
              W("un-|safe", "unsafe", "⚠️", "not safe", "Climbing on the roof is unsafe."),
              W("un-|lock", "unlock", "🔓", "to open the lock (undo it)", "Use the key to unlock the front door."),
              W("un-|pack", "unpack", "🧳", "to take things out of a bag or box", "We unpack our suitcases after the trip.")],
      quiz: ["build", "meaning", "split", "affix", "blank", "build"] },

    { id: "l2", title: "re- Means AGAIN", emoji: "🔁", sticker: { emoji: "♻️", name: "Do-Over Arrows" }, parts: ["re-"],
      intro: "New block: re-. It means AGAIN. Let's do it again and again!",
      trick: "re- is a rewind button. Reread? Read it again. Refill? Fill it again.",
      joke: { q: "Why did the teacher tell the joke twice?", a: "So the class could re-laugh! 😂" },
      words: [W("re-|do", "redo", "🔄", "to do again", "I had to redo my drawing after the juice spilled."),
              W("re-|read", "reread", "📖", "to read again", "Reread the story to find the answer."),
              W("re-|build", "rebuild", "🏗️", "to build again", "The beavers rebuild their dam after the storm."),
              W("re-|fill", "refill", "🥤", "to fill again", "Can you refill my water bottle, please?"),
              W("re-|tell", "retell", "🗣️", "to tell again in your own words", "Retell the story to your partner."),
              W("re-|play", "replay", "▶️", "to play again", "Let's replay the video to see the goal.")],
      quiz: ["build", "split", "meaning", "blank", "affix", "build"] },

    { id: "l3", title: "pre- and dis-", emoji: "⏮️", sticker: { emoji: "🔮", name: "Before Crystal" }, parts: ["pre-", "dis-"],
      intro: "Two new blocks! pre- means BEFORE. dis- means NOT, or the opposite.",
      trick: "PREview is a peek BEFORE. DISappear is the opposite of appear: poof, it's gone!",
      joke: { q: "Why did the magician's rabbit disappear?", a: "It was having a bad hare day! 🐇" },
      words: [W("pre-|heat", "preheat", "♨️", "to heat before you start", "Preheat the oven before you bake the cookies."),
              W("pre-|view", "preview", "🎬", "a look at something before it comes", "We watched a preview of the new movie."),
              W("pre-|school", "preschool", "🧸", "the school kids go to before kindergarten", "My little brother goes to preschool."),
              W("dis-|like", "dislike", "👎", "to not like", "I dislike the taste of cold peas."),
              W("dis-|agree", "disagree", "🙅", "to not agree", "It's okay to disagree with a friend politely."),
              W("dis-|appear", "disappear", "🫥", "to go out of sight (the opposite of appear)", "The magician made the coin disappear.")],
      quiz: ["affix", "build", "meaning", "split", "blank", "build"] },

    { id: "l4", title: "mis- and non-", emoji: "🙃", sticker: { emoji: "🧭", name: "Lost Compass" }, parts: ["mis-", "non-"],
      intro: "Oops blocks! mis- means WRONGLY. non- means NOT.",
      trick: "MISspell is spell it the wrong way. NONstop means it does NOT stop!",
      joke: { q: "What did the pencil say to the misspelled word?", a: "Don't worry, I'll erase your mistakes! ✏️" },
      words: [W("mis-|spell", "misspell", "🔤", "to spell the wrong way", "Check your work so you don't misspell any words.", "Keep BOTH s's: mis + spell = misspell."),
              W("mis-|place", "misplace", "🔍", "to put something in the wrong place and lose it", "I always misplace my glasses."),
              W("mis-|behave", "misbehave", "🙈", "to behave badly", "The puppy will misbehave if it gets bored."),
              W("non-|stop", "nonstop", "🚄", "without stopping", "The train went nonstop to the city."),
              W("non-|sense", "nonsense", "🤪", "words or ideas that make no sense", "The silly poem was full of nonsense."),
              W("non-|fiction", "nonfiction", "📚", "books with true facts, not made-up stories", "I read a nonfiction book about sharks.")],
      quiz: ["build", "affix", "split", "meaning", "blank", "build"] },

    { id: "l5", title: "-ful and -less", emoji: "⚗️", sticker: { emoji: "🧪", name: "Bubbling Flask" }, parts: ["-ful", "-less"],
      intro: "Now we snap blocks on the END! -ful means FULL OF. -less means WITHOUT.",
      trick: "-ful is a full cup. -less is an empty cup. Fearful is full of fear. Fearless is without fear!",
      joke: { q: "Why was the broom so helpful?", a: "It swept everyone off their feet! 🧹" },
      words: [W("help|-ful", "helpful", "🤝", "full of help, ready to help", "Sam was helpful and carried the heavy box."),
              W("care|-ful", "careful", "🥚", "full of care, paying attention", "Be careful with the glass bowl."),
              W("color|-ful", "colorful", "🌈", "full of colors", "The parrot has colorful feathers."),
              W("care|-less", "careless", "💥", "without care, not paying attention", "A careless kick sent the ball into the pond."),
              W("fear|-less", "fearless", "🦁", "without fear, very brave", "The fearless climber reached the top."),
              W("harm|-less", "harmless", "🐛", "without harm, not able to hurt you", "Don't worry, that little spider is harmless.")],
      quiz: ["build", "split", "family", "meaning", "blank", "affix", "build"] },

    { id: "l6", title: "-er and -or People", emoji: "🧑‍🎨", sticker: { emoji: "👩‍🔬", name: "Lab Scientist" }, parts: ["-er", "-or"],
      intro: "These end blocks make PEOPLE! -er and -or mean A PERSON WHO.",
      trick: "Teach + er = teacher, a person who teaches. Act + or = actor, a person who acts.",
      joke: { q: "Why did the farmer win an award?", a: "He was outstanding in his field! 🌾" },
      words: [W("teach|-er", "teacher", "👩‍🏫", "a person who teaches", "Our teacher reads us a story every day."),
              W("paint|-er", "painter", "🎨", "a person who paints", "The painter mixed blue and yellow to make green."),
              W("farm|-er", "farmer", "🧑‍🌾", "a person who works on a farm", "The farmer feeds the pigs every morning."),
              W("sing|-er", "singer", "🎤", "a person who sings", "The singer held the high note for a long time."),
              W("act|-or", "actor", "🎭", "a person who acts in plays or movies", "The actor wore a funny wig on stage."),
              W("visit|-or", "visitor", "🚪", "a person who visits", "We had a visitor from Grandma's town.")],
      quiz: ["build", "meaning", "split", "family", "blank", "affix", "build"] },

    { id: "l7", title: "-ly and -y", emoji: "🌦️", sticker: { emoji: "☀️", name: "Sunny Sun" }, parts: ["-ly", "-y"],
      intro: "-ly tells HOW something is done. -y means FULL OF or HAVING. Watch out for a sneaky spelling trick!",
      trick: "Quick + ly = quickly, done in a quick way. Rain + y = rainy, full of rain. Short words like sun DOUBLE the last letter: sunny!",
      joke: { q: "What did the snowman say to the sun?", a: "You're making me feel a little runny! ⛄" },
      words: [W("quick|-ly", "quickly", "🐇", "in a quick way", "The rabbit hopped quickly into its hole."),
              W("slow|-ly", "slowly", "🐢", "in a slow way", "The turtle walked slowly to the pond."),
              W("loud|-ly", "loudly", "📢", "in a loud way", "The baby cried loudly in the night."),
              W("rain|-y", "rainy", "🌧️", "full of rain", "We played board games on the rainy day."),
              W("wind|-y", "windy", "🌬️", "having lots of wind", "It was so windy that my kite flew high."),
              W("sun|-y", "sunny", "☀️", "full of sunshine", "Let's go to the beach on a sunny day.", "Short word, short vowel: double the n! sun + n + y = sunny.")],
      quiz: ["build", "split", "meaning", "blank", "affix", "family", "build"] },

    { id: "l8", title: "-able and -ness", emoji: "🧫", sticker: { emoji: "🧼", name: "Washable Soap" }, parts: ["-able", "-ness"],
      intro: "-able means CAN BE. -ness turns a describing word into a thing, the feeling of being.",
      trick: "Washable? It CAN BE washed. Kindness? The thing of BEING kind. Happy changes y to i: happiness!",
      joke: { q: "Why is the ocean full of kindness?", a: "Because it always waves! 🌊" },
      words: [W("wash|-able", "washable", "🧺", "can be washed", "These markers are washable, so the stains come out."),
              W("break|-able", "breakable", "🍶", "can be broken", "Pack the breakable plates in soft paper."),
              W("read|-able", "readable", "👓", "can be read easily", "Write neatly so your letter is readable."),
              W("kind|-ness", "kindness", "💝", "being kind", "Thank you for your kindness when I was sick."),
              W("dark|-ness", "darkness", "🌑", "being dark", "The owl hunts in the darkness of the night."),
              W("happy|-ness", "happiness", "😊", "the feeling of being happy", "The new puppy filled our home with happiness.", "y changes to i before -ness: happy → happi + ness = happiness.")],
      quiz: ["build", "meaning", "family", "split", "blank", "affix", "build"] },

    { id: "l9", title: "Double Builders", emoji: "🧱", sticker: { emoji: "🏗️", name: "Super Crane" }, parts: ["un-", "-ful", "-able", "-ly", "-less"],
      intro: "Big experiment! Now we snap blocks on BOTH ends. Find the root in the middle first!",
      trick: "Peel it like a banana: take off the front block, take off the end block, and the root is left in the middle.",
      joke: { q: "Why was the building so smart?", a: "It had lots of stories! 🏢" },
      words: [W("un-|help|-ful", "unhelpful", "🙄", "not helpful", "Shrugging is an unhelpful answer."),
              W("un-|break|-able", "unbreakable", "💎", "not able to be broken", "This plastic cup is unbreakable."),
              W("care|-ful|-ly", "carefully", "🖐️", "in a careful way", "Carry the fishbowl carefully."),
              W("hope|-less|-ly", "hopelessly", "🧶", "in a way without hope", "The kitten got hopelessly tangled in the yarn."),
              W("un-|friend|-ly", "unfriendly", "😾", "not friendly", "The unfriendly cat hissed at us."),
              W("un-|comfort|-able", "uncomfortable", "🪨", "not comfortable", "The rocky ground was uncomfortable to sleep on.")],
      quiz: ["build", "split", "family", "meaning", "build", "blank", "affix"] },

    { id: "l10", title: "Super Roots", emoji: "🛰️", sticker: { emoji: "📡", name: "Satellite Dish" }, parts: ["tele-", "auto-", "photo-", "trans-", "ex-"],
      intro: "Secret lab! Long ago, people in Greece and Rome made word parts we still use. Let's crack the code!",
      trick: "tele = far, phone = sound: a telephone sends sound far away! graph = write, auto = self: an autograph is writing your own name.",
      joke: { q: "Why did the photograph go to jail?", a: "It was framed! 🖼️" },
      words: [W("tele-|phone", "telephone", "☎️", "a machine that sends sound far away", "Grandpa still has an old telephone with a cord."),
              W("tele-|vision", "television", "📺", "a machine that shows pictures from far away", "We watched the game on television."),
              W("auto-|graph", "autograph", "✍️", "a person's own name, written by themselves", "The soccer star signed my autograph book."),
              W("photo-|graph", "photograph", "📷", "a picture made with light", "Mom took a photograph of the rainbow."),
              W("trans-|port", "transport", "🚚", "to carry across from one place to another", "Trucks transport food to the stores."),
              W("ex-|port", "export", "🚢", "to carry goods out to another country", "Farmers export oranges to other countries.")],
      quiz: ["affix", "build", "meaning", "split", "blank", "build"] },

    { id: "l11", title: "Word Builder Master Challenge", emoji: "🏆", sticker: { emoji: "🥇", name: "Golden Beaker" }, master: true, parts: [],
      intro: "The big test! Words from every experiment. Show me you're a Master Word Builder!",
      trick: "Find the root, peel off the blocks, then add up the meanings: front block + root + end block.",
      joke: { q: "What did the scientist say when she found two helium atoms?", a: "HeHe! 🎈" },
      words: [], quiz: ["build", "split", "family", "meaning", "affix", "build", "blank", "family", "split", "build"] }
  ];

  // one root, many words: real ones get built, the fakes are "lab mistakes"
  var FAMILIES = [
    F("help", { "-ful": "helpful", "-less": "helpless", "-er": "helper" }, ["re-", "mis-", "-ly"]),
    F("care", { "-ful": "careful", "-less": "careless" }, ["re-", "-ly", "-ness", "dis-"]),
    F("kind", { "un-": "unkind", "-ness": "kindness", "-ly": "kindly" }, ["re-", "-ful", "dis-"]),
    F("play", { "re-": "replay", "-er": "player", "-ful": "playful" }, ["un-", "-less", "-ness"]),
    F("read", { "re-": "reread", "-er": "reader", "-able": "readable" }, ["-ful", "-ness", "dis-"]),
    F("fear", { "-ful": "fearful", "-less": "fearless" }, ["un-", "re-", "-er", "-able"]),
    F("paint", { "re-": "repaint", "-er": "painter" }, ["-ful", "-less", "un-", "-ness"]),
    F("agree", { "dis-": "disagree", "-able": "agreeable" }, ["un-", "-ful", "-less", "-er"]),
    F("teach", { "-er": "teacher", "re-": "reteach", "-able": "teachable" }, ["-ful", "dis-", "-ness"]),
    F("use", { "-ful": "useful", "-less": "useless", "re-": "reuse", "mis-": "misuse" }, ["-ly", "non-"])
  ];

  var PRAISE = [
    "Snap-tastic! 🧪", "Experiment success! 🎉", "Pip is doing a happy waddle! 🐧💃", "Kaboom! Brain power! 💥",
    "You're a word scientist! 👩‍🔬", "Blocks locked in! 🔒✨", "High flipper! 🐧✋", "Eureka! You got it! 💡",
    "Lab-ulous work! 🔬", "That's the formula! Pip is so proud! 💙"
  ];
  var KIND = [
    "Ooh, nice try! Let's test again.", "Good thinking! Look at the blocks again.", "Almost! Mistakes help our brains grow. 🌱",
    "Brave try! Here's the answer:"
  ];

  var data = { lessons: LESSONS, families: FAMILIES, morph: MORPH, praise: PRAISE, kind: KIND };
  root.WL_DATA = data;
  root.WL_LESSONS = LESSONS;              // kidbar.js reads stickers from here
  if (typeof module !== "undefined" && module.exports) module.exports = data;
})(typeof window !== "undefined" ? window : globalThis);
