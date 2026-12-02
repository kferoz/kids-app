/* ============================================================
   Hazel's Word Garden: the word bank
   ------------------------------------------------------------
   150 Grade 3 "Tier 2" words, the kind found in books more than in
   chat. They sit in 15 themed beds of 10 words each, and a bed is
   planted in two seed packets of 5 words.

   Word: W(word, emoji, pos, meaning, sentence, syn, ant, silly)
     pos      noun | verb | adj | adv
     meaning  kid-friendly meaning (it never uses the word itself)
     sentence a good example. It holds the exact word, because the
              fill-in-the-blank game blanks it out
     syn      a word that means about the same
     ant      the opposite, or "" when there isn't a clear one
     silly    the word used the WRONG way, for "which sentence
              uses it right?". Kids enjoy spotting the silly one
   Bed: id ("b1".."b15"), title, emoji, sticker {emoji,name},
        intro (what Hazel says), joke {q,a}, words (10)
   Checked by test/wordgarden.js.
   ============================================================ */
(function (root) {
  "use strict";
  function W(w, e, pos, mean, sent, syn, ant, silly) { return { w: w, e: e, pos: pos, mean: mean, sent: sent, syn: syn, ant: ant, silly: silly }; }

  var BEDS = [
    { id: "b1", title: "Feelings", emoji: "😊", sticker: { emoji: "🌻", name: "Sunny Sunflower" },
      intro: "Feeling words help you say what is happening inside you. Let's plant some!",
      joke: { q: "Why did the tomato blush?", a: "Because it saw the salad dressing! 🍅" },
      words: [
        W("cheerful", "😄", "adj", "happy and full of smiles", "The cheerful baker hummed while she made bread.", "jolly", "grumpy", "I put cheerful in my backpack and zipped it shut."),
        W("furious", "😡", "adj", "very, very angry", "Dad was furious when the puppy chewed his new shoes.", "enraged", "calm", "The furious pillow was soft and fluffy."),
        W("anxious", "😟", "adj", "worried about what might happen", "Mia felt anxious before her first swim race.", "worried", "relaxed", "We ate anxious with ketchup for lunch."),
        W("curious", "🧐", "adj", "wanting to know or learn about something", "The curious kitten sniffed every box in the room.", "nosy", "bored", "My bike is curious, so I painted it blue."),
        W("proud", "🥇", "adj", "happy about something good you did", "Leo was proud of the tall tower he built.", "pleased", "ashamed", "The proud rain made a puddle by the door."),
        W("nervous", "😬", "adj", "a jumpy, uneasy feeling inside", "Sam's hands shook because he was nervous about the play.", "jittery", "confident", "Please pass the nervous so I can butter my toast."),
        W("grateful", "🙏", "adj", "thankful for something someone did", "I am grateful that Grandma knitted me a scarf.", "thankful", "ungrateful", "The grateful rock rolled down the hill."),
        W("jealous", "😒", "adj", "upset because someone else has what you want", "Tom felt jealous when his friend got a new bike.", "envious", "content", "We jealous to the park every Sunday."),
        W("lonely", "🥺", "adj", "sad because you are all by yourself", "The new girl felt lonely until Ana sat with her.", "alone", "", "My lonely sandwich had lots of cheese on it."),
        W("delighted", "🤩", "adj", "very pleased and happy", "Ella was delighted to find a puppy under the tree.", "thrilled", "disappointed", "The delighted fence was made of wood.")
      ] },

    { id: "b2", title: "Who You Are", emoji: "🦸", sticker: { emoji: "🌹", name: "Brave Rose" },
      intro: "These words tell what someone is like inside. Which ones sound like you?",
      joke: { q: "Why was the broom late for school?", a: "It over-swept! 🧹" },
      words: [
        W("brave", "🦁", "adj", "not afraid to do something hard or scary", "The brave girl climbed the ladder to save her kitten.", "bold", "scared", "My sandwich was so brave that I ate it with a spoon."),
        W("honest", "😇", "adj", "always telling the truth", "Kai was honest and said he broke the vase.", "truthful", "dishonest", "I drank a cold glass of honest."),
        W("generous", "🎁", "adj", "happy to share and give to others", "The generous boy gave half his cookies to his sister.", "giving", "selfish", "The generous snow melted in the sun."),
        W("patient", "⏳", "adj", "able to wait calmly without getting upset", "Be patient while the cake bakes in the oven.", "calm", "impatient", "I patient my teeth every morning."),
        W("clever", "💡", "adj", "quick to learn and think of smart ideas", "The clever fox found a way across the river.", "smart", "foolish", "My clever socks have holes in the toes."),
        W("stubborn", "🫏", "adj", "not willing to change your mind", "The stubborn donkey would not move one step.", "headstrong", "flexible", "We stubborn our hands before we eat."),
        W("polite", "🎩", "adj", "having good manners, like saying please", "The polite boy said thank you for the gift.", "courteous", "rude", "The polite puddle splashed all over my jeans."),
        W("selfish", "🙅", "adj", "caring only about yourself", "It was selfish to eat all the popcorn alone.", "greedy", "generous", "I selfish the plants in the garden with water."),
        W("loyal", "🐕", "adj", "always staying true to a friend", "My loyal dog waits by the door for me every day.", "faithful", "disloyal", "We sang a loyal song with a banana."),
        W("timid", "🐭", "adj", "shy and easily scared", "The timid mouse hid behind the flowerpot.", "shy", "bold", "Dad timid the grass with the lawn mower.")
      ] },

    { id: "b3", title: "Big and Small", emoji: "📏", sticker: { emoji: "🌵", name: "Mighty Cactus" },
      intro: "Some things are huge and some are tiny. Here are fancy words for size and amount!",
      joke: { q: "What did the big flower say to the little flower?", a: "Hey, bud! 🌼" },
      words: [
        W("enormous", "🐘", "adj", "very, very big", "An enormous whale swam next to our boat.", "huge", "tiny", "I whispered an enormous secret to the ant."),
        W("miniature", "🏠", "adj", "a very small copy of something", "Ivy has a miniature house for her toy mice.", "tiny", "giant", "The miniature elephant was taller than the school."),
        W("massive", "🪨", "adj", "very big and heavy", "A massive rock blocked the mountain road.", "gigantic", "small", "I massive my hair every morning."),
        W("plenty", "🍎", "noun", "more than enough of something", "We have plenty of apples for everyone.", "lots", "shortage", "Plenty is the color of the sky at night."),
        W("scarce", "🥛", "adj", "hard to find because there is very little", "Water was scarce in the dry desert.", "rare", "plentiful", "The scarce cat purred on my lap."),
        W("vast", "🌌", "adj", "very wide and huge in space", "The vast ocean stretched as far as we could see.", "immense", "small", "Please vast the door when you leave."),
        W("narrow", "🚪", "adj", "thin from side to side, not wide", "We squeezed through the narrow gap in the fence.", "thin", "wide", "I narrow a song for my mom."),
        W("shallow", "🏊", "adj", "not deep", "The little kids splashed in the shallow end of the pool.", "low", "deep", "My shallow brother is ten years old."),
        W("entire", "🍕", "adj", "all of it, the whole thing", "My brother ate the entire pizza by himself.", "whole", "partial", "I entire my shoes before I go outside."),
        W("several", "🖍️", "adj", "more than two but not many", "Several crayons rolled under the couch.", "a few", "", "The several jumped over the fence.")
      ] },

    { id: "b4", title: "Ways to Move", emoji: "🏃", sticker: { emoji: "🦋", name: "Gliding Butterfly" },
      intro: "There are many ways to move, not just walk and run. Let's plant some zippy words!",
      joke: { q: "Why did the snail paint an S on its car?", a: "So people would say, look at that S-car go! 🐌" },
      words: [
        W("dash", "💨", "verb", "to run somewhere very fast", "We had to dash to catch the bus.", "rush", "dawdle", "My grandma made a warm dash for dinner."),
        W("stroll", "🚶", "verb", "to walk slowly and calmly", "On Sunday we stroll around the park.", "amble", "race", "I wrote a stroll on my paper with a pencil."),
        W("scurry", "🐁", "verb", "to move quickly with short steps", "Mice scurry across the floor when the lights go off.", "scamper", "", "The scurry tasted sweet and juicy."),
        W("tumble", "🤸", "verb", "to fall and roll over", "The puppies tumble over each other in the grass.", "topple", "", "I wear a tumble on my head when it is cold."),
        W("soar", "🦅", "verb", "to fly high in the sky", "Eagles soar high above the mountains.", "glide", "sink", "Please soar me a glass of milk."),
        W("creep", "🐈", "verb", "to move slowly and quietly", "The cat began to creep toward the bird.", "sneak", "stomp", "My creep has four wheels and a horn."),
        W("wander", "🧭", "verb", "to walk around with no plan", "Don't wander away from the group at the zoo.", "roam", "", "I wander my soup with a spoon."),
        W("plunge", "🤿", "verb", "to jump or dive in quickly", "The kids plunge into the cold lake.", "dive", "", "Mom wore a pretty plunge to the party."),
        W("glide", "⛸️", "verb", "to move smoothly and easily", "Skaters glide across the shiny ice.", "slide", "", "The glide was too loud, so I covered my ears."),
        W("stumble", "🥴", "verb", "to trip and almost fall", "I stumble when my shoelaces are untied.", "trip", "", "We planted a stumble in the garden.")
      ] },

    { id: "b5", title: "Ways to Talk", emoji: "🗣️", sticker: { emoji: "🌷", name: "Chatty Tulip" },
      intro: "Said is fine, but these words show HOW someone talks. Let's plant them!",
      joke: { q: "What do you call a dinosaur that never stops talking?", a: "A thesaurus! 🦖" },
      words: [
        W("mumble", "😶", "verb", "to speak too softly to be understood", "Don't mumble, so we can hear your answer.", "mutter", "", "I put the mumble in the fridge to keep it cold."),
        W("exclaim", "😲", "verb", "to say something suddenly and loudly", "\"Look, a rainbow!\" the kids exclaim.", "shout", "whisper", "The exclaim swam in the fish tank."),
        W("announce", "📢", "verb", "to tell everyone the news", "The principal will announce the winner at lunch.", "declare", "", "I announce my milk with a straw."),
        W("complain", "😤", "verb", "to say you are unhappy about something", "My sister likes to complain about doing chores.", "grumble", "praise", "We complain the boat across the lake."),
        W("reply", "💬", "verb", "to answer someone", "Please reply to Grandpa's letter soon.", "answer", "ask", "The reply was so heavy we needed a truck."),
        W("explain", "👩‍🏫", "verb", "to tell how or why something works", "Can you explain how a magnet works?", "describe", "", "My explain is in the closet with my coat."),
        W("argue", "🤬", "verb", "to disagree with someone, often loudly", "The twins argue about whose turn it is.", "quarrel", "agree", "I argue a picture of a horse with crayons."),
        W("giggle", "🤭", "verb", "to laugh in a silly, light way", "The babies giggle when I make funny faces.", "chuckle", "", "I giggle my bike up the hill."),
        W("boast", "😎", "verb", "to brag about yourself too much", "Max likes to boast about how fast he runs.", "brag", "", "We ate boast with jam for breakfast."),
        W("suggest", "🤔", "verb", "to share an idea for someone to think about", "I suggest we play tag at recess.", "propose", "", "The suggest flew south for the winter.")
      ] },

    { id: "b6", title: "Ways to Look", emoji: "👀", sticker: { emoji: "🌼", name: "Watchful Daisy" },
      intro: "Eyes can do lots of jobs! These words tell how someone looks at something.",
      joke: { q: "Why did the teacher wear sunglasses?", a: "Because her students were so bright! 😎" },
      words: [
        W("glance", "😉", "verb", "to look at something quickly", "I glance at the clock to check the time.", "peek", "stare", "Mom baked a glance for my birthday."),
        W("stare", "😳", "verb", "to look at something for a long time", "It is rude to stare at people.", "gaze", "glance", "I stare my soup until it is cool."),
        W("peek", "🙈", "verb", "to take a quick, secret look", "No fair! You must not peek during hide and seek.", "peep", "", "We climbed to the peek of the cake."),
        W("notice", "❗", "verb", "to see or become aware of something", "Did you notice the new picture on the wall?", "spot", "ignore", "My notice is full of orange juice."),
        W("observe", "🔭", "verb", "to watch closely to learn something", "Scientists observe the birds to learn how they live.", "watch", "", "I observe my dog a bone for dinner."),
        W("examine", "🔍", "verb", "to look at something very carefully", "The doctor will examine your sore throat.", "inspect", "", "The examine barked at the mail carrier."),
        W("gaze", "🌅", "verb", "to look for a long time, often dreamily", "We gaze at the stars on summer nights.", "stare", "", "I wore my gaze to keep my feet warm."),
        W("spot", "🎯", "verb", "to see or find something", "Can you spot the hidden owl in the tree?", "find", "miss", "I spot a bowl of cereal with milk."),
        W("discover", "🗝️", "verb", "to find something for the first time", "The explorers hope to discover a hidden cave.", "uncover", "lose", "We discover our lunch in a paper bag."),
        W("recognize", "🤗", "verb", "to know someone or something you saw before", "I recognize my friend's voice on the phone.", "know", "", "The recognize was cold, so I wore a jacket.")
      ] },

    { id: "b7", title: "Weather and Nature", emoji: "🌦️", sticker: { emoji: "🍀", name: "Lucky Clover" },
      intro: "Rain, wind, sun and snow! Let's plant some weather words.",
      joke: { q: "What did one raindrop say to the other?", a: "Two's company, three's a cloud! ☁️" },
      words: [
        W("drizzle", "🌧️", "noun", "light, gentle rain", "We walked to school in the drizzle without umbrellas.", "sprinkle", "downpour", "I wear a drizzle on my foot to play soccer."),
        W("gust", "🌬️", "noun", "a sudden strong rush of wind", "A gust of wind blew my hat into the pond.", "blast", "", "I tied my gust in a bow."),
        W("frosty", "🥶", "adj", "very cold and icy", "The windows were frosty on the winter morning.", "icy", "warm", "The frosty fire kept us toasty all night."),
        W("humid", "💦", "adj", "hot and damp, with wet air", "The humid summer day made my hair frizzy.", "muggy", "dry", "I humid a song in the bath."),
        W("blizzard", "🌨️", "noun", "a huge snowstorm with strong wind", "School was closed because of the blizzard.", "snowstorm", "", "We swam in the warm blizzard at the beach."),
        W("scorching", "🔥", "adj", "very, very hot", "The sand was scorching under our bare feet.", "blazing", "freezing", "The scorching ice cube froze my hand."),
        W("damp", "🧽", "adj", "a little bit wet", "Hang the damp towel on the line to dry.", "moist", "dry", "My cat likes to damp on the windowsill."),
        W("gloomy", "🌫️", "adj", "dark and gray, or sad", "It was a gloomy day with no sun at all.", "dreary", "sunny", "My gloomy ran away with the spoon."),
        W("breeze", "🍃", "noun", "a soft, gentle wind", "A cool breeze blew through the open window.", "wind", "", "I breeze my teeth with toothpaste."),
        W("drought", "🏜️", "noun", "a long time with no rain", "The farmer's plants died in the drought.", "dry spell", "flood", "We drank a cold drought of lemonade.")
      ] },

    { id: "b8", title: "Time Words", emoji: "⏰", sticker: { emoji: "🌲", name: "Ancient Pine" },
      intro: "Is it old or new? Short or long? These words tell about time.",
      joke: { q: "Why did the kid throw the clock out the window?", a: "To see time fly! ⏰" },
      words: [
        W("ancient", "🏛️", "adj", "very, very old, from long ago", "We saw ancient pots that were three thousand years old.", "old", "modern", "My ancient baby brother was born last week."),
        W("modern", "📱", "adj", "new and up to date", "The modern train is fast and quiet.", "new", "ancient", "The dinosaurs lived in modern times."),
        W("brief", "⏱️", "adj", "short, not lasting long", "The teacher gave a brief talk before the test.", "short", "long", "The brief movie lasted all day and all night."),
        W("eventually", "🐢", "adv", "in the end, after some time", "The turtle eventually reached the finish line.", "finally", "", "I eventually my bike to the store."),
        W("recent", "📰", "adj", "happened not long ago", "This is a recent photo from last week.", "new", "old", "The recent dinosaur lived millions of years ago."),
        W("frequent", "🔁", "adj", "happening often", "We take frequent trips to the library.", "regular", "rare", "My frequent is purple with stripes."),
        W("rarely", "🌈", "adv", "not very often", "It rarely snows where my cousins live.", "seldom", "often", "I rarely a cookie from the jar."),
        W("instant", "⚡", "adj", "happening right away", "The magic trick got an instant cheer.", "immediate", "slow", "I sat on the instant to watch TV."),
        W("delay", "🚧", "noun", "a wait that makes something late", "There was a delay, so the plane left late.", "wait", "", "I tucked the delay into bed and read it a story."),
        W("previous", "⏮️", "adj", "the one that came before", "The previous owner painted the house green.", "earlier", "next", "Next year I will be in the previous grade.")
      ] },

    { id: "b9", title: "Thinking Words", emoji: "🧠", sticker: { emoji: "🍄", name: "Thinking Mushroom" },
      intro: "Your brain is busy all day! These words name the jobs your brain does.",
      joke: { q: "Why did the student eat his homework?", a: "The teacher said it was a piece of cake! 🍰" },
      words: [
        W("decide", "⚖️", "verb", "to make up your mind", "I can't decide between the red bike and the blue one.", "choose", "", "The decide hopped into the pond."),
        W("predict", "🔮", "verb", "to guess what will happen next", "Can you predict how the story will end?", "forecast", "", "I predict my lunch on a plate."),
        W("recall", "💭", "verb", "to remember something", "Can you recall what you ate yesterday?", "remember", "forget", "The recall had four legs and a long tail."),
        W("compare", "🍏", "verb", "to see how things are the same and different", "Let's compare a frog and a toad.", "contrast", "", "I compare my hair with a brush."),
        W("imagine", "🌈", "verb", "to make a picture in your mind", "Imagine you could fly like a bird.", "picture", "", "The imagine was too hot, so I blew on it."),
        W("wonder", "❓", "verb", "to be curious and ask yourself questions", "I wonder why the sky is blue.", "ponder", "", "I wonder my dirty clothes in the washer."),
        W("solve", "🧩", "verb", "to find the answer to a problem", "Can you solve this tricky riddle?", "figure out", "", "We solve on the swings at recess."),
        W("estimate", "🫙", "verb", "to make a smart guess about an amount", "Estimate how many jelly beans are in the jar.", "guess", "", "I estimate my sandwich in two bites."),
        W("investigate", "🕵️", "verb", "to find out the facts about something", "The detective will investigate the missing cookies.", "explore", "ignore", "My investigate is fluffy and white."),
        W("prefer", "👍", "verb", "to like one thing better than another", "I prefer apples to bananas.", "favor", "", "We prefer the dishes with soap and water.")
      ] },

    { id: "b10", title: "Helping Words", emoji: "🤝", sticker: { emoji: "🌺", name: "Kind Hibiscus" },
      intro: "Gardens grow best when we help each other. Let's plant some kind words!",
      joke: { q: "What did the big candle say to the little candle?", a: "Want to go out tonight? 🕯️" },
      words: [
        W("cooperate", "🧑‍🤝‍🧑", "verb", "to work together", "If we cooperate, we can clean up fast.", "team up", "", "I cooperate my bed with a soft blanket."),
        W("assist", "🙋", "verb", "to help someone", "Can you assist me with these heavy bags?", "help", "hinder", "The assist sang loudly in the tree."),
        W("include", "🫂", "verb", "to let someone join in", "Always include the new kid in your game.", "involve", "exclude", "I include a hole in the sand at the beach."),
        W("encourage", "📣", "verb", "to give someone hope and courage", "Fans encourage the runners with loud cheers.", "cheer on", "discourage", "My encourage is too small to wear."),
        W("rescue", "🚒", "verb", "to save someone from danger", "Firefighters rescue people from burning buildings.", "save", "", "Can I have a rescue of milk, please?"),
        W("protect", "🛡️", "verb", "to keep someone or something safe", "A helmet will protect your head.", "guard", "harm", "We protect a pie for dessert."),
        W("volunteer", "🙌", "verb", "to offer to help without being asked or paid", "I volunteer to feed the class fish.", "offer", "", "The volunteer was round and bouncy."),
        W("support", "🏗️", "verb", "to hold up or help someone", "Strong poles support the roof of the tent.", "back", "", "I support my toast in the toaster."),
        W("comfort", "🧸", "verb", "to make someone feel better", "I hug my sister to comfort her when she is sad.", "soothe", "upset", "The comfort barked all night long."),
        W("gather", "🧺", "verb", "to bring things or people together", "Let's gather all the toys into the box.", "collect", "scatter", "I gather to the beach on Saturday.")
      ] },

    { id: "b11", title: "What Things Are Like", emoji: "🎨", sticker: { emoji: "🌸", name: "Delicate Blossom" },
      intro: "Hard or soft? Bumpy or smooth? These words describe how things are.",
      joke: { q: "What has hands but cannot clap?", a: "A clock! 🕰️" },
      words: [
        W("fragile", "🥚", "adj", "easy to break", "Carry the eggs gently because they are fragile.", "breakable", "sturdy", "The fragile rock was strong enough to stand on."),
        W("sturdy", "🪑", "adj", "strong and hard to break", "Grandpa built a sturdy table out of oak.", "strong", "fragile", "The sturdy soap bubble popped right away."),
        W("smooth", "🧈", "adj", "flat and even, with no bumps", "The baby's skin is soft and smooth.", "sleek", "rough", "The smooth road was full of bumps and holes."),
        W("rough", "🪵", "adj", "bumpy and not smooth", "The tree bark felt rough on my hand.", "bumpy", "smooth", "I rough my milk through a straw."),
        W("sparkling", "✨", "adj", "shining with little flashes of light", "The lake was sparkling in the sunshine.", "glittering", "dull", "The sparkling mud was brown and dull."),
        W("delicate", "🕸️", "adj", "fine, thin and easy to hurt", "The spider spun a delicate web.", "dainty", "tough", "The delicate truck carried huge rocks."),
        W("ordinary", "🥄", "adj", "plain and normal, nothing special", "It was just an ordinary day at school.", "usual", "unusual", "My ordinary flew to the moon and back."),
        W("unusual", "🦄", "adj", "different from normal, not common", "A purple carrot is an unusual vegetable.", "strange", "ordinary", "I unusual my shoes before bed."),
        W("sticky", "🍯", "adj", "able to stick to things, like glue", "My hands were sticky from the honey.", "gooey", "", "The sticky song was fun to sing."),
        W("transparent", "🪟", "adj", "clear enough to see through", "The window glass is transparent.", "clear", "opaque", "The transparent brick wall hid everything behind it.")
      ] },

    { id: "b12", title: "Sound Words", emoji: "🔊", sticker: { emoji: "🌾", name: "Rustling Wheat" },
      intro: "Listen! These words tell what things sound like.",
      joke: { q: "What kind of music do balloons hate?", a: "Pop music! 🎈" },
      words: [
        W("rumble", "⛈️", "verb", "to make a deep, rolling sound", "My tummy began to rumble before lunch.", "roll", "", "I rumble a picture for my teacher."),
        W("screech", "🦉", "verb", "to make a high, sharp sound", "The car tires screech when the driver stops fast.", "shriek", "", "I screech my hair into a ponytail."),
        W("chirp", "🐦", "verb", "to make a short, high sound like a bird", "Baby birds chirp when they are hungry.", "tweet", "", "I chirp my cereal into a bowl."),
        W("clatter", "🍽️", "noun", "a loud noise of hard things banging", "The pots fell with a loud clatter.", "clang", "", "The clatter was soft and quiet as a feather."),
        W("hum", "🐝", "verb", "to sing with your mouth closed", "I hum a tune while I paint.", "drone", "", "We hum a sandcastle at the beach."),
        W("silent", "🤫", "adj", "with no sound at all", "The library was silent while we read.", "quiet", "noisy", "The silent drum was loud and booming."),
        W("echo", "🏔️", "noun", "a sound that bounces back to you", "We heard our echo in the empty cave.", "rebound", "", "I put an echo on my bed to sleep on."),
        W("crackle", "🪵", "verb", "to make small snapping sounds", "The logs crackle in the campfire.", "snap", "", "I crackle my sister a birthday card."),
        W("thud", "📦", "noun", "a dull sound of something heavy falling", "The box hit the floor with a thud.", "thump", "", "The thud was a tiny squeak like a mouse."),
        W("faint", "🔉", "adj", "very soft and hard to hear or see", "We heard a faint knock at the door.", "soft", "loud", "The faint fire alarm was so loud it hurt my ears.")
      ] },

    { id: "b13", title: "Food Words", emoji: "🍳", sticker: { emoji: "🍓", name: "Sweet Strawberry" },
      intro: "Yum! These words help you talk about food and eating.",
      joke: { q: "Why did the cookie go to the doctor?", a: "It felt crummy! 🍪" },
      words: [
        W("delicious", "😋", "adj", "tasting very, very good", "Grandma makes delicious apple pie.", "tasty", "disgusting", "The delicious mud tasted terrible."),
        W("bland", "🍚", "adj", "having little or no taste", "The soup was bland, so we added salt.", "plain", "spicy", "The bland hot sauce made my mouth burn."),
        W("crunchy", "🥕", "adj", "making a loud sound when you bite it", "Carrots are crunchy and good for you.", "crispy", "soggy", "The crunchy pudding was soft and smooth."),
        W("soggy", "🥣", "adj", "too wet and soft", "My cereal got soggy because I waited too long.", "mushy", "crisp", "The soggy cracker was dry and crisp."),
        W("nourishing", "🥦", "adj", "full of good things that help you grow", "A nourishing breakfast gives you energy.", "healthy", "", "The nourishing truck was parked outside."),
        W("sip", "🧃", "verb", "to drink a tiny bit at a time", "Sip your hot cocoa so you don't burn your tongue.", "taste", "gulp", "I sip my sandwich in big bites."),
        W("devour", "🐺", "verb", "to eat something quickly and hungrily", "The hungry wolf will devour its dinner.", "gobble", "nibble", "I devour my bike to school."),
        W("nibble", "🐹", "verb", "to take tiny bites", "My hamster likes to nibble on seeds.", "munch", "devour", "I nibble on the drums in the school band."),
        W("portion", "🍰", "noun", "one part or serving of something", "Each child got a portion of the cake.", "share", "whole", "My portion barked at the cat."),
        W("ingredient", "🧂", "noun", "one of the things that goes into a recipe", "Flour is the main ingredient in bread.", "item", "", "I ingredient to school on the bus.")
      ] },

    { id: "b14", title: "Adventure Words", emoji: "🗺️", sticker: { emoji: "🌴", name: "Explorer Palm" },
      intro: "Pack your bag! These words are for trips and adventures.",
      joke: { q: "Why don't mountains get cold?", a: "They wear snow caps! 🏔️" },
      words: [
        W("journey", "🧳", "noun", "a long trip from one place to another", "The journey across the country took four days.", "trip", "", "I put a journey on my toast."),
        W("explore", "🧗", "verb", "to travel around a place to learn about it", "Let's explore the woods behind our house.", "discover", "", "I explore my teeth after breakfast."),
        W("destination", "📍", "noun", "the place you are going to", "Our destination is Grandma's farm.", "goal", "start", "My destination ate all the carrots."),
        W("voyage", "⛵", "noun", "a long trip by sea or in space", "The ship's voyage lasted many months.", "cruise", "", "I voyage my hands with soap."),
        W("route", "🛣️", "noun", "the way you go to get somewhere", "We took a new route to the beach.", "path", "", "I planted a route and it grew into a tree."),
        W("distant", "🔭", "adj", "far away", "We could see a distant mountain.", "far", "near", "My distant nose is right on my face."),
        W("guide", "🧑‍✈️", "noun", "a person who shows the way", "Our guide led us through the jungle.", "leader", "follower", "I drank a guide of orange juice."),
        W("challenge", "🧗‍♀️", "noun", "something hard that tests your skills", "Climbing the tall wall was a big challenge.", "test", "", "I fed my challenge a carrot."),
        W("attempt", "🎯", "verb", "to try to do something", "I will attempt to jump over the puddle.", "try", "", "The attempt is green and lives in a pond."),
        W("accomplish", "🏁", "verb", "to finish something you worked hard on", "We can accomplish a lot when we work together.", "achieve", "fail", "I accomplish my hair before school.")
      ] },

    { id: "b15", title: "Smart Words", emoji: "📚", sticker: { emoji: "🌳", name: "Wise Oak" },
      intro: "These are words teachers love! You will see them in class and on tests.",
      joke: { q: "Why did the music teacher need a ladder?", a: "To reach the high notes! 🎵" },
      words: [
        W("research", "💻", "verb", "to look for facts in books or online", "We research sharks for our science report.", "study", "", "My research has fluffy ears and a tail."),
        W("fact", "✅", "noun", "something that is true and can be proven", "It is a fact that the sun is a star.", "truth", "opinion", "I tied my fact with a double knot."),
        W("opinion", "💬", "noun", "what someone thinks or feels about something", "In my opinion, pizza is the best food.", "view", "fact", "I put an opinion in the oven to bake."),
        W("describe", "🖼️", "verb", "to tell what something is like", "Can you describe what your dog looks like?", "explain", "", "We describe in the pool all summer."),
        W("summary", "📝", "noun", "a short telling of the most important parts", "Write a summary of the story in three sentences.", "recap", "", "My summary has a flat tire."),
        W("detail", "🔎", "noun", "a small fact or piece of information", "Look for a detail that tells where the story happens.", "fact", "", "I detail my dog every afternoon."),
        W("evidence", "🧾", "noun", "facts or clues that show something is true", "The muddy paw prints were evidence that the dog came in.", "proof", "", "I evidence my sandwich with mustard."),
        W("topic", "🗂️", "noun", "what something is mostly about", "The topic of my report is volcanoes.", "subject", "", "The topic hopped onto the lily pad."),
        W("organize", "🗃️", "verb", "to put things in order", "Let's organize the books by color.", "arrange", "mess up", "The organize ate a big bowl of soup."),
        W("revise", "✏️", "verb", "to change your work to make it better", "I revise my story to add more detail.", "edit", "", "My revise is in the barn with the cows.")
      ] }
  ];

  var PRAISE = [
    "Blooming brilliant! 🌸", "Your word garden is growing! 🌱", "Hazel is doing a happy wiggle! 🦔💃", "Super word power! 💪",
    "You picked the perfect one! 🌷", "Wow, your brain is in full bloom! 🧠🌼", "High five! ✋ That was awesome!",
    "Sunshine smart! ☀️", "You're a word wizard! 🪄", "That's the way! Hazel is so proud! 💛"
  ];
  var KIND = [
    "Ooh, nice try! Let's look again.", "Good thinking! Read it one more time.", "Almost! Mistakes help our brains grow. 🌱",
    "Brave try! Here's the answer:"
  ];

  var data = { beds: BEDS, praise: PRAISE, kind: KIND };
  root.WG_DATA = data;
  root.WG_BEDS = BEDS;                  // kidbar.js reads stickers from here
  if (typeof module !== "undefined" && module.exports) module.exports = data;
})(typeof window !== "undefined" ? window : globalThis);
