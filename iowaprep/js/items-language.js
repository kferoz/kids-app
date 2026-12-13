/* ============================================================
   Scout's Test Trek: Language block items (Phase 2)
   ------------------------------------------------------------
   Word Analysis (mc4) · Listening (listen) · Spelling, Capitals,
   Punctuation (mistake) · Written Expression (usage + mc4 with ctx).
   All original. Shuffled formats keep the right answer first
   (a: 0); fixed-order formats (mistake, usage) spread `a` over
   A–D, with "No mistakes" / "Correct as it is" right about 1 in 4.
   ctx = a short paragraph shown in a box above the question
         (≤ 60 words; "___" is read aloud as "blank").
   ============================================================ */
(function (root) {
  "use strict";
  var IP = root.IP || require("./data.js");

  function W(id, skill, d, q, o, hint, why) { return { id: id, sub: "wordan", skill: skill, d: d, fmt: "mc4", q: q, o: o, a: 0, hint: hint, why: why }; }
  var LQ = "🎧 Listen to Scout, then choose the answer.";
  function Li(id, skill, d, say, o, hint, why) { return { id: id, sub: "listen", skill: skill, d: d, fmt: "listen", q: LQ, say: say, o: o, a: 0, hint: hint, why: why }; }
  var MQ = {
    spell: "Spelling: which word is spelled wrong? If every word is right, choose \"No mistakes\".",
    homo: "Spelling: which part has a word spelled wrong? If all are right, choose \"No mistakes\".",
    caps: "Capitals: which part has a mistake? If there is none, choose \"No mistakes\".",
    punct: "Punctuation: which part has a mistake? If there is none, choose \"No mistakes\"."
  };
  function M(id, sub, skill, d, kind, parts, a, hint, why) { return { id: id, sub: sub, skill: skill, d: d, fmt: "mistake", q: MQ[kind], o: parts.concat("No mistakes"), a: a, hint: hint, why: why }; }
  var UQ = "Pick the best way to write the underlined part. ";
  function U(id, skill, d, sentence, three, a, hint, why) { return { id: id, sub: "written", skill: skill, d: d, fmt: "usage", q: UQ + sentence, o: three.concat("Correct as it is"), a: a, hint: hint, why: why }; }
  // keep: options stay in this order (numbered choices), a = the right one
  function keep(a, it) { it.keep = true; it.a = a; return it; }
  function E(id, skill, d, q, o, hint, why, ctx) { var it = { id: id, sub: "written", skill: skill, d: d, fmt: "mc4", q: q, o: o, a: 0, hint: hint, why: why }; if (ctx) it.ctx = ctx; return it; }

  IP.addItems([
    /* ================= WORD ANALYSIS ================= */
    /* vowel sounds */
    W("wv1", "wa-vowel", "e", "Which word has the same vowel sound as *cake*?", ["rain", "cat", "car", "ball"], "Say cake slowly. Listen to the middle.", "Cake and rain both have the long a sound, like the letter A says its name."),
    W("wv2", "wa-vowel", "e", "Which word has the same vowel sound as *boat*?", ["snow", "cot", "book", "out"], "Boat has a long o. Which word says o?", "Boat and snow both have the long o sound, even though they use different letters."),
    W("wv3", "wa-vowel", "e", "Which word has the same vowel sound as *feet*?", ["seal", "bed", "fit", "fire"], "Feet has a long e sound.", "Feet and seal both have the long e sound: ee and ea can spell it."),
    W("wv4", "wa-vowel", "m", "Which word has the same vowel sound as *kite*?", ["night", "kit", "wait", "meat"], "Kite says i, like the letter I.", "Kite and night both have the long i sound. In night, igh spells it."),
    W("wv5", "wa-vowel", "m", "Which word has the same vowel sound as *moon*?", ["blue", "book", "mop", "moan"], "Stretch it: mooooon. Book sounds different!", "Moon and blue share the same oo sound. Book has a shorter oo sound."),
    W("wv6", "wa-vowel", "m", "Which word has a SHORT a sound, like *hat*?", ["map", "make", "park", "saw"], "Short a is the sound in apple.", "Hat and map both have short a. Make has a long a."),
    W("wv7", "wa-vowel", "h", "Which word has the same vowel sound as *cow*?", ["house", "snow", "cot", "cue"], "Ow can say two sounds. Which one is in cow?", "Cow and house share the ow sound, like when you say \"ow!\" Snow uses a long o."),
    W("wv8", "wa-vowel", "h", "Which word has the same vowel sound as *bird*?", ["fur", "bead", "bed", "bride"], "Ir, ur and er often sound the same.", "Bird and fur share the same sound: ir and ur both say /er/."),

    /* blends & digraphs */
    W("wc1", "wa-cons", "e", "Which word begins with the same sound as *ship*?", ["shell", "sip", "chip", "hip"], "S and h together make one new sound.", "Ship and shell both start with /sh/."),
    W("wc2", "wa-cons", "e", "Which word begins with the same sound as *chair*?", ["cheese", "car", "hair", "share"], "Ch makes a choo-choo sound.", "Chair and cheese both start with /ch/."),
    W("wc3", "wa-cons", "e", "Which word ends with the same sound as *fish*?", ["brush", "fist", "fit", "rich"], "Say the END of fish: fiSH.", "Fish and brush both end with /sh/."),
    W("wc4", "wa-cons", "m", "Which word begins with the same sound as *thumb*?", ["think", "tub", "fun", "sum"], "Put your tongue between your teeth.", "Thumb and think both start with /th/."),
    W("wc5", "wa-cons", "m", "Which word begins with the same sound as *phone*?", ["fan", "pin", "hone", "pan"], "Ph often makes the same sound as one other letter.", "Ph in phone says /f/, so phone and fan start the same."),
    W("wc6", "wa-cons", "m", "Which word begins with the same blend as *stop*?", ["star", "sock", "top", "shop"], "Listen for TWO sounds at the start of stop.", "Stop and star both start with the blend st: you hear the s AND the t."),
    W("wc7", "wa-cons", "h", "Which word ends with the same sound as *sing*?", ["long", "sink", "sin", "sign"], "Ng makes one sound at the end.", "Sing and long both end with /ng/. Sink ends with a k sound."),
    W("wc8", "wa-cons", "h", "Which word begins with the same blend as *clap*?", ["cloud", "cap", "lap", "crab"], "Clap starts with c AND l.", "Clap and cloud both start with cl. Crab starts with cr."),

    /* prefixes & suffixes */
    W("wf1", "wa-affix", "e", "What does *unhappy* mean?", ["not happy", "very happy", "happy again", "happy before"], "Un- at the start changes the meaning.", "Un- means not, so unhappy means not happy."),
    W("wf2", "wa-affix", "e", "What does *repaint* mean?", ["paint again", "not paint", "paint before", "a painter"], "Re- is like doing it one more time.", "Re- means again, so repaint means paint again."),
    W("wf3", "wa-affix", "e", "What does *helpless* mean?", ["without help", "full of help", "helping again", "a helper"], "-less at the end means without.", "Help + less = without help."),
    W("wf4", "wa-affix", "m", "What does *careful* mean?", ["full of care", "without care", "care again", "before care"], "-ful sounds like full.", "Care + ful = full of care. A careful kid pays attention."),
    W("wf5", "wa-affix", "m", "Which word means \"a person who teaches\"?", ["teacher", "teaching", "reteach", "teaches"], "Which ending can mean a person who does it?", "-er can mean a person who: a teacher teaches, a baker bakes."),
    W("wf6", "wa-affix", "m", "What is the base word in *rebuilding*?", ["build", "rebuild", "built", "ding"], "Cover re- and -ing. What is left?", "Take off re- and -ing and you have the base word build."),
    W("wf7", "wa-affix", "h", "What does *preheat* mean?", ["heat before", "heat again", "not heat", "heat a lot"], "Pre- means before.", "Pre- means before, so you preheat the oven before you bake."),
    W("wf8", "wa-affix", "h", "Which word means \"not agree\"?", ["disagree", "agreeable", "agreement", "agreed"], "Which prefix means not?", "Dis- means not, so disagree means not agree."),
    W("wf9", "wa-affix", "h", "What does *fearless* mean?", ["without fear", "full of fear", "scared again", "a little scared"], "-less means without.", "Fear + less = without fear: very brave!"),

    /* syllables */
    W("wy1", "wa-syll", "e", "How many syllables are in *rabbit*?", ["2", "1", "3", "4"], "Clap it: rab… bit.", "Rab-bit has 2 claps, so 2 syllables."),
    W("wy2", "wa-syll", "e", "How many syllables are in *banana*?", ["3", "2", "4", "1"], "Clap it: ba… na… na.", "Ba-na-na has 3 syllables."),
    W("wy3", "wa-syll", "e", "How many syllables are in *jump*?", ["1", "2", "3", "4"], "Clap it once and see.", "Jump is one beat, so it has 1 syllable."),
    W("wy4", "wa-syll", "m", "Which word has THREE syllables?", ["elephant", "apple", "tiger", "school"], "Clap each word.", "El-e-phant has 3 claps. Ap-ple and ti-ger have 2. School has 1."),
    W("wy5", "wa-syll", "m", "Which word has only ONE syllable?", ["stretch", "pencil", "happy", "open"], "Long words can still have one beat!", "Stretch has lots of letters but only one vowel sound, so it is 1 syllable."),
    W("wy6", "wa-syll", "m", "Which shows *pumpkin* split into syllables?", ["pump-kin", "pu-mpkin", "pumpk-in", "p-umpkin"], "Say it slowly and listen for the break.", "Pump-kin: each part has one vowel sound."),
    W("wy7", "wa-syll", "h", "How many syllables are in *watermelon*?", ["4", "3", "5", "2"], "Clap it: wa… ter… mel… on.", "Wa-ter-mel-on has 4 syllables."),
    W("wy8", "wa-syll", "h", "Which word has the same number of syllables as *butterfly*?", ["dinosaur", "rainbow", "cat", "caterpillar"], "Butterfly has 3 claps. Find another 3.", "But-ter-fly and di-no-saur both have 3 syllables."),

    /* compound words */
    W("wp1", "wa-compound", "e", "Which word is a compound word?", ["rainbow", "rabbit", "happy", "yellow"], "Can you split it into two real words?", "Rain + bow = rainbow. Two real words make one."),
    W("wp2", "wa-compound", "e", "Which two words make *football*?", ["foot + ball", "foo + tball", "fo + otball", "feet + ball"], "Both parts must be real words.", "Foot + ball = football."),
    W("wp3", "wa-compound", "e", "Which word is a compound word?", ["cupcake", "cookie", "candy", "muffin"], "Look for two small words inside.", "Cup + cake = cupcake."),
    W("wp4", "wa-compound", "m", "Which word can join *rain* to make a compound word?", ["coat", "cold", "red", "run"], "Try each one: rain + ___.", "Rain + coat = raincoat."),
    W("wp5", "wa-compound", "m", "Which word can join *snow* to make a compound word?", ["man", "hot", "sing", "tall"], "Try each one: snow + ___.", "Snow + man = snowman ⛄."),
    W("wp6", "wa-compound", "m", "A *bedroom* is…", ["a room with a bed", "a bed in a garden", "a bed for a dog", "a broom for a bed"], "The two parts are clues.", "A bedroom is a room where your bed is."),
    W("wp7", "wa-compound", "h", "Which word is NOT a compound word?", ["kitten", "sunset", "backpack", "starfish"], "Three of them split into two real words.", "Sun + set, back + pack, star + fish. Kitten does not split into two words."),
    W("wp8", "wa-compound", "h", "Which word can join *butter* to make a compound word?", ["fly", "sky", "run", "blue"], "Try each one: butter + ___.", "Butter + fly = butterfly 🦋."),

    /* ================= LISTENING ================= */
    /* details */
    Li("ld1", "l-detail", "e", "Listen. Maria planted three seeds in a blue pot. She put the pot by the kitchen window. What color was the pot?", ["Blue", "Red", "Green", "Yellow"], "Picture Maria's pot.", "Scout said Maria planted the seeds in a blue pot."),
    Li("ld2", "l-detail", "e", "Listen. Tom's family went to the beach on Saturday. They built a sandcastle and ate sandwiches. When did they go to the beach?", ["Saturday", "Sunday", "Monday", "Friday"], "Listen for a day of the week.", "Tom's family went on Saturday."),
    Li("ld3", "l-detail", "e", "Listen. Grandma baked twelve muffins. She gave four of them to the neighbors. Who got some of the muffins?", ["The neighbors", "The teacher", "The mail carrier", "The dog"], "Who did Grandma give them to?", "Grandma gave four muffins to the neighbors."),
    Li("ld4", "l-detail", "m", "Listen. The library is open late on Tuesdays and Thursdays. On those days it closes at eight o'clock. On which day does the library close at eight?", ["Thursday", "Monday", "Friday", "Sunday"], "Two days were named. Which one is here?", "The library closes at eight on Tuesdays and Thursdays. Thursday is the only one in the list."),
    Li("ld5", "l-detail", "m", "Listen. Leo wanted a pet that did not need a big yard. He chose a hamster and named it Peanut. What is the name of Leo's pet?", ["Peanut", "Leo", "Hammy", "Buddy"], "Leo is the boy. What is the pet called?", "Leo named his hamster Peanut."),
    Li("ld6", "l-detail", "m", "Listen. The class rode a bus to the science museum. First, they saw dinosaur bones. After lunch, they watched a show about stars. What did the class see first?", ["Dinosaur bones", "A show about stars", "Their lunch", "The bus driver"], "Listen for the word first.", "First they saw dinosaur bones. The star show came after lunch."),
    Li("ld7", "l-detail", "h", "Listen. Sara needs eggs, milk and bread from the store. She already has eggs at home. What does Sara still need to buy?", ["Milk and bread", "Eggs and milk", "Only eggs", "Eggs, milk and bread"], "She already HAS one of them.", "Sara has eggs, so she still needs milk and bread."),
    Li("ld8", "l-detail", "h", "Listen. Owls hunt at night. Big eyes help them see in the dark, and soft feathers let them fly without a sound. Why can owls fly so quietly?", ["They have soft feathers", "They have big eyes", "They hunt in the day", "They sleep in trees"], "Big eyes help them SEE. What helps them be quiet?", "Soft feathers let owls fly without a sound. Hoo knew?"),

    /* following directions */
    Li("lf1", "l-follow", "e", "Listen to the directions. Put your pencil on the desk, then stand up. What should you do first?", ["Put your pencil on the desk", "Stand up", "Sit down", "Pick up your book"], "Which step came before \"then\"?", "First the pencil goes on the desk, then you stand up."),
    Li("lf2", "l-follow", "e", "Listen. Draw a big circle. Inside the circle, draw a small star. Where does the star go?", ["Inside the circle", "Under the circle", "Next to the circle", "On the back of the paper"], "Listen for a place word.", "Scout said to draw the star inside the circle."),
    Li("lf3", "l-follow", "e", "Listen. Color the big apple red, and color the small apple green. What color is the small apple?", ["Green", "Red", "Yellow", "Blue"], "There were two apples. Which is small?", "The big apple is red. The small apple is green."),
    Li("lf4", "l-follow", "m", "Listen. To make the snack, first spread peanut butter on the bread. Next, add banana slices. Last, put another slice of bread on top. What do you do right after spreading the peanut butter?", ["Add banana slices", "Put bread on top", "Eat the snack", "Spread some jam"], "Right after first comes…", "First peanut butter, NEXT banana slices, last the top slice of bread."),
    Li("lf5", "l-follow", "m", "Listen. Write your name at the top of the page. Then write the date under your name. Where does the date go?", ["Under your name", "Above your name", "At the bottom of the page", "On the back of the page"], "Listen for under or over.", "The date goes under your name."),
    Li("lf6", "l-follow", "m", "Listen. Please line up by the door. Bring only your lunch box and your coat. Leave your backpack at your desk. What should you leave behind?", ["Your backpack", "Your coat", "Your lunch box", "Your shoes"], "Two things come with you. One stays.", "You bring the lunch box and coat, and leave the backpack at your desk."),
    Li("lf7", "l-follow", "h", "Listen. Start at the school. Walk two blocks to the park. Then turn left, and the library is the first building you see. Where do you turn left?", ["At the park", "At the school", "At the library", "At the corner store"], "What do you reach just before you turn?", "You walk to the park, THEN turn left. So you turn at the park."),
    Li("lf8", "l-follow", "h", "Listen. Fold a sheet of paper in half. Open it up, and then cut along the fold line. How many pieces of paper do you have now?", ["Two", "One", "Three", "Four"], "Picture it. One cut down the middle…", "One cut along the middle makes two pieces."),

    /* inference */
    Li("li1", "l-infer", "e", "Listen. Jake put on his mittens, his hat and his warmest coat. He grabbed his sled and ran outside. What was the weather like?", ["Snowy and cold", "Hot and sunny", "Rainy and warm", "Windy and dry"], "Mittens and a sled are clues.", "Mittens, a warm coat and a sled tell you it was snowy and cold."),
    Li("li2", "l-infer", "e", "Listen. Ella's stomach growled. She looked at the clock. It was almost lunchtime. How did Ella feel?", ["Hungry", "Sleepy", "Scared", "Bored"], "A growling tummy + lunchtime…", "A growling stomach near lunchtime means Ella was hungry."),
    Li("li3", "l-infer", "e", "Listen. Ben heard a crash in the kitchen. When he ran in, the cat was sitting next to a broken cup. What most likely happened?", ["The cat knocked over the cup", "Ben dropped the cup", "Mom washed the cup", "The cup fell from the sky"], "Who was right next to the cup?", "The cat was beside the broken cup, so the cat most likely knocked it over."),
    Li("li4", "l-infer", "m", "Listen. Mia smiled from ear to ear. She held up her blue ribbon for everyone to see. How did Mia feel?", ["Proud", "Angry", "Lonely", "Worried"], "A big smile and showing a prize…", "Smiling and showing off a ribbon means Mia felt proud."),
    Li("li5", "l-infer", "m", "Listen. Mr. Green wears a whistle around his neck. He tells the class to run two laps and then play kickball. What is Mr. Green's job?", ["Gym teacher", "Bus driver", "Doctor", "Cook"], "Whistle, laps, kickball…", "A whistle, laps and kickball are clues that Mr. Green is a gym teacher."),
    Li("li6", "l-infer", "m", "Listen. The leaves were turning red and orange. Kids picked apples and pumpkins at the farm. What season was it?", ["Fall", "Spring", "Summer", "Winter"], "When do leaves change color?", "Red and orange leaves, apples and pumpkins all happen in fall."),
    Li("li7", "l-infer", "h", "Listen. Nora tiptoed past her baby brother's room. She whispered when she talked to her dad. Why was Nora so quiet?", ["Her brother was sleeping", "She had a sore throat", "She was playing hide-and-seek", "Her dad was singing"], "Where did she tiptoe?", "Tiptoeing past the baby's room and whispering are clues the baby was asleep."),
    Li("li8", "l-infer", "h", "Listen. Carlos looked out the window and frowned. The soccer field was full of puddles, and dark clouds filled the sky. What will probably happen to the soccer game?", ["It will be canceled", "It will start early", "It will be very hot", "It will be on the beach"], "Puddles + dark clouds + a frown…", "A flooded field and more storm clouds mean the game will probably be canceled."),

    /* ================= SPELLING ================= */
    /* vowel patterns */
    M("sv1", "spell", "s-vowel", "e", "spell", ["boat", "trane", "seed"], 1, "Which vowel team spells the long a in the middle of a word?", "Train is spelled t-r-a-i-n. Ai spells long a in the middle."),
    M("sv2", "spell", "s-vowel", "e", "spell", ["sleap", "road", "play"], 0, "Look at the long e word.", "Sleep is spelled s-l-e-e-p, with ee."),
    M("sv3", "spell", "s-vowel", "e", "spell", ["feet", "coat", "hom"], 2, "One word needs a magic e.", "Home needs a magic e: h-o-m-e."),
    M("sv4", "spell", "s-vowel", "m", "spell", ["bike", "rain", "snow"], 3, "Check each word letter by letter.", "Bike, rain and snow are all spelled right. No mistakes!"),
    M("sv5", "spell", "s-vowel", "m", "spell", ["green", "tode", "lake"], 1, "The animal that hops is spelled with oa.", "The animal is a toad: t-o-a-d."),
    M("sv6", "spell", "s-vowel", "m", "spell", ["dream", "smile", "ryde"], 2, "Long i at the end of a short word: i + consonant + e.", "Ride is spelled r-i-d-e."),
    M("sv7", "spell", "s-vowel", "h", "spell", ["leef", "stone", "mail"], 0, "The one on a tree is spelled with ea.", "A tree's leaf is spelled l-e-a-f."),
    M("sv8", "spell", "s-vowel", "h", "spell", ["throat", "queen", "stray"], 3, "Picture each word. Do they all look right?", "Throat, queen and stray are all correct. No mistakes!"),

    /* adding endings */
    M("sr1", "spell", "s-rules", "e", "spell", ["runing", "jumped", "sitting"], 0, "Short vowel + one consonant: double it before -ing.", "Run has a short u, so double the n: running."),
    M("sr2", "spell", "s-rules", "e", "spell", ["hopping", "bakeing", "played"], 1, "What happens to a final e before -ing?", "Drop the e: bake → baking."),
    M("sr3", "spell", "s-rules", "e", "spell", ["cried", "smiled", "stoped"], 2, "Stop has a short o. What happens to the p?", "Double the p: stop → stopped."),
    M("sr4", "spell", "s-rules", "m", "spell", ["babies", "shopping", "hiked"], 3, "Check the ending rule on each word.", "Babies (y → ies), shopping (double p) and hiked (drop e) are all right."),
    M("sr5", "spell", "s-rules", "m", "spell", ["happyer", "taller", "biggest"], 0, "Consonant + y? Change the y to i.", "Happy → happier: change y to i, then add -er."),
    M("sr6", "spell", "s-rules", "m", "spell", ["making", "swiming", "carried"], 1, "Swim has a short i.", "Double the m: swim → swimming."),
    M("sr7", "spell", "s-rules", "h", "spell", ["ponies", "writing", "funnyest"], 2, "Funny ends in a consonant + y.", "Change y to i: funny → funniest."),
    M("sr8", "spell", "s-rules", "h", "spell", ["planned", "hoping", "tried"], 3, "Hope + ing drops the e.", "Planned (double n), hoping (drop e) and tried (y → i) are all right."),

    /* sound-alike words */
    M("sh1", "spell", "s-homo", "e", "homo", ["ate two apples", "a pear of socks", "the blue sky"], 1, "Which word is a fruit when it should be a set of two?", "Socks come in a pair. A pear is a fruit 🍐."),
    M("sh2", "spell", "s-homo", "e", "homo", ["I can sea the ship", "a deer in the woods", "the sun is hot"], 0, "Do you see with your eyes or sea with your eyes?", "You see with your eyes. The sea is the ocean."),
    M("sh3", "spell", "s-homo", "e", "homo", ["read a book", "meet my friend", "the bare ate honey"], 2, "Which animal loves honey?", "The animal is a bear. Bare means with nothing on it."),
    M("sh4", "spell", "s-homo", "m", "homo", ["their new house", "a knight in armor", "the wind blew"], 3, "Think about the meaning of each word.", "Their (belongs to them), knight (a soldier) and blew (the wind moved) all fit. No mistakes!"),
    M("sh5", "spell", "s-homo", "m", "homo", ["too dogs barked", "a hole in my sock", "the right answer"], 0, "How many dogs?", "The number is two. Too means also or very."),
    M("sh6", "spell", "s-homo", "m", "homo", ["go to the store", "wait won minute", "the sea is deep"], 1, "Won is what you do in a game.", "Wait one minute. One is the number 1."),
    M("sh7", "spell", "s-homo", "h", "homo", ["I knew the answer", "the rain fell", "wear is my hat"], 2, "Which word asks about a place?", "Where asks about a place. You wear clothes."),
    M("sh8", "spell", "s-homo", "h", "homo", ["a flower in the yard", "buy some bread", "the main road"], 3, "Flour or flower? Buy or by? Check each.", "Flower (a plant), buy (pay for) and road (a street) are all right."),

    /* tricky words */
    M("st1", "spell", "s-tricky", "e", "spell", ["becuz", "said", "friend"], 0, "This word starts with be-.", "Because is spelled b-e-c-a-u-s-e."),
    M("st2", "spell", "s-tricky", "e", "spell", ["people", "sed", "again"], 1, "This word has ai, even though you don't hear it.", "Said is spelled s-a-i-d."),
    M("st3", "spell", "s-tricky", "m", "spell", ["laugh", "often", "frend"], 2, "Think: a friend is there to the END.", "Friend is spelled f-r-i-e-n-d."),
    M("st4", "spell", "s-tricky", "m", "spell", ["because", "enough", "beautiful"], 3, "Snap a picture of each word with your eyes.", "Because, enough and beautiful are all spelled right."),
    M("st5", "spell", "s-tricky", "m", "spell", ["Wensday", "answer", "quiet"], 0, "Say it the funny way: Wed-NES-day.", "Wednesday has a hidden d and e: W-e-d-n-e-s-d-a-y."),
    M("st6", "spell", "s-tricky", "h", "spell", ["different", "enuff", "through"], 1, "This word ends in -ough.", "Enough is spelled e-n-o-u-g-h."),
    M("st7", "spell", "s-tricky", "h", "spell", ["favorite", "minute", "beutiful"], 2, "Beautiful has three vowels in a row near the start.", "Beautiful is spelled b-e-a-u-t-i-f-u-l."),
    M("st8", "spell", "s-tricky", "h", "spell", ["library", "answer", "thought"], 3, "Library has two r's. Answer has a silent w.", "Library, answer and thought are all right. No mistakes!"),

    /* ================= CAPITALIZATION ================= */
    /* names & places */
    M("cn1", "caps", "c-names", "e", "caps", ["My dog rex", "likes to chase", "balls in the yard."], 0, "A pet's name is a special name.", "Rex is the dog's name, so it needs a capital R."),
    M("cn2", "caps", "c-names", "e", "caps", ["We drove to", "lake michigan", "for a picnic."], 1, "Is this a special place?", "Lake Michigan is the name of a lake: capital L and M."),
    M("cn3", "caps", "c-names", "e", "caps", ["My best friend", "lives on", "maple street."], 2, "Street names are special names.", "Maple Street is a street's name: capital M and S."),
    M("cn4", "caps", "c-names", "m", "caps", ["Aunt Lily visited", "us in Denver", "last week."], 3, "Check every name and place.", "Aunt Lily and Denver both have capitals. No mistakes!"),
    M("cn5", "caps", "c-names", "m", "caps", ["Last summer, uncle Joe", "took us fishing", "in Florida."], 0, "Uncle is part of his name here.", "Uncle Joe is a name, so Uncle needs a capital U."),
    M("cn6", "caps", "c-names", "m", "caps", ["We saw a movie", "with Kai and maya", "after school."], 1, "Look at both names.", "Maya is a person's name, so it needs a capital M."),
    M("cn7", "caps", "c-names", "h", "caps", ["My family went to", "the park near", "the mississippi river."], 2, "Which is the name of one special river?", "The Mississippi River is a river's name: capital M and R."),
    M("cn8", "caps", "c-names", "h", "caps", ["We walked to", "the Park after", "dinner."], 1, "Is it a special park's name, or just any park?", "\"The park\" is not a name, so park should NOT have a capital."),
    M("cn9", "caps", "c-names", "h", "caps", ["The city of Boston", "has an old", "harbor."], 3, "City is not part of the name here.", "Boston has its capital, and city and harbor are not names. No mistakes!"),

    /* days, months, holidays */
    M("cd1", "caps", "c-dates", "e", "caps", ["On saturday we", "played games", "at Grandma's house."], 0, "Days of the week are special.", "Saturday is a day of the week: capital S."),
    M("cd2", "caps", "c-dates", "e", "caps", ["My birthday is", "in june, and I", "will be nine."], 1, "Months are special.", "June is a month, so it needs a capital J."),
    M("cd3", "caps", "c-dates", "e", "caps", ["We eat turkey", "every year on", "thanksgiving."], 2, "Holidays are special.", "Thanksgiving is a holiday, so it needs a capital T."),
    M("cd4", "caps", "c-dates", "m", "caps", ["School starts in", "August, after", "a long summer."], 3, "Seasons are not special names.", "August has its capital, and summer is a season, so it stays small."),
    M("cd5", "caps", "c-dates", "m", "caps", ["Every Winter we", "go sledding on", "the big hill."], 0, "Seasons do not get capitals.", "Winter is a season, so it should be lowercase: winter."),
    M("cd6", "caps", "c-dates", "m", "caps", ["Our class party", "is on friday,", "October 30."], 1, "Check the day of the week.", "Friday is a day of the week: capital F."),
    M("cd7", "caps", "c-dates", "h", "caps", ["In the spring,", "we plant seeds. On", "earth day we pick up trash."], 2, "Is one of these a holiday?", "Earth Day is a holiday: capital E and D."),
    M("cd8", "caps", "c-dates", "h", "caps", ["On Monday, May 4,", "we will visit", "the zoo."], 3, "Check the day and the month.", "Monday and May both have capitals. No mistakes!"),

    /* titles */
    M("ct1", "caps", "c-titles", "e", "caps", ["My favorite book", "is The lost Puppy.", "It is so funny."], 1, "Big words in a book title get capitals.", "The title is The Lost Puppy: lost needs a capital L."),
    M("ct2", "caps", "c-titles", "e", "caps", ["We saw dr. Kim", "at the clinic", "this morning."], 0, "A title before a name gets a capital.", "Dr. Kim: the title Dr. needs a capital D."),
    M("ct3", "caps", "c-titles", "e", "caps", ["Mrs. Patel read", "us a story called", "The Big red Barn."], 2, "Every big word in the title needs a capital.", "The title is The Big Red Barn: red needs a capital R."),
    M("ct4", "caps", "c-titles", "m", "caps", ["Mr. Ortiz showed us", "the movie", "Space Pups."], 3, "Check the title and the person's title.", "Mr. Ortiz and Space Pups both have their capitals. No mistakes!"),
    M("ct5", "caps", "c-titles", "m", "caps", ["Today ms. Lopez", "read a poem", "to the class."], 0, "Ms., Mrs., Mr. and Dr. get capitals.", "Ms. Lopez: Ms. needs a capital M."),
    M("ct6", "caps", "c-titles", "m", "caps", ["I just finished", "Fun Facts About whales.", "It was great."], 1, "The last word of a title always gets a capital.", "The title is Fun Facts About Whales: Whales needs a capital W."),
    M("ct7", "caps", "c-titles", "h", "caps", ["Grandpa gave me", "a book called", "A Trip to the moon."], 2, "Small words like to and the stay small. Big words don't.", "The title is A Trip to the Moon: Moon needs a capital M."),
    M("ct8", "caps", "c-titles", "h", "caps", ["Dr. Brown's new book", "is called", "The Day the Rain Stopped."], 3, "A small word like the stays small inside a title.", "The first word and the big words have capitals, and the middle \"the\" stays small. No mistakes!"),

    /* sentence starts & I */
    M("cs1", "caps", "c-start", "e", "caps", ["my brother and", "I like to", "play tag."], 0, "How does every sentence start?", "A sentence starts with a capital: My."),
    M("cs2", "caps", "c-start", "e", "caps", ["Last night", "i saw an owl", "in our tree."], 1, "The word I is always…", "The word I is always a capital letter."),
    M("cs3", "caps", "c-start", "e", "caps", ["We ran home.", "It started", "to rain. then it got cold."], 2, "Look after each period.", "A new sentence starts after the period: Then."),
    M("cs4", "caps", "c-start", "m", "caps", ["Dad and I", "built a fort.", "It was huge."], 3, "Check each sentence start and the word I.", "Dad, I and It all have capitals. No mistakes!"),
    M("cs5", "caps", "c-start", "m", "caps", ["the bus was late,", "so we", "walked to school."], 0, "Look at the very first word.", "The sentence must start with a capital: The."),
    M("cs6", "caps", "c-start", "m", "caps", ["Mom said,", "\"put on your boots.\"", "We went outside."], 1, "What someone says starts with a capital.", "A quote starts with a capital: Mom said, \"Put on your boots.\""),
    M("cs7", "caps", "c-start", "h", "caps", ["Can you help me?", "My kite is", "stuck. it is in the tree."], 2, "Find the period. What comes after it?", "After the period a new sentence starts: It."),
    M("cs8", "caps", "c-start", "h", "caps", ["Sam asked,", "\"Where is my hat?\"", "I said, \"It is here.\""], 3, "Check the quotes and the word I.", "Both quotes start with capitals and I is a capital. No mistakes!"),

    /* ================= PUNCTUATION ================= */
    /* end marks */
    M("pe1", "punct", "p-end", "e", "punct", ["Where is my shoe.", "It was here.", "Now it is gone."], 0, "Which sentence is asking?", "\"Where is my shoe?\" asks a question, so it needs a question mark."),
    M("pe2", "punct", "p-end", "e", "punct", ["We went outside.", "The sun was hot?", "We got ice cream."], 1, "Is every sentence that ends in ? really asking?", "\"The sun was hot.\" tells something, so it ends with a period."),
    M("pe3", "punct", "p-end", "e", "punct", ["Look out!", "The ball is coming.", "Did you catch it."], 2, "Which one asks?", "\"Did you catch it?\" asks, so it needs a question mark."),
    M("pe4", "punct", "p-end", "m", "punct", ["What a great day!", "We swam all morning.", "Can we go again?"], 3, "Check each end mark.", "Strong feeling (!), telling (.) and asking (?) are all right. No mistakes!"),
    M("pe5", "punct", "p-end", "m", "punct", ["Is it time for lunch.", "I am so hungry!", "Let's eat soon."], 0, "Questions often start with is, can, do or where.", "\"Is it time for lunch?\" asks, so it needs a question mark."),
    M("pe6", "punct", "p-end", "m", "punct", ["The bell rang.", "Where are you going.", "Come back here!"], 1, "Where… starts a question.", "\"Where are you going?\" needs a question mark."),
    M("pe7", "punct", "p-end", "h", "punct", ["Help! My kite", "is stuck. Can", "you reach it."], 2, "\"Can you reach it\" is asking.", "Can you reach it? It asks, so it ends with a question mark."),
    M("pe8", "punct", "p-end", "h", "punct", ["Wow, that frog", "can jump high!", "How did it do that?"], 3, "Check every end mark.", "The ! shows strong feeling and the ? ends a question. No mistakes!"),

    /* commas */
    M("pc1", "punct", "p-comma", "e", "punct", ["We have cats dogs,", "and fish at", "our house."], 0, "A list needs commas between the things.", "The list should be cats, dogs, and fish: a comma after cats."),
    M("pc2", "punct", "p-comma", "e", "punct", ["My cousin lives in", "Dallas Texas", "with her mom."], 1, "A city and a state need something between them.", "Put a comma between a city and a state: Dallas, Texas."),
    M("pc3", "punct", "p-comma", "e", "punct", ["I was born", "on a Tuesday. It was", "March 3 2017."], 2, "Dates need a comma too.", "Put a comma between the day and the year: March 3, 2017."),
    M("pc4", "punct", "p-comma", "m", "punct", ["Dear Grandma,", "Thank you for the hat.", "Love, Ava"], 3, "Check the greeting and the closing of the letter.", "Dear Grandma, and Love, Ava both have their commas. No mistakes!"),
    M("pc5", "punct", "p-comma", "m", "punct", ["Dear Uncle Ben", "We miss you.", "Please visit soon."], 0, "How does a letter's greeting end?", "A greeting ends with a comma: Dear Uncle Ben,"),
    M("pc6", "punct", "p-comma", "m", "punct", ["We bought milk,", "eggs bread, and", "cheese at the store."], 1, "Look for a missing comma in the list.", "The list needs a comma after eggs: milk, eggs, bread, and cheese."),
    M("pc7", "punct", "p-comma", "h", "punct", ["Our trip began", "on May 1, 2025, in", "Boise Idaho."], 2, "Check the city and state.", "Boise, Idaho needs a comma between the city and the state."),
    M("pc8", "punct", "p-comma", "h", "punct", ["Yes, I can come.", "I will bring chips,", "cups, and plates."], 3, "Check after yes and in the list.", "\"Yes,\" has its comma and the list has commas. No mistakes!"),

    /* apostrophes */
    M("pa1", "punct", "p-apos", "e", "punct", ["I cant find", "my blue cap.", "Have you seen it?"], 0, "Can not, made short, needs a mark.", "Can't is short for can not, so it needs an apostrophe: can't."),
    M("pa2", "punct", "p-apos", "e", "punct", ["That is", "Lilys bike.", "It is red."], 1, "Who owns the bike?", "The bike belongs to Lily, so it is Lily's bike."),
    M("pa3", "punct", "p-apos", "e", "punct", ["We played outside.", "Then we went in.", "It wasnt sunny."], 2, "Was not, made short…", "Wasn't is short for was not, so it needs an apostrophe."),
    M("pa4", "punct", "p-apos", "m", "punct", ["The cat's bowl", "is empty. Don't", "forget to fill it."], 3, "Check each apostrophe.", "Cat's (owning) and don't (do not) are both right. No mistakes!"),
    M("pa5", "punct", "p-apos", "m", "punct", ["Three bird's", "sat on", "the fence."], 0, "Do the birds own something, or are there just more than one?", "Just more than one bird means birds, with no apostrophe."),
    M("pa6", "punct", "p-apos", "m", "punct", ["I think", "its going", "to snow."], 1, "Can you say \"it is going to snow\"?", "It is → it's. Use the apostrophe when it means it is."),
    M("pa7", "punct", "p-apos", "h", "punct", ["We'll walk to", "the park and play", "on Sams swing."], 2, "Whose swing?", "The swing belongs to Sam, so it is Sam's swing."),
    M("pa8", "punct", "p-apos", "h", "punct", ["The kids' coats", "are on hooks. They're", "drying off."], 3, "When many kids own something, the apostrophe goes after the s.", "Kids' (many kids own the coats) and they're (they are) are both right. No mistakes!"),

    /* quotation marks */
    M("pq1", "punct", "p-quote", "e", "punct", ["Let's go, said Mom.", "We grabbed", "our bags."], 0, "What were Mom's exact words?", "Mom's words need quotation marks: \"Let's go,\" said Mom."),
    M("pq2", "punct", "p-quote", "e", "punct", ["Max shouted,", "\"Look at that rainbow!", "It was huge."], 1, "Quotation marks come in pairs.", "Max's words need a closing mark: \"Look at that rainbow!\""),
    M("pq3", "punct", "p-quote", "e", "punct", ["After dinner,", "Grandpa asked,", "Who wants pie?"], 2, "What did Grandpa say?", "Grandpa's words need quotation marks: \"Who wants pie?\""),
    M("pq4", "punct", "p-quote", "m", "punct", ["\"I found it!\"", "Lena yelled.", "We all cheered."], 3, "Check the quote and its end mark.", "Lena's words are inside quotation marks with the ! inside too. No mistakes!"),
    M("pq5", "punct", "p-quote", "m", "punct", ["\"Can I help\" asked Ben.", "Dad said yes.", "They fixed it."], 0, "Ben is asking. What mark is missing inside the quote?", "Ben asked a question: \"Can I help?\" asked Ben. The ? goes inside."),
    M("pq6", "punct", "p-quote", "m", "punct", ["The teacher said,", "\"Please line up\".", "We lined up."], 1, "Does the period go inside or outside?", "The period goes INSIDE the quotation marks: \"Please line up.\""),
    M("pq7", "punct", "p-quote", "h", "punct", ["\"It is cold,\"", "said Kim. Jo said,", "I will get a coat."], 2, "Who is talking in the last part?", "Jo's words need quotation marks: \"I will get a coat.\""),
    M("pq8", "punct", "p-quote", "h", "punct", ["\"Wait for me,\"", "called Tess.", "\"I'm coming too!\""], 3, "Check each pair of quotation marks.", "Both of Tess's quotes have marks on each side, with commas and end marks inside. No mistakes!"),

    /* ================= WRITTEN EXPRESSION ================= */
    /* word usage */
    U("wu1", "we-usage", "e", "Last night, we [[eat]] pizza for dinner.", ["ate", "eating", "eats"], 0, "Last night means it already happened.", "Last night is the past, so the word is ate."),
    U("wu2", "we-usage", "e", "The dogs [[is]] barking at the mail carrier.", ["be", "are", "was"], 1, "One dog or many dogs?", "Many dogs → are: \"The dogs are barking.\""),
    U("wu3", "we-usage", "e", "Mia and I [[goes]] to the same school.", ["going", "gone", "go"], 2, "Mia and I is two people.", "Two people → go: \"Mia and I go to the same school.\""),
    U("wu4", "we-usage", "m", "She [[has]] two pet turtles.", ["have", "haves", "having"], 3, "Read it out loud. Does it sound right already?", "\"She has two pet turtles\" is right. Correct as it is!"),
    U("wu5", "we-usage", "m", "Tomorrow, my class [[visited]] the zoo.", ["will visit", "visits", "visiting"], 0, "Tomorrow has not happened yet.", "Tomorrow is the future, so the class will visit the zoo."),
    U("wu6", "we-usage", "m", "This is the [[bigger]] tree in the whole park.", ["big", "biggest", "more big"], 1, "Comparing with the WHOLE park, not just one tree.", "Comparing with all the trees uses -est: biggest."),
    U("wu7", "we-usage", "h", "[[Him and me]] played catch after school.", ["He and me", "Him and I", "He and I"], 2, "Try each one alone: Him played? He played?", "He played and I played, so \"He and I played catch.\""),
    U("wu8", "we-usage", "h", "The geese [[flew]] south for the winter.", ["flied", "flown", "flyed"], 3, "Fly is a tricky past-tense word.", "The past of fly is flew. Correct as it is!"),
    U("wu9", "we-usage", "h", "Jo [[don't]] like loud noises.", ["doesn't", "aren't", "isn't"], 0, "Jo is one person: Jo does…", "With one person, use doesn't: \"Jo doesn't like loud noises.\""),

    /* complete sentences */
    E("wn1", "we-sentence", "e", "Which is a complete sentence?", ["The frog jumped into the pond.", "Jumped into the pond.", "The green frog.", "Into the pond."], "It needs a who AND what they did.", "The frog (who) jumped into the pond (what it did). That's complete!"),
    E("wn2", "we-sentence", "e", "Which is NOT a complete sentence?", ["Under the big table.", "Lucy reads every night.", "The baby laughed.", "We ate soup."], "Which one has no who and no action?", "\"Under the big table\" has no who and no action word."),
    U("wn3", "we-sentence", "m", "[[It rained we stayed inside.]]", ["It rained, so we stayed inside.", "It rained we, stayed inside.", "It rained so, we stayed inside."], 0, "Two sentences are mashed together. How can you join them?", "Join them with a comma and so: \"It rained, so we stayed inside.\""),
    U("wn4", "we-sentence", "m", "[[Running down the hill.]]", ["Ran down the hill.", "Running down the hill fast.", "Jen ran down the hill."], 2, "Who is running?", "A sentence needs a who: \"Jen ran down the hill.\""),
    U("wn5", "we-sentence", "m", "[[My brother likes trucks, and he has ten of them.]]", ["My brother likes trucks he has ten of them.", "My brother likes trucks. And ten of them.", "My brother likes, trucks and he has ten of them."], 3, "Is it already two parts joined the right way?", "A comma and \"and\" join the two parts correctly. Correct as it is!"),
    U("wn6", "we-sentence", "h", "[[I wanted to swim the pool was closed.]]", ["I wanted to swim, but the pool was closed.", "I wanted to swim and, the pool was closed.", "I wanted, to swim the pool was closed."], 0, "The two ideas don't match. Which joining word shows that?", "But joins two ideas that go against each other: \"…, but the pool was closed.\""),
    E("wn7", "we-sentence", "h", "Which sentence is written correctly?", ["Kim and Lee painted a big mural.", "Kim and Lee painted a big mural it was blue.", "Painted a big mural.", "Kim and Lee a big mural."], "Find the one with a who, an action, and only one sentence.", "\"Kim and Lee painted a big mural.\" has who + action, and nothing is mashed together."),
    U("wn8", "we-sentence", "h", "The bus [[came. Late today.]]", ["came late. Today.", "came late today.", "came, late. today."], 1, "\"Late today\" can't stand alone.", "\"The bus came late today.\" is one complete sentence."),

    /* topic sentences */
    E("wt1", "we-topic", "e", "Which is the best topic sentence for this paragraph?", ["Bats are amazing night animals.", "I have a pet cat.", "Bugs live everywhere.", "Caves are dark."], "What are ALL the sentences about?", "Every sentence tells about bats at night, so \"Bats are amazing night animals\" covers them all.", "___ Bats sleep upside down during the day. At night, they fly out to catch bugs. One bat can eat hundreds of bugs in a night."),
    keep(3, E("wt2", "we-topic", "e", "Which sentence does NOT belong in this paragraph?", ["Sentence 1", "Sentence 2", "Sentence 3", "Sentence 4"], "Which one is not about the class garden?", "Sentence 4 is about a truck, not the garden.", "(1) Our class garden is full of life. (2) Tomatoes grow along the fence. (3) Bees buzz around the sunflowers. (4) My uncle drives a truck.")),
    E("wt3", "we-topic", "m", "Which is the best topic sentence for this paragraph?", ["Here is how to build a snowman.", "Snow is cold and white.", "Carrots are orange.", "I like summer best."], "The paragraph gives steps. Steps for what?", "The sentences are steps for building a snowman, so the topic sentence tells that.", "___ First, you need a big pile of snow. Then you roll three big balls. Last, you add a carrot nose and two button eyes."),
    keep(2, E("wt4", "we-topic", "m", "Which sentence does NOT belong in this paragraph?", ["Sentence 1", "Sentence 2", "Sentence 3", "Sentence 4"], "What is the paragraph about?", "The paragraph is about recess. Sentence 3 is about sharks.", "(1) Recess is the best part of my day. (2) I play tag with my friends. (3) Sharks have many rows of teeth. (4) Sometimes we swing as high as we can.")),
    E("wt5", "we-topic", "m", "Which sentence tells MORE about the topic?", ["Some dogs guide people who cannot see.", "My cat sleeps all day.", "Dogs have four legs and fur.", "Fish swim in a bowl."], "The topic is how dogs HELP people.", "Guiding people who cannot see is a way dogs help. Four legs is about dogs, but not about helping.", "Dogs can help people in many ways. ___"),
    keep(1, E("wt6", "we-topic", "h", "Which sentence does NOT belong in this paragraph?", ["Sentence 1", "Sentence 2", "Sentence 3", "Sentence 4"], "Which bird is a different topic?", "The paragraph is about penguins. Sentence 2 is about parrots.", "(1) Penguins are birds that cannot fly. (2) Parrots can learn to talk. (3) Penguins use their wings to swim fast. (4) Many penguins live where it is icy.")),
    E("wt7", "we-topic", "h", "Which is the best topic sentence for this paragraph?", ["Frogs need water to live.", "Frogs are green.", "Ponds are fun to visit.", "Eggs come in many sizes."], "Every sentence mentions water. Why?", "Each detail shows frogs need water, so \"Frogs need water to live\" covers them all.", "___ Some frogs live in ponds, and some live near streams. Most frogs lay their eggs in water. Even grown frogs must keep their skin wet."),
    E("wt8", "we-topic", "h", "Which is the best ENDING sentence for this paragraph?", ["It was a day I will never forget.", "Sand is made of tiny rocks.", "Next week I have a test.", "Some beaches are rocky."], "A good ending wraps up the whole day.", "\"It was a day I will never forget\" wraps up the perfect beach day.", "Saturday was a perfect day at the beach. We built a tall sandcastle. We splashed in the waves. ___"),

    /* order & details */
    E("wo1", "we-order", "e", "Which order makes the most sense?", ["2, 1, 3", "1, 2, 3", "3, 2, 1", "1, 3, 2"], "Find the sentence with First.", "First socks (2), then shoes (1), last tie the laces (3).", "(1) Then I put on my shoes. (2) First I put on my socks. (3) Last I tie the laces."),
    E("wo2", "we-order", "e", "Which sentence fits best in the blank?", ["Water it and put it in the sun.", "Seeds come in many shapes.", "Pots can be made of clay.", "Flowers smell nice."], "What do you do after planting, before it sprouts?", "After planting, you water the seed and give it sun. Then it sprouts.", "Plant a seed in a pot. ___ Soon a little sprout will pop up."),
    E("wo3", "we-order", "m", "Which order makes the most sense?", ["2, 4, 1, 3", "1, 2, 3, 4", "2, 1, 4, 3", "4, 2, 1, 3"], "What do you do before a cake can bake?", "Mix (2), pour into a pan (4), take it out of the oven (1), eat (3).", "(1) The cake came out of the oven. (2) We mixed flour, eggs and sugar. (3) We ate a slice with milk. (4) We poured the batter into a pan."),
    E("wo4", "we-order", "m", "Which sentence fits best in the blank?", ["Next, we watched the seals play.", "Finally, we went home.", "Lions eat meat.", "I like tigers."], "The blank is between First and Finally.", "First, NEXT, finally: \"Next, we watched the seals play\" fits the middle.", "Our trip to the zoo was fun. First, we saw the lions. ___ Finally, we fed the goats."),
    E("wo5", "we-order", "m", "Which sentence gives the BEST detail after \"The storm was very strong.\"?", ["It knocked down two big trees.", "It was on a Tuesday.", "I have a raincoat.", "Storms happen."], "Which one SHOWS that it was strong?", "Knocking down two big trees shows how strong the storm was."),
    E("wo6", "we-order", "h", "Which order makes the most sense?", ["2, 4, 1, 3", "2, 1, 4, 3", "4, 2, 1, 3", "1, 2, 3, 4"], "What comes first in a butterfly's life?", "Egg hatches (2), caterpillar eats and grows (4), chrysalis (1), butterfly (3).", "(1) Next, the caterpillar makes a chrysalis. (2) A tiny caterpillar hatches from an egg. (3) Finally, a butterfly comes out. (4) It eats leaves and grows big."),
    E("wo7", "we-order", "h", "Kim is writing about her new puppy. Which sentence gives the most details?", ["My fluffy brown puppy chews my socks.", "I have a puppy.", "It is a dog.", "The puppy is nice."], "Which one helps you SEE the puppy?", "Fluffy, brown and chews my socks are details that paint a picture."),
    keep(1, E("wo8", "we-order", "h", "Where should this sentence go? \"I ran down the stairs as fast as I could.\"", ["Before 1", "Between 1 and 2", "Between 2 and 3", "After 3"], "When would you run down the stairs?", "She woke up late (1), ran down the stairs (new), and still missed the bus (2).", "(1) I woke up late. (2) I missed the bus anyway. (3) So, Mom drove me to school."))
  ]);
})(typeof window !== "undefined" ? window : this);
