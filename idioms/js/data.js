/* ============================================================
   Captain Coral's Idiom Island: islands (G3 figurative language)
   ------------------------------------------------------------
   CCSS L.3.5a: tell the literal meaning of words and phrases from
   their nonliteral one. Four kinds of phrase:
     idiom     a saying that doesn't mean its words (raining cats and dogs)
     simile    compares with LIKE or AS (as busy as a bee)
     metaphor  says one thing IS another (the classroom was a zoo)
     hyper     a super exaggeration (I could eat a horse)

   Phrase: P(text, lit, says, mean, meanE, sentence, situation, no)
     text      the phrase; "|" marks its ending, the piece the
               "finish" and "match" games hide or split off
     lit, says the SILLY picture: what the words say
     mean, meanE  what it REALLY means
     sentence  the phrase in use (holds the phrase, without the "|")
     situation a story moment the phrase fits (the "use it" game)
     no        2 wrong endings for "finish"
   Island: id i1…i10, type, title, emoji, sticker, intro, trick,
           joke, phrases, quiz. Quiz kinds: real, finish, use,
           match, kind (which type is it?)
   Checked by test/idioms.js.
   ============================================================ */
(function (root) {
  "use strict";
  function P(text, lit, says, mean, meanE, sent, sit, no) { return { text: text, lit: lit, says: says, mean: mean, meanE: meanE, sent: sent, sit: sit, no: no }; }

  var ISLANDS = [
    { id: "i1", type: "idiom", title: "Animal Idioms", emoji: "🐱", sticker: { emoji: "🦀", name: "Captain Coral" },
      intro: "Ahoy! An idiom is a saying that doesn't mean what its words say. If you picture the words, you get something SILLY! Let's sail to Animal Island!",
      trick: "If a sentence makes a silly picture in your head, like cats falling from the sky, it's probably an idiom. Look for what it REALLY means!",
      joke: { q: "Why did the cat sit on the computer?", a: "To keep an eye on the mouse! 🐭" },
      phrases: [
        P("raining cats and | dogs", "🐱🐶🌧️", "cats and dogs falling out of the sky", "raining very, very hard", "⛈️",
          "Grab an umbrella, it's raining cats and dogs!", "The rain poured down so hard that the streets turned into rivers.", ["frogs", "hats"]),
        P("let the cat out of the | bag", "🐈👜", "a cat jumping out of a shopping bag", "told a secret by accident", "🤭",
          "Leo let the cat out of the bag about Mom's surprise party.", "Ava accidentally told her sister about the secret birthday present.", ["box", "house"]),
        P("butterflies in my | stomach", "🦋🦋😮", "real butterflies fluttering inside your tummy", "a nervous, jumpy feeling", "😬",
          "I had butterflies in my stomach before the spelling bee.", "Sam's tummy felt fluttery and nervous right before his piano recital.", ["pocket", "shoes"]),
        P("the early bird catches the | worm", "🐦🪱⏰", "a bird with an alarm clock grabbing a worm", "people who start early get the best chances", "🌅",
          "Let's get to the book sale at eight, the early bird catches the worm!", "Kai got to the library first and got the newest dragon book.", ["fish", "bus"]),
        P("hold your | horses", "🙌🐴🐴", "holding on tight to two horses", "wait, slow down", "✋",
          "Hold your horses! We can't open presents until Grandma gets here.", "Max wanted to run outside, but Dad told him to wait a minute first.", ["hamsters", "hats"]),
        P("a little bird | told me", "🐦💬", "a tiny bird whispering in your ear", "someone told me, but I won't say who", "🤐",
          "A little bird told me that you got an A on your test!", "Grandma knew all about the good news, but she wouldn't say who told her.", ["ate my lunch", "flew away"])],
      quiz: ["real", "finish", "use", "match", "real", "use"] },

    { id: "i2", type: "idiom", title: "Body Idioms", emoji: "👂", sticker: { emoji: "🐚", name: "Listening Shell" },
      intro: "Next stop: Body Island! These idioms use ears, eyes, legs and feet, but never the way you think!",
      trick: "'Break a leg' is NOT mean! Actors say it to wish good luck. Idioms can mean something very different from their words.",
      joke: { q: "Why did the skeleton stay home from the party?", a: "He had no BODY to go with! 💀" },
      phrases: [
        P("I'm all | ears", "👂👂👂", "a person made only of ears", "I'm listening carefully", "🎧",
          "Tell me all about your trip, I'm all ears!", "Nora put down her book and listened closely to her friend's story.", ["eyes", "toes"]),
        P("break a | leg", "🦵💥", "actually breaking your leg (ouch!)", "good luck (said before a show)", "🍀",
          "Break a leg in the school play tonight!", "Before Tia went on stage, her friend wished her good luck.", ["plate", "pencil"]),
        P("get cold | feet", "🦶🧊", "your feet turning into ice cubes", "feel too scared to do something you planned", "😰",
          "Jake got cold feet and didn't jump off the high dive.", "Lily planned to sing in the talent show, but at the last minute she was too scared.", ["hands", "soup"]),
        P("keep an | eye on", "👁️🍼", "putting your eyeball on top of something", "watch something carefully", "👀",
          "Please keep an eye on your little brother at the park.", "Mom asked Ben to watch the cookies in the oven so they wouldn't burn.", ["ear on", "elbow on"]),
        P("pulling my | leg", "🦵🤲", "someone tugging on your leg", "joking or teasing you", "😜",
          "You saw a purple elephant? You're pulling my leg!", "Uncle Ray said he once ate a hundred pancakes, but he was only joking.", ["hair", "sock"]),
        P("see eye to | eye", "👁️👁️", "two people pressing their eyeballs together", "agree with each other", "🤝",
          "My sister and I don't always see eye to eye about which show to watch.", "Ted and Rosa finally agreed on which game to play.", ["nose", "ear"])],
      quiz: ["real", "use", "finish", "match", "use", "real"] },

    { id: "i3", type: "idiom", title: "Food Idioms", emoji: "🍰", sticker: { emoji: "🥥", name: "Coconut" },
      intro: "Yum, Food Island! Don't eat these idioms, just figure out what they mean!",
      trick: "Ask: would this really happen? Beans spilling everywhere just from telling a secret? No way! So it's an idiom.",
      joke: { q: "What did the bread say to the butter?", a: "You're on a roll! 🥖" },
      phrases: [
        P("a piece of | cake", "🍰", "an actual slice of birthday cake", "very easy", "👍",
          "The spelling test was a piece of cake!", "Jen finished the puzzle in one minute because it was so easy.", ["pizza", "toast"]),
        P("spill the | beans", "🫘💦", "dumping a can of beans all over the floor", "tell a secret", "🗣️",
          "Come on, spill the beans! What did you get for your birthday?", "Owen finally told everyone the secret about the class trip.", ["milk", "rice"]),
        P("couch | potato", "🛋️🥔", "a potato sitting on the couch", "someone who sits and watches TV a lot", "📺",
          "Don't be a couch potato, let's go play outside!", "All weekend, Zack lay on the sofa watching cartoons.", ["tomato", "carrot"]),
        P("the apple of my | eye", "🍎👁️", "an apple stuck in your eye", "someone you love very much", "💖",
          "Grandpa says I'm the apple of his eye.", "Grandma smiled every time she saw her new baby granddaughter.", ["pie", "nose"]),
        P("in a | pickle", "🥒🧍", "standing inside a giant pickle", "stuck in a tricky problem", "😵",
          "I'm in a pickle, I forgot my lunch AND my homework!", "Marco locked his keys inside the house and didn't know what to do.", ["sandwich", "jar"]),
        P("don't cry over spilled | milk", "🥛😭", "crying at a puddle of milk", "don't stay upset about small things you can't change", "🤷",
          "You lost the game, but don't cry over spilled milk. We'll play again!", "Eva's sandcastle got washed away, and her dad told her not to stay sad about it.", ["juice", "water"])],
      quiz: ["real", "finish", "use", "real", "match", "use"] },

    { id: "i4", type: "idiom", title: "Weather and Feelings", emoji: "⛈️", sticker: { emoji: "🌈", name: "Island Rainbow" },
      intro: "Storm Island! These idioms use clouds, moons and sunshine to talk about feelings and time.",
      trick: "Feelings idioms paint a picture: on cloud nine is floating-happy, under the weather is sick-gray. Picture it, then find the feeling!",
      joke: { q: "What does a cloud wear under its raincoat?", a: "Thunderwear! ⛈️" },
      phrases: [
        P("under the | weather", "🧍⛈️", "standing under a rain cloud", "feeling sick", "🤒",
          "I'm feeling under the weather, so I'm staying home today.", "Ali had a sore throat and a stuffy nose.", ["table", "bed"]),
        P("once in a blue | moon", "🌕💙", "a moon that turned bright blue", "very, very rarely", "🔹",
          "We only eat at that fancy restaurant once in a blue moon.", "It hardly ever snows in our town, maybe once every ten years.", ["sun", "cow"]),
        P("on cloud | nine", "☁️9️⃣", "sitting on a cloud with a 9 painted on it", "super, super happy", "🤩",
          "When she got a puppy, Ella was on cloud nine.", "Ravi got the main part in the play and couldn't stop smiling.", ["seven", "ten"]),
        P("steal the | show", "🦹🎭", "a robber carrying away a whole theater", "be the best part that everyone notices", "🌟",
          "Our dog stole the show at the town parade.", "At the talent show, Mo's funny dance got the most cheers of all.", ["cake", "bike"]),
        P("take a rain | check", "🌧️✔️", "a check mark made of raindrops", "do it another time", "📅",
          "I can't come to your party today. Can I take a rain check?", "Kim couldn't go to the movies today, so she asked to go next week instead.", ["cloud", "umbrella"]),
        P("a ray of | sunshine", "☀️🧒", "a kid glowing like the sun", "someone who makes others happy", "😊",
          "My baby sister is a ray of sunshine.", "Whenever Joy walks into the room, everyone starts to smile.", ["rain", "thunder"])],
      quiz: ["real", "use", "finish", "match", "use", "real"] },

    { id: "i5", type: "idiom", title: "Everyday Idioms", emoji: "🧩", sticker: { emoji: "🔔", name: "Ship's Bell" },
      intro: "Everyday Island! You'll hear these idioms at home and at school all the time.",
      trick: "When a grown-up says something that sounds silly, ask: what do they REALLY mean? Use the clues around it!",
      joke: { q: "Why did the student bring a ladder to class?", a: "To hit the books on the top shelf! 📚" },
      phrases: [
        P("hit the | hay", "👊🌾", "punching a pile of hay", "go to bed", "🛏️",
          "It's late, time to hit the hay.", "After the long car trip, everyone yawned and went to sleep.", ["barn", "hose"]),
        P("hit the | books", "👊📚", "punching a stack of books", "study hard", "✏️",
          "I have a test tomorrow, so I need to hit the books.", "Jada spent the whole evening studying her spelling words.", ["toys", "lamp"]),
        P("in hot | water", "♨️🛁", "sitting in a pot of hot water", "in trouble", "😬",
          "Leo was in hot water for drawing on the wall.", "Mia forgot to feed the fish, and now her mom is upset with her.", ["soup", "lava"]),
        P("the ball is in your | court", "🎾🏟️", "a tennis ball sitting on your court", "it's your turn to decide", "🫵",
          "I said I'm sorry, so now the ball is in your court.", "Dad gave Sam two choices for dinner and waited for him to pick one.", ["room", "pocket"]),
        P("rings a | bell", "🔔", "a bell ringing all by itself", "sounds familiar", "🤔",
          "Her name rings a bell, but I can't remember where I met her.", "The song sounded familiar to Liam, but he couldn't remember where he'd heard it.", ["phone", "horn"]),
        P("out of the | blue", "🟦💨", "something jumping out of a can of blue paint", "suddenly, as a surprise", "😮",
          "Out of the blue, my cousin called to say hello.", "Without any warning, a puppy ran right into our classroom.", ["red", "box"])],
      quiz: ["real", "finish", "use", "match", "real", "use"] },

    { id: "i6", type: "simile", title: "Similes with LIKE", emoji: "🔍", sticker: { emoji: "🪵", name: "Sleepy Log" },
      intro: "Simile Island! A simile compares two things using the word LIKE or AS. It helps you picture things!",
      trick: "Spot the LIKE! 'Runs like the wind' compares a runner to the wind. Similes always say LIKE or AS.",
      joke: { q: "Why is the ocean so friendly?", a: "It waves like a best friend! 🌊👋" },
      phrases: [
        P("sleeps like a | log", "🪵😴", "a person turning into a wooden log", "sleeps very deeply", "😴",
          "After swimming all day, I slept like a log.", "Jonah was so tired that he didn't wake up even when the dog barked.", ["bat", "clock"]),
        P("runs like the | wind", "🏃💨", "a runner made out of wind", "runs very fast", "⚡",
          "Ella runs like the wind in every race.", "Pedro zoomed past everyone in the race.", ["water", "turtle"]),
        P("fits like a | glove", "🧤", "your shirt turning into a glove", "fits perfectly", "👌",
          "My new sneakers fit like a glove.", "Sophie's costume was the perfect size, not too big and not too small.", ["spoon", "rock"]),
        P("eats like a | bird", "🐦🍽️", "a person pecking crumbs with a beak", "eats very little", "🤏",
          "My little sister eats like a bird, just two bites!", "Ana only nibbled a few crumbs of her sandwich.", ["lion", "truck"]),
        P("cried like a | baby", "😭👶", "a grown-up turning into a baby", "cried a lot", "💧",
          "When the movie ended, Dad cried like a baby.", "Rob couldn't stop crying after his ice cream fell on the ground.", ["cloud", "dog"]),
        P("shines like a | diamond", "💎✨", "a window turning into a diamond", "very bright and sparkly", "✨",
          "The clean window shines like a diamond.", "After Mom polished it, the trophy sparkled brightly in the sun.", ["shoe", "sock"])],
      quiz: ["real", "match", "finish", "kind", "use", "match"] },

    { id: "i7", type: "simile", title: "Similes with AS", emoji: "🐝", sticker: { emoji: "🐢", name: "Sea Turtle" },
      intro: "More similes! These use AS: as busy as a bee, as slow as a snail. Picture them!",
      trick: "AS ___ AS a ___: the animal or thing shows the strength. A bee is SUPER busy, so 'as busy as a bee' means really busy!",
      joke: { q: "What do you call a sleeping bull?", a: "A bulldozer! 🐂💤" },
      phrases: [
        P("as busy as a | bee", "🐝", "a person with wings, buzzing around", "very busy", "🏃‍♀️",
          "Mom is as busy as a bee before a party.", "Lin cleaned, cooked and wrapped presents all morning without stopping.", ["sloth", "rock"]),
        P("as slow as a | snail", "🐌", "a person with a shell on their back", "very slow", "🐢",
          "The traffic was as slow as a snail.", "The line at the store hardly moved at all.", ["rocket", "cheetah"]),
        P("as brave as a | lion", "🦁", "a kid with a lion's mane", "very brave", "💪",
          "Maya was as brave as a lion at the dentist.", "Theo didn't cry at all when he got his shot.", ["mouse", "noodle"]),
        P("as quiet as a | mouse", "🐭", "a person shrinking into a mouse", "very quiet", "🤫",
          "I was as quiet as a mouse so I wouldn't wake the baby.", "Ivy tiptoed past her sleeping dad without making a sound.", ["drum", "rooster"]),
        P("as light as a | feather", "🪶", "a backpack made of feathers", "very light, not heavy at all", "🎈",
          "The kitten was as light as a feather in my hands.", "The empty box was so easy to lift that Ben used one finger.", ["brick", "whale"]),
        P("as cold as | ice", "🧊", "your hands turning into ice cubes", "very cold", "🥶",
          "My hands were as cold as ice after building the snowman.", "Gus came inside from the snow, shivering, with freezing fingers.", ["soup", "toast"])],
      quiz: ["real", "match", "kind", "finish", "use", "match"] },

    { id: "i8", type: "metaphor", title: "Metaphors", emoji: "🎭", sticker: { emoji: "🏝️", name: "Treasure Island" },
      intro: "Metaphor Island! A metaphor says one thing IS another thing, with no like or as. 'The classroom was a zoo!'",
      trick: "Simile: like or as. Metaphor: IS or WAS. 'My room is a pigsty' doesn't mean pigs live there. It means it's super messy!",
      joke: { q: "Why was the pirate's room a pigsty?", a: "He never swabbed the deck! 🏴‍☠️" },
      phrases: [
        P("This room is a | pigsty", "🐷🛏️", "pigs living in your bedroom", "this room is very messy", "🧦",
          "Mom peeked in and said, \"This room is a pigsty! Please clean it up.\"", "Toys, socks and books were all over Kevin's floor.", ["castle", "library"]),
        P("The classroom was a | zoo", "🦁🏫", "wild animals sitting at the desks", "the classroom was loud and wild", "📢",
          "When the teacher stepped out, the classroom was a zoo.", "Kids were yelling, jumping and running all around the room.", ["library", "cloud"]),
        P("Grandpa is a walking | dictionary", "📖🚶", "a book with legs walking around", "Grandpa knows lots of words and facts", "🧠",
          "Ask Grandpa what it means. Grandpa is a walking dictionary!", "Uncle Joe knows the answer to almost every question you ask.", ["sandwich", "umbrella"]),
        P("My brother is a night | owl", "🦉🌙", "your brother growing feathers and hooting", "my brother likes to stay up late", "🌃",
          "My brother is a night owl, he reads until midnight.", "Dana loves staying awake late into the night.", ["lion", "fish"]),
        P("The snow was a white | blanket", "❄️🛏️", "a giant bed blanket on the ground", "snow covered everything", "🏘️",
          "In the morning, the snow was a white blanket over the whole town.", "After the storm, snow covered every roof, car and tree.", ["pancake", "tiger"]),
        P("Her heart is | gold", "💛🪙", "a heart made of shiny gold coins", "she is very kind and caring", "🤗",
          "Our neighbor helps everyone. Her heart is gold.", "Mrs. Diaz always shares her food and helps people who need it.", ["glass", "cheese"])],
      quiz: ["real", "kind", "use", "match", "kind", "finish"] },

    { id: "i9", type: "hyper", title: "Super Exaggerations", emoji: "🤯", sticker: { emoji: "🐴", name: "Hungry Horse" },
      intro: "Whoa, Tall-Tale Island! An exaggeration makes something sound WAY bigger than it is, just for fun. It's called hyperbole!",
      trick: "Could it REALLY happen? Eating a whole horse? Telling someone a million times? No! It's an exaggeration to show how much.",
      joke: { q: "How many times have I told you to stop exaggerating?", a: "About a BILLION times! 😂" },
      phrases: [
        P("I'm so hungry I could eat a | horse", "🐴🍽️", "eating a whole horse for lunch", "I'm very, very hungry", "😋",
          "After soccer practice, I'm so hungry I could eat a horse!", "Rafi skipped lunch and his tummy was growling loudly.", ["grape", "crumb"]),
        P("I've told you a million | times", "🔁💬", "saying the same thing one million times", "I've told you many, many times", "🗣️",
          "I've told you a million times to tie your shoes!", "Mom had reminded Zoe about her coat over and over again.", ["minutes", "dogs"]),
        P("This backpack weighs a | ton", "🎒🏋️", "a backpack as heavy as a car", "this backpack is very heavy", "😩",
          "With all these books, this backpack weighs a ton!", "Kayla could barely lift her bag full of library books.", ["feather", "pebble"]),
        P("I waited | forever", "⏳🧓", "waiting until you're 100 years old", "I waited a very long time", "🥱",
          "I waited forever for my turn on the slide.", "The line for the roller coaster took a really, really long time.", ["a second", "quickly"]),
        P("The line was a mile | long", "🧍🧍🧍🧍", "a line of people stretching across the whole city", "the line was very long", "📏",
          "The line was a mile long at the ice cream truck.", "So many people were waiting that the line went around the corner.", ["wide", "short"]),
        P("I'm so tired I could sleep for a | year", "😴📅", "sleeping for 365 days in a row", "I'm very tired", "🥱",
          "After the field trip, I'm so tired I could sleep for a year.", "Noah yawned and his eyes kept closing after the long day.", ["minute", "snack"])],
      quiz: ["real", "kind", "use", "finish", "match", "kind"] },

    { id: "i10", type: "master", title: "Idiom Island Master Challenge", emoji: "🏆", sticker: { emoji: "💰", name: "Pirate Treasure" }, master: true,
      intro: "The treasure hunt! Idioms, similes, metaphors and exaggerations from every island. Find them all to win the treasure!",
      trick: "Silly picture? Look for the real meaning. LIKE or AS? Simile. IS or WAS? Metaphor. WAY too big? Exaggeration!",
      joke: { q: "What's a pirate's favorite letter?", a: "You'd think it's R, but their first love is the C! 🏴‍☠️" },
      phrases: [], quiz: ["real", "kind", "finish", "use", "match", "real", "kind", "use", "finish", "real"] }
  ];

  var TYPES = {
    idiom: { e: "🧩", name: "Idiom", hint: "a saying that doesn't mean its words" },
    simile: { e: "🔍", name: "Simile", hint: "compares with LIKE or AS" },
    metaphor: { e: "🎭", name: "Metaphor", hint: "says one thing IS another" },
    hyper: { e: "🤯", name: "Exaggeration", hint: "makes it WAY bigger than it is" }
  };

  var PRAISE = ["Shiver me timbers, that's right! 🏴‍☠️", "Treasure found! 💰", "Captain Coral does a sideways dance! 🦀💃", "Ahoy, smarty! ⚓",
    "You sailed right through! ⛵", "Clever crab-tastic thinking! 🦀", "X marks the spot! ❌🗺️", "Splash-tastic! 🌊"];
  var KIND = ["Ooh, nice try! Picture it again.", "Good thinking! Read the clue words.", "Almost! Mistakes help our brains grow. 🌱", "Brave try! Here's the answer:"];

  var data = { islands: ISLANDS, types: TYPES, praise: PRAISE, kind: KIND };
  root.ID_DATA = data;
  root.ID_ISLANDS = ISLANDS;            // kidbar.js reads stickers from here
  if (typeof module !== "undefined" && module.exports) module.exports = data;
})(typeof window !== "undefined" ? window : globalThis);
