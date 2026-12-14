/* ============================================================
   Scout's Test Trek Jr. (KG): Math
   Authored: shapes, patterns, measurement. Generated (seeded, so
   ids and numbers never change between visits): counting, number
   names, more/fewer and little number stories. Each generated item
   carries `calc` so test/iowaprep-kg.js can re-compute it.
   ============================================================ */
(function (root) {
  "use strict";
  var IP = root.IP || require("./data.js");
  if (!IP.kg) require("./kg-data.js");
  function P(id, skill, d, q, o, hint, why, x) {
    var it = { id: id, sub: "kmath", skill: skill, d: d, fmt: "kpic", q: q, o: o, a: 0, hint: hint, why: why };
    if (x) Object.keys(x).forEach(function (k) { it[k] = x[k]; });
    return it;
  }
  var QN = { quiet: true, nolab: true };

  /* ---------- authored ---------- */
  var authored = [
    /* shapes (names hidden, so the child must know them) */
    P("kms1", "km-shape", "e", "Find the circle.", ["🔵 circle", "🟩 square", "🔺 triangle"], "A circle is round, with no corners.", "A circle is round.", QN),
    P("kms2", "km-shape", "e", "Find the triangle.", ["🔺 triangle", "🔵 circle", "🟩 square"], "A triangle has 3 sides.", "A triangle has 3 sides and 3 corners.", QN),
    P("kms3", "km-shape", "e", "Find the square.", ["🟩 square", "🔺 triangle", "⭐ star"], "A square has 4 sides, all the same.", "A square has 4 equal sides.", QN),
    P("kms4", "km-shape", "m", "Which shape has NO corners?", ["🔵 circle", "🟧 square", "🔺 triangle"], "Run your finger around it. Any pointy parts?", "A circle has no corners.", QN),
    P("kms5", "km-shape", "m", "Which one is shaped like a ball? That shape is a sphere.", ["⚽ ball", "📦 box", "🥫 can"], "A sphere is round all over.", "A ball is a sphere.", { quiet: true }),
    P("kms6", "km-shape", "m", "Which one is shaped like a cube?", ["🎲 dice", "🍦 cone", "⚽ ball"], "A cube is like a box with 6 flat square sides.", "Dice are cubes.", { quiet: true }),
    P("kms7", "km-shape", "h", "Which one is shaped like a cone?", ["🍦 ice cream cone", "🥫 can", "🎲 dice"], "A cone is round at the bottom and pointy at the top.", "An ice cream cone is a cone.", { quiet: true }),
    P("kms8", "km-shape", "h", "Which one is shaped like a cylinder?", ["🥫 can", "⚽ ball", "📦 box"], "A cylinder is like a tube with round ends.", "A can is a cylinder.", { quiet: true }),
    P("kms9", "km-shape", "h", "Which shape has 4 sides?", ["🟦 square", "🔺 triangle", "🔵 circle"], "Count the sides.", "A square has 4 sides.", QN),

    /* patterns: what comes next? */
    P("kmp1", "km-pattern", "e", "What comes next in the pattern?", ["🔵", "🔴", "🟢"], "Say it: red, blue, red, blue, red…", "Red, blue, red, blue, red, BLUE!", { show: "🔴🔵🔴🔵🔴❓", quiet: true }),
    P("kmp2", "km-pattern", "e", "What comes next in the pattern?", ["🐱", "🐶", "🐭"], "Say it: dog, cat, dog, cat, dog…", "Dog, cat, dog, cat, dog, CAT!", { show: "🐶🐱🐶🐱🐶❓", quiet: true }),
    P("kmp3", "km-pattern", "m", "What comes next in the pattern?", ["⭐", "🌙", "☀️"], "Say it: star, star, moon, star, star, moon, star…", "Star, star, moon repeats. Next is STAR.", { show: "⭐⭐🌙⭐⭐🌙⭐❓", quiet: true }),
    P("kmp4", "km-pattern", "m", "What comes next in the pattern?", ["🟩", "🟥", "🟦"], "Red, blue, green, red, blue…", "Red, blue, green repeats. Next is GREEN.", { show: "🟥🟦🟩🟥🟦❓", quiet: true }),
    P("kmp5", "km-pattern", "m", "What comes next in the pattern?", ["🍌", "🍎", "🍇"], "Apple, banana, banana, apple, banana…", "Apple, banana, banana repeats. Next is BANANA.", { show: "🍎🍌🍌🍎🍌❓", quiet: true }),
    P("kmp6", "km-pattern", "h", "What is missing in the pattern?", ["🔺", "🔵", "🟨"], "Circle, triangle, circle, triangle…", "Circle, triangle repeats. The missing one is a TRIANGLE.", { show: "🔵🔺🔵❓🔵🔺", quiet: true }),
    P("kmp7", "km-pattern", "h", "What comes next in the pattern?", ["🐟", "🐸", "🐢"], "Fish, frog, turtle, fish, frog, turtle…", "Fish, frog, turtle repeats. Next is FISH.", { show: "🐟🐸🐢🐟🐸🐢❓", quiet: true }),
    P("kmp8", "km-pattern", "h", "Which shows the SAME pattern as red, blue, red, blue?", ["🍎🍌🍎🍌", "🍎🍎🍌🍌", "🍎🍌🍌🍌"], "Red, blue, red, blue is an A-B, A-B pattern.", "Apple, banana, apple, banana is A-B, A-B too.", QN),

    /* measurement & compare */
    P("kmz1", "km-measure", "e", "Which one is taller?", ["🏢 building", "🏠 house", "⛺ tent"], "Which reaches up highest?", "A tall building is the tallest."),
    P("kmz2", "km-measure", "e", "Which one is heavier?", ["🍉 watermelon", "🍇 grape", "🪶 feather"], "Which would be hardest to lift?", "A watermelon is heavier."),
    P("kmz3", "km-measure", "m", "Which one holds the MOST water?", ["🛁 bathtub", "☕ cup", "🥄 spoon"], "Which is the biggest container?", "A bathtub holds the most water."),
    P("kmz4", "km-measure", "m", "What do you use to see how long something is?", ["📏 ruler", "⏰ clock", "🌡️ thermometer"], "It has numbers along a straight edge.", "A ruler measures length."),
    P("kmz5", "km-measure", "m", "What do you use to tell the time?", ["⏰ clock", "📏 ruler", "⚖️ scale"], "Tick tock!", "A clock tells the time."),
    P("kmz6", "km-measure", "h", "What do you use to see how heavy something is?", ["⚖️ scale", "📏 ruler", "⏰ clock"], "You put things on it to weigh them.", "A scale measures weight."),
    P("kmz7", "km-measure", "h", "Which takes the LONGEST time?", ["😴 sleeping all night", "👏 clapping once", "🪥 brushing teeth"], "Which lasts for hours?", "Sleeping all night takes the longest."),
    P("kmz8", "km-measure", "h", "Which one is lighter than a book?", ["🪶 feather", "🪑 chair", "🚲 bike"], "Lighter is easier to lift.", "A feather is lighter than a book.")
  ];

  /* ---------- generated (seeded) ---------- */
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var rnd = mulberry(20261213);
  function int(a, b) { return a + Math.floor(rnd() * (b - a + 1)); }
  function pick(a) { return a[Math.floor(rnd() * a.length)]; }
  var THINGS = [["🍎", "apples"], ["⭐", "stars"], ["🐟", "fish"], ["🌸", "flowers"], ["🚗", "cars"], ["🎈", "balloons"], ["🐞", "ladybugs"], ["🍪", "cookies"], ["🐥", "chicks"], ["🦋", "butterflies"]];
  var NUM = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];
  // rows of 5, so big groups are easy to count
  function row(e, n) { var s = ""; for (var i = 0; i < n; i++) s += e + (i % 5 === 4 && i < n - 1 ? "\n" : ""); return s; }
  // two different wrong numbers near the right one, never below `lo`
  function near(n, lo) {
    var c = [n - 1, n + 1, n - 2, n + 2].filter(function (x) { return x >= lo && x !== n; }), out = [];
    while (out.length < 2) { var x = c.splice(Math.floor(rnd() * Math.min(2, c.length)), 1)[0]; out.push(x); }
    return out;
  }
  var gen = [], RANGE = { e: [1, 5], m: [6, 10], h: [11, 15] };
  ["e", "m", "h"].forEach(function (d) {
    for (var i = 1; i <= 6; i++) {
      // counting
      var t = pick(THINGS), n = int(RANGE[d][0], RANGE[d][1]);
      gen.push(P("kmc-" + d + i, "km-count", d, "How many " + t[1] + " are there?", [String(n)].concat(near(n, 1).map(String)),
        "Touch each one and count. The last number you say is how many.", "There are " + n + " " + t[1] + ".", { show: row(t[0], n), calc: ["count", n] }));
      // number names (digits are not read out)
      var top = d === "e" ? 5 : d === "m" ? 10 : 20, m = int(d === "e" ? 0 : d === "m" ? 6 : 11, top);
      var twins = { 6: 9, 9: 6, 12: 21, 13: 31, 14: 41, 15: 51, 16: 61, 17: 71, 18: 81, 19: 91, 20: 2 };
      var wrong = near(m, 0); if (twins[m] != null && wrong.indexOf(twins[m]) < 0) wrong[1] = twins[m];
      gen.push(P("kmn-" + d + i, "km-num", d, "Find the number " + NUM[m] + ".", [String(m)].concat(wrong.map(String)),
        "Count up from one if you need to.", NUM[m].charAt(0).toUpperCase() + NUM[m].slice(1) + " is written " + m + ".", { quiet: true, calc: ["num", m] }));
      // more / fewer: three groups of different sizes
      var u = pick(THINGS), sizes = [], hiN = d === "e" ? 5 : d === "m" ? 8 : 10;
      while (sizes.length < 3) { var z = int(1, hiN); if (sizes.indexOf(z) < 0 && (d !== "h" || !sizes.length || Math.abs(z - sizes[0]) <= 3)) sizes.push(z); }
      var most = i % 2 === 1, order = sizes.slice().sort(function (a, b) { return most ? b - a : a - b; });
      gen.push(P("kmm-" + d + i, "km-more", d, "Which group has " + (most ? "MORE" : "FEWER") + " " + u[1] + "?", order.map(function (k) { return row(u[0], k).replace(/\n/g, ""); }),
        "Count each group. " + (most ? "More is the biggest number." : "Fewer is the smallest number."), "That group has " + order[0] + ", the " + (most ? "most" : "fewest") + ".",
        { quiet: true, nolab: true, calc: [most ? "more" : "fewer", order[0]] }));
      // number stories: add within 5 (easy), add or take away within 10, take away within 10 (hard)
      var w = pick(THINGS), add = d === "e" || (d === "m" && i % 2 === 1), a, b, ans, story;
      if (add) { a = int(1, d === "e" ? 3 : 6); b = int(1, (d === "e" ? 5 : 10) - a); ans = a + b; story = "There are " + a + " " + w[1] + ". Then " + b + " more come."; }
      else { a = int(d === "m" ? 3 : 6, d === "m" ? 5 : 10); b = int(1, a - 1); ans = a - b; story = "There are " + a + " " + w[1] + ". Then " + b + (b === 1 ? " goes" : " go") + " away."; }
      gen.push(P("kmt-" + d + i, "km-story", d, "How many " + w[1] + (add ? " are there now?" : " are left?"), [String(ans)].concat(near(ans, 0).map(String)),
        add ? "Start with " + a + " and count on " + b + " more." : "Start with " + a + " and take away " + b + ".", a + (add ? " + " : " − ") + b + " = " + ans + ".",
        { say: story, calc: [add ? "+" : "-", a, b, ans] }));
    }
  });
  IP.kg.addItems(authored.concat(gen));
})(typeof window !== "undefined" ? window : this);
