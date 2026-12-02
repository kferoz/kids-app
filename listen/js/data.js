/* ============================================================
   Echo's Story Listener: episodes (Grade 3 listening comprehension)
   ------------------------------------------------------------
   CCSS SL.3.2: main ideas and details of a text READ ALOUD. Stories
   are only heard: each scene shows a picture card, never the words,
   until the kid has answered the questions.

   Story: id e1…e9, title, emoji, level (1–3), voices, mission,
     scenes, qs, main, master (true on the last).
     voices  {key: {name, e, pitch, rate}}. "n" is the narrator
     mission what to listen for, shown before the story starts.
             It is one of the questions in qs.
     scenes  [{e: emoji scene, say: [[voice, text], …], cap: a short
             caption used by the "put it in order" game}]
     qs      [{q, a, no: [2 wrong], s: the scene that holds the
             answer (🎧 "hear that part" replays it)}]
     main    {a, no: [2]}: what the story was mostly about
   Checked by test/listen.js.
   ============================================================ */
(function (root) {
  "use strict";
  var N = { name: "Echo", e: "🦇", pitch: 1.0, rate: 0.92 };
  function Q(q, a, no, s) { return { q: q, a: a, no: no, s: s }; }

  var STORIES = [
    { id: "e1", title: "The Missing Sock", emoji: "🧦", level: 1,
      voices: { n: N, lily: { name: "Lily", e: "👧", pitch: 1.4, rate: 1.0 }, mom: { name: "Mom", e: "👩", pitch: 0.95, rate: 0.95 } },
      mission: "Who took Lily's sock?",
      scenes: [
        { e: "🏠🧦", cap: "Lily can't find her star sock", say: [["n", "Lily had a favorite pair of socks. They were bright green with yellow stars."], ["n", "One morning, she could only find ONE sock."], ["lily", "Mom! My star sock is gone!"]] },
        { e: "🛏️🔦", cap: "She looks under her bed", say: [["n", "Lily looked under her bed with a flashlight. She found a crayon, a cookie crumb, and a sleepy spider. But no sock."]] },
        { e: "🐶🧦", cap: "Biscuit has the sock", say: [["n", "Then she heard a happy bark from the hallway. Her puppy, Biscuit, came trotting in with something green in his mouth."], ["lily", "Biscuit! You sneaky sock thief!"]] },
        { e: "😂🧺", cap: "Lily puts the socks up high", say: [["mom", "I think Biscuit just wanted to play tug of war."], ["n", "Lily laughed. She washed the sock and put her sock basket on a high shelf, far away from Biscuit's nose."]] }],
      qs: [Q("Who took Lily's sock?", "Biscuit the puppy", ["Her mom", "A spider"], 2),
           Q("What did Lily's socks look like?", "Green with yellow stars", ["Blue with white stars", "Red with yellow dots"], 0),
           Q("What did Lily find under her bed?", "A crayon, a cookie crumb and a spider", ["Her shoes and a ball", "Her other sock"], 1),
           Q("Why did Biscuit take the sock?", "He wanted to play", ["He was cold", "He was hungry"], 3),
           Q("Where did Lily put the sock basket?", "On a high shelf", ["Under her bed", "In the garden"], 3)],
      main: { a: "A playful puppy took Lily's sock", no: ["Lily cleaned her whole room", "Lily got a new puppy"] } },

    { id: "e2", title: "A Kite Named Sky", emoji: "🪁", level: 1,
      voices: { n: N, ben: { name: "Ben", e: "👦", pitch: 1.35, rate: 1.0 }, grandpa: { name: "Grandpa", e: "👴", pitch: 0.75, rate: 0.85 } },
      mission: "Why wouldn't the kite fly at first?",
      scenes: [
        { e: "🏖️🪁", cap: "Ben and Grandpa go to the beach", say: [["n", "Ben and Grandpa went to the beach with a red kite shaped like a fish."], ["ben", "Let's make it fly, Grandpa!"]] },
        { e: "🏃🪁", cap: "The kite won't fly", say: [["n", "Ben ran as fast as he could, but the kite just bumped along the sand."], ["ben", "Why won't it fly?"], ["grandpa", "We need to wait for the wind, Ben. Kites need wind."]] },
        { e: "🍎🌬️", cap: "The wind lifts the kite", say: [["n", "They sat on a blanket and ate apple slices. Soon, a strong wind blew. The kite leaped into the sky and wiggled like a real fish swimming."]] },
        { e: "😄🌅", cap: "Ben names the kite Sky", say: [["n", "Ben held the string tight."], ["ben", "I'm going to call you Sky!"], ["n", "They flew Sky until the sun went down."]] }],
      qs: [Q("Why wouldn't the kite fly at first?", "There was no wind", ["The string broke", "It was raining"], 1),
           Q("What shape was the kite?", "A fish", ["A bird", "A dragon"], 0),
           Q("What did they eat while they waited?", "Apple slices", ["Sandwiches", "Ice cream"], 2),
           Q("What did Ben name the kite?", "Sky", ["Fishy", "Red"], 3)],
      main: { a: "Ben learns to wait for the wind to fly his kite", no: ["Ben and Grandpa go swimming", "Ben loses his kite at the beach"] } },

    { id: "e3", title: "Peanut the Class Hamster", emoji: "🐹", level: 1,
      voices: { n: N, zoe: { name: "Zoe", e: "👧", pitch: 1.45, rate: 1.05 }, teacher: { name: "Ms. Park", e: "👩‍🏫", pitch: 1.1, rate: 0.9 } },
      mission: "Why was Peanut running in the middle of the night?",
      scenes: [
        { e: "🏫🐹", cap: "Peanut the class hamster", say: [["n", "Room twelve had a class hamster named Peanut. Every Friday, one student got to take Peanut home for the weekend."]] },
        { e: "🙋‍♀️🎉", cap: "Zoe gets to take Peanut home", say: [["n", "This Friday, it was Zoe's turn!"], ["zoe", "I'll take super good care of him!"], ["teacher", "Remember, Zoe: fresh water every single day."]] },
        { e: "🌙🎡", cap: "Peanut runs at night", say: [["n", "That night, Zoe woke up to a sound. Squeak, squeak, squeak. Peanut was running on his wheel in the dark. Hamsters like to be awake at night!"]] },
        { e: "📓✏️", cap: "Zoe writes a report", say: [["n", "On Monday, Zoe brought Peanut back. She wrote a report about him."], ["zoe", "Hamsters sleep in the day, play at night, and stuff food in their cheeks!"]] }],
      qs: [Q("Why was Peanut running in the middle of the night?", "Hamsters like to be awake at night", ["He was scared", "He wanted to escape"], 2),
           Q("What was the hamster's name?", "Peanut", ["Cookie", "Squeaky"], 0),
           Q("When does a student take the hamster home?", "Every Friday", ["Every Monday", "On their birthday"], 0),
           Q("What did the teacher remind Zoe to do?", "Give fresh water every day", ["Read Peanut a story", "Keep Peanut in her room"], 1),
           Q("Where do hamsters stuff their food?", "In their cheeks", ["Under their bed", "In their wheel"], 3)],
      main: { a: "Zoe takes care of the class hamster and learns about him", no: ["Zoe gets a new pet hamster", "The class hamster runs away"] } },

    { id: "e4", title: "The Lemonade Plan", emoji: "🍋", level: 2,
      voices: { n: N, ava: { name: "Ava", e: "👧", pitch: 1.4, rate: 1.0 }, leo: { name: "Leo", e: "👦", pitch: 1.25, rate: 1.0 }, lady: { name: "Dog walker", e: "👩", pitch: 1.05, rate: 0.95 } },
      mission: "What was Ava's idea when nobody came?",
      scenes: [
        { e: "☀️⚽", cap: "Ava and Leo need ten dollars", say: [["n", "It was the hottest day of summer. Ava and her brother Leo wanted a new soccer ball, but they needed ten dollars."], ["leo", "Let's sell lemonade!"]] },
        { e: "🍋🥤", cap: "They make lemonade and a sign", say: [["n", "They squeezed twelve lemons, stirred in sugar and water, and made a sign that said: Cold lemonade, fifty cents."]] },
        { e: "😞🪨", cap: "Nobody comes, so they move", say: [["n", "For a whole hour, nobody came. Leo kicked a pebble."], ["leo", "This is never going to work."], ["ava", "Let's move our stand to the park, where people walk their dogs!"]] },
        { e: "🌳🐩", cap: "People line up at the park", say: [["n", "At the park, people lined up. A lady with a big fluffy poodle bought two cups."], ["lady", "This is the best lemonade in town!"]] },
        { e: "💵🐾", cap: "They buy the ball and give to the shelter", say: [["n", "By evening, they had twelve dollars. They bought the soccer ball, and they gave the extra two dollars to the animal shelter."]] }],
      qs: [Q("What was Ava's idea when nobody came?", "Move the stand to the park", ["Give up and go home", "Sell cookies instead"], 2),
           Q("Why did they need money?", "To buy a soccer ball", ["To buy a puppy", "To go to the movies"], 0),
           Q("How much did one cup cost?", "Fifty cents", ["One dollar", "Ten cents"], 1),
           Q("How did Leo feel when nobody came?", "Sad and ready to give up", ["Excited and happy", "Sleepy"], 2),
           Q("What did they do with the extra two dollars?", "Gave it to the animal shelter", ["Bought candy", "Lost it at the park"], 4)],
      main: { a: "Ava and Leo solve a problem and earn money for a ball", no: ["Ava and Leo play soccer at the park", "A lady's poodle drinks all the lemonade"] } },

    { id: "e5", title: "Rosa and Bolt the Robot", emoji: "🤖", level: 2,
      voices: { n: N, rosa: { name: "Rosa", e: "👧", pitch: 1.35, rate: 1.0 }, bolt: { name: "Bolt", e: "🤖", pitch: 0.5, rate: 0.8 } },
      mission: "How did Rosa fix Bolt's problem?",
      scenes: [
        { e: "🔧🤖", cap: "Rosa builds Bolt", say: [["n", "Rosa built a robot out of a shoebox, two bottle caps, and an old remote control. She named it Bolt."], ["bolt", "Hello. I am Bolt. I can help."]] },
        { e: "🧱💥", cap: "Bolt makes a mess", say: [["n", "Rosa asked Bolt to clean her room. Bolt spun in circles and knocked over her tall block tower."], ["rosa", "Oh no, Bolt! That's not cleaning!"]] },
        { e: "🧠📋", cap: "Rosa writes clear steps", say: [["n", "Rosa thought hard. Then she remembered: robots need clear steps. So she wrote a list. One: pick up the blocks. Two: put them in the bin. Three: stop."]] },
        { e: "✅🤖", cap: "Bolt follows the steps", say: [["n", "She read the steps to Bolt. This time, Bolt picked up every block and dropped them into the bin."], ["bolt", "Task. Complete."]] },
        { e: "🎗️🏫", cap: "Rosa wins a blue ribbon", say: [["n", "Rosa took Bolt to the science fair. Her sign said: Robots need good instructions. She won a blue ribbon!"]] }],
      qs: [Q("How did Rosa fix Bolt's problem?", "She wrote clear steps", ["She bought a new robot", "She took out his batteries"], 2),
           Q("What did Rosa use to build Bolt?", "A shoebox, bottle caps and a remote", ["A cereal box and string", "Metal and wires from a store"], 0),
           Q("What went wrong the first time?", "Bolt knocked over the block tower", ["Bolt fell asleep", "Bolt ran out the door"], 1),
           Q("What did Rosa win at the science fair?", "A blue ribbon", ["A gold medal", "A new robot"], 4)],
      main: { a: "Rosa learns that robots need clear instructions", no: ["Rosa's robot cleans the whole house", "Rosa buys a robot at the store"] } },

    { id: "e6", title: "The Desert at Night", emoji: "🌵", level: 2,
      voices: { n: N, guide: { name: "Ranger Joy", e: "🧑‍🌾", pitch: 0.9, rate: 0.9 }, kai: { name: "Kai", e: "👦", pitch: 1.35, rate: 1.05 } },
      mission: "When do most desert animals come out?",
      scenes: [
        { e: "🏜️🌙", cap: "A night walk in the desert", say: [["n", "Kai's family joined a night walk in the desert. The air was cool, and the sky was full of stars."], ["guide", "Most desert animals sleep in the hot day and come out at night, when it's cool."]] },
        { e: "🦂💜", cap: "A scorpion glows", say: [["n", "The ranger shined a special purple light on a rock. A scorpion glowed bright green!"], ["kai", "Whoa! It's glowing!"], ["guide", "Scorpions glow under this light. Scientists are still studying why."]] },
        { e: "🦉🌵", cap: "An elf owl in a cactus", say: [["n", "Next, they heard a soft hoot. A tiny elf owl peeked out of a hole in a giant cactus. It was no bigger than a sparrow."]] },
        { e: "🐇👂", cap: "A jackrabbit's big ears", say: [["n", "Then a jackrabbit hopped across the path. Its ears were huge!"], ["guide", "Those big ears let heat escape, so the rabbit stays cool."]] },
        { e: "🚗⭐", cap: "Kai learns the desert wakes at night", say: [["n", "On the drive home, Kai yawned."], ["kai", "Now I know a secret. The desert wakes up at night!"]] }],
      qs: [Q("When do most desert animals come out?", "At night, when it's cool", ["At noon, when it's hot", "Only in winter"], 0),
           Q("What glowed bright green?", "A scorpion", ["A cactus", "The rabbit's ears"], 1),
           Q("Where did the elf owl live?", "In a hole in a cactus", ["In a tall tree", "Under a rock"], 2),
           Q("Why does the jackrabbit have big ears?", "To let heat escape and stay cool", ["To dig holes", "To scare other animals"], 3)],
      main: { a: "Many desert animals are busy at night", no: ["Kai gets lost in the desert", "Scorpions are dangerous"] } },

    { id: "e7", title: "The Big Save", emoji: "🥅", level: 3,
      voices: { n: N, jay: { name: "Jay", e: "🧒", pitch: 1.25, rate: 1.0 }, coach: { name: "Coach Kim", e: "🧢", pitch: 0.8, rate: 0.9 }, mia: { name: "Mia", e: "👧", pitch: 1.45, rate: 1.1 } },
      mission: "What helped Jay when he felt nervous?",
      scenes: [
        { e: "⚽😰", cap: "Jay is nervous in goal", say: [["n", "Jay was the goalie for the Tigers. It was the last game of the season, and the score was tied, one to one. Jay's hands were shaking."], ["jay", "What if I let the ball in?"]] },
        { e: "🧢🫁", cap: "The coach helps Jay calm down", say: [["coach", "Take a deep breath, Jay. Watch the ball, not the crowd."], ["n", "Jay breathed in slowly, counted to four, and breathed out."]] },
        { e: "🧤⚽", cap: "Jay makes a big save", say: [["n", "The other team kicked a hard, high shot. Jay jumped, stretched, and caught it with both gloves! The crowd cheered so loud that birds flew out of the trees."]] },
        { e: "🏃‍♀️🥅", cap: "Mia scores the winning goal", say: [["n", "Jay threw the ball to Mia. Mia raced down the field, dodged two players, and kicked. Goal!"], ["mia", "We did it, Jay!"]] },
        { e: "🏆🤝", cap: "Jay shakes hands with the other team", say: [["n", "The Tigers won, two to one. After the game, Jay shook hands with the other team."], ["jay", "Good game. You played really well."], ["n", "Jay learned that a deep breath can help when you feel nervous."]] }],
      qs: [Q("What helped Jay when he felt nervous?", "Taking a deep breath", ["Eating a snack", "Closing his eyes"], 1),
           Q("What position did Jay play?", "Goalie", ["Coach", "Referee"], 0),
           Q("Who scored the winning goal?", "Mia", ["Jay", "Coach Kim"], 3),
           Q("What was the final score?", "Two to one", ["One to one", "Three to zero"], 4),
           Q("What did Jay do after the game?", "Shook hands with the other team", ["Went home without talking", "Asked for a trophy"], 4)],
      main: { a: "Jay stays calm, makes a big save, and his team wins", no: ["Mia teaches Jay to kick", "The Tigers lose the last game"] } },

    { id: "e8", title: "The Seed Library", emoji: "🌻", level: 3,
      voices: { n: N, mr: { name: "Mr. Lopez", e: "👨‍🦳", pitch: 0.8, rate: 0.88 }, nora: { name: "Nora", e: "👧", pitch: 1.4, rate: 1.0 } },
      mission: "How did Nora protect her seeds from the birds?",
      scenes: [
        { e: "📚🌱", cap: "The library lends seeds", say: [["n", "Nora's town library had something special: a seed library! Instead of borrowing books, you could borrow seeds."], ["mr", "Plant them, grow them, and bring back new seeds in the fall."]] },
        { e: "🌻💧", cap: "Nora plants sunflower seeds", say: [["n", "Nora borrowed sunflower seeds. She planted them in a sunny spot and watered them every morning before school."]] },
        { e: "🐦🕸️", cap: "Birds peck, so they use a net", say: [["n", "One day, she saw birds pecking at the soil! Nora worried they were eating her seeds."], ["nora", "Dad, the birds are stealing my sunflowers!"], ["n", "Her dad helped her cover the rows with a net."]] },
        { e: "🌻🐝", cap: "The sunflowers grow tall", say: [["n", "By August, the sunflowers were taller than her dad! Bees buzzed around their giant yellow faces."]] },
        { e: "🌰👜", cap: "Nora brings back lots of seeds", say: [["n", "In the fall, the flower heads drooped and turned brown. Nora shook out hundreds of seeds and brought a big bag back to the library."], ["mr", "Wow! Now lots more families can grow sunflowers."]] }],
      qs: [Q("How did Nora protect her seeds from the birds?", "Covered them with a net", ["Built a fence", "Got a cat"], 2),
           Q("What can you borrow at this library besides books?", "Seeds", ["Toys", "Bikes"], 0),
           Q("When did Nora water her seeds?", "Every morning before school", ["Every night", "Only on weekends"], 1),
           Q("How tall did the sunflowers grow?", "Taller than her dad", ["As tall as a cat", "Up to her knee"], 3),
           Q("Why was Mr. Lopez so happy at the end?", "More families could grow sunflowers", ["Nora returned a book", "It was his birthday"], 4)],
      main: { a: "Nora grows sunflowers and shares new seeds", no: ["Nora reads a book about birds", "Birds eat all of Nora's sunflowers"] } },

    { id: "e9", title: "Listening Champion: The Lighthouse Storm", emoji: "🗼", level: 3, master: true,
      voices: { n: N, finn: { name: "Finn", e: "👦", pitch: 1.3, rate: 1.0 }, gran: { name: "Gran", e: "👵", pitch: 0.9, rate: 0.85 } },
      mission: "How did Finn help on the night of the storm?",
      scenes: [
        { e: "🏝️🗼", cap: "Finn visits Gran's lighthouse", say: [["n", "Finn spent the summer with his grandmother, the keeper of a lighthouse on a rocky island."], ["gran", "Our light keeps ships safe at night, Finn. It shows them where the rocks are."]] },
        { e: "⛈️🌊", cap: "A storm knocks out the power", say: [["n", "One evening, a storm rolled in. The wind howled, and huge waves crashed against the rocks. Suddenly, the lights went out. The power was gone!"]] },
        { e: "🔦🪜", cap: "They climb to the top", say: [["gran", "Finn, we must light the old oil lamp at the top. Grab the flashlight!"], ["n", "They climbed one hundred and twenty steps. Finn counted every single one."]] },
        { e: "🪔✨", cap: "Finn helps light the old lamp", say: [["n", "Gran's hands were cold and shaky, so Finn held the matches steady. Together, they lit the old lamp. Its bright beam swept across the dark water."]] },
        { e: "🚢📯", cap: "A boat turns away from the rocks", say: [["n", "Far away, a small fishing boat was heading straight for the rocks. When the sailors saw the beam, they turned just in time. The boat blew its horn three times."], ["gran", "Three horns. That means thank you."]] },
        { e: "🌅🧢", cap: "The sailors thank Finn", say: [["n", "In the morning, the sailors rowed to the island with a basket of fresh fish. They gave Finn a captain's hat."], ["finn", "Gran, I'm going to be a lighthouse keeper someday, just like you."]] }],
      qs: [Q("How did Finn help on the night of the storm?", "He held the matches steady", ["He steered the boat", "He called for help on the radio"], 3),
           Q("Where was the lighthouse?", "On a rocky island", ["In a big city", "On a snowy mountain"], 0),
           Q("What does the lighthouse light do?", "Keeps ships safe at night", ["Helps planes land", "Lights up the beach for parties"], 0),
           Q("What happened during the storm?", "The power went out", ["The lighthouse fell down", "Gran got lost"], 1),
           Q("How many steps did they climb?", "One hundred and twenty", ["Twelve", "One thousand"], 2),
           Q("What did three horn blasts mean?", "Thank you", ["Help us", "Goodbye"], 4),
           Q("What did the sailors give Finn?", "A captain's hat", ["A fishing pole", "A treasure map"], 5),
           Q("How do you think Finn felt at the end?", "Proud and inspired", ["Bored", "Angry"], 5)],
      main: { a: "Finn helps Gran keep the light on and saves a boat", no: ["Finn learns to fish with the sailors", "A storm knocks down the lighthouse"] } }
  ];

  var PRAISE = ["Super ears! 👂✨", "Echo is flapping with joy! 🦇", "You were really listening! 🎧", "Sharp as a bat! 🦇⚡",
    "Listening champion! 🏆", "You remembered it! 🧠", "Wow, great memory! 💜", "Ears of gold! 🥇"];
  var KIND = ["Ooh, nice try! Think back to the story.", "Good thinking! Picture that part again.", "Almost! Mistakes help our brains grow. 🌱", "Brave try! Here's what happened:"];
  var TIPS = ["👂 Ears ready, eyes on the picture.", "🎬 Make a movie in your mind.", "🔎 Listen for WHO, WHERE, the PROBLEM and how it's SOLVED.", "🎯 Listen for your mission!"];

  var data = { stories: STORIES, praise: PRAISE, kind: KIND, tips: TIPS };
  root.LS_DATA = data;
  root.LS_STORIES = STORIES;            // kidbar.js reads stickers from here
  if (typeof module !== "undefined" && module.exports) module.exports = data;
})(typeof window !== "undefined" ? window : globalThis);
