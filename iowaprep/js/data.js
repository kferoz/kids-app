/* ============================================================
   Scout's Test Trek: camps, skills, tricks, stickers, jokes
   ------------------------------------------------------------
   One camp per Iowa Level 9 subtest (Grade 3), plus the Test Tour.
   Items live in items-*.js and call IP.addItems / IP.addPassages,
   so a camp is "ready" once it has items. See PROMPTS.md for the
   full data contract. Every question in this app is original:
   Iowa-style practice, not official Iowa Assessments material.
   ============================================================ */
(function (root) {
  "use strict";

  // skill: { id, name, trick: { t: title, l: [3 short lines], ex: worked example } }
  function K(id, name, t, l, ex) { return { id: id, name: name, trick: t ? { t: t, l: l, ex: ex } : null }; }
  function L(name, emoji, href) { return { name: name, emoji: emoji, href: href }; }

  var SUBTESTS = [
    { id: "tour", name: "Test Tour", emoji: "🧭", color: "#7048e8", phase: 1, tour: true,
      blurb: "See how the test looks: bubbles, question types and smart tricks.",
      skills: [
        K("t-bubble", "Bubble answers", "Every answer has a letter", ["Each choice has a letter: A, B, C or D.", "On paper you fill the bubble with that letter.", "Fill it dark and all the way. One bubble per question!"], "Question 1 → answer B → fill ⓑ like this: ●"),
        K("t-formats", "Question types", "Meet the question types", ["Some questions ask you to find a MISTAKE, or say \"No mistakes\".", "\"Not given\" means the right answer is not in the list.", "Some questions are read out loud. Listen carefully!"], "7 + 6 = ? A 12  B 14  C 15  D 11  E Not given → 13 is missing, so E!"),
        K("t-tips", "Smart test tricks", "Scout's smart tricks", ["Read ALL the choices before you pick.", "Cross out answers you know are wrong.", "Stuck? Make your best guess and keep going."], "Which is a fruit? A rock  B apple  C shoe  D cloud → cross out rock, shoe, cloud → B!")
      ] },
    { id: "reading", name: "Reading", emoji: "📖", color: "#1c7ed6", phase: 1,
      blurb: "Stories, poems and articles with questions about them.",
      links: [L("Koa's Reading Gym", "🐨", "../readgym/index.html"), L("Reading Detectives", "🔍", "../detectives/index.html"), L("Clue Island", "🏝️", "../clueisland/index.html")],
      skills: [
        K("r-main", "Main idea", "Find the BIG idea", ["Ask: what is this MOSTLY about?", "The main idea covers the whole text, not one small part.", "A good title often tells the main idea."], "A story tells about a lost kite, a ladder and a fix. Mostly about? → getting the kite back."),
        K("r-detail", "Details & facts", "Look back and find it", ["The answer is written in the text.", "Find a key word from the question in the text.", "Read the sentences around it to check."], "Who helped? Find \"helped\" or a name → \"Mr. Ortiz walked by…\""),
        K("r-seq", "Sequence", "First, next, last", ["Watch for order words: first, then, after, finally.", "\"Right after\" means the very next thing.", "Put your finger on each event in the text."], "Dig a hole → lay eggs → cover them → swim away."),
        K("r-cause", "Cause & effect", "Why did it happen?", ["The cause is WHY. The effect is WHAT happened.", "Clue words: because, so, since, that is why.", "Ask: what made this happen?"], "The wind pushed the kite (cause), so it got stuck (effect)."),
        K("r-infer", "Inference", "Read between the lines", ["The text gives clues but does not say it.", "Clues + what you know = inference.", "Check: does the text back up my answer?"], "\"Her eyes filled with tears.\" Not written: she is sad. Clue + what you know!"),
        K("r-feat", "Text features & craft", "Use the text's tools", ["Headings tell what a part is about.", "Bold words and captions teach key facts.", "Ask: why did the author write this: to teach, to tell a story or to persuade?"], "Want winter facts? Look under the heading \"Winter Rest\".")
      ] },
    { id: "vocab", name: "Vocabulary", emoji: "🔤", color: "#2f9e44", phase: 1,
      blurb: "What words mean: same, opposite and words with two meanings.",
      links: [L("Hazel's Word Garden", "🌱", "../wordgarden/index.html"), L("Bo & Jo's Word Twins", "👯", "../wordtwins/index.html"), L("Dictionary Dash", "📖", "../dictionary/index.html")],
      skills: [
        K("v-mean", "Word meaning", "Swap the word", ["Read the little phrase.", "Try each choice in place of the underlined word.", "Keep the one that means the same."], "a <u>huge</u> elephant → a VERY BIG elephant ✔"),
        K("v-ctx", "Context clues", "Be a clue detective", ["Read the whole sentence, not just the word.", "Look for clue words that explain it.", "Put your guess in the sentence. Does it make sense?"], "\"The puppy was so drowsy it fell asleep.\" Fell asleep → drowsy = sleepy."),
        K("v-syn", "Synonyms", "Same-meaning words", ["Synonyms are words that mean the SAME.", "Glad and happy are synonyms.", "Watch out for opposites in the choices!"], "quick = fast ✔ (slow is the opposite ✖)"),
        K("v-ant", "Antonyms", "Opposite words", ["Antonyms mean the OPPOSITE.", "Hot and cold are antonyms.", "Watch out for same-meaning choices!"], "empty ↔ full ✔"),
        K("v-multi", "Two-meaning words", "One word, two jobs", ["Some words have two meanings, like bat.", "Read the sentence to see which meaning.", "Match the one used the SAME way."], "A bat flew out of the cave (animal). Not a baseball bat!")
      ] },
    { id: "wordan", name: "Word Analysis", emoji: "🧩", color: "#ae3ec9", phase: 2,
      blurb: "Sounds, word parts and syllables.",
      links: [L("Pip's Word Builder Lab", "🧪", "../wordlab/index.html"), L("Syllable Beats", "🥁", "../syllables/index.html#g3")],
      skills: [
        K("wa-vowel", "Vowel sounds", "Listen for the vowel", ["Say the word slowly and stretch the middle.", "Different letters can make the same sound: boat, snow, home.", "Match the SOUND, not the letters!"], "rain → long a. Same sound: play ✔ (not cat)"),
        K("wa-cons", "Blends & digraphs", "Two letters, one job", ["sh, ch, th, wh and ph each make ONE new sound.", "In a blend like st or bl, you hear BOTH letters.", "Say the start or end of the word out loud."], "ship → /sh/. Same start: shell ✔ (not sip)"),
        K("wa-affix", "Prefixes & suffixes", "Find the base word", ["Cover the prefix or suffix and find the base word.", "un- and dis- mean not. re- means again. pre- means before.", "-ful means full of. -less means without. -er can mean a person who."], "un + kind = not kind. help + less = without help."),
        K("wa-syll", "Syllables", "Clap the beats", ["Clap each beat as you say the word.", "Every syllable has one vowel sound.", "Count the claps, not the letters."], "but-ter-fly → 3 claps = 3 syllables"),
        K("wa-compound", "Compound words", "Two words make one", ["A compound word is two whole words stuck together.", "Cover one half. Is the other half a real word too?", "The parts give a clue to the meaning."], "sun + flower = sunflower 🌻")
      ] },
    { id: "listen", name: "Listening", emoji: "🎧", color: "#0c8599", phase: 2,
      blurb: "Listen to Scout, then answer. No reading needed!",
      links: [L("Echo's Story Listener", "🎧", "../listen/index.html")],
      skills: [
        K("l-detail", "Listening for details", "Catch the details", ["Listen for who, what, where and when.", "Make a picture in your head as Scout talks.", "Tap 🔊 Hear it again if you need to."], "\"Ben fed his fish at seven.\" Who? Ben. What? fed his fish. When? at seven."),
        K("l-follow", "Following directions", "Do it step by step", ["Listen for order words: first, next, then, last.", "Count the steps on your fingers.", "Check every part of the direction, not just one."], "\"Draw a star, then color it red.\" Step 1: star. Step 2: red."),
        K("l-infer", "Listening inference", "Hear the clues", ["Scout won't say the answer out loud.", "Listen for clues: sounds, feelings, places.", "Clues + what you know = the answer."], "\"She grabbed a towel and her goggles.\" → She is going swimming!")
      ] },
    { id: "spell", name: "Spelling", emoji: "✏️", color: "#e8590c", phase: 2,
      blurb: "Spot the word that is spelled wrong.",
      links: [L("Buzzy's Spelling Bee", "🐝", "../spellingbee/index.html")],
      skills: [
        K("s-vowel", "Vowel patterns", "Look at the vowel team", ["Long vowels often use a team: ai, ay, ee, ea, oa, ow.", "Magic e makes the vowel say its name: hop → hope.", "Picture the word. Does it LOOK right?"], "trane ✖ → train ✔ (ai in the middle)"),
        K("s-rules", "Adding endings", "Ending rules", ["Short vowel + one consonant? Double it: hop → hopping.", "Word ends in e? Drop the e: bake → baking.", "Consonant + y? Change y to i: cry → cried."], "run + ing = running ✔ (not runing)"),
        K("s-homo", "Sound-alike words", "Same sound, different word", ["Some words sound the same but mean different things.", "Read the whole phrase to know which word fits.", "two = 2, too = also, to = toward."], "\"a pair of shoes\" ✔ not \"a pear of shoes\" 🍐"),
        K("s-tricky", "Tricky words", "Snap a photo with your eyes", ["Some words break the rules. Learn how they look.", "Spot the tricky part: friend has \"ie\".", "Say it in a funny way to remember: Wed-NES-day."], "becuz ✖ → because ✔")
      ] },
    { id: "caps", name: "Capitalization", emoji: "🔠", color: "#d6336c", phase: 2,
      blurb: "Find the missing or extra capital letter.",
      links: [L("Sentence Studio", "✏️", "../writestudio/index.html"), L("Grammar Galaxy", "🪐", "../grammar/index.html")],
      skills: [
        K("c-names", "Names & places", "Special names get capitals", ["People and pets: Ana, Rover.", "Places: Texas, Main Street, Lake Erie.", "Just \"the park\" or \"my street\"? No capital."], "We visited Chicago with Uncle Ray."),
        K("c-dates", "Days, months & holidays", "Calendar words", ["Days: Monday, Friday.", "Months: May, October. Holidays: Thanksgiving.", "Seasons are NOT special: winter, spring."], "On Friday, March 3, we had no school."),
        K("c-titles", "Titles", "Capital the big words", ["Books and movies: capital first, last and big words.", "Small words like a, the, of stay small inside.", "Titles for people too: Dr. Lee, Mrs. Diaz."], "Charlie and the Big Red Barn"),
        K("c-start", "Sentence starts & I", "Starts and I", ["Every sentence starts with a capital.", "The word I is always a capital.", "A quote starts with a capital: Mom said, \"Come in.\""], "Today I read a book. It was fun.")
      ] },
    { id: "punct", name: "Punctuation", emoji: "❗", color: "#f08c00", phase: 2,
      blurb: "Periods, question marks, commas and more.",
      links: [L("Sentence Studio", "✏️", "../writestudio/index.html"), L("Grammar Galaxy", "🪐", "../grammar/index.html")],
      skills: [
        K("p-end", "End marks", "How does it end?", ["Telling sentence → period .", "Asking sentence → question mark ?", "Strong feeling → exclamation mark !"], "Where is my hat? (asking → ?)"),
        K("p-comma", "Commas", "Commas are tiny pauses", ["Dates: May 5, 2026. Places: Austin, Texas.", "Lists: apples, pears, and plums.", "Letters: Dear Sam, … Love, Ana"], "We met on June 2, 2025, in Dallas, Texas."),
        K("p-apos", "Apostrophes", "Who owns it? What is missing?", ["Owning: the dog's bone.", "Short words: do not → don't, it is → it's.", "Just more than one (cats)? No apostrophe!"], "Kim's bike can't go fast."),
        K("p-quote", "Quotation marks", "Hug the talking", ["Quotation marks go around the exact words someone says.", "Put the comma or end mark INSIDE them.", "Words like said and asked stay outside."], "\"Let's go,\" said Dad.")
      ] },
    { id: "written", name: "Written Expression", emoji: "📝", color: "#5c940d", phase: 2,
      blurb: "Pick the best way to write it.",
      links: [L("Sentence Studio", "✏️", "../writestudio/index.html")],
      skills: [
        K("we-usage", "Word usage", "Does it sound right?", ["Read it with each choice. Which sounds right?", "Check the time: yesterday → past tense.", "One or many? He runs. They run."], "Yesterday we goed home ✖ → Yesterday we went home ✔"),
        K("we-sentence", "Complete sentences", "Who + what they do", ["A sentence needs a WHO (subject) and a DOES (verb).", "Two sentences mashed together need fixing.", "Join with and, but or so, or split with a period."], "\"Ran to the bus.\" Who ran? Add it: \"Lee ran to the bus.\""),
        K("we-topic", "Topic sentences", "The umbrella sentence", ["A topic sentence tells what the whole paragraph is about.", "Every detail fits under it, like an umbrella.", "A sentence that does not fit does not belong."], "Topic: Dogs make great pets. Details: they play, they protect, they love you."),
        K("we-order", "Order & details", "Put it in order", ["Stories and how-to steps go in time order.", "Look for first, next, then and finally.", "Pick the detail that tells MORE about the topic."], "First crack the egg. Next stir it. Then cook it.")
      ] },
    { id: "mathcp", name: "Math Concepts & Problems", emoji: "📐", color: "#3b5bdb", phase: 3,
      blurb: "Numbers, shapes, measuring, graphs and word problems.",
      links: [L("Story Problems", "🦦", "../wordprob/index.html"), L("Bar Models", "🐤", "../barquest/index.html")],
      skills: [
        K("m-place", "Place value", "Every digit has a place", ["Read the places from the right: ones, tens, hundreds.", "A digit's value depends on its place: the 4 in 450 is 400.", "Rounding? Look at the digit just to the right. 5 or more rounds up."], "386 → 3 hundreds, 8 tens, 6 ones"),
        K("m-frac", "Fractions", "Parts of a whole", ["The bottom number tells how many EQUAL parts.", "The top number tells how many parts you count.", "Same top number? More parts means smaller pieces."], "🍕 cut into 4, you eat 1 → 1/4"),
        K("m-geo", "Geometry", "Sides, squares and borders", ["Triangle 3 sides, square 4, pentagon 5, hexagon 6, octagon 8.", "Area = how many squares cover the shape.", "Perimeter = add up all the sides around the outside."], "A 3 by 2 rectangle: area 6 squares, perimeter 3 + 2 + 3 + 2 = 10"),
        K("m-meas", "Measurement", "Start at zero", ["Line the object up with the 0 on the ruler.", "Read the mark where it ends. Halfway between numbers is a half.", "12 inches = 1 foot. 100 centimeters = 1 meter."], "Pencil from 0 to 5 → 5 inches long"),
        K("m-time", "Time & money", "Hands and coins", ["Short hand = hour. Long hand = minutes.", "Each number is 5 minutes for the long hand: count by 5s.", "Count coins from the biggest: quarters, dimes, nickels, pennies."], "Long hand on 3 → 15 minutes. 25¢ + 10¢ + 1¢ = 36¢"),
        K("m-data", "Graphs & data", "Read the graph", ["Read the title and the labels first.", "Check the key: one picture may stand for more than 1.", "\"How many more\" means subtract."], "A bar at 7 and a bar at 4 → 7 − 4 = 3 more"),
        K("m-est", "Estimation", "Round, then solve", ["Round each number to the nearest ten or hundred.", "Do the easy math with the round numbers.", "An estimate is close, not exact."], "48 + 31 → 50 + 30 = about 80"),
        K("m-word", "Word problems", "Read, picture, solve", ["Read the problem two times.", "Find the question. What do you need to find?", "Join (+), take away (−), equal groups (×), share fairly (÷)."], "3 bags with 5 apples each → equal groups → 3 × 5 = 15")
      ] },
    { id: "mathcomp", name: "Math Computation", emoji: "➕", color: "#1971c2", phase: 3,
      blurb: "Add, subtract, multiply and divide.",
      links: [L("Times Table Takeoff", "✖️", "../multiply/index.html")],
      skills: [
        K("mc-add", "Addition", "Ones first", ["Line up the places: ones under ones, tens under tens.", "Add the ones first. 10 or more? Carry 1 ten.", "Work it out BEFORE you look at the choices."], "47 + 38: 7 + 8 = 15, write 5, carry 1 → 4 + 3 + 1 = 8 → 85"),
        K("mc-sub", "Subtraction", "Borrow when you need to", ["Start with the ones.", "Top digit too small? Borrow 1 ten: it becomes 10 more ones.", "Check: answer + bottom number = top number."], "52 − 17: 12 − 7 = 5, 4 − 1 = 3 → 35"),
        K("mc-mul", "Multiplication", "Equal groups", ["3 × 4 means 3 groups of 4.", "Skip count: 4, 8, 12.", "Tens? 4 × 30 = 4 × 3 tens = 12 tens = 120."], "6 × 7 = 42 (six 7s)"),
        K("mc-div", "Division", "Think multiplication", ["24 ÷ 6 asks: how many 6s make 24?", "Think: ? × 6 = 24.", "Your answer is not in the list? Choose Not given."], "24 ÷ 6 = 4, because 4 × 6 = 24")
      ] },
    { id: "science", name: "Science", emoji: "🔬", color: "#20c997", phase: 4,
      blurb: "Living things, Earth and space, and how things move.",
      links: [L("Fun Facts Explorer", "🔍", "../funfacts/index.html"), L("Science Test Prep", "🔬", "../adventurepack/readingadventures/index.html#science"), L("Unit 2 Test Prep", "🌪️", "../adventurepack/stickerquest/index.html#unit2")],
      skills: [
        K("sc-life", "Life science", "Living things need things", ["Living things need food, water and air. Plants also need sunlight.", "Animals and plants grow and change in a life cycle.", "Body parts help living things survive: fur keeps warm, roots drink water."], "Frog life cycle: egg → tadpole → froglet → frog"),
        K("sc-earth", "Earth & space", "Our Earth and sky", ["Earth spins once a day: that makes day and night.", "Water goes round and round: evaporate, clouds, rain.", "Weather is today's sky. Climate is the usual weather of a place."], "Sun heats a puddle → water vapor → cloud → rain"),
        K("sc-phys", "Physical science", "Pushes, pulls and stuff", ["A push or a pull is a force. It can start, stop or turn things.", "Matter can be solid, liquid or gas.", "Heat can melt a solid. Cold can freeze a liquid."], "Ice (solid) + heat → water (liquid) + more heat → steam (gas)"),
        K("sc-inquiry", "Science thinking", "Think like a scientist", ["Ask a question, guess (predict), then test it.", "A fair test changes only ONE thing.", "Measure and write down what you see. That is data."], "Do plants grow taller with more light? Same pots, same water, different light.")
      ] },
    { id: "social", name: "Social Studies", emoji: "🌎", color: "#f76707", phase: 4,
      blurb: "Maps, communities, rules, money and the past.",
      links: [L("Pirate Math: Communities Island", "🏝️", "../adventurepack/piratemath/index.html#ch1"), L("Why We Have the Bill of Rights", "📜", "../adventurepack/billofrights/index.html"), L("Unit 2 Test Prep", "🏛️", "../adventurepack/stickerquest/index.html#unit2")],
      skills: [
        K("ss-maps", "Maps & globes", "Read the map", ["The compass rose shows North, South, East and West.", "The key (legend) tells what each symbol means.", "A grid helps you find a place: letter + number, like B3."], "Find the 🏫 in the key, then on the map → square C2"),
        K("ss-community", "Communities", "Where people live and work", ["Cities are busy and crowded. Suburbs are near cities. Rural places have farms.", "Community helpers keep us safe and healthy.", "People use land, water and weather to meet their needs."], "A farmer in a rural area grows food for people in the city."),
        K("ss-civics", "Rules & citizens", "Fair rules, good citizens", ["Rules and laws keep people safe and things fair.", "A mayor leads a town. A governor leads a state. A president leads the country.", "Good citizens vote, help others and follow laws."], "The town votes for a new park → a citizen's voice counts."),
        K("ss-econ", "Money & jobs", "Wants, needs and choices", ["Needs: food, water, shelter, clothes. Wants: things that are nice to have.", "Goods are things you buy. Services are work people do for you.", "Saving means keeping money to use later."], "Buying a toy is a good. A haircut is a service."),
        K("ss-history", "Long ago & today", "Then and now", ["A timeline shows events in order, oldest first.", "Long ago, people used candles, wagons and letters.", "Today we use lights, cars and phones. Some things changed, some stayed."], "Long ago: a horse and wagon 🐎 → today: a car 🚗")
      ] }
  ];

  // one sticker per camp (all its skills at 🌿 Developing or better) + trek milestones
  var STICKERS = [
    { id: "q1", e: "🥾", name: "First Steps", why: "Finish your first quest" },
    { id: "q5", e: "🎒", name: "Happy Hiker", why: "Finish 5 quests" },
    { id: "q10", e: "🏕️", name: "Camp Builder", why: "Finish 10 quests" },
    { id: "q25", e: "⛰️", name: "Mountain Climber", why: "Finish 25 quests" },
    { id: "camp-tour", e: "🧭", name: "Trail Guide", why: "Finish the Test Tour" },
    { id: "camp-reading", e: "📚", name: "Story Seeker", why: "Grow every Reading skill to 🌿" },
    { id: "camp-vocab", e: "🔤", name: "Word Wizard", why: "Grow every Vocabulary skill to 🌿" },
    { id: "camp-wordan", e: "🧩", name: "Word Builder", why: "Grow every Word Analysis skill to 🌿" },
    { id: "camp-listen", e: "👂", name: "Super Listener", why: "Grow every Listening skill to 🌿" },
    { id: "camp-spell", e: "🐝", name: "Spelling Star", why: "Grow every Spelling skill to 🌿" },
    { id: "camp-caps", e: "👑", name: "Capital Captain", why: "Grow every Capitalization skill to 🌿" },
    { id: "camp-punct", e: "❗", name: "Punctuation Pro", why: "Grow every Punctuation skill to 🌿" },
    { id: "camp-written", e: "🖋️", name: "Writing Ranger", why: "Grow every Written Expression skill to 🌿" },
    { id: "camp-mathcp", e: "📐", name: "Math Explorer", why: "Grow every Math Concepts skill to 🌿" },
    { id: "camp-mathcomp", e: "🧮", name: "Number Ninja", why: "Grow every Computation skill to 🌿" },
    { id: "camp-science", e: "🔬", name: "Science Scout", why: "Grow every Science skill to 🌿" },
    { id: "camp-social", e: "🗺️", name: "Map Master", why: "Grow every Social Studies skill to 🌿" }
  ];

  // one new joke in the Joke Vault for every finished quest
  var JOKES = [
    ["Why did the student eat his homework?", "His teacher said it was a piece of cake!"],
    ["Why was the math book sad?", "It had too many problems."],
    ["What do you call an owl that does magic?", "Hoo-dini!"],
    ["Why did the pencil go to the doctor?", "It felt a little dull."],
    ["What is a tree's favorite subject?", "Geome-TREE!"],
    ["Why did the music teacher need a ladder?", "To reach the high notes!"],
    ["What did the paper say to the pencil?", "Write on!"],
    ["Why are fish so smart?", "They live in schools!"],
    ["What did one eraser say to the other?", "Let's rub it in!"],
    ["Why did the clock get in trouble at school?", "It tocked too much!"],
    ["What kind of tree fits in your hand?", "A palm tree!"],
    ["Why did the kid bring a ladder to school?", "To go to high school!"],
    ["What did zero say to eight?", "Nice belt!"],
    ["How do bees get to school?", "On the school buzz!"],
    ["Why can't a bicycle stand up by itself?", "It's two tired!"],
    ["What do owls say when it rains?", "Too-wet-to-woo!"],
    ["Why did the cookie go to the nurse?", "It felt crummy."],
    ["What has four wheels and flies?", "A garbage truck!"],
    ["Why did the sun skip college?", "It already had a million degrees!"],
    ["What do you call a sleeping dinosaur?", "A dino-snore!"],
    ["What did the ocean say to the beach?", "Nothing, it just waved."],
    ["Why did the student wear sunglasses?", "Their future was so bright!"],
    ["Which letter is full of water?", "C! (the sea)"],
    ["How does the moon cut its hair?", "Eclipse it!"],
    ["Why did the computer go to the doctor?", "It had a virus!"],
    ["What do you call a bear with no teeth?", "A gummy bear!"],
    ["What do you call a pig that does karate?", "A pork chop!"],
    ["What is a cat's favorite color?", "Purr-ple!"],
    ["What do you call a dog that does science?", "A lab!"],
    ["Why did the owl invite friends over?", "It didn't want to be owl by itself!"]
  ];

  // 🎮 Brain breaks (never punish a wrong tap)
  // Word Builder: put a word part on the base word that makes a REAL word.
  //   { part, pre: true (prefix) | false (suffix), good, word, bad: [3 bases that make no word with this part] }
  var BUILDER = [
    { part: "un", pre: true, good: "happy", word: "unhappy", bad: ["jump", "sing", "tall"] },
    { part: "re", pre: true, good: "build", word: "rebuild", bad: ["happy", "kind", "sad"] },
    { part: "dis", pre: true, good: "like", word: "dislike", bad: ["run", "big", "sad"] },
    { part: "pre", pre: true, good: "heat", word: "preheat", bad: ["kind", "jump", "blue"] },
    { part: "un", pre: true, good: "lock", word: "unlock", bad: ["sit", "eat", "cry"] },
    { part: "mis", pre: true, good: "spell", word: "misspell", bad: ["tall", "hot", "sun"] },
    { part: "ful", pre: false, good: "help", word: "helpful", bad: ["big", "run", "sing"] },
    { part: "less", pre: false, good: "fear", word: "fearless", bad: ["run", "jump", "tall"] },
    { part: "ly", pre: false, good: "quick", word: "quickly", bad: ["run", "jump", "ship"] },
    { part: "ness", pre: false, good: "kind", word: "kindness", bad: ["run", "jump", "sing"] },
    { part: "ful", pre: false, good: "color", word: "colorful", bad: ["sit", "dog", "run"] },
    { part: "re", pre: true, good: "read", word: "reread", bad: ["sing", "tall", "happy"] }
  ];
  // Fraction Pizza: shade the pizza to show the fraction. [top, bottom, words]
  var PIZZA = [[1, 2, "one half"], [1, 3, "one third"], [2, 3, "two thirds"], [1, 4, "one fourth"], [3, 4, "three fourths"], [2, 4, "two fourths"],
    [5, 6, "five sixths"], [3, 8, "three eighths"], [6, 8, "six eighths"], [4, 6, "four sixths"], [4, 4, "four fourths"], [1, 6, "one sixth"]];

  var PRAISE = ["Hoo-ray! That's right!", "Owl-standing!", "You nailed it!", "Sharp eyes!", "Great thinking!", "Yes! Super work!", "Wise as an owl!", "You found it!", "That's the one!", "Brilliant!"];
  var KIND = ["Hmm, not quite. Look again!", "Good try! Check the clues one more time.", "Almost! Think it through again.", "That's okay! Here's the answer."];

  var IP = {
    subtests: SUBTESTS, stickers: STICKERS, jokes: JOKES, praise: PRAISE, kind: KIND, builder: BUILDER, pizza: PIZZA,
    items: [], passages: {},
    addItems: function (list) { IP.items.push.apply(IP.items, list); },
    addPassages: function (obj) { Object.keys(obj).forEach(function (k) { IP.passages[k] = obj[k]; }); }
  };
  root.IP = IP;
  root.IP_STICKERS = STICKERS;      // kidbar reads this global for the 🎒 pocket
  if (typeof module !== "undefined" && module.exports) module.exports = IP;
})(typeof window !== "undefined" ? window : this);
