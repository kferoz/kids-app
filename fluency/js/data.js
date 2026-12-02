/* ============================================================
   Fern's Fluency Flyer: flights (Grade 3 reading passages)
   ------------------------------------------------------------
   12 original passages in 3 levels, from short to long:
     Short Hops (f1–f4, 60–75 words), Cross-Country (f5–f8,
     78–90) and Long Haul (f9–f12, 85–110). test/fluency.js checks it.
   " / " marks a phrase: Fern reads it as one scoop in Listen, and
   the scoops are drawn under reads 2 and 3. Numbers are written as
   words, because the recogniser hears big numbers as digits.
   Flight: id, title, emoji (also the sticker), kind (story | facts),
           text, check {q, a: right answer, no: [two wrong]}
   Checked by test/fluency.js.
   ============================================================ */
(function (root) {
  "use strict";
  function F(id, title, emoji, kind, text, q, a, no) { return { id: id, title: title, emoji: emoji, kind: kind, text: text, check: { q: q, a: a, no: no } }; }

  var LEVELS = [
    { id: "hops", name: "Short Hops", emoji: "🛩️", from: 0, to: 4 },
    { id: "cross", name: "Cross-Country", emoji: "✈️", from: 4, to: 8 },
    { id: "long", name: "Long Haul", emoji: "🚀", from: 8, to: 12 }
  ];

  var FLIGHTS = [
    F("f1", "The Paper Plane", "🛫", "story",
      "Maya folded a sheet of paper / into a tiny plane. / She gave it a pointy nose / and two wide wings. / Then she climbed to the top / of the slide / and let it go. / The plane floated over the sandbox, / looped past the swings, / and landed softly / in her teacher's coffee cup. / Oops! / Her teacher laughed / and asked Maya / to teach the whole class / how to fold one.",
      "Where did the plane land?", "In the teacher's coffee cup", ["On top of the swings", "In the sandbox"]),
    F("f2", "Tiny Hummingbirds", "🐦", "facts",
      "Hummingbirds are the smallest birds / in the world. / Some weigh less / than a penny! / Their wings beat so fast / that they make a humming sound. / That is how they got their name. / A hummingbird can fly forward, / backward, / and even upside down. / It sips sweet nectar from flowers / with its long tongue. / Because it uses so much energy, / it must eat / almost all day long.",
      "Why are they called hummingbirds?", "Their wings make a humming sound", ["They hum songs in the morning", "They eat a plant called hum"]),
    F("f3", "The Rainy Day Fort", "⛺", "story",
      "It rained all Saturday, / so Leo and his sister / built a fort in the living room. / They draped blankets / over two chairs / and held them down / with heavy books. / Inside, / they turned on a flashlight / and told spooky stories. / When Dad peeked in / with a bowl of popcorn, / they screamed / and then giggled / until their bellies hurt. / Leo decided / that rainy days / might be the best days of all.",
      "What held the blankets down?", "Heavy books", ["Pillows", "Their shoes"]),
    F("f4", "Busy Honeybees", "🐝", "facts",
      "A honeybee hive / is like a busy city. / Each bee has a job. / The queen lays all the eggs. / Worker bees clean the hive, / feed the babies, / and guard the door. / Some workers fly out / to find flowers. / When a bee finds good flowers, / it does a special wiggle dance / to show the others / where to go. / Together, / the bees make honey / to eat during the cold winter.",
      "How does a bee show the others where the flowers are?", "It does a wiggle dance", ["It buzzes very loudly", "It draws a map"]),

    F("f5", "The Lost Mitten", "🧤", "story",
      "On the first snowy morning of winter, / Ava lost her red mitten / somewhere on the way to school. / She searched under the bus seats / and behind the coat hooks, / but it was gone. / At recess, / she noticed tiny tracks / leading toward the bushes. / Quietly, / she followed them / and peeked under the branches. / There sat a small brown rabbit, / curled up on her mitten / like it was a warm, fuzzy bed. / Ava smiled / and decided / the rabbit needed it / more than she did.",
      "Who had Ava's mitten?", "A small brown rabbit", ["Her teacher", "The bus driver"]),
    F("f6", "Mountains of Fire", "🌋", "facts",
      "Deep under the ground, / it is so hot / that rock melts / into a thick, glowing liquid / called magma. / Sometimes, / pressure pushes the magma / up through cracks / in the Earth's crust. / When it bursts out of a mountain, / we call that mountain a volcano. / Once the melted rock / reaches the surface, / it is called lava. / Lava can flow / like a slow, fiery river. / As it cools, / it hardens into new rock. / Some islands, / like Hawaii, / were built by volcanoes / over thousands of years.",
      "What is magma called when it reaches the surface?", "Lava", ["Crust", "Ash"]),
    F("f7", "The Great Cookie Contest", "🍪", "story",
      "Every spring, / our town holds a cookie contest / in the park. / This year, / Grandpa and I entered / with his secret recipe: / oatmeal cookies / with chocolate chips / and a pinch of cinnamon. / We baked three batches / because the first one burned / and the second one disappeared / when my dog jumped onto the counter. / The judges tasted / more than fifty cookies. / When they called our names / for second place, / Grandpa threw his apron / into the air / and hugged me so tight / I could barely breathe.",
      "What happened to the second batch of cookies?", "The dog got them", ["They burned", "They won first place"]),
    F("f8", "How Penguins Stay Warm", "🐧", "facts",
      "Emperor penguins live in Antarctica, / the coldest place on Earth. / Winter winds there / can blow faster / than a car on the highway. / So how do penguins stay warm? / First, / they have a thick layer of fat / under their skin. / Next, / their feathers are packed tightly together / like a cozy coat. / Most importantly, / they huddle. / Thousands of penguins / squeeze into a giant group. / They take turns / standing in the warm middle / and on the chilly outside, / so everyone gets a chance / to warm up.",
      "What is the MOST important way penguins stay warm?", "They huddle together", ["They swim fast", "They build nests"]),

    F("f9", "The Night the Lights Went Out", "🕯️", "story",
      "During a big thunderstorm, / the power suddenly went out / in our whole neighborhood. / The television went black, / the fridge stopped humming, / and the house became completely silent. / At first, / my little brother started to cry. / Then Mom found candles / and a box of old board games / in the closet. / We played checkers by candlelight / while the rain drummed on the roof. / Dad told us stories / about when he was a boy / and had no video games at all. / We laughed so much / that we barely noticed / when the lights flickered back on. / My brother even asked / if we could turn them off again.",
      "Why did the brother want the lights off again?", "He had so much fun with his family", ["He was scared of the storm", "He wanted to go to sleep"]),
    F("f10", "The Monarchs' Long Trip", "🦋", "facts",
      "Every fall, / millions of monarch butterflies / begin an amazing journey. / They fly south / from Canada and the United States / all the way to the mountains of Mexico. / Some travel thousands of miles, / which is incredible / for an insect / that weighs less than a paper clip. / Scientists believe / monarchs use the sun / like a compass / to find their way. / When they arrive, / they cluster together on fir trees / so thickly / that the branches look orange. / In spring, / they head north again, / laying eggs on milkweed plants / along the way.",
      "What do scientists think monarchs use to find their way?", "The sun", ["The roads", "Other birds"]),
    F("f11", "The Science Fair Surprise", "🌱", "story",
      "Priya wanted her science fair project / to be the best in the whole school. / She decided to grow bean plants / and test whether music / helped them grow faster. / She played calm music / for one group of plants / and kept the other group / in a quiet closet. / Every morning, / she measured them carefully / and wrote the numbers in her notebook. / After three weeks, / she discovered something surprising. / The plants in the closet / were short and pale, / not because of the silence, / but because they had no sunlight! / Priya realized / her experiment needed to be fairer, / so she started over / with a better plan.",
      "Why were the closet plants short and pale?", "They had no sunlight", ["They had no music", "They had too much water"]),
    F("f12", "Sharks: Ocean Hunters", "🦈", "facts",
      "Sharks have lived in the ocean / since long before the dinosaurs. / There are hundreds of kinds of sharks. / The whale shark / is the biggest fish in the world, / yet it eats tiny plankton. / The dwarf lantern shark / is small enough / to fit in your hand. / Sharks have amazing senses. / They can smell a single drop of blood / from far away / and feel the movement / of fish swimming nearby. / Many sharks lose thousands of teeth / during their lives, / but new ones keep growing in / like a conveyor belt. / Although sharks seem scary, / very few of them / are dangerous to people.",
      "What does the whale shark eat?", "Tiny plankton", ["Big fish", "Seaweed only"])
  ];

  // Grade 3 oral reading fluency, 50th percentile, words correct per minute
  // (Hasbrouck & Tindal, 2017): fall 83, winter 97, spring 112.
  var NORMS = { fall: 83, winter: 97, spring: 112 };

  var PRAISE = ["Smooth flying! ✈️", "Zoom zoom! 🚀", "Captain Fern salutes you! 🦊🫡", "What a takeoff! 🛫", "Your reading is soaring! ☁️",
    "Sky-high reading! 🌤️", "Perfect landing! 🛬", "Wheee! That was smooth! 🎢"];

  var data = { flights: FLIGHTS, levels: LEVELS, norms: NORMS, praise: PRAISE };
  root.FL_DATA = data;
  root.FL_FLIGHTS = FLIGHTS;             // kidbar.js reads stickers from here
  if (typeof module !== "undefined" && module.exports) module.exports = data;
})(typeof window !== "undefined" ? window : globalThis);
