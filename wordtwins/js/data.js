/* ============================================================
   Bo & Jo's Word Twins: lessons (Grade 3 word relationships)
   ------------------------------------------------------------
   Three kinds of "twins" (CCSS L.3.2e, L.3.4a, L.3.5):
     sound  sound-alike twins (homophones): their / there / they're
     look   look-alike twins (multiple-meaning words): bat 🦇 / bat 🏏
     shade  word ladders (shades of meaning): cool → warm → hot → boiling

   sound lesson: sets = [H(trick, [T(word, emoji, meaning, [2 sentences])])]
     each sentence holds "___" where the word goes
   look lesson:  words = [M(word, [A, B])], with A/B = Mn(emoji, meaning, [2 sentences])
     here each sentence holds the word itself
   shade lesson: ladders = [S(question, more, [[word, emoji] weak → strong], [best])]
     more = the -er word for "which is MORE?" (hotter)
     best = [sentence with ___, the word that fits best]
   Quiz kinds: sound → pick, spot, match · look → meaning, sort ·
     shade → ladder, best, compare. The master mixes them all.
   Checked by test/wordtwins.js.
   ============================================================ */
(function (root) {
  "use strict";
  function T(w, e, mean, s) { return { w: w, e: e, mean: mean, s: s }; }
  function H(trick, twins) { return { trick: trick, twins: twins }; }
  function Mn(e, mean, s) { return { e: e, mean: mean, s: s }; }
  function M(w, ab) { return { w: w, ab: ab }; }
  function S(q, more, words, best) { return { q: q, more: more, words: words.map(function (x) { return { w: x[0], e: x[1] }; }), best: best.map(function (b) { return { s: b[0], a: b[1] }; }) }; }

  var LESSONS = [
    { id: "t1", type: "sound", title: "There, Their, They're", emoji: "👉", sticker: { emoji: "🐰", name: "Bo Bunny" },
      intro: "Sound-alike twins sound EXACTLY the same, but they are spelled differently and mean different things. Let's meet three tricky triplets!",
      trick: "THERE has HERE inside it: it's a place. THEIR has an I, like a person who owns something. THEY'RE has a squish mark: they are.",
      joke: { q: "Why did the twins bring a ladder to school?", a: "They heard it was high school! 🪜" },
      sets: [H("THERE = a place (it has HERE in it). THEIR = belongs to them. THEY'RE = they are.", [
        T("there", "👉", "in that place", ["Put your shoes over ___ by the door.", "___ is a frog sitting on the log."]),
        T("their", "👨‍👩‍👧", "belongs to them", ["The kids hung ___ coats on the hooks.", "The birds fed ___ babies juicy worms."]),
        T("they're", "👯", "they are", ["___ going to the zoo tomorrow.", "I like the puppies because ___ so silly."])])],
      quiz: ["pick", "pick", "match", "spot", "pick", "spot"] },

    { id: "t2", type: "sound", title: "To, Too, Two", emoji: "✌️", sticker: { emoji: "🐇", name: "Jo Bunny" },
      intro: "Three more sound-alike triplets: to, too and two. They all say the same sound!",
      trick: "TOO has an extra O, so it has MORE than enough Os! TWO has a W, like TWin and TWelve, the number words.",
      joke: { q: "Why did the student eat his homework?", a: "His teacher said it was a piece of cake, and he wanted two! 🍰" },
      sets: [H("TO = toward (to the park) or to do something. TOO = also, or too much. TWO = the number 2.", [
        T("to", "➡️", "toward a place, or part of a doing word (to run)", ["We walked ___ the park after lunch.", "I like ___ draw dragons."]),
        T("too", "➕", "also, or more than enough", ["Can I come ___?", "This soup is ___ hot to eat."]),
        T("two", "✌️", "the number 2", ["I have ___ hands and ten fingers.", "The cat had ___ fluffy kittens."])])],
      quiz: ["pick", "match", "pick", "spot", "pick", "spot"] },

    { id: "t3", type: "sound", title: "Your, You're, Its, It's", emoji: "🫵", sticker: { emoji: "🦔", name: "Squish Mark" },
      intro: "These twins are sneaky! One of each pair has an apostrophe, a little squish mark that squeezes two words together.",
      trick: "Try saying 'you are' or 'it is'. If it makes sense, use the twin with the squish mark: you're, it's!",
      joke: { q: "What did the apostrophe say to the letters?", a: "Don't worry, I've got you squished together! 🤏" },
      sets: [H("YOUR = belongs to you. YOU'RE = you are.", [
        T("your", "🫵", "belongs to you", ["Don't forget ___ lunch box.", "Is this ___ red pencil?"]),
        T("you're", "😀", "you are", ["___ my best friend.", "I think ___ going to win the race."])]),
        H("ITS = belongs to it. IT'S = it is.", [
        T("its", "🐶", "belongs to it", ["The dog wagged ___ tail.", "The tree lost all of ___ leaves."]),
        T("it's", "⏰", "it is", ["___ raining outside.", "I think ___ time for lunch."])])],
      quiz: ["pick", "pick", "match", "spot", "pick", "spot"] },

    { id: "t4", type: "sound", title: "Hear, Here, See, Sea", emoji: "👂", sticker: { emoji: "🐚", name: "Sea Shell" },
      intro: "Four pairs of sound-alike twins! Look at the spelling to find the meaning.",
      trick: "You HEAR with your EAR. The SEA has an A, like A lot of wAter. WRITE has a silent W. KNOW has a silent K, like Knowledge.",
      joke: { q: "What did the ocean say to the sand?", a: "Nothing, it just waved! 🌊" },
      sets: [H("You HEAR with your EAR. HERE is a place.", [
        T("hear", "👂", "to listen with your ears", ["Did you ___ the thunder?", "I can ___ the birds singing."]),
        T("here", "📍", "in this place", ["Come over ___ and sit by me.", "My house is right ___ on this street."])]),
        H("You SEE with your eyes. The SEA is the big salty ocean.", [
        T("see", "👀", "to look with your eyes", ["I can ___ the moon tonight.", "Did you ___ that shooting star?"]),
        T("sea", "🌊", "the big salty ocean", ["We swam in the ___ on our trip.", "A whale jumped out of the ___."])]),
        H("WRITE has a silent W: you write with your Wrist. RIGHT = correct, or not left.", [
        T("write", "✍️", "to put words on paper", ["Please ___ your name at the top.", "I will ___ a letter to Grandma."]),
        T("right", "✅", "correct, or the opposite of left", ["You got the answer ___!", "Turn ___ at the big tree."])]),
        H("KNOW has a silent K, like Knowledge. NO is the opposite of yes.", [
        T("know", "🧠", "to understand or be sure", ["I ___ all my times tables.", "Do you ___ where my hat is?"]),
        T("no", "🙅", "the opposite of yes, or not any", ["There is ___ milk left.", "___, thank you, I'm full."])])],
      quiz: ["pick", "match", "pick", "spot", "pick", "match", "spot"] },

    { id: "t5", type: "sound", title: "Bear, Bare, Flour, Flower", emoji: "🐻", sticker: { emoji: "🌷", name: "Twin Tulip" },
      intro: "Animals, fruit, flowers and knights! Same sounds, very different meanings.",
      trick: "You EAT a pEAr. FLOUR is for baking OUR cake. A KNIGHT has a K for Kingdom. A PAIR is two, like PAIR of AIRplane wings.",
      joke: { q: "What do you call a bear with no teeth?", a: "A gummy bear! 🐻" },
      sets: [H("A BEAR is an animal. BARE means nothing covering it.", [
        T("bear", "🐻", "a big furry animal", ["A brown ___ caught a fish in the river.", "The ___ slept all winter in its den."]),
        T("bare", "🦶", "with nothing covering it", ["I walked on the warm sand with ___ feet.", "The tree branches were ___ in winter."])]),
        H("FLOUR is for baking. A FLOWER grows on a plant.", [
        T("flour", "🌾", "a powder used to bake bread and cakes", ["Mix the ___ with eggs and milk.", "Grandma's apron was covered in white ___."]),
        T("flower", "🌷", "the colorful part of a plant", ["A bee landed on the ___.", "I picked a ___ for my mom."])]),
        H("A KNIGHT wears armor. NIGHT is when it's dark.", [
        T("knight", "🛡️", "a soldier in armor from long ago", ["The ___ rode a white horse to the castle.", "The ___ held up a shiny shield."]),
        T("night", "🌙", "the dark time after the sun sets", ["Owls hunt at ___.", "We saw fireworks last ___."])]),
        H("A PAIR is two things together. A PEAR is a fruit.", [
        T("pair", "🧦", "two things that go together", ["I need a new ___ of socks.", "A ___ of ducks swam across the pond."]),
        T("pear", "🍐", "a sweet green or yellow fruit", ["I ate a juicy ___ for a snack.", "The ripe ___ fell off the tree."])])],
      quiz: ["pick", "match", "spot", "pick", "match", "pick", "spot"] },

    { id: "t6", type: "look", title: "Look-Alike Twins: Bat and Bark", emoji: "🦇", sticker: { emoji: "🦇", name: "Batty Bat" },
      intro: "Look-alike twins are spelled the SAME but have different meanings. The other words in the sentence tell you which twin it is!",
      trick: "Be a word detective: read the words around the twin. Baseball? It's the bat you swing. Cave? It's the bat that flies!",
      joke: { q: "Why did the dog sit next to the tree?", a: "To compare their barks! 🐕🌳" },
      words: [
        M("bat", [Mn("🦇", "a flying animal that comes out at night", ["A bat flew out of the dark cave.", "The bat hung upside down and slept all day."]),
                  Mn("🏏", "a stick for hitting a ball", ["Swing the bat and hit the ball!", "Leo brought his new bat to the baseball game."])]),
        M("bark", [Mn("🐕", "the sound a dog makes", ["My puppy likes to bark at the mail carrier.", "I heard a loud bark next door."]),
                   Mn("🌳", "the rough outside of a tree", ["The bark on the old oak tree is bumpy.", "Beetles hide under the bark of fallen logs."])]),
        M("ring", [Mn("💍", "jewelry you wear on a finger", ["Mom wears a gold ring.", "The ring sparkled on her finger."]),
                   Mn("🔔", "the sound a bell or phone makes", ["Did you hear the phone ring?", "When the bells ring, school is over."])]),
        M("fair", [Mn("⚖️", "treating everyone the same way", ["It's fair to take turns on the swing.", "The game wasn't fair because he peeked."]),
                   Mn("🎡", "a fun event with rides and games", ["We rode the Ferris wheel at the fair.", "Her pig won a blue ribbon at the fair."])]),
        M("light", [Mn("💡", "brightness that helps us see", ["Turn on the light so we can read.", "The light from the moon lit up the path."]),
                    Mn("🪶", "not heavy", ["A feather is very light.", "My backpack is light today with no books in it."])]),
        M("trunk", [Mn("🐘", "an elephant's long nose", ["The elephant sprayed water with its trunk.", "The baby elephant held its mom's tail with its trunk."]),
                    Mn("🚗", "the space in the back of a car", ["Put the suitcases in the trunk.", "Dad keeps an umbrella in the trunk of the car."])])],
      quiz: ["meaning", "sort", "meaning", "meaning", "sort", "meaning"] },

    { id: "t7", type: "look", title: "Look-Alike Twins: Bank and Wave", emoji: "🌊", sticker: { emoji: "🏄", name: "Surfer Jo" },
      intro: "More look-alike twins! Read the clue words around each one.",
      trick: "Ask: which meaning makes sense HERE? Try both. Only one will fit the sentence like a puzzle piece.",
      joke: { q: "Why did the river go to the bank?", a: "To check its current balance! 🏦" },
      words: [
        M("bank", [Mn("🏦", "a place that keeps money safe", ["I put my birthday money in the bank.", "The bank opens at nine o'clock."]),
                   Mn("🏞️", "the land at the side of a river", ["We fished from the river bank.", "A turtle climbed up onto the muddy bank."])]),
        M("match", [Mn("🔥", "a little stick that makes a flame", ["Only a grown-up should strike a match.", "Dad used a match to light the campfire."]),
                    Mn("⚽", "a game between two players or teams", ["Our soccer match starts at noon.", "We won the tennis match!"])]),
        M("park", [Mn("🛝", "an outdoor place to play", ["We played tag at the park.", "The park has a giant slide."]),
                   Mn("🅿️", "to leave a car in a spot", ["Mom had to park the car far away.", "You can't park in front of the fire station."])]),
        M("spring", [Mn("🌸", "the season after winter", ["Flowers bloom in the spring.", "Baby birds hatch in spring."]),
                     Mn("🌀", "a bouncy coil of metal", ["The toy jumps because of a spring inside.", "The old bed had a broken spring."])]),
        M("wave", [Mn("👋", "to move your hand to say hi or bye", ["Wave goodbye to Grandpa!", "I saw my friend wave from the bus."]),
                   Mn("🌊", "a moving hump of water in the ocean", ["A big wave knocked down my sandcastle.", "The surfer rode the wave to the beach."])]),
        M("saw", [Mn("👀", "looked at something (in the past)", ["I saw a rainbow yesterday.", "We saw a deer in the woods."]),
                  Mn("🪚", "a tool for cutting wood", ["Dad used a saw to cut the board.", "The saw has sharp, pointy teeth."])])],
      quiz: ["meaning", "sort", "meaning", "sort", "meaning", "meaning"] },

    { id: "t8", type: "look", title: "Look-Alike Twins: Fall and Watch", emoji: "🍂", sticker: { emoji: "⌚", name: "Tick-Tock Watch" },
      intro: "Grade 3 detective level! These twins are extra tricky. Read every clue.",
      trick: "Some twins are a THING in one sentence and an ACTION in another: a watch on your wrist, or watch a movie!",
      joke: { q: "Why did the leaf go to the doctor?", a: "It was feeling a little green! 🍃" },
      words: [
        M("fall", [Mn("🍂", "the season when leaves drop", ["Leaves turn orange in the fall.", "School starts again in the fall."]),
                   Mn("🤕", "to drop down to the ground", ["Be careful not to fall off the wall.", "Apples fall from the tree when they're ripe."])]),
        M("letter", [Mn("🔤", "one of the ABCs", ["A is the first letter of the alphabet.", "My name starts with the letter M."]),
                     Mn("✉️", "a written message you send", ["I wrote a letter to my pen pal.", "A letter came in the mailbox today."])]),
        M("watch", [Mn("⌚", "a small clock you wear on your wrist", ["My watch says it's three o'clock.", "Grandpa gave me a watch for my birthday."]),
                    Mn("📺", "to look at something for a while", ["Let's watch the parade from the steps.", "We watch the birds at the feeder."])]),
        M("kind", [Mn("😊", "nice and caring", ["It was kind of you to help me.", "Our kind neighbor shoveled our sidewalk."]),
                   Mn("🗂️", "a type or sort", ["What kind of ice cream do you like?", "A beagle is a kind of dog."])]),
        M("rock", [Mn("🪨", "a hard piece of stone", ["I found a smooth rock at the beach.", "The lizard sat on a warm rock."]),
                   Mn("🍼", "to move gently back and forth", ["Dad will rock the baby to sleep.", "The little boat began to rock on the waves."])]),
        M("palm", [Mn("✋", "the inside of your hand", ["I caught a snowflake on my palm.", "The ladybug walked across my palm."]),
                   Mn("🌴", "a tall tree with big leaves at the top", ["Coconuts grow on a palm tree.", "We sat in the shade of a palm."])])],
      quiz: ["meaning", "sort", "meaning", "sort", "meaning", "meaning"] },

    { id: "t9", type: "shade", title: "Word Ladders: Hot, Big, Fast", emoji: "🌡️", sticker: { emoji: "🌡️", name: "Thermometer" },
      intro: "Some words are cousins: they mean almost the same thing, but some are stronger! Let's climb word ladders from small to BIG.",
      trick: "Think of a thermometer. Warm is a little hot. Boiling is SUPER hot! Pick the word that is just the right strength.",
      joke: { q: "What did the thermometer say to the other thermometer?", a: "You make my temperature rise! 🌡️" },
      ladders: [
        S("How hot?", "hotter", [["cool", "🌬️"], ["warm", "☀️"], ["hot", "🥵"], ["boiling", "♨️"]],
          [["The water was so ___ that bubbles jumped out of the pot.", "boiling"], ["A ___ blanket feels cozy on a chilly night.", "warm"]]),
        S("How big?", "bigger", [["tiny", "🐜"], ["small", "🐭"], ["big", "🐕"], ["enormous", "🐘"]],
          [["The ___ ant carried a crumb much bigger than itself.", "tiny"], ["The whale was ___, longer than a school bus!", "enormous"]]),
        S("How fast?", "faster", [["crawl", "🐢"], ["walk", "🚶"], ["jog", "🏃"], ["sprint", "⚡"]],
          [["The baby can only ___ on her hands and knees.", "crawl"], ["At the end of the race, I had to ___ to win!", "sprint"]])],
      quiz: ["ladder", "best", "compare", "ladder", "best", "compare"] },

    { id: "t10", type: "shade", title: "Word Ladders: Loud, Happy, Mad", emoji: "📣", sticker: { emoji: "📣", name: "Megaphone" },
      intro: "Feelings and voices have shades too! A whisper is quiet. A scream is SO loud!",
      trick: "Strong words make writing exciting. Instead of 'very mad', say furious! Instead of 'very happy', say overjoyed!",
      joke: { q: "Why was the music teacher so loud?", a: "She was always in the mood for a big band! 🥁" },
      ladders: [
        S("How loud?", "louder", [["whisper", "🤫"], ["say", "🗣️"], ["shout", "📣"], ["scream", "😱"]],
          [["In the library, we ___ so we don't bother anyone.", "whisper"], ["The roller coaster was so scary that everyone began to ___!", "scream"]]),
        S("How happy?", "happier", [["pleased", "🙂"], ["happy", "😄"], ["overjoyed", "🤩"]],
          [["When I won the giant trophy, I was ___!", "overjoyed"], ["I was ___ that my sandwich had extra cheese.", "pleased"]]),
        S("How mad?", "angrier", [["annoyed", "😒"], ["angry", "😠"], ["furious", "🤬"]],
          [["I was a little ___ when my pencil tip broke.", "annoyed"], ["The giant was so ___ that he stomped and the ground shook.", "furious"]])],
      quiz: ["ladder", "best", "compare", "ladder", "best", "compare"] },

    { id: "t11", type: "shade", title: "Word Ladders: Sure, Many, Good", emoji: "💯", sticker: { emoji: "💯", name: "Hundred Points" },
      intro: "Even thinking words and amount words have shades! Guess, think, know. Some, many, all!",
      trick: "If you're not sure, use a softer word: guess or think. If you're 100% sure, use know!",
      joke: { q: "How many tickles does it take to make an octopus laugh?", a: "Ten tickles! 🐙" },
      ladders: [
        S("How sure?", "more sure", [["guess", "🤔"], ["think", "💭"], ["know", "🧠"]],
          [["I ___ the answer is ten, but I'm not sure at all.", "guess"], ["I ___ my phone number by heart.", "know"]]),
        S("How many?", "more", [["none", "0️⃣"], ["few", "🤏"], ["many", "🍪"], ["all", "💯"]],
          [["Only a ___ kids came to school during the big snowstorm.", "few"], ["We ate ___ of the cookies, and now the jar is empty!", "all"]]),
        S("How good?", "better", [["okay", "👌"], ["good", "👍"], ["great", "🌟"], ["amazing", "🤩"]],
          [["The soup was just ___, not bad but nothing special.", "okay"], ["The fireworks were so ___ that everyone cheered and cheered.", "amazing"]])],
      quiz: ["ladder", "best", "compare", "ladder", "best", "compare"] },

    { id: "t12", type: "master", title: "Twin Master Challenge", emoji: "🏆", sticker: { emoji: "👯", name: "Golden Twins" }, master: true,
      intro: "The big challenge! Sound-alike twins, look-alike twins and word ladders, all mixed up. Show us you're a Twin Master!",
      trick: "Sound twins: check the spelling. Look twins: read the clue words. Ladders: pick the right strength!",
      joke: { q: "What do you call two bananas?", a: "A pair of slippers! 🍌🍌" },
      quiz: ["pick", "meaning", "ladder", "spot", "best", "sort", "match", "compare", "pick", "meaning"] }
  ];

  var PRAISE = ["Twin-tastic! 👯", "Hop hop hooray! 🐰", "Bo and Jo are doing a bunny dance! 🐰💃🐇", "You're a word detective! 🔍",
    "Double trouble? No problem! ✌️", "Ears up, that's right! 🐇", "Super spotting! ⭐", "You cracked it! 🥕"];
  var KIND = ["Ooh, nice try! Let's look again.", "Good thinking! Read the clue words.", "Almost! Mistakes help our brains grow. 🌱", "Brave try! Here's the answer:"];

  var data = { lessons: LESSONS, praise: PRAISE, kind: KIND };
  root.WT_DATA = data;
  root.WT_LESSONS = LESSONS;              // kidbar.js reads stickers from here
  if (typeof module !== "undefined" && module.exports) module.exports = data;
})(typeof window !== "undefined" ? window : globalThis);
