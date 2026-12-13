/* ============================================================
   Scout's Test Trek: Reading + Vocabulary items (Phase 1)
   ------------------------------------------------------------
   Original passages and questions written for this app.
   Passage text: one string per paragraph.
     "## Heading"   a heading inside the article
     "> text"       a caption / diagram note box
     "**word**"     bold (a text feature the questions ask about)
   Item: { id, sub, skill, d: e|m|h, fmt, p?, q, o[], a, hint, why }
     q / o may use *word* for an underlined word.
   ============================================================ */
(function (root) {
  "use strict";
  var IP = root.IP || require("./data.js");

  IP.addPassages({
    kite: { title: "The Kite in the Oak Tree", emoji: "🪁", kind: "Story", text: [
      "Maya ran across the park with her new red kite. The wind tugged at the string. Up, up the kite went, higher than the swings.",
      "Then a strong gust pushed it sideways. The kite crashed into the branches of the big oak tree. Maya pulled the string, but the kite would not come down.",
      "Maya's eyes filled with tears. She sat on a bench and held the empty string. Just then, her neighbor Mr. Ortiz walked by with his dog, Pepper.",
      "\"I have a long ladder in my truck,\" said Mr. Ortiz. He climbed carefully and freed the kite. Only one corner was torn.",
      "That night, Maya and her dad fixed the corner with tape. The next Saturday, she flew the kite far away from the trees."
    ] },
    bees: { title: "Busy Bees", emoji: "🐝", kind: "Article", text: [
      "## Flower Food",
      "Honeybees visit flowers to find a sweet liquid called **nectar**. A bee sucks up the nectar with its long tongue. It can visit 50 to 100 flowers on one trip.",
      "## Back at the Hive",
      "The bee flies home and passes the nectar to other bees. They chew it and spread it into tiny wax rooms called cells. Then the bees fan their wings over the cells. The moving air dries the nectar until it turns thick and sticky. Now it is honey!",
      "## Saving for Winter",
      "The bees cover each full cell with a wax lid. In winter, when there are no flowers, the bees eat the honey they saved."
    ] },
    garden: { title: "The Garden Contest", emoji: "🌻", kind: "Story", text: [
      "Room 12 wanted to win the school garden contest. Each class had one small garden box by the fence.",
      "Jamal wanted to plant only sunflowers because they grow so tall. Priya wanted tomatoes because you can eat them. They argued all morning.",
      "Ms. Hart had an idea. \"Why not plant both?\" she asked. \"Sunflowers can grow at the back. Tomatoes can grow in front, where they will get lots of sun.\"",
      "The class worked together. Jamal watered the sunflowers every morning. Priya pulled weeds from around the tomatoes.",
      "In June, Room 12 did not win first prize. But their garden won the prize for Best Teamwork, and everyone shared a big bowl of tomato salad."
    ] },
    turtles: { title: "A Sea Turtle's Journey", emoji: "🐢", kind: "Article", text: [
      "## A Long Swim",
      "Sea turtles spend almost their whole lives in the ocean. Some swim thousands of miles to find food.",
      "## Back to the Beach",
      "A mother sea turtle returns to the beach where she hatched. At night, she digs a hole in the sand with her flippers. She lays about 100 eggs, covers them with sand, and swims away.",
      "## Racing to the Sea",
      "About two months later, the babies, called **hatchlings**, break out of their shells. They crawl toward the brightest light. That is usually the moon shining on the water.",
      "> Photo caption: A hatchling is about as long as a paper clip."
    ] },
    puddle: { title: "Puddle Day", emoji: "☔", kind: "Poem", poem: true, text: [
      "The sky is gray, the clouds hang low,\nThe raindrops start: tap, tap, then go!\nI pull my boots on, red and tall,\nAnd grab my coat from by the hall.",
      "Outside, the puddles shine like glass,\nI jump in each one as I pass.\nSPLASH! goes the water, up so high,\nIt almost reaches to the sky!",
      "When Mom calls, \"Time to come inside!\"\nMy socks are soaked, but what a ride!"
    ] },
    bookmobile: { title: "Libraries on Wheels", emoji: "🚌", kind: "Article", text: [
      "Long ago, many families lived on farms far from town. They had no easy way to visit a library.",
      "In 1905, a librarian named Mary Titcomb had an idea. She filled a horse-drawn wagon with books. Then the wagon traveled from farm to farm in Maryland.",
      "Families loved it! Children could borrow books and give them back the next time the wagon came.",
      "Later, trucks and buses took the place of wagons. Today these libraries on wheels are called bookmobiles. They still visit places where people cannot easily get to a library."
    ] },
    lemonade: { title: "Leo's Lemonade Plan", emoji: "🍋", kind: "Story", text: [
      "Leo wanted to buy a new soccer ball. It cost twelve dollars, and he had only five.",
      "\"I'll sell lemonade,\" he decided. He made a sign, squeezed lemons, and set up a table on his front lawn.",
      "For the first hour, nobody stopped. The sun was hot, and the street was empty. Leo's shoulders drooped.",
      "Then he had an idea. He moved his table to the corner by the park, where kids were playing ball. Soon there was a line of thirsty players!",
      "By the end of the day, Leo had nine more dollars. He counted it twice, grinning, and ran inside to tell his grandma."
    ] },
    leaves: { title: "Why Leaves Change Color", emoji: "🍁", kind: "Article", text: [
      "## Green All Summer",
      "Leaves are green because they are full of **chlorophyll**. Chlorophyll helps a tree turn sunlight into food.",
      "## Fall Changes",
      "In fall, the days get shorter and cooler. Trees stop making food, and the green chlorophyll fades away. Then yellow and orange colors that were hiding in the leaf all along can be seen. Some trees, like red maples, also make new red colors.",
      "## Winter Rest",
      "Finally, the leaves dry up and fall to the ground. The tree rests through winter. In spring, it grows new green leaves.",
      "> Diagram: green leaf ➜ yellow leaf ➜ brown leaf on the ground"
    ] }
  });

  function R(id, p, skill, d, q, o, a, hint, why) { return { id: id, sub: "reading", skill: skill, d: d, fmt: "passage", p: p, q: q, o: o, a: a, hint: hint, why: why }; }
  function V(id, skill, d, q, o, a, hint, why) { return { id: id, sub: "vocab", skill: skill, d: d, fmt: "mc4", q: q, o: o, a: a, hint: hint, why: why }; }

  IP.addItems([
    /* ---------- The Kite in the Oak Tree ---------- */
    R("rk1", "kite", "r-main", "e", "What is this story mostly about?", ["A girl gets help to save her stuck kite", "A man who walks his dog every day", "How to build a kite out of paper", "A park with swings and benches"], 0, "Think about the whole story, start to end.", "Most of the story is about Maya's kite getting stuck and getting free."),
    R("rk2", "kite", "r-detail", "e", "Who got the kite out of the tree?", ["Mr. Ortiz", "Maya's dad", "Pepper the dog", "Maya's teacher"], 0, "Look for the part with the ladder.", "Mr. Ortiz climbed his ladder and freed the kite."),
    R("rk3", "kite", "r-cause", "m", "Why did the kite get stuck?", ["A strong gust pushed it into the tree", "Maya let go of the string", "The string was too short", "Pepper pulled on the string"], 0, "Find the sentence just before the kite crashed.", "\"A strong gust pushed it sideways\", so it crashed into the oak tree."),
    R("rk4", "kite", "r-seq", "m", "Which of these happened FIRST?", ["The kite crashed into the oak tree", "Mr. Ortiz climbed the ladder", "Maya fixed the corner with tape", "Maya flew the kite far from the trees"], 0, "Put your finger on each one in the story. Which comes earliest?", "The crash came first. The ladder, the tape and the new flight came later."),
    R("rk5", "kite", "r-infer", "m", "How did Maya feel when the kite got stuck?", ["Sad", "Proud", "Sleepy", "Angry at Mr. Ortiz"], 0, "What did Maya's eyes do?", "Her eyes filled with tears. That clue tells us she felt sad."),
    R("rk6", "kite", "r-infer", "h", "Why did Maya fly the kite far from the trees the next time?", ["She did not want it to get stuck again", "The oak tree had been cut down", "Her dad said the park was closed", "The wind only blows away from trees"], 0, "Think about what went wrong the first time.", "It got stuck in a tree before, so she stayed away from trees."),

    /* ---------- Busy Bees ---------- */
    R("rb1", "bees", "r-main", "e", "What is this article mostly about?", ["How bees make and save honey", "Why flowers have bright colors", "How to keep bees as pets", "What bears like to eat"], 0, "Read the three headings. What do they have in common?", "All three parts explain how bees make honey and save it."),
    R("rb2", "bees", "r-detail", "e", "What is nectar?", ["A sweet liquid in flowers", "A tiny wax room", "A kind of bee", "A bee's long tongue"], 0, "Nectar is in dark print. Read that sentence.", "The article says nectar is a sweet liquid that bees find in flowers."),
    R("rb3", "bees", "r-seq", "m", "What do the bees do right after they spread nectar into the cells?", ["Fan their wings over the cells", "Cover each cell with a wax lid", "Sip nectar from flowers", "Eat the honey in winter"], 0, "Find \"spread it into tiny wax rooms\". What is the very next sentence?", "Right after that: \"Then the bees fan their wings over the cells.\""),
    R("rb4", "bees", "r-cause", "m", "Why do bees fan their wings over the cells?", ["To dry the nectar so it turns into honey", "To keep the baby bees warm", "To call other bees home", "To clean the hive"], 0, "Look under \"Back at the Hive\".", "The moving air dries the nectar until it becomes thick honey."),
    R("rb5", "bees", "r-feat", "m", "Which heading would help you learn what bees eat in winter?", ["Saving for Winter", "Flower Food", "Back at the Hive", "Sweet Tongues"], 0, "Headings tell what each part is about.", "\"Saving for Winter\" tells that bees eat their saved honey in winter."),
    R("rb6", "bees", "r-feat", "h", "Why did the author most likely write this article?", ["To teach how bees make honey", "To tell a funny story about a bee", "To get you to buy honey", "To explain how to plant flowers"], 0, "Is it a made-up story, facts, or trying to make you buy something?", "It gives facts, so the author wants to teach you about bees."),

    /* ---------- The Garden Contest ---------- */
    R("rg1", "garden", "r-main", "m", "What lesson does this story teach?", ["Working together can turn an argument into success", "Sunflowers are better than tomatoes", "You should always win first prize", "Gardens need lots of rain"], 0, "What did the class do to win a prize?", "They stopped arguing, worked together and won Best Teamwork."),
    R("rg2", "garden", "r-detail", "e", "Why did Priya want to plant tomatoes?", ["You can eat them", "They grow very tall", "They are yellow", "Ms. Hart liked them best"], 0, "Find Priya's name in the second paragraph.", "\"Priya wanted tomatoes because you can eat them.\""),
    R("rg3", "garden", "r-cause", "m", "What made Jamal and Priya stop arguing?", ["Ms. Hart said they could plant both", "They won first prize", "Jamal moved to a new school", "The garden box broke"], 0, "Who had an idea?", "Ms. Hart's idea to plant both plants ended the argument."),
    R("rg4", "garden", "r-seq", "m", "Which of these happened LAST?", ["The class shared a tomato salad", "Jamal and Priya argued", "Ms. Hart had an idea", "Priya pulled weeds"], 0, "Look at the very end of the story.", "The salad comes in the last paragraph, after everything else."),
    R("rg5", "garden", "r-infer", "h", "Why did Ms. Hart want the sunflowers at the back?", ["So the tall sunflowers would not block sun from the tomatoes", "Because sunflowers are not pretty", "So the fence would not fall over", "Because Jamal asked for the back"], 0, "Sunflowers grow tall. What do tomatoes need?", "Tall plants in front would shade the tomatoes. At the back, the tomatoes get sun."),
    R("rg6", "garden", "r-infer", "m", "Which word best tells how the class felt at the end?", ["Proud", "Bored", "Scared", "Lonely"], 0, "They won a prize and shared a salad.", "Winning Best Teamwork would make them feel proud."),

    /* ---------- A Sea Turtle's Journey ---------- */
    R("rt1", "turtles", "r-detail", "e", "Where does a mother sea turtle lay her eggs?", ["In a hole in the sand", "Deep in the ocean", "High in a tree", "In a nest of seaweed"], 0, "Look under \"Back to the Beach\".", "She digs a hole in the sand with her flippers and lays her eggs there."),
    R("rt2", "turtles", "r-feat", "e", "The word **hatchlings** is in dark print. What does it mean?", ["Baby sea turtles", "Turtle eggs", "The moon on the water", "Mother sea turtles"], 0, "Read the words just before \"hatchlings\".", "\"The babies, called hatchlings\": hatchlings are baby sea turtles."),
    R("rt3", "turtles", "r-feat", "m", "What does the photo caption tell you?", ["How big a hatchling is", "Where sea turtles find food", "How many eggs a turtle lays", "When the moon comes up"], 0, "The caption is in the box at the end.", "It says a hatchling is about as long as a paper clip: that is its size."),
    R("rt4", "turtles", "r-seq", "m", "What does the mother turtle do after she lays her eggs?", ["Covers them with sand and swims away", "Digs a hole with her flippers", "Breaks out of her shell", "Crawls toward the moon"], 0, "Find \"She lays about 100 eggs\". Read to the end of that sentence.", "She lays the eggs, covers them with sand, and swims away."),
    R("rt5", "turtles", "r-cause", "h", "Why do the hatchlings crawl toward the water?", ["They move toward the brightest light, the moon on the water", "Their mother calls to them", "They can smell food in the sand", "The sand is too hot"], 0, "Look under \"Racing to the Sea\".", "They crawl toward the brightest light, which is usually moonlight on the water."),
    R("rt6", "turtles", "r-main", "m", "Which sentence tells the main idea of the part \"Back to the Beach\"?", ["A mother turtle comes back to the beach to lay eggs", "Sea turtles swim thousands of miles", "Hatchlings break out of their shells", "A hatchling is as long as a paper clip"], 0, "Read only that part. What is it mostly about?", "That part is all about the mother coming to the beach to lay eggs."),

    /* ---------- Puddle Day (poem) ---------- */
    R("rp1", "puddle", "r-main", "m", "What is this poem mostly about?", ["A child having fun splashing in puddles", "A storm that breaks the windows", "How clouds are made", "A child who is afraid of rain"], 0, "What does the child do for most of the poem?", "The child puts on boots and jumps in puddles: a fun rainy day."),
    R("rp2", "puddle", "r-detail", "e", "What color are the child's boots?", ["Red", "Yellow", "Black", "Blue"], 0, "Read the third line.", "\"I pull my boots on, red and tall.\""),
    R("rp3", "puddle", "r-infer", "m", "How does the child feel about the rainy day?", ["Happy and excited", "Sad and lonely", "Scared", "Bored"], 0, "Look at the last line: \"but what a ride!\"", "Wet socks, but \"what a ride!\" The child loved it."),
    R("rp4", "puddle", "r-feat", "h", "The poem says \"the puddles shine like glass.\" What does that mean?", ["The puddles look shiny and smooth", "The puddles are made of glass", "The puddles are broken", "The puddles are hard to see"], 0, "This compares puddles to glass. How does glass look?", "The poet compares them to glass because they look shiny and smooth, not because they ARE glass."),
    R("rp5", "puddle", "r-seq", "e", "What does the child do right before going outside?", ["Grabs a coat", "Jumps in a puddle", "Comes inside", "Takes off wet socks"], 0, "Read the first part again, line by line.", "Boots on, then the coat, then outside."),

    /* ---------- Libraries on Wheels ---------- */
    R("rl1", "bookmobile", "r-main", "e", "What is this article mostly about?", ["How libraries came to people who lived far away", "How to take care of horses", "How farms grow food", "Why trucks are faster than wagons"], 0, "Every paragraph talks about the same thing. What is it?", "It tells how book wagons, then bookmobiles, brought books to faraway families."),
    R("rl2", "bookmobile", "r-detail", "e", "What did Mary Titcomb first use to carry the books?", ["A horse-drawn wagon", "A school bus", "A truck", "A boat"], 0, "Look at the part with the year 1905.", "She filled a horse-drawn wagon with books."),
    R("rl3", "bookmobile", "r-cause", "m", "Why did Mary Titcomb start the book wagon?", ["Families on faraway farms could not get to a library", "She wanted to sell books", "The horses needed exercise", "The town library was closed"], 0, "Read the first paragraph again.", "Farm families had no easy way to visit a library, so the library went to them."),
    R("rl4", "bookmobile", "r-seq", "m", "Which came first?", ["The horse-drawn book wagon", "Book trucks", "Book buses", "Today's bookmobiles"], 0, "Look for \"In 1905\" and \"Later\".", "The wagon came first in 1905. Trucks and buses came later."),
    R("rl5", "bookmobile", "r-infer", "h", "Why are bookmobiles still useful today?", ["Some people still cannot easily get to a library", "All the libraries have closed", "People do not like buildings", "Books are too heavy to carry"], 0, "Read the very last sentence.", "They visit places where people cannot easily get to a library."),
    R("rl6", "bookmobile", "r-feat", "m", "What is the author's main purpose?", ["To give facts about the history of bookmobiles", "To get you to drive a bus", "To tell a made-up story about a horse", "To teach you how to write a book"], 0, "Is this a true article or a made-up story?", "It shares true facts with dates and names, so the purpose is to inform."),

    /* ---------- Leo's Lemonade Plan ---------- */
    R("rm1", "lemonade", "r-detail", "e", "Why did Leo want to earn money?", ["To buy a soccer ball", "To buy more lemons", "To give it to his grandma", "To go to the park"], 0, "Read the very first sentence.", "\"Leo wanted to buy a new soccer ball.\""),
    R("rm2", "lemonade", "r-infer", "m", "\"Leo's shoulders drooped.\" This shows that Leo felt…", ["Disappointed", "Excited", "Silly", "Proud"], 0, "Nobody stopped for an hour. How would you feel?", "Drooping shoulders show he felt let down, or disappointed."),
    R("rm3", "lemonade", "r-cause", "m", "Why did Leo sell more lemonade at the corner?", ["Thirsty kids were playing ball near the park", "His sign was bigger there", "The lemonade was free", "His grandma helped him"], 0, "Who was at the corner by the park?", "Kids playing ball got thirsty, so they lined up for lemonade."),
    R("rm4", "lemonade", "r-seq", "m", "What happened right after Leo moved his table?", ["A line of thirsty players formed", "He made a sign", "He squeezed the lemons", "Nobody stopped for an hour"], 0, "Find \"He moved his table\". What comes next?", "\"Soon there was a line of thirsty players!\""),
    R("rm5", "lemonade", "r-infer", "h", "Does Leo now have enough money for the twelve-dollar ball?", ["Yes, he has fourteen dollars now", "No, he has only nine dollars", "No, he still has five dollars", "Yes, he had twelve at the start"], 0, "He had five dollars, then earned nine more.", "5 + 9 = 14 dollars. 14 is more than 12, so yes!"),
    R("rm6", "lemonade", "r-main", "m", "Which is the best title for this story?", ["Leo Finds a Better Spot", "The Hot Sun", "Grandma's Garden", "How to Squeeze Lemons"], 0, "A good title fits the WHOLE story.", "The big turn in the story is moving to a better spot to sell lemonade."),

    /* ---------- Why Leaves Change Color ---------- */
    R("rv1", "leaves", "r-main", "e", "What is this article mostly about?", ["Why leaves change color in fall", "How to rake leaves", "What birds eat in winter", "Why the sky is blue"], 0, "The title gives a big clue.", "Every part explains how and why leaves change color."),
    R("rv2", "leaves", "r-cause", "m", "What makes the green color fade in fall?", ["Trees stop making food and the chlorophyll fades", "Rain washes the green away", "Animals eat the green part", "The leaves get painted by the wind"], 0, "Look under \"Fall Changes\".", "Trees stop making food, and the green chlorophyll fades away."),
    R("rv3", "leaves", "r-detail", "m", "Where do the yellow and orange colors come from?", ["They were hiding in the leaf all along", "They come from the sun", "They come from the soil", "Red maples paint them"], 0, "Find the words \"yellow and orange\".", "The article says those colors were \"hiding in the leaf all along\"."),
    R("rv4", "leaves", "r-seq", "m", "What happens to the leaves after they dry up?", ["They fall to the ground", "They turn green again", "They start making food", "They grow in spring"], 0, "Look under \"Winter Rest\".", "\"The leaves dry up and fall to the ground.\""),
    R("rv5", "leaves", "r-feat", "e", "Which heading tells what trees do in winter?", ["Winter Rest", "Green All Summer", "Fall Changes", "Red Maples"], 0, "Look for the heading with a winter word.", "\"Winter Rest\" is the part about winter."),
    R("rv6", "leaves", "r-infer", "h", "In which season does a tree make the most food?", ["Summer", "Fall", "Winter", "Every season the same"], 0, "When are the leaves full of green chlorophyll?", "Leaves are green all summer, and chlorophyll makes food. In fall the food-making stops."),

    /* ================= VOCABULARY ================= */
    /* word in a short phrase */
    V("vm1", "v-mean", "e", "a *huge* elephant", ["very big", "very fast", "very old", "very loud"], 0, "Swap each choice in: a ___ elephant.", "Huge means very big."),
    V("vm2", "v-mean", "e", "*begin* the race", ["start", "finish", "watch", "lose"], 0, "What do you do at the very start of a race?", "Begin means start."),
    V("vm3", "v-mean", "e", "a *damp* towel", ["a little wet", "very hot", "torn", "clean"], 0, "Think of a towel after a bath.", "Damp means a little wet."),
    V("vm4", "v-mean", "m", "*repair* the bike", ["fix", "ride", "sell", "paint"], 0, "What do you do to a broken bike?", "Repair means fix."),
    V("vm5", "v-mean", "m", "a *timid* kitten", ["shy", "hungry", "fluffy", "brave"], 0, "A timid kitten hides under the bed.", "Timid means shy. Brave is the opposite!"),
    V("vm6", "v-mean", "m", "*gather* shells", ["collect", "break", "wash", "hide"], 0, "What do you do with shells on a beach walk?", "Gather means collect, or pick up and bring together."),
    V("vm7", "v-mean", "m", "a *brief* visit", ["short", "happy", "long", "secret"], 0, "A brief visit is over quickly.", "Brief means short."),
    V("vm8", "v-mean", "h", "*examine* the rock", ["look at closely", "throw far", "break apart", "dig up"], 0, "A scientist does this with a magnifying glass.", "Examine means look at closely."),
    V("vm9", "v-mean", "h", "a *cautious* driver", ["careful", "fast", "sleepy", "noisy"], 0, "A cautious driver slows down at every corner.", "Cautious means careful."),
    V("vm10", "v-mean", "h", "*plunge* into the pool", ["dive", "climb out", "swim slowly", "look"], 0, "Into the pool, fast!", "Plunge means dive or jump in quickly."),

    /* context clues */
    V("vc1", "v-ctx", "e", "The puppy was so *drowsy* that it fell asleep in my lap. What does *drowsy* mean?", ["sleepy", "hungry", "playful", "wet"], 0, "What did the puppy do?", "It fell asleep, so drowsy means sleepy."),
    V("vc2", "v-ctx", "e", "After the long hike, we were *famished* and ate three sandwiches each. What does *famished* mean?", ["very hungry", "very tired", "lost", "cold"], 0, "Three sandwiches each!", "Eating that much shows famished means very hungry."),
    V("vc3", "v-ctx", "m", "The ice on the pond was *fragile*, so it cracked when a bird landed on it. What does *fragile* mean?", ["easy to break", "very thick", "very cold", "shiny"], 0, "A tiny bird made it crack.", "If a bird can crack it, fragile means easy to break."),
    V("vc4", "v-ctx", "m", "Grandpa's old car was *sluggish*. It took forever to climb the hill. What does *sluggish* mean?", ["slow", "shiny", "loud", "new"], 0, "It took forever.", "Taking forever means sluggish is slow."),
    V("vc5", "v-ctx", "m", "The *enormous* whale was longer than our school bus. What does *enormous* mean?", ["huge", "tiny", "friendly", "gray"], 0, "Longer than a bus!", "Longer than a bus means enormous is huge."),
    V("vc6", "v-ctx", "m", "Kim felt *anxious* before the play, so she took a deep breath to calm down. What does *anxious* mean?", ["worried", "bored", "sleepy", "proud"], 0, "She needed to calm down.", "Needing to calm down shows anxious means worried."),
    V("vc7", "v-ctx", "h", "The desert is *arid*. It hardly ever rains there. What does *arid* mean?", ["very dry", "very cold", "crowded", "bumpy"], 0, "It hardly ever rains.", "No rain means arid is very dry."),
    V("vc8", "v-ctx", "h", "Dad *concealed* the gift under the bed so no one would find it. What does *concealed* mean?", ["hid", "wrapped", "bought", "opened"], 0, "So no one would find it.", "Keeping it from being found means concealed is hid."),
    V("vc9", "v-ctx", "h", "The class was *jubilant* when they heard there would be extra recess. What does *jubilant* mean?", ["very happy", "angry", "quiet", "confused"], 0, "How do kids feel about extra recess?", "Extra recess makes kids very happy: jubilant!"),
    V("vc10", "v-ctx", "e", "The *frigid* wind made our noses and fingers numb. What does *frigid* mean?", ["very cold", "warm", "gentle", "wet"], 0, "Numb noses and fingers!", "Numb fingers come from very cold wind."),

    /* synonyms */
    V("vs1", "v-syn", "e", "Which word means the SAME as *quick*?", ["fast", "slow", "quiet", "tall"], 0, "Same, not opposite!", "Quick and fast mean the same."),
    V("vs2", "v-syn", "e", "Which word means the SAME as *glad*?", ["happy", "sad", "mad", "tired"], 0, "How do you feel when you are glad?", "Glad and happy mean the same."),
    V("vs3", "v-syn", "e", "Which word means the SAME as *shout*?", ["yell", "whisper", "sing", "laugh"], 0, "Shouting is loud.", "Shout and yell mean the same. Whisper is the opposite."),
    V("vs4", "v-syn", "m", "Which word means the SAME as *silent*?", ["quiet", "loud", "empty", "dark"], 0, "A silent room has no sound.", "Silent and quiet mean the same."),
    V("vs5", "v-syn", "m", "Which word means the SAME as *chilly*?", ["cold", "windy", "sunny", "hot"], 0, "You need a sweater when it is chilly.", "Chilly means cold."),
    V("vs6", "v-syn", "m", "Which word means the SAME as *gift*?", ["present", "party", "box", "ribbon"], 0, "Something you get on your birthday.", "A gift is a present."),
    V("vs7", "v-syn", "m", "Which word means the SAME as *rush*?", ["hurry", "wait", "rest", "stroll"], 0, "Rush when you are late!", "Rush and hurry mean the same."),
    V("vs8", "v-syn", "h", "Which word means the SAME as *giggle*?", ["laugh", "cry", "sneeze", "frown"], 0, "You giggle at a joke.", "A giggle is a little laugh."),
    V("vs9", "v-syn", "h", "Which word means the SAME as *select*?", ["choose", "lose", "mix", "give"], 0, "Select a book from the shelf.", "Select means choose."),
    V("vs10", "v-syn", "h", "Which word means the SAME as *journey*?", ["trip", "map", "home", "suitcase"], 0, "A long journey takes days.", "A journey is a trip. A map and a suitcase help on one, but are not the same."),

    /* antonyms */
    V("va1", "v-ant", "e", "Which word means the OPPOSITE of *empty*?", ["full", "open", "clean", "small"], 0, "Opposite!", "Empty and full are opposites."),
    V("va2", "v-ant", "e", "Which word means the OPPOSITE of *early*?", ["late", "soon", "first", "quick"], 0, "Not on time, the other way.", "Early and late are opposites."),
    V("va3", "v-ant", "e", "Which word means the OPPOSITE of *asleep*?", ["awake", "tired", "quiet", "lazy"], 0, "Eyes closed ↔ eyes open.", "Asleep and awake are opposites."),
    V("va4", "v-ant", "m", "Which word means the OPPOSITE of *smooth*?", ["rough", "soft", "flat", "shiny"], 0, "A smooth stone vs. tree bark.", "Smooth and rough are opposites."),
    V("va5", "v-ant", "m", "Which word means the OPPOSITE of *remember*?", ["forget", "remind", "repeat", "learn"], 0, "Not keeping it in your mind.", "Remember and forget are opposites."),
    V("va6", "v-ant", "m", "Which word means the OPPOSITE of *ancient*?", ["new", "old", "broken", "huge"], 0, "Ancient means very, very old.", "Ancient means very old, so new is the opposite."),
    V("va7", "v-ant", "m", "Which word means the OPPOSITE of *arrive*?", ["leave", "come", "stay", "enter"], 0, "Arrive = get there.", "Arrive and leave are opposites."),
    V("va8", "v-ant", "h", "Which word means the OPPOSITE of *generous*?", ["selfish", "kind", "rich", "helpful"], 0, "A generous person shares a lot.", "Generous people share. Selfish people don't: opposites."),
    V("va9", "v-ant", "h", "Which word means the OPPOSITE of *shallow*?", ["deep", "wide", "wet", "narrow"], 0, "The shallow end of the pool.", "Shallow and deep are opposites."),
    V("va10", "v-ant", "h", "Which word means the OPPOSITE of *victory*?", ["defeat", "win", "game", "prize"], 0, "A victory is a win.", "Victory means a win, so defeat (a loss) is the opposite."),

    /* two-meaning words */
    V("vt1", "v-multi", "e", "The *bat* flew out of the cave. In which sentence does *bat* mean the same thing?", ["We saw a bat hanging upside down in the barn.", "Sam swung the bat and hit the ball.", "She bought a new baseball bat.", "Hold the bat with both hands."], 0, "Here, bat is an animal.", "A bat that flies and hangs upside down is the animal."),
    V("vt2", "v-multi", "e", "Please *wave* goodbye to Grandma. In which sentence does *wave* mean the same thing?", ["The children wave at the parade.", "A big wave crashed on the beach.", "The surfer rode the wave.", "We watched the wave roll in."], 0, "Here, wave is something you do with your hand.", "Waving at a parade is a hand wave, just like waving goodbye."),
    V("vt3", "v-multi", "m", "The *bark* on the old tree was rough. In which sentence does *bark* mean the same thing?", ["Birds pecked at the bark of the pine.", "The dog's bark woke the baby.", "I heard a loud bark next door.", "Did the puppy bark at the mail carrier?"], 0, "Here, bark is part of a tree.", "Bark on a pine tree is the tree's outside, not a dog's sound."),
    V("vt4", "v-multi", "m", "Can you *watch* my bag for a minute? In which sentence does *watch* mean the same thing?", ["Please watch the baby while I cook.", "Dad's watch shows the time.", "My watch has a blue band.", "I lost my watch at the pool."], 0, "Here, watch means to keep an eye on something.", "Watching the baby means keeping an eye on it, like the bag."),
    V("vt5", "v-multi", "m", "Mom carried the *light* box with one finger. In which sentence does *light* mean the same thing?", ["This feather is very light.", "Turn on the light, please.", "The light from the moon was bright.", "Please light the candle."], 0, "One finger! So light means…?", "Here light means not heavy, like a feather."),
    V("vt6", "v-multi", "m", "We ate lunch by the river *bank*. In which sentence does *bank* mean the same thing?", ["Ducks rested on the muddy bank.", "I keep coins in my piggy bank.", "Dad went to the bank to get money.", "The bank opens at nine o'clock."], 0, "Here, bank is the land next to a river.", "A muddy bank where ducks rest is land by water."),
    V("vt7", "v-multi", "h", "The bell will *ring* at noon. In which sentence does *ring* mean the same thing?", ["Did you hear the phone ring?", "She wears a gold ring.", "The kids sat in a ring.", "The ring sparkled in the light."], 0, "Here, ring is a sound.", "A phone ringing is a sound, like a bell ringing."),
    V("vt8", "v-multi", "h", "Please *park* the car in the garage. In which sentence does *park* mean the same thing?", ["Mom will park near the store.", "We played at the park.", "The park has a big slide.", "Let's have a picnic in the park."], 0, "Here, park is something you do with a car.", "To park near the store is to leave the car there."),
    V("vt9", "v-multi", "h", "The *fall* leaves were orange and red. In which sentence does *fall* mean the same thing?", ["We pick apples every fall.", "Be careful not to fall.", "Did the vase fall off the shelf?", "The baby might fall off the bed."], 0, "Here, fall is a season.", "Picking apples every fall means the season, like fall leaves."),
    V("vt10", "v-multi", "h", "A squirrel sat on the *trunk* of the fallen tree. In which sentence does *trunk* mean the same thing?", ["A squirrel ran up the trunk of the oak.", "Put the bags in the car's trunk.", "The elephant lifted its trunk.", "Grandma's old trunk is full of clothes."], 0, "Here, trunk is part of a tree.", "The trunk of an oak is the main stem of a tree.")
  ]);
})(typeof window !== "undefined" ? window : this);
