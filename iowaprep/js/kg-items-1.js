/* ============================================================
   Scout's Test Trek Jr. (KG): Test Tour, Vocabulary, Listening
   fmt "kpic", 3 choices, the right one first (a: 0); the app
   shuffles them. See kg-data.js for the item fields.
   ============================================================ */
(function (root) {
  "use strict";
  var IP = root.IP || require("./data.js");
  if (!IP.kg) require("./kg-data.js");
  function P(sub, id, skill, d, q, o, hint, why, x) {
    var it = { id: id, sub: sub, skill: skill, d: d, fmt: "kpic", q: q, o: o, a: 0, hint: hint, why: why };
    if (x) Object.keys(x).forEach(function (k) { it[k] = x[k]; });
    return it;
  }
  var T = P.bind(null, "tour"), V = P.bind(null, "kvocab"), L = P.bind(null, "klisten");

  IP.kg.addItems([
    /* ---------- Test Tour ---------- */
    T("kt1", "kt-tap", "e", "Let's practice! Which animal says moo? Tap it.", ["🐄 cow", "🐱 cat", "🦆 duck"], "Think of a farm animal that gives milk.", "A cow says moo. See the bubble fill in?"),
    T("kt2", "kt-tap", "e", "Tap the picture of a ball.", ["⚽ ball", "🍎 apple", "🚗 car"], "A ball is round and you kick it.", "That's the ball! You tapped it and its bubble filled in."),
    T("kt3", "kt-tap", "e", "Which one can fly in the sky?", ["🐦 bird", "🐟 fish", "🐢 turtle"], "It has wings.", "A bird has wings and flies."),
    T("kt4", "kt-tap", "e", "On a paper test, you fill in a bubble. Which bubble is filled in the right way?", ["● all dark", "✓ a check", "✗ an X"], "Make it dark, all the way.", "Fill the bubble all the way, nice and dark."),
    T("kt5", "kt-listen", "e", "Listen carefully. Find the RED one.", ["🍎 red apple", "🍌 yellow banana", "🍇 purple grapes"], "Listen for the color word.", "The apple is red."),
    T("kt6", "kt-listen", "e", "Listen. Find the animal that is SLEEPING.", ["😴 sleeping", "🏃 running", "🍽️ eating"], "Sleeping means eyes closed and resting.", "The sleeping one has its eyes closed."),
    T("kt7", "kt-listen", "m", "Listen to every word. Find the thing you wear on your FEET.", ["👟 shoe", "🎩 hat", "🧤 glove"], "Feet are at the bottom of your legs.", "Shoes go on your feet."),
    T("kt8", "kt-listen", "m", "If you did not hear the question, what can you do?", ["🔊 Tap to hear it again", "🙈 Close your eyes", "🏃 Run away"], "There is a speaker button.", "Tap 🔊 to hear Scout again."),
    T("kt9", "kt-tips", "e", "Before you tap, what should you do?", ["👀 Look at ALL the pictures", "👆 Tap the first one", "😴 Take a nap"], "A better answer might be last!", "Look at every picture first."),
    T("kt10", "kt-tips", "e", "Which one is a fruit?", ["🍌 banana", "🚗 car", "👟 shoe"], "Fruit is food that grows on plants.", "A banana is a fruit."),
    T("kt11", "kt-tips", "m", "A question is hard and you are not sure. What should you do?", ["🤔 Make your best guess", "😭 Cry", "🚪 Leave"], "It is okay not to be sure.", "Make your best guess and keep going!"),
    T("kt12", "kt-tips", "m", "Which one is NOT an animal? Listen for NOT!", ["🪑 chair", "🐶 dog", "🐸 frog"], "NOT means find the one that is different.", "A chair is not an animal. Little words like NOT matter!"),

    /* ---------- Vocabulary: naming ---------- */
    V("kvn1", "kv-name", "e", "Find the kite.", ["🪁 kite", "🎈 balloon", "⚽ ball"], "A kite flies on a string in the wind.", "That's a kite!", { nolab: true }),
    V("kvn2", "kv-name", "e", "Find the carrot.", ["🥕 carrot", "🌽 corn", "🍌 banana"], "It is orange and bunnies love it.", "A carrot is orange and long.", { nolab: true }),
    V("kvn3", "kv-name", "e", "Find the umbrella.", ["☂️ umbrella", "🎩 hat", "👢 boot"], "You hold it over your head in the rain.", "An umbrella keeps rain off you.", { nolab: true }),
    V("kvn4", "kv-name", "m", "Find the turtle.", ["🐢 turtle", "🐸 frog", "🐊 crocodile"], "It carries a shell on its back.", "A turtle has a shell.", { nolab: true }),
    V("kvn5", "kv-name", "m", "Find the ladder.", ["🪜 ladder", "🪑 chair", "🚪 door"], "You climb it, step by step.", "A ladder helps you climb up high.", { nolab: true }),
    V("kvn6", "kv-name", "m", "Find the scissors.", ["✂️ scissors", "✏️ pencil", "🖍️ crayon"], "You cut paper with them.", "Scissors cut.", { nolab: true }),
    V("kvn7", "kv-name", "h", "Find the octopus.", ["🐙 octopus", "🦀 crab", "🐠 fish"], "It has eight long arms.", "An octopus has eight arms.", { nolab: true }),
    V("kvn8", "kv-name", "h", "Find the helmet.", ["⛑️ helmet", "👑 crown", "🧢 cap"], "It keeps your head safe.", "A helmet protects your head.", { nolab: true }),
    V("kvn9", "kv-name", "h", "Find the telescope.", ["🔭 telescope", "🔬 microscope", "📷 camera"], "You look at stars far away with it.", "A telescope helps you see far-away stars.", { nolab: true }),

    /* groups */
    V("kvc1", "kv-cat", "e", "Which one is an animal?", ["🐰 rabbit", "🍎 apple", "🚌 bus"], "It is alive and hops.", "A rabbit is an animal."),
    V("kvc2", "kv-cat", "e", "Which one is something to eat?", ["🍪 cookie", "🧸 teddy bear", "📚 book"], "Can you put it in your mouth?", "You can eat a cookie."),
    V("kvc3", "kv-cat", "e", "Which one do you wear?", ["👕 shirt", "🥄 spoon", "🔨 hammer"], "It goes on your body.", "You wear a shirt."),
    V("kvc4", "kv-cat", "m", "Which one is something that goes, to take people places?", ["✈️ airplane", "🌳 tree", "🏠 house"], "It moves and people ride in it.", "An airplane takes people places."),
    V("kvc5", "kv-cat", "m", "Which one belongs in the kitchen?", ["🍳 frying pan", "🛏️ bed", "🛁 bathtub"], "Where do you cook?", "You cook with a pan in the kitchen."),
    V("kvc6", "kv-cat", "m", "Which one is a tool?", ["🔨 hammer", "🍩 donut", "🐟 fish"], "People use it to build or fix things.", "A hammer is a tool."),
    V("kvc7", "kv-cat", "h", "Which one does NOT belong with a dog and a cat?", ["🚗 car", "🐶 another dog", "🐱 another cat"], "Dogs and cats are pets.", "A car is not a pet animal."),
    V("kvc8", "kv-cat", "h", "Which one is weather?", ["🌧️ rain", "🍕 pizza", "🎸 guitar"], "Look up at the sky.", "Rain is weather."),
    V("kvc9", "kv-cat", "h", "Which one is a musical instrument?", ["🥁 drum", "🧦 sock", "🍞 bread"], "You can play music on it.", "You play music on a drum."),

    /* opposites */
    V("kvo1", "kv-opp", "e", "What is the opposite of hot?", ["❄️ cold", "🔥 fire", "☀️ sunny"], "Think of snow.", "Hot and cold are opposites."),
    V("kvo2", "kv-opp", "e", "What is the opposite of up?", ["⬇️ down", "⬆️ up", "➡️ right"], "Point up, then point the other way.", "Up and down are opposites."),
    V("kvo3", "kv-opp", "e", "What is the opposite of happy?", ["😢 sad", "😀 glad", "😄 smiling"], "Happy is a smile. The opposite is…", "Happy and sad are opposites."),
    V("kvo4", "kv-opp", "m", "What is the opposite of open?", ["🔒 closed", "📖 open", "📬 open mailbox"], "Shut it!", "Open and closed are opposites."),
    V("kvo5", "kv-opp", "m", "What is the opposite of day?", ["🌙 night", "☀️ sun", "🌤️ morning"], "When do you see the moon?", "Day and night are opposites."),
    V("kvo6", "kv-opp", "m", "What is the opposite of full?", ["🫙 empty jar", "🍯 full jar", "🥛 full glass"], "Full has lots inside. The opposite has nothing.", "Full and empty are opposites."),
    V("kvo7", "kv-opp", "h", "What is the opposite of fast?", ["🐌 slow", "🐆 cheetah", "🚀 rocket"], "Think of a snail.", "Fast and slow are opposites."),
    V("kvo8", "kv-opp", "h", "What is the opposite of wet?", ["☀️ dry", "🌊 water", "🌧️ rain"], "After a towel you are…", "Wet and dry are opposites."),

    /* actions */
    V("kva1", "kv-act", "e", "Who is swimming?", ["🏊 swimming", "🚴 riding a bike", "🧘 sitting"], "Swimming happens in water.", "The swimmer is in the water."),
    V("kva2", "kv-act", "e", "Who is sleeping?", ["😴 sleeping", "🤸 doing a cartwheel", "🏃 running"], "Eyes closed, resting.", "Sleeping means resting with eyes closed.", { nolab: true }),
    V("kva3", "kv-act", "e", "Who is running?", ["🏃 running", "🛌 resting in bed", "🧍 standing"], "Legs moving fast!", "The runner is moving fast."),
    V("kva4", "kv-act", "m", "Who is climbing?", ["🧗 climbing", "🏄 surfing", "⛷️ skiing"], "Going up a wall with hands and feet.", "The climber goes up the wall.", { nolab: true }),
    V("kva5", "kv-act", "m", "Who is reading?", ["📖 reading a book", "🎨 painting", "⚽ playing ball"], "You read a book.", "Reading is looking at the words in a book."),
    V("kva6", "kv-act", "m", "Who is waving?", ["👋 waving", "👍 thumbs up", "✊ a fist"], "Hello! Goodbye!", "A wave says hello or goodbye.", { nolab: true }),
    V("kva7", "kv-act", "h", "Which one shows someone juggling?", ["🤹 juggling", "🤸 cartwheel", "🏋️ lifting"], "Juggling means tossing and catching many balls.", "The juggler keeps the balls in the air.", { nolab: true }),
    V("kva8", "kv-act", "h", "Which one shows someone digging?", ["⛏️ digging", "🪚 sawing", "🧹 sweeping"], "Digging makes a hole in the ground.", "You dig a hole with a tool like this.", { nolab: true }),

    /* feelings & describing */
    V("kvf1", "kv-feel", "e", "Find the happy face.", ["😀", "😢", "😠"], "Happy faces smile.", "A smile shows happy.", { quiet: true }),
    V("kvf2", "kv-feel", "e", "Find the sad face.", ["😢", "😀", "😮"], "Look for a tear.", "A tear shows sad.", { quiet: true }),
    V("kvf3", "kv-feel", "m", "Find the surprised face.", ["😮", "😴", "🙂"], "Big round eyes and an open mouth.", "Surprised faces have open mouths: oh!", { quiet: true }),
    V("kvf4", "kv-feel", "m", "Find the angry face.", ["😠", "😊", "😢"], "Angry means mad.", "An angry face frowns with mad eyebrows.", { quiet: true }),
    V("kvf5", "kv-feel", "m", "Which one is soft?", ["🧸 teddy bear", "🪨 rock", "🔨 hammer"], "Soft feels nice to squeeze.", "A teddy bear is soft."),
    V("kvf6", "kv-feel", "h", "Which one is tiny?", ["🐜 ant", "🐘 elephant", "🦒 giraffe"], "Tiny means very, very small.", "An ant is tiny."),
    V("kvf7", "kv-feel", "h", "Which one is round?", ["⚪ circle", "🟦 square", "🔺 triangle"], "Round has no corners.", "A circle is round."),
    V("kvf8", "kv-feel", "h", "Which one is sticky?", ["🍯 honey", "🧊 ice", "🪶 feather"], "Sticky things stick to your fingers.", "Honey is sticky."),

    /* ---------- Listening: directions ---------- */
    L("kld1", "kl-dir", "e", "Find the animal that lives in the water.", ["🐟 fish", "🐄 cow", "🐿️ squirrel"], "It swims and has fins.", "A fish lives in the water."),
    L("kld2", "kl-dir", "e", "Find the cat that is sleeping.", ["😴🐱 sleeping cat", "🐱🍽️ eating cat", "🐱🧶 playing cat"], "Sleeping cats close their eyes.", "The sleeping cat is resting."),
    L("kld3", "kl-dir", "e", "Find the big dog.", ["🐕 big dog", "🐩 little poodle", "🐶 puppy"], "Listen for BIG.", "The big dog is the biggest one."),
    L("kld4", "kl-dir", "m", "Find the girl who is holding a balloon.", ["👧🎈", "👧📚", "👧🍦"], "Balloons float on strings.", "She is holding a balloon.", { nolab: true }),
    L("kld5", "kl-dir", "m", "Find the box with TWO stars.", ["⭐⭐", "⭐", "⭐⭐⭐"], "Count: one, two.", "That box has two stars.", { quiet: true }),
    L("kld6", "kl-dir", "m", "Find the one that is NOT a fruit.", ["🥕 carrot", "🍎 apple", "🍐 pear"], "Listen for NOT!", "A carrot is a vegetable, not a fruit."),
    L("kld7", "kl-dir", "h", "Find the row where the moon comes FIRST.", ["🌙⭐☀️", "☀️🌙⭐", "⭐☀️🌙"], "First means at the very start of the row.", "The moon is first in that row.", { quiet: true }),
    L("kld8", "kl-dir", "h", "Find the row that shows a cat, then a dog, then a bird.", ["🐱🐶🐦", "🐶🐱🐦", "🐦🐶🐱"], "Say it again: cat, dog, bird. Check each row from the start.", "Cat, then dog, then bird: that row matches.", { nolab: true }),

    /* story details */
    L("klt1", "kl-detail", "e", "What did Sam eat?", ["🍐 pear", "🍌 banana", "🍓 strawberry"], "Listen again for the food.", "Sam ate a pear.", { say: "Sam was hungry after school. He ate a juicy green pear." }),
    L("klt2", "kl-detail", "e", "What pet does Rosa have?", ["🐠 fish", "🐶 dog", "🐦 bird"], "What pet swims?", "Rosa's pet is a fish.", { say: "Rosa has a pet. Her pet is orange, and it swims around and around in a bowl. It is a fish!" }),
    L("klt3", "kl-detail", "e", "Where did Ben and Grandpa go?", ["🏖️ the beach", "🏫 school", "🏥 the doctor"], "They played in the sand.", "They went to the beach.", { say: "Ben and Grandpa went to the beach. They built a sandcastle and splashed in the waves." }),
    L("klt4", "kl-detail", "m", "What color was Lily's new hat?", ["🟣 purple", "🔴 red", "🟢 green"], "Listen for a color word.", "Lily's new hat was purple.", { say: "Lily got a new hat for her birthday. It was purple with a yellow flower on the side." }),
    L("klt5", "kl-detail", "m", "How many ducks were in the pond?", ["3", "1", "5"], "Count as Scout says them.", "There were three ducks.", { say: "Three little ducks swam in the pond. Quack, quack, quack!" }),
    L("klt6", "kl-detail", "m", "Who helped Maya find her shoe?", ["🐶 her dog", "👩 her mom", "🐱 her cat"], "Who sniffed it out?", "Her dog found the shoe.", { say: "Maya could not find her shoe. Her dog, Max, sniffed and sniffed. He found the shoe under the couch!" }),
    L("klt7", "kl-detail", "h", "What did the bear do first when it woke up?", ["🍯 ate honey", "🏊 went swimming", "😴 went back to sleep"], "What came right after waking up?", "First the bear ate honey.", { say: "In the spring, the bear woke up. First, it ate some honey. Then it went down to the river for a drink." }),
    L("klt8", "kl-detail", "h", "Where did the squirrel hide its nuts?", ["🌳 in a tree", "🏠 in a house", "🚗 in a car"], "Squirrels live up high.", "It hid them in a hole in a tree.", { say: "A busy squirrel found lots of nuts. It hid them in a hole high up in a tree, ready for winter." }),

    /* thinking about a story */
    L("klk1", "kl-think", "e", "What is the weather like?", ["❄️ cold and snowy", "☀️ hot and sunny", "🌧️ rainy"], "Mittens and a snowman: brrr!", "Mittens and snowmen mean it is cold and snowy.", { say: "Mia put on her mittens and her warm hat. She went outside to build a snowman." }),
    L("klk2", "kl-think", "e", "How does Leo feel?", ["😀 happy", "😢 sad", "😠 angry"], "He got a present he wanted.", "Leo is happy.", { say: "Leo opened his present. It was the red truck he wanted! He jumped up and down." }),
    L("klk3", "kl-think", "m", "Where are Ava and Dad?", ["🛒 at the store", "🏊 at the pool", "🌳 at the park"], "They push a cart and pick food.", "Carts and food on shelves mean a store.", { say: "Ava and Dad pushed a cart down the aisle. They picked milk, bread and apples off the shelves." }),
    L("klk4", "kl-think", "m", "What time of day is it?", ["🌙 night", "🌅 morning", "☀️ noon"], "Pajamas, a story and the moon…", "It is night, time for bed.", { say: "Nora put on her pajamas and brushed her teeth. Mom read a story, and the moon shone in the window." }),
    L("klk5", "kl-think", "m", "Who is at the door?", ["📬 the mail carrier", "🧑‍🚒 a firefighter", "👨‍🍳 a cook"], "Who brings letters?", "The mail carrier brings letters and packages.", { say: "Knock, knock! A woman with a big bag of letters is at the door. She has a package for us." }),
    L("klk6", "kl-think", "h", "Why did Tom put on his raincoat?", ["🌧️ it was raining", "☀️ it was sunny", "❄️ it was snowing"], "What is a raincoat for?", "A raincoat keeps you dry in the rain.", { say: "Drip, drop! Tom looked out the window. He put on his raincoat and his boots." }),
    L("klk7", "kl-think", "h", "What will happen next?", ["🍰 they will eat cake", "😴 they will sleep", "🏫 they will go to school"], "A birthday party with candles…", "After you blow out the candles, you eat the cake!", { say: "It was Kim's birthday party. Everyone sang. Kim made a wish and blew out the candles." }),
    L("klk8", "kl-think", "h", "What is the puppy going to do?", ["🦴 eat the bone", "🏊 swim", "📖 read a book"], "Puppies love bones.", "The hungry puppy will eat the bone.", { say: "The puppy was hungry. It saw a big bone on the floor and wagged its tail." }),

    /* what happened first */
    L("klo1", "kl-order", "e", "What happened first?", ["🌱 planted a seed", "🌻 saw a flower", "💧 watered it"], "Listen for FIRST.", "First she planted the seed.", { say: "First, Zoe planted a seed. Next, she watered it. Last, a flower grew!" }),
    L("klo2", "kl-order", "e", "What did Max do last?", ["🛏️ went to bed", "🛁 took a bath", "🍽️ ate dinner"], "Listen for LAST.", "Last, Max went to bed.", { say: "Max ate dinner. Then he took a bath. Last of all, he went to bed." }),
    L("klo3", "kl-order", "m", "What did Ana do first?", ["🧦 put on socks", "👟 put on shoes", "🚪 went outside"], "Socks go on before shoes!", "Socks go on first, then shoes.", { say: "Ana got ready to play. She put on her socks, then her shoes, and then she ran outside." }),
    L("klo4", "kl-order", "m", "What happened after the egg cracked?", ["🐣 a chick came out", "🥚 a hen laid it", "🐔 the chick grew big"], "Right after the crack…", "After the egg cracked, a chick came out.", { say: "A hen laid an egg. One day the egg cracked, and out came a fuzzy chick! Soon it grew into a big hen." }),
    L("klo5", "kl-order", "h", "What did Dad do before he baked the cookies?", ["🥣 mixed the dough", "🍪 ate the cookies", "🧽 washed the pan"], "Before baking, you make the dough.", "First he mixed the dough, then he baked.", { say: "Dad mixed the cookie dough. He baked the cookies in the oven. Then we ate them, and Dad washed the pan." }),
    L("klo6", "kl-order", "h", "Which happened in the middle?", ["🧗 climbed the slide steps", "🛝 went down the slide", "🏃 ran to the slide"], "First, middle, last: what is in between?", "Run to it, climb up, then slide down. Climbing is in the middle.", { say: "Jay ran to the slide. He climbed up the steps. Then, whee, he went down the slide!" })
  ]);
})(typeof window !== "undefined" ? window : this);
