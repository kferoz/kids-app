/* ============================================================
   Scout's Test Trek Jr. (KG): Letters & Sounds, Language
   fmt "kpic", 3 choices, right one first (the app shuffles).
   Letters & Sounds: Scout says the picture names (that is how
   the real test works), but never reads letters out (quiet).
   show with "\n" stacks things (bird above tree).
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
  var W = P.bind(null, "kword"), G = P.bind(null, "klang"), Q = { quiet: true };
  function q(x) { x = x || {}; x.quiet = true; return x; }

  IP.kg.addItems([
    /* ---------- Letters & Sounds: letter names ---------- */
    W("kwl1", "kw-letter", "e", "Find the letter m.", ["m", "n", "w"], "m has two humps, like a camel.", "That's m: two humps!", Q),
    W("kwl2", "kw-letter", "e", "Find the letter s.", ["s", "z", "c"], "s is curvy, like a snake.", "That's s, curvy like a snake.", Q),
    W("kwl3", "kw-letter", "e", "Find the capital letter T.", ["T", "L", "I"], "T has a line across the top.", "That's T, with a line on top.", Q),
    W("kwl4", "kw-letter", "m", "Find the letter b.", ["b", "d", "p"], "b: the stick comes first, then the round tummy.", "That's b. The tummy is on the right.", Q),
    W("kwl5", "kw-letter", "m", "Find the big letter that goes with this little letter.", ["A", "H", "E"], "Little a, big…", "Big A goes with little a.", q({ show: "a" })),
    W("kwl6", "kw-letter", "m", "Find the little letter that goes with this big letter.", ["g", "q", "j"], "Big G, little…", "Little g goes with big G.", q({ show: "G" })),
    W("kwl7", "kw-letter", "h", "Find the letter d.", ["d", "b", "q"], "d: the round part comes first, then the tall stick.", "That's d. The tummy is on the left.", Q),
    W("kwl8", "kw-letter", "h", "Find the letter that is the SAME as this one.", ["p", "q", "b"], "Look closely at which way it faces.", "Both are p: the stick goes down on the left.", q({ show: "p" })),
    W("kwl9", "kw-letter", "h", "Find the capital letter R.", ["R", "P", "B"], "R has a leg that kicks out.", "That's R, with its kicking leg.", Q),

    /* first sounds */
    W("kws1", "kw-start", "e", "Which picture starts with the same sound as ball?", ["🦇 bat", "🐱 cat", "☀️ sun"], "Ball starts with /b/.", "Ball and bat both start with /b/."),
    W("kws2", "kw-start", "e", "Which picture starts with the same sound as sun?", ["🧦 sock", "🐟 fish", "🌙 moon"], "Sun starts with /s/.", "Sun and sock both start with /s/."),
    W("kws3", "kw-start", "e", "Which picture starts with the same sound as moon?", ["🐒 monkey", "🐶 dog", "🍌 banana"], "Moon starts with /m/: mmm.", "Moon and monkey both start with /m/."),
    W("kws4", "kw-start", "m", "Which picture starts with the same sound as dog?", ["🦆 duck", "🐸 frog", "🐷 pig"], "Dog starts with /d/.", "Dog and duck both start with /d/."),
    W("kws5", "kw-start", "m", "Which picture starts with the same sound as fish?", ["🦊 fox", "🐍 snake", "🐝 bee"], "Fish starts with /f/.", "Fish and fox both start with /f/."),
    W("kws6", "kw-start", "m", "Which picture starts with the same sound as lamp?", ["🦁 lion", "🐄 cow", "🐻 bear"], "Lamp starts with /l/.", "Lamp and lion both start with /l/."),
    W("kws7", "kw-start", "h", "Which picture starts with the same sound as pig?", ["🍐 pear", "🐻 bear", "🦆 duck"], "Pig starts with /p/. Careful: /b/ sounds close!", "Pig and pear both start with /p/."),
    W("kws8", "kw-start", "h", "Which picture starts with the same sound as goat?", ["🎸 guitar", "🐱 cat", "🦒 giraffe"], "Goat starts with a hard /g/, like in go.", "Goat and guitar start with hard /g/. Giraffe starts with a /j/ sound!"),

    /* letters and sounds */
    W("kwm1", "kw-sound", "e", "Which picture starts with this letter?", ["🐍 snake", "🐟 fish", "🌙 moon"], "S says /s/.", "S says /s/, like snake.", { show: "S" }),
    W("kwm2", "kw-sound", "e", "Which picture starts with this letter?", ["🐻 bear", "🐄 cow", "🦊 fox"], "B says /b/.", "B says /b/, like bear.", { show: "B" }),
    W("kwm3", "kw-sound", "e", "Which picture starts with this letter?", ["🍎 apple", "🐢 turtle", "🥚 egg"], "A says /a/, like at the start of apple.", "A says /a/, like apple.", { show: "A" }),
    W("kwm4", "kw-sound", "m", "Which letter does this picture start with?", ["m", "n", "s"], "Say it: mmm-moon.", "Moon starts with m.", q({ show: "🌙", showSay: "Moon." })),
    W("kwm5", "kw-sound", "m", "Which letter does this picture start with?", ["t", "d", "p"], "Say it: t-t-turtle.", "Turtle starts with t.", q({ show: "🐢", showSay: "Turtle." })),
    W("kwm6", "kw-sound", "m", "Which picture starts with this letter?", ["🪁 kite", "🐴 horse", "🐑 sheep"], "K says /k/.", "K says /k/, like kite.", { show: "K" }),
    W("kwm7", "kw-sound", "h", "Which letter does this picture start with?", ["r", "w", "l"], "Say it: rrr-rabbit.", "Rabbit starts with r.", q({ show: "🐰", showSay: "Rabbit." })),
    W("kwm8", "kw-sound", "h", "Which picture starts with this letter?", ["🦓 zebra", "🐍 snake", "🐝 bee"], "Z says /z/, like a buzzing zzz.", "Z says /z/, like zebra.", { show: "Z" }),
    W("kwm9", "kw-sound", "h", "Which letter does this picture start with?", ["f", "v", "p"], "Say it: fff-fish.", "Fish starts with f.", q({ show: "🐟", showSay: "Fish." })),

    /* rhymes */
    W("kwr1", "kw-rhyme", "e", "Which picture rhymes with cat?", ["🎩 hat", "🐶 dog", "☀️ sun"], "Cat ends with -at.", "Cat and hat rhyme: -at, -at."),
    W("kwr2", "kw-rhyme", "e", "Which picture rhymes with bee?", ["🌳 tree", "🐱 cat", "🚗 car"], "Bee ends with -ee.", "Bee and tree rhyme."),
    W("kwr3", "kw-rhyme", "e", "Which picture rhymes with frog?", ["🪵 log", "🐟 fish", "🐸 toad"], "Frog ends with -og.", "Frog and log rhyme."),
    W("kwr4", "kw-rhyme", "m", "Which picture rhymes with bug?", ["🫖 jug", "🐝 bee", "🐜 ant"], "Bug ends with -ug.", "Bug and jug rhyme."),
    W("kwr5", "kw-rhyme", "m", "Which picture rhymes with cake?", ["🐍 snake", "🍪 cookie", "🍩 donut"], "Cake ends with -ake.", "Cake and snake rhyme."),
    W("kwr6", "kw-rhyme", "m", "Which picture rhymes with star?", ["🚗 car", "🌙 moon", "☀️ sun"], "Star ends with -ar.", "Star and car rhyme."),
    W("kwr7", "kw-rhyme", "h", "Which picture rhymes with goat?", ["⛵ boat", "🐑 sheep", "🧥 jacket"], "Goat ends with -oat.", "Goat and boat rhyme."),
    W("kwr8", "kw-rhyme", "h", "Which picture rhymes with ring?", ["👑 king", "💍 jewel", "🔔 bell"], "Ring ends with -ing.", "Ring and king rhyme."),

    /* last sounds */
    W("kwe1", "kw-end", "e", "Which picture ends with the same sound as cat?", ["🪁 kite", "🐶 dog", "🐝 bee"], "Cat ends with /t/.", "Cat and kite both end with /t/."),
    W("kwe2", "kw-end", "e", "Which picture ends with the same sound as bus?", ["🏠 house", "🚗 car", "🐄 cow"], "Bus ends with /s/: busss.", "Bus and house both end with /s/."),
    W("kwe3", "kw-end", "m", "Which picture ends with the same sound as sun?", ["🐔 hen", "🐱 cat", "🐷 pig"], "Sun ends with /n/.", "Sun and hen both end with /n/."),
    W("kwe4", "kw-end", "m", "Which picture ends with the same sound as dog?", ["🐷 pig", "🐱 cat", "☀️ sun"], "Dog ends with /g/.", "Dog and pig both end with /g/."),
    W("kwe5", "kw-end", "m", "Which picture ends with the same sound as drum?", ["🏡 home", "🦁 lion", "🐝 bee"], "Drum ends with /m/.", "Drum and home both end with /m/."),
    W("kwe6", "kw-end", "h", "Which picture ends with the same sound as cup?", ["🗺️ map", "🐶 dog", "🐝 bee"], "Cup ends with /p/.", "Cup and map both end with /p/."),
    W("kwe7", "kw-end", "h", "Which picture ends with the same sound as bell?", ["🐚 shell", "🐶 dog", "🐟 fish"], "Bell ends with /l/.", "Bell and shell both end with /l/."),
    W("kwe8", "kw-end", "h", "Which picture ends with the same sound as fish?", ["🪥 brush", "🐶 dog", "🐱 cat"], "Fish ends with /sh/.", "Fish and brush both end with /sh/."),

    /* ---------- Language: position words ---------- */
    G("kgp1", "kg-pos", "e", "Where is the bird?", ["⬆️ above the tree", "⬇️ under the tree", "➡️ next to the tree"], "The bird is up high.", "The bird is above the tree.", { show: "🐦\n🌳" }),
    G("kgp2", "kg-pos", "e", "Where is the cat?", ["➡️ next to the dog", "⬆️ on top of the dog", "⬇️ under the dog"], "They are side by side.", "The cat is next to the dog.", { show: "🐱 🐶" }),
    G("kgp3", "kg-pos", "e", "Where is the worm?", ["⬇️ under the apple", "⬆️ above the apple", "➡️ next to the apple"], "Look below the apple.", "The worm is under the apple.", { show: "🍎\n🪱" }),
    G("kgp4", "kg-pos", "m", "Which animal is in the MIDDLE?", ["🐱 cat", "🐶 dog", "🐰 rabbit"], "Middle means between the two ends.", "The cat is in the middle.", { show: "🐶🐱🐰" }),
    G("kgp5", "kg-pos", "m", "Which animal is FIRST in the line?", ["🐘 elephant", "🐭 mouse", "🦒 giraffe"], "First is at the front, on the left.", "The elephant is first.", { show: "🐘🦒🐭" }),
    G("kgp6", "kg-pos", "m", "Which fruit is BETWEEN the apple and the pear?", ["🍌 banana", "🍎 apple", "🍐 pear"], "Between means in the middle of two things.", "The banana is between them.", { show: "🍎🍌🍐" }),
    G("kgp7", "kg-pos", "h", "Which one is LAST in the line?", ["🚒 fire truck", "🚗 car", "🚌 bus"], "Last is at the end, on the right.", "The fire truck is last.", { show: "🚗🚌🚒" }),
    G("kgp8", "kg-pos", "h", "Where is the sun?", ["⬆️ above the house", "⬇️ below the house", "➡️ beside the house"], "Look at the top.", "The sun is above the house.", { show: "☀️\n🏠" }),

    /* one or many */
    G("kgm1", "kg-many", "e", "Find the picture with MANY apples.", ["🍎🍎🍎🍎", "🍎", "🍌"], "Many means more than one.", "Many apples: one, two, three, four!", Q),
    G("kgm2", "kg-many", "e", "Find the picture with ONE dog.", ["🐶", "🐶🐶🐶", "🐱"], "One means just one.", "That picture has one dog.", Q),
    G("kgm3", "kg-many", "e", "Find the picture that shows cats.", ["🐱🐱🐱", "🐱", "🐶🐶"], "Cats, with an s, means more than one cat.", "Cats means more than one cat.", Q),
    G("kgm4", "kg-many", "m", "Find the picture that shows a ball.", ["⚽", "⚽⚽⚽", "🏀🏀"], "A ball means just one.", "A ball is one ball.", Q),
    G("kgm5", "kg-many", "m", "Find the picture that shows mice.", ["🐭🐭🐭", "🐭", "🐱🐱"], "Mice is the word for more than one mouse.", "Mice means more than one mouse.", Q),
    G("kgm6", "kg-many", "m", "Find the picture that shows feet.", ["🦶🦶", "🦶", "✋✋"], "Feet means more than one foot.", "Feet means more than one foot.", Q),
    G("kgm7", "kg-many", "h", "Find the picture that shows boxes.", ["📦📦📦", "📦", "🎁"], "Boxes means more than one box.", "Boxes means more than one box.", Q),
    G("kgm8", "kg-many", "h", "Find the picture that shows teeth.", ["🦷🦷🦷", "🦷", "👄"], "Teeth means more than one tooth.", "Teeth means more than one tooth.", Q),

    /* he, she, they */
    G("kgw1", "kg-who", "e", "Listen: SHE is reading. Which picture shows she?", ["👧", "👦", "👧👦"], "She is for one girl.", "She means one girl.", Q),
    G("kgw2", "kg-who", "e", "Listen: HE is running. Which picture shows he?", ["👦", "👧", "👦👧"], "He is for one boy.", "He means one boy.", Q),
    G("kgw3", "kg-who", "e", "Listen: THEY are playing. Which picture shows they?", ["👧👦", "👧", "👦"], "They means more than one.", "They means more than one person.", Q),
    G("kgw4", "kg-who", "m", "Listen: IT is wagging its tail. Which picture shows it?", ["🐕", "👦", "👧👦"], "It is for a thing or an animal.", "It is the dog, wagging its tail.", Q),
    G("kgw5", "kg-who", "m", "Listen: HER hat is red. Whose hat is it?", ["👧 the girl's", "👦 the boy's", "👴 Grandpa's"], "Her is for a girl.", "Her means the girl's hat."),
    G("kgw6", "kg-who", "m", "Listen: HIS bike is fast. Whose bike is it?", ["👦 the boy's", "👧 the girl's", "👵 Grandma's"], "His is for a boy.", "His means the boy's bike."),
    G("kgw7", "kg-who", "h", "Listen: WE are a family. Which picture shows we?", ["👨‍👩‍👧", "👦", "🐱"], "We means me and other people together.", "We means a group, together.", Q),
    G("kgw8", "kg-who", "h", "Listen: Mom and Dad hugged. Which word means Mom and Dad?", ["👫 they", "👩 she", "👨 he"], "Two people → which word?", "Mom and Dad together are they."),

    /* size and compare */
    G("kgz1", "kg-size", "e", "Which animal is the biggest?", ["🐘 elephant", "🐭 mouse", "🐶 dog"], "Biggest means the most big of all.", "The elephant is the biggest."),
    G("kgz2", "kg-size", "e", "Which animal is the smallest?", ["🐜 ant", "🐴 horse", "🐻 bear"], "Smallest means the most little of all.", "The ant is the smallest."),
    G("kgz3", "kg-size", "m", "Which animal is the tallest?", ["🦒 giraffe", "🐷 pig", "🐱 cat"], "Tallest reaches the highest.", "A giraffe is the tallest."),
    G("kgz4", "kg-size", "m", "Which one is bigger than a cat?", ["🐴 horse", "🐭 mouse", "🐜 ant"], "Bigger than a cat…", "A horse is bigger than a cat."),
    G("kgz5", "kg-size", "m", "Which one is the heaviest?", ["🚚 truck", "🪶 feather", "🎈 balloon"], "Heaviest is the hardest to lift.", "A truck is the heaviest."),
    G("kgz6", "kg-size", "h", "Which one is the fastest?", ["🚀 rocket", "🐢 turtle", "🚲 bike"], "Fastest goes zoom the quickest.", "A rocket is the fastest."),
    G("kgz7", "kg-size", "h", "Which one is smaller than a dog?", ["🐁 mouse", "🐘 elephant", "🦒 giraffe"], "Smaller than a dog…", "A mouse is smaller than a dog."),
    G("kgz8", "kg-size", "h", "Which one is the longest?", ["🐍 snake", "🐛 caterpillar", "🐜 ant"], "Longest stretches out the most.", "The snake is the longest.")
  ]);
})(typeof window !== "undefined" ? window : this);
