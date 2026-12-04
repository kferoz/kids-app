/* ============================================================
   Ozzy's Story Problem Theater: lessons + fun pools (Starter → G3)
   ------------------------------------------------------------
   Word problems with + − × ÷, laddered by CGI problem type:
   join → separate → part-part-whole → compare → change/start
   unknown → 2-digit → money/length → two-step +/− → equal groups
   → arrays/area → sharing ÷ → grouping ÷ → times-as-many /
   missing factor → two-step with all four operations (3.OA.8).

   See wordprob/PROMPTS.md "Build contract" for the shapes:
     Lesson   {id, band, title, emoji, skill, std, goal, teach,
               clues, caution, sticker, joke, master, quizCount, gen}
     gen(rng) → Problem {story, question, answer, unit, op, ops,
               expr, equation, hint, explain, scene, bar}
   gen only uses the rng it is given (deterministic when seeded).
   Extra fields (safe to ignore):
     problem.altOps  other tools that also make sense (missing
                     addend / missing factor: + or ×)
     problem.from    w15 only: which lesson the problem came from
     scene.hide      "" | "a" | "b" | "groups" | "per" | "rows": the
                     number that is the mystery (scene still holds it)
     scene.mode      measure: "add" | "sub" | "compare";
                     groups: "times" | "grouping"
     scene.item2     partwhole: emoji for the second part
   Checked by test/wordprob.js.
   ============================================================ */
(function (root) {
  "use strict";

  /* ---------- tiny helpers (rng only, never Math.random) ---------- */
  function ri(rng, lo, hi) { return lo + Math.floor(rng() * (hi - lo + 1)); }
  function pick(rng, a) { return a[Math.floor(rng() * a.length)]; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function N(k, it) { return k + " " + (k === 1 ? it.s : it.p); }
  function W(k, it) { return k === 1 ? it.s : it.p; }
  function isAre(k) { return k === 1 ? "is" : "are"; }
  function art(w) { return (/^[aeiou]/i.test(w) ? "an " : "a ") + w; }
  function rep(v, n, label) { var r = []; for (var i = 0; i < n; i++) r.push({ v: v, label: label }); return r; }
  function round10(n) { return Math.round(n / 10) * 10; }
  function round100(n) { return Math.round(n / 100) * 100; }
  var MINUS = "−";

  /* ---------- names ---------- */
  var KIDS = [
    ["Mia", "f"], ["Leo", "m"], ["Aisha", "f"], ["Mateo", "m"], ["Priya", "f"], ["Kenji", "m"],
    ["Zoe", "f"], ["Omar", "m"], ["Lily", "f"], ["Diego", "m"], ["Amara", "f"], ["Noah", "m"],
    ["Sofia", "f"], ["Ravi", "m"], ["Hana", "f"], ["Eli", "m"], ["Fatima", "f"], ["Jamal", "m"],
    ["Nora", "f"], ["Kai", "m"], ["Lucia", "f"], ["Sam", "m"], ["Yara", "f"], ["Ben", "m"],
    ["Mei", "f"], ["Arjun", "m"], ["Chloe", "f"], ["Tariq", "m"], ["Isla", "f"], ["Malik", "m"]
  ];
  function kid(k) {
    var f = k[1] === "f";
    return { n: k[0], he: f ? "she" : "he", He: f ? "She" : "He", him: f ? "her" : "him", his: f ? "her" : "his", His: f ? "Her" : "His" };
  }
  function two(rng) {
    var a = pick(rng, KIDS), b = pick(rng, KIDS), guard = 0;
    while (b === a && guard++ < 20) b = pick(rng, KIDS);
    if (b === a) b = KIDS[(KIDS.indexOf(a) + 1) % KIDS.length];
    return [kid(a), kid(b)];
  }

  /* ---------- object pools ---------- */
  // Things a kid can have. get / lose = [he-form, past, base].
  function I(e, s, p, get, lose) { return { e: e, s: s, p: p, get: get, lose: lose }; }
  var GIVE = ["gives away", "gave away", "give away"];
  var OWN = [
    I("🍎", "apple", "apples", ["picks", "picked", "pick"], ["eats", "ate", "eat"]),
    I("🍪", "cookie", "cookies", ["bakes", "baked", "bake"], ["eats", "ate", "eat"]),
    I("🍓", "strawberry", "strawberries", ["picks", "picked", "pick"], ["eats", "ate", "eat"]),
    I("🧁", "cupcake", "cupcakes", ["bakes", "baked", "bake"], GIVE),
    I("🌟", "sticker", "stickers", ["gets", "got", "get"], GIVE),
    I("🔮", "marble", "marbles", ["wins", "won", "win"], ["loses", "lost", "lose"]),
    I("🐚", "shell", "shells", ["finds", "found", "find"], GIVE),
    I("🖍️", "crayon", "crayons", ["gets", "got", "get"], ["loses", "lost", "lose"]),
    I("🚗", "toy car", "toy cars", ["gets", "got", "get"], GIVE),
    I("🪨", "smooth rock", "smooth rocks", ["finds", "found", "find"], GIVE),
    I("🎈", "balloon", "balloons", ["gets", "got", "get"], ["pops", "popped", "pop"]),
    I("🌸", "flower", "flowers", ["picks", "picked", "pick"], GIVE),
    I("📚", "library book", "library books", ["borrows", "borrowed", "borrow"], ["returns", "returned", "return"]),
    I("🥕", "carrot", "carrots", ["picks", "picked", "pick"], GIVE),
    I("🃏", "trading card", "trading cards", ["gets", "got", "get"], ["trades away", "traded away", "trade away"]),
    I("✏️", "pencil", "pencils", ["gets", "got", "get"], ["loses", "lost", "lose"]),
    I("📿", "bead", "beads", ["gets", "got", "get"], ["drops", "dropped", "drop"]),
    I("🍇", "grape", "grapes", ["picks", "picked", "pick"], ["eats", "ate", "eat"])
  ];
  // Animals and people that come and go. come / go = [one, many].
  function C(e, s, p, place, come, go) { return { e: e, s: s, p: p, place: place, come: come, go: go }; }
  var CRIT = [
    C("🦆", "duck", "ducks", "on the pond", ["swims over", "swim over"], ["swims away", "swim away"]),
    C("🐦", "bird", "birds", "in the tree", ["flies in", "fly in"], ["flies away", "fly away"]),
    C("🐸", "frog", "frogs", "on the log", ["hops on", "hop on"], ["hops off", "hop off"]),
    C("🐰", "bunny", "bunnies", "in the garden", ["hops in", "hop in"], ["hops away", "hop away"]),
    C("🦋", "butterfly", "butterflies", "on the flowers", ["flutters over", "flutter over"], ["flutters away", "flutter away"]),
    C("🐞", "ladybug", "ladybugs", "on the leaf", ["crawls on", "crawl on"], ["crawls off", "crawl off"]),
    C("🧒", "kid", "kids", "on the bus", ["gets on", "get on"], ["gets off", "get off"]),
    C("🐶", "puppy", "puppies", "at the dog park", ["runs in", "run in"], ["runs home", "run home"]),
    C("👩‍🚀", "astronaut", "astronauts", "on the space station", ["floats in", "float in"], ["floats out", "float out"]),
    C("🐬", "dolphin", "dolphins", "in the bay", ["swims up", "swim up"], ["swims off", "swim off"]),
    C("🐝", "bee", "bees", "on the sunflower", ["buzzes over", "buzz over"], ["buzzes away", "buzz away"]),
    C("🦀", "crab", "crabs", "on the beach", ["scuttles over", "scuttle over"], ["scuttles away", "scuttle away"]),
    C("🐥", "chick", "chicks", "in the farmyard", ["runs over", "run over"], ["runs into the barn", "run into the barn"]),
    C("⚽", "player", "players", "on the soccer field", ["runs on", "run on"], ["runs off", "run off"])
  ];
  function U(s, p) { return { s: s, p: p }; }

  /* ---------- builders ---------- */
  function scene(kind, o) {
    var s = { kind: kind, item: "", a: 0, b: 0, groups: 0, per: 0, rows: 0, cols: 0, labels: [], unit: "", acts: [], hide: "" };
    for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) s[k] = o[k];
    return s;
  }
  function prob(o) {
    if (!o.ops) o.ops = [o.op];
    return o;
  }
  function E(a, op, b) { return a + " " + op + " " + b; }   // kid equation piece

  /* ============================================================
     w01 Join within 10
     ============================================================ */
  function g01(rng) {
    var s = ri(rng, 2, 10), a = ri(rng, 1, s - 1), b = s - a;
    var k = two(rng), A = k[0], B = k[1], t = ri(rng, 0, 2), it, story, q, labels, who;
    if (t === 0) {
      it = pick(rng, OWN);
      story = A.n + " has " + N(a, it) + " " + it.e + ". " + B.n + " gives " + A.him + " " + b + " more.";
      q = "How many " + it.p + " does " + A.n + " have now?"; labels = [A.n, B.n]; who = A.n + " has";
    } else if (t === 1) {
      it = pick(rng, OWN);
      story = A.n + " " + it.get[0] + " " + N(a, it) + " " + it.e + ". Then " + A.he + " " + it.get[0] + " " + b + " more.";
      q = "How many " + it.p + " does " + A.n + " have in all?"; labels = ["first", "then"]; who = A.n + " has";
    } else {
      it = pick(rng, CRIT);
      story = "There " + isAre(a) + " " + N(a, it) + " " + it.place + " " + it.e + ". " + b + " more " + W(b, it) + " " + it.come[b === 1 ? 0 : 1] + ".";
      q = "How many " + it.p + " are " + it.place + " now?"; labels = ["at first", "joined"]; who = "There are";
    }
    return prob({
      story: story, question: q, answer: s, unit: it.p, op: "+", expr: a + " + " + b, equation: E(a, "+", b) + " = ?",
      hint: "Picture " + N(a, it) + ". Now " + b + " more " + (b === 1 ? "joins" : "join") + (a === 1 ? " it" : " them") + ". Count on from " + a + "!",
      explain: [N(a, it) + " and " + b + " more join in.", a + " + " + b + " = " + s + ".", who + " " + N(s, it) + " now. 🎉"],
      scene: scene("join", { item: it.e, a: a, b: b, labels: labels }),
      bar: { rows: [[{ v: a, label: labels[0] }, { v: b, label: labels[1] }]], total: { v: s, label: "in all" }, unknown: "total" }
    });
  }

  /* ============================================================
     w02 Take away within 10
     ============================================================ */
  var BUBBLE = { e: "🫧", s: "bubble", p: "bubbles" };
  function g02(rng) {
    var a = ri(rng, 2, 10), b = ri(rng, 1, a - 1), r = a - b;
    var A = two(rng)[0], t = ri(rng, 0, 2), it, story, q, fin;
    if (t === 0) {
      it = pick(rng, OWN);
      story = A.n + " has " + N(a, it) + " " + it.e + ". " + A.He + " " + it.lose[0] + " " + b + " of them.";
      q = "How many " + it.p + " does " + A.n + " have left?"; fin = A.n + " has " + N(r, it) + " left.";
    } else if (t === 1) {
      it = pick(rng, CRIT);
      story = "There " + isAre(a) + " " + N(a, it) + " " + it.place + " " + it.e + ". Then " + b + " " + W(b, it) + " " + it.go[b === 1 ? 0 : 1] + ".";
      q = "How many " + it.p + " are " + it.place + " now?"; fin = "There " + isAre(r) + " " + N(r, it) + " " + it.place + " now.";
    } else {
      it = BUBBLE;
      story = A.n + " blows " + N(a, it) + " " + it.e + ". Pop! " + b + " " + W(b, it) + " " + (b === 1 ? "pops" : "pop") + ".";
      q = "How many bubbles are still floating?"; fin = N(r, it) + " " + (r === 1 ? "is" : "are") + " still floating.";
    }
    return prob({
      story: story, question: q, answer: r, unit: it.p, op: "-", expr: a + " - " + b, equation: E(a, MINUS, b) + " = ?",
      hint: "Picture " + N(a, it) + ". Cross out " + b + ". How many are not crossed out?",
      explain: ["Start with " + a + ". " + b + " " + (b === 1 ? "goes" : "go") + " away.", a + " " + MINUS + " " + b + " = " + r + ".", cap(fin) + " 👍"],
      scene: scene("separate", { item: it.e, a: a, b: b, labels: ["at first", "gone"] }),
      bar: { rows: [[{ v: r, label: "left" }, { v: b, label: "gone" }]], total: { v: a, label: "at first" }, unknown: [0, 0] }
    });
  }

  /* ============================================================
     w03 Put together / part-part-whole within 20
     ============================================================ */
  function PW(w, x, y, place) { return { w: w, x: x, y: y, place: place }; }
  var PAIRS = [
    PW(U("pet", "pets"), { e: "🐱", s: "cat", p: "cats" }, { e: "🐶", s: "dog", p: "dogs" }, "at the pet show"),
    PW(U("crayon", "crayons"), { e: "🖍️", s: "red crayon", p: "red crayons" }, { e: "🔵", s: "blue crayon", p: "blue crayons" }, "in the art box"),
    PW(U("ball", "balls"), { e: "⚽", s: "soccer ball", p: "soccer balls" }, { e: "🏀", s: "basketball", p: "basketballs" }, "in the gym bin"),
    PW(U("piece of fruit", "pieces of fruit"), { e: "🍎", s: "apple", p: "apples" }, { e: "🍌", s: "banana", p: "bananas" }, "in the bowl"),
    PW(U("flower", "flowers"), { e: "🌷", s: "tulip", p: "tulips" }, { e: "🌼", s: "daisy", p: "daisies" }, "in the garden"),
    PW(U("sea animal", "sea animals"), { e: "🦀", s: "crab", p: "crabs" }, { e: "⭐", s: "starfish", p: "starfish" }, "in the tide pool"),
    PW(U("animal", "animals"), { e: "🐄", s: "cow", p: "cows" }, { e: "🐖", s: "pig", p: "pigs" }, "in the barn"),
    PW(U("treat", "treats"), { e: "🧁", s: "cupcake", p: "cupcakes" }, { e: "🍩", s: "donut", p: "donuts" }, "on the bakery tray"),
    PW(U("sticker", "stickers"), { e: "🚀", s: "rocket sticker", p: "rocket stickers" }, { e: "🪐", s: "planet sticker", p: "planet stickers" }, "in the space sticker book"),
    PW(U("toy", "toys"), { e: "🧸", s: "teddy bear", p: "teddy bears" }, { e: "🤖", s: "toy robot", p: "toy robots" }, "on the toy shelf"),
    PW(U("fish", "fish"), { e: "🐠", s: "orange fish", p: "orange fish" }, { e: "🐟", s: "blue fish", p: "blue fish" }, "in the class fish tank")
  ];
  function g03(rng) {
    var P = pick(rng, PAIRS), wholeUnknown = rng() < 0.5;
    if (wholeUnknown) {
      var w = ri(rng, 3, 20), a = ri(rng, 1, w - 1), b = w - a;
      return prob({
        story: "There " + isAre(a) + " " + N(a, P.x) + " and " + N(b, P.y) + " " + P.place + ". " + P.x.e + P.y.e,
        question: "How many " + P.w.p + " are " + P.place + " in all?", answer: w, unit: P.w.p, op: "+",
        expr: a + " + " + b, equation: E(a, "+", b) + " = ?",
        hint: "Picture two groups: " + N(a, P.x) + " and " + N(b, P.y) + ". Push them together into one box!",
        explain: ["Both groups are " + P.w.p + ". Put the parts together.", a + " + " + b + " = " + w + ".", "There are " + N(w, P.w) + " " + P.place + ". 🎉"],
        scene: scene("partwhole", { item: P.x.e, item2: P.y.e, a: a, b: b, labels: [P.x.p, P.y.p] }),
        bar: { rows: [[{ v: a, label: P.x.p }, { v: b, label: P.y.p }]], total: { v: w, label: P.w.p }, unknown: "total" }
      });
    }
    var W2 = ri(rng, 4, 20), a2 = ri(rng, 1, W2 - 2), b2 = W2 - a2;
    var first = a2 === 1 ? "1 of them is " + art(P.x.s) : a2 + " of them are " + P.x.p;
    return prob({
      story: "There are " + N(W2, P.w) + " " + P.place + ". " + cap(first) + ", and the rest are " + P.y.p + ". " + P.x.e + P.y.e,
      question: "How many " + P.y.p + " are there?", answer: b2, unit: P.y.p, op: "-",
      expr: W2 + " - " + a2, equation: E(W2, MINUS, a2) + " = ?", altOps: ["+"],
      hint: "Picture all " + W2 + " " + P.w.p + " in a box. Take out the " + a2 + " " + W(a2, P.x) + ". What's still in the box?",
      explain: ["The whole is " + W2 + ". One part is " + a2 + ".", W2 + " " + MINUS + " " + a2 + " = " + b2 + " (check: " + a2 + " + " + b2 + " = " + W2 + ").", "There " + isAre(b2) + " " + N(b2, P.y) + ". 👍"],
      scene: scene("partwhole", { item: P.x.e, item2: P.y.e, a: a2, b: b2, labels: [P.x.p, P.y.p], hide: "b" }),
      bar: { rows: [[{ v: a2, label: P.x.p }, { v: b2, label: P.y.p }]], total: { v: W2, label: P.w.p }, unknown: [0, 1] }
    });
  }

  /* ============================================================
     w04 Compare within 20
     ============================================================ */
  function CV(it, v, v0) { return { it: it, v: v, v0: v0 }; }
  function own(s) { for (var i = 0; i < OWN.length; i++) if (OWN[i].s === s) return OWN[i]; return OWN[0]; }
  var POINT = { e: "🏀", s: "point", p: "points" }, LAP = { e: "🏊", s: "lap", p: "laps" };
  var CMP = [
    CV(own("sticker"), "has", "have"), CV(own("marble"), "has", "have"), CV(own("shell"), "finds", "find"),
    CV(own("smooth rock"), "finds", "find"), CV(own("trading card"), "has", "have"), CV(own("toy car"), "has", "have"),
    CV(own("apple"), "picks", "pick"), CV(own("strawberry"), "picks", "pick"), CV(own("cupcake"), "bakes", "bake"),
    CV(own("library book"), "reads", "read"), CV(POINT, "scores", "score"), CV(LAP, "swims", "swim"),
    CV(own("bead"), "has", "have"), CV(own("flower"), "picks", "pick")
  ];
  function g04(rng) {
    var big = ri(rng, 3, 20), small = ri(rng, 1, big - 1), d = big - small;
    var k = two(rng), A = k[0], B = k[1], c = pick(rng, CMP), it = c.it, t = ri(rng, 0, 3);
    var bar = { rows: [[{ v: big, label: A.n }], [{ v: small, label: B.n }, { v: d, label: "difference" }]] };
    var sc = scene("compare", { item: it.e, a: big, b: small, labels: [A.n, B.n] });
    var both = A.n + " " + c.v + " " + N(big, it) + " " + it.e + ". " + B.n + " " + c.v + " " + N(small, it) + ".";
    var hintMatch = "Line up " + A.n + "'s and " + B.n + "'s " + it.p + " in two rows, one across from one. Count the extras!";
    if (t === 0 || t === 1) {
      bar.unknown = [1, 1]; sc.hide = "";
      var more = t === 0;
      return prob({
        story: both,
        question: more ? "How many more " + it.p + " does " + A.n + " " + c.v0 + " than " + B.n + "?" : "How many fewer " + it.p + " does " + B.n + " " + c.v0 + " than " + A.n + "?",
        answer: d, unit: it.p, op: "-", altOps: ["+"], expr: big + " - " + small, equation: E(big, MINUS, small) + " = ?",
        hint: hintMatch,
        explain: ["Match them up: " + small + " and " + small + ". The extras are the difference.", big + " " + MINUS + " " + small + " = " + d + ".",
          more ? A.n + " " + c.v + " " + d + " more. 👍" : B.n + " " + c.v + " " + d + " fewer. 👍"],
        scene: sc, bar: bar
      });
    }
    if (t === 2) {
      bar.unknown = [0, 0]; sc.hide = "a";
      return prob({
        story: B.n + " " + c.v + " " + N(small, it) + " " + it.e + ". " + A.n + " " + c.v + " " + d + " more " + W(d, it) + " than " + B.n + ".",
        question: "How many " + it.p + " does " + A.n + " " + c.v0 + "?", answer: big, unit: it.p, op: "+",
        expr: small + " + " + d, equation: E(small, "+", d) + " = ?",
        hint: "Picture " + B.n + "'s " + small + ". " + A.n + " has all those AND " + d + " more. Count on!",
        explain: [A.n + " has the same as " + B.n + ", plus " + d + " more.", small + " + " + d + " = " + big + ".", A.n + " " + c.v + " " + N(big, it) + ". 🎉"],
        scene: sc, bar: bar
      });
    }
    bar.unknown = [1, 0]; sc.hide = "b";
    return prob({
      story: A.n + " " + c.v + " " + N(big, it) + " " + it.e + ". " + B.n + " " + c.v + " " + d + " fewer " + W(d, it) + " than " + A.n + ".",
      question: "How many " + it.p + " does " + B.n + " " + c.v0 + "?", answer: small, unit: it.p, op: "-",
      expr: big + " - " + d, equation: E(big, MINUS, d) + " = ?",
      hint: "Picture " + A.n + "'s " + big + ". " + B.n + " has " + d + " fewer, so take " + d + " away from " + A.n + "'s row.",
      explain: [B.n + " has " + d + " fewer than " + A.n + ".", big + " " + MINUS + " " + d + " = " + small + ".", B.n + " " + c.v + " " + N(small, it) + ". 👍"],
      scene: sc, bar: bar
    });
  }

  /* ============================================================
     w05 Mystery number: change unknown & start unknown within 20
     ============================================================ */
  function g05(rng) {
    var k = two(rng), A = k[0], B = k[1], it = pick(rng, OWN), t = ri(rng, 0, 3), a, b, c;
    if (t === 0) {          // join, change unknown: a + ? = c
      c = ri(rng, 3, 20); a = ri(rng, 1, c - 1); b = c - a;
      return prob({
        story: A.n + " had " + N(a, it) + " " + it.e + ". " + A.He + " " + it.get[1] + " some more. Now " + A.he + " has " + N(c, it) + ".",
        question: "How many " + it.p + " did " + A.n + " " + it.get[2] + "?", answer: b, unit: it.p, op: "-", altOps: ["+"],
        expr: c + " - " + a, equation: E(a, "+", "?") + " = " + c,
        hint: "Picture " + a + " " + W(a, it) + ". Count on until you reach " + c + ". How many did you add?",
        explain: [a + " + ? = " + c + ". The mystery is how many joined.", c + " " + MINUS + " " + a + " = " + b + ".", A.n + " " + it.get[1] + " " + N(b, it) + ". 🕵️"],
        scene: scene("join", { item: it.e, a: a, b: b, labels: ["at first", "more"], hide: "b" }),
        bar: { rows: [[{ v: a, label: "at first" }, { v: b, label: "more" }]], total: { v: c, label: "now" }, unknown: [0, 1] }
      });
    }
    if (t === 1) {          // separate, change unknown: a − ? = c
      a = ri(rng, 3, 20); c = ri(rng, 1, a - 1); b = a - c;
      return prob({
        story: A.n + " had " + N(a, it) + " " + it.e + ". " + A.He + " " + it.lose[1] + " some. Now " + A.he + " has " + N(c, it) + " left.",
        question: "How many " + it.p + " did " + A.n + " " + it.lose[2] + "?", answer: b, unit: it.p, op: "-",
        expr: a + " - " + c, equation: E(a, MINUS, "?") + " = " + c,
        hint: "Picture " + a + " " + W(a, it) + ". Some go away until only " + c + " are left. How many went away?",
        explain: [a + " " + MINUS + " ? = " + c + ". The mystery is how many went away.", a + " " + MINUS + " " + c + " = " + b + ".", A.n + " " + it.lose[1] + " " + N(b, it) + ". 🕵️"],
        scene: scene("separate", { item: it.e, a: a, b: b, labels: ["at first", "gone"], hide: "b" }),
        bar: { rows: [[{ v: c, label: "left" }, { v: b, label: "gone" }]], total: { v: a, label: "at first" }, unknown: [0, 1] }
      });
    }
    if (t === 2) {          // join, start unknown: ? + b = c
      c = ri(rng, 3, 20); b = ri(rng, 1, c - 1); a = c - b;
      return prob({
        story: A.n + " had some " + it.p + " " + it.e + ". " + B.n + " gave " + A.him + " " + N(b, it) + ". Now " + A.n + " has " + N(c, it) + ".",
        question: "How many " + it.p + " did " + A.n + " have at the start?", answer: a, unit: it.p, op: "-", altOps: ["+"],
        expr: c + " - " + b, equation: "? + " + b + " = " + c,
        hint: "Picture the " + c + " " + W(c, it) + " " + A.n + " has now. Hand back the " + b + " from " + B.n + ". What's left?",
        explain: ["? + " + b + " = " + c + ". The mystery is the start.", c + " " + MINUS + " " + b + " = " + a + ".", A.n + " had " + N(a, it) + " at the start. 🕵️"],
        scene: scene("join", { item: it.e, a: a, b: b, labels: ["at the start", B.n], hide: "a" }),
        bar: { rows: [[{ v: a, label: "at the start" }, { v: b, label: "from " + B.n }]], total: { v: c, label: "now" }, unknown: [0, 0] }
      });
    }
    // separate, start unknown: ? − b = c
    c = ri(rng, 1, 19); b = ri(rng, 1, 20 - c); a = c + b;
    return prob({
      story: A.n + " had some " + it.p + " " + it.e + ". " + A.He + " " + it.lose[1] + " " + N(b, it) + ". Now " + A.he + " has " + c + " left.",
      question: "How many " + it.p + " did " + A.n + " have at the start?", answer: a, unit: it.p, op: "+",
      expr: c + " + " + b, equation: "? " + MINUS + " " + b + " = " + c,
      hint: "Picture the " + c + " left. Now bring back the " + b + " that went away. How many is that?",
      explain: ["? " + MINUS + " " + b + " = " + c + ". Put back what went away.", c + " + " + b + " = " + a + ".", A.n + " had " + N(a, it) + " at the start. 🕵️"],
      scene: scene("separate", { item: it.e, a: a, b: b, labels: ["at the start", "gone"], hide: "a" }),
      bar: { rows: [[{ v: c, label: "left" }, { v: b, label: "gone" }]], total: { v: a, label: "at the start" }, unknown: "total" }
    });
  }

  /* ============================================================
     w06 Add & subtract within 100
     ============================================================ */
  function addExplain(a, b) {
    var s = a + b, t = Math.floor(a / 10) * 10 + Math.floor(b / 10) * 10, o = a % 10 + b % 10;
    return ["Add the tens: " + Math.floor(a / 10) * 10 + " + " + Math.floor(b / 10) * 10 + " = " + t + ".",
      "Add the ones: " + a % 10 + " + " + b % 10 + " = " + o + "." + (o >= 10 ? " That makes a new ten!" : ""),
      a + " + " + b + " = " + s + "."];
  }
  function subExplain(a, b) {
    var r = a - b, trade = a % 10 < b % 10;
    return [trade ? "Not enough ones! Trade 1 ten for 10 ones." : "Take away the tens, then the ones.",
      b % 10 === 0 ? "Take away " + Math.floor(b / 10) + " tens from " + a + "." : "Take " + b + " away from " + a + ": " + Math.floor(b / 10) * 10 + " first, then " + b % 10 + ".",
      a + " " + MINUS + " " + b + " = " + r + "."];
  }
  var PAGE = { e: "📖", s: "page", p: "pages" }, CAN = { e: "🥫", s: "can", p: "cans" }, SEED = { e: "🌱", s: "seed", p: "seeds" },
    ROCKET = { e: "🚀", s: "paper rocket", p: "paper rockets" }, MUFFIN = { e: "🧁", s: "muffin", p: "muffins" },
    SEAT = { e: "💺", s: "seat", p: "seats" }, EGG = { e: "🥚", s: "egg", p: "eggs" }, STK = own("sticker"),
    BEAD = own("bead"), STRAW = own("strawberry"), SHELL = own("shell"), BALLOON = own("balloon"), FISH = { e: "🐠", s: "fish", p: "fish" };
  var ADD6 = [
    function (A, B, a, b) { return [A.n + " reads " + N(a, PAGE) + " on Monday and " + N(b, PAGE) + " on Tuesday.", "How many pages does " + A.n + " read in all?", PAGE, A.n + " reads"]; },
    function (A, B, a, b) { return [A.n + " scores " + N(a, POINT) + " in the first game and " + N(b, POINT) + " in the second game.", "How many points does " + A.n + " score altogether?", POINT, A.n + " scores"]; },
    function (A, B, a, b) { return ["Room 5 collects " + N(a, CAN) + " for recycling. Room 6 collects " + N(b, CAN) + ".", "How many cans do the two classes collect in all?", CAN, "The classes collect"]; },
    function (A, B, a, b) { return ["At the farm, " + A.n + " picks " + N(a, STRAW) + " and " + B.n + " picks " + N(b, STRAW) + ".", "How many strawberries do they pick together?", STRAW, "They pick"]; },
    function (A, B, a, b) { return [A.n + " has " + N(a, BEAD) + ". " + A.He + " buys a bag of " + N(b, BEAD) + " more.", "How many beads does " + A.n + " have now?", BEAD, A.n + " has"]; },
    function (A, B, a, b) { return [A.n + " plants " + N(a, SEED) + " in the school garden. " + B.n + " plants " + N(b, SEED) + ".", "How many seeds do they plant in all?", SEED, "They plant"]; },
    function (A, B, a, b) { return ["The space club builds " + N(a, ROCKET) + " in the fall and " + N(b, ROCKET) + " in the spring.", "How many paper rockets does the club build in all?", ROCKET, "The club builds"]; },
    function (A, B, a, b) { return [A.n + " finds " + N(a, SHELL) + " at the beach. " + B.n + " finds " + N(b, SHELL) + ".", "How many shells do they find altogether?", SHELL, "They find"]; }
  ];
  var SUB6 = [
    function (A, B, a, b) { return ["The bakery bakes " + N(a, MUFFIN) + ". It sells " + b + " of them.", "How many muffins are left?", MUFFIN, "left", "sold"]; },
    function (A, B, a, b) { return [A.n + "'s book has " + N(a, PAGE) + ". " + A.He + " has read " + N(b, PAGE) + " so far.", "How many pages does " + A.n + " have left to read?", PAGE, "left to read", "read"]; },
    function (A, B, a, b) { return ["The school theater has " + N(a, SEAT) + ". " + b + " " + W(b, SEAT) + " " + isAre(b) + " taken.", "How many seats are empty?", SEAT, "empty", "taken"]; },
    function (A, B, a, b) { return [A.n + " has " + N(a, STK) + ". " + A.He + " puts " + b + " of them in " + A.his + " sticker book.", "How many stickers are not in the book yet?", STK, "not in yet", "in the book"]; },
    function (A, B, a, b) { return ["The class fish tank has " + N(a, FISH) + ". " + b + " of them " + isAre(b) + " clownfish, and the rest are blue tang.", "How many blue tang are in the tank?", { e: "🐟", s: "blue tang", p: "blue tang" }, "blue tang", "clownfish"]; },
    function (A, B, a, b) { return ["There are " + N(a, BALLOON) + " at the school fair. " + b + " " + W(b, BALLOON) + " float away.", "How many balloons are still at the fair?", BALLOON, "still there", "floated away"]; },
    function (A, B, a, b) { return ["A farmer collects " + N(a, EGG) + ". She sells " + N(b, EGG) + " at the market.", "How many eggs does the farmer have left?", EGG, "left", "sold"]; }
  ];
  function g06(rng) {
    var k = two(rng), A = k[0], B = k[1], add = rng() < 0.5, a, b, r, x;
    if (add) {
      a = ri(rng, 11, 85); b = ri(rng, 11, 100 - a); if (b < 11) b = 11; r = a + b;
      x = pick(rng, ADD6)(A, B, a, b);
      var ex = addExplain(a, b); ex.push(x[3] + " " + N(r, x[2]) + ". 🎉");
      return prob({
        story: x[0] + " " + x[2].e, question: x[1], answer: r, unit: x[2].p, op: "+", expr: a + " + " + b, equation: E(a, "+", b) + " = ?",
        hint: "Picture " + a + " as tens rods and ones cubes, then add " + b + " the same way. Tens with tens, ones with ones!",
        explain: ex,
        scene: scene("join", { item: x[2].e, a: a, b: b, labels: ["first", "then"] }),
        bar: { rows: [[{ v: a, label: "first" }, { v: b, label: "then" }]], total: { v: r, label: "in all" }, unknown: "total" }
      });
    }
    a = ri(rng, 30, 100); b = ri(rng, 11, a - 5); r = a - b;
    x = pick(rng, SUB6)(A, B, a, b);
    var ex2 = subExplain(a, b); ex2.push(cap(N(r, x[2])) + " " + x[3] + ". 👍");
    return prob({
      story: x[0] + " " + x[2].e, question: x[1], answer: r, unit: x[2].p, op: "-", expr: a + " - " + b, equation: E(a, MINUS, b) + " = ?",
      hint: "Picture " + a + " as tens rods and ones cubes. Take away " + b + ". If you need more ones, trade a ten!",
      explain: ex2,
      scene: scene("separate", { item: x[2].e, a: a, b: b, labels: ["at first", x[4]] }),
      bar: { rows: [[{ v: r, label: x[3] }, { v: b, label: x[4] }]], total: { v: a, label: "in all" }, unknown: [0, 0] }
    });
  }

  /* ============================================================
     w07 Money and length within 100
     ============================================================ */
  var SHOP = ["pencil", "eraser", "sticker", "bouncy ball", "juice box", "bookmark", "apple", "toy whistle", "orange", "yo-yo", "granola bar", "shiny button"];
  var CENT = { s: "cent", p: "cents" }, INCH = { s: "inch", p: "inches" }, CM = { s: "centimeter", p: "centimeters" };
  function pick2(rng, arr) { var x = pick(rng, arr), y = pick(rng, arr), g = 0; while (y === x && g++ < 20) y = pick(rng, arr); if (y === x) y = arr[(arr.indexOf(x) + 1) % arr.length]; return [x, y]; }
  function g07(rng) {
    var k = two(rng), A = k[0], B = k[1], t = ri(rng, 0, 5), a, b, r, sh;
    if (t === 0) {
      sh = pick2(rng, SHOP); a = ri(rng, 5, 60); b = ri(rng, 5, 95 - a); r = a + b;
      return prob({
        story: A.n + " buys " + art(sh[0]) + " for " + a + "¢ and " + art(sh[1]) + " for " + b + "¢. 🪙",
        question: "How many cents does " + A.n + " spend in all?", answer: r, unit: "cents", op: "+",
        expr: a + " + " + b, equation: a + "¢ + " + b + "¢ = ?",
        hint: "Picture two piles of coins: " + a + "¢ and " + b + "¢. Push them together and count the tens first!",
        explain: ["Spend means put both prices together.", addExplain(a, b)[0] + " " + addExplain(a, b)[1], a + " + " + b + " = " + r + ". " + A.n + " spends " + r + "¢. 🛒"],
        scene: scene("measure", { item: "🪙", a: a, b: b, unit: "¢", labels: [sh[0], sh[1]], mode: "add" }),
        bar: { rows: [[{ v: a, label: sh[0] }, { v: b, label: sh[1] }]], total: { v: r, label: "spent" }, unknown: "total" }
      });
    }
    if (t === 1 || t === 2) {
      sh = pick(rng, SHOP);
      if (t === 1) { a = ri(rng, 20, 99); b = ri(rng, 5, a - 3); } else { a = 100; b = ri(rng, 10, 95); }
      r = a - b;
      return prob({
        story: t === 1 ? A.n + " has " + a + "¢. " + A.He + " buys " + art(sh) + " for " + b + "¢. 🪙"
          : A.n + " has $1. That is 100¢. " + A.He + " buys " + art(sh) + " for " + b + "¢. 💵",
        question: "How many cents does " + A.n + " have left?", answer: r, unit: "cents", op: "-",
        expr: a + " - " + b, equation: a + "¢ " + MINUS + " " + b + "¢ = ?",
        hint: "Picture " + a + "¢ in coins. Pay " + b + "¢ to the shop. Count what's still in " + A.his + " hand!",
        explain: ["Spending takes money away.", a + " " + MINUS + " " + b + " = " + r + ".", A.n + " has " + r + "¢ left. 👛"],
        scene: scene("measure", { item: "🪙", a: a, b: b, unit: "¢", labels: ["had", sh], mode: "sub" }),
        bar: { rows: [[{ v: r, label: "left" }, { v: b, label: sh }]], total: { v: a, label: "had" }, unknown: [0, 0] }
      });
    }
    if (t === 3) {
      a = ri(rng, 10, 60); b = ri(rng, 5, 95 - a); r = a + b;
      return prob({
        story: A.n + "'s ribbon is " + N(a, INCH) + " long. " + B.n + "'s ribbon is " + N(b, INCH) + " long. They tape the ribbons together end to end. 🎀",
        question: "How long is the new ribbon, in inches?", answer: r, unit: "inches", op: "+",
        expr: a + " + " + b, equation: a + " in + " + b + " in = ?",
        hint: "Picture the two ribbons on a ruler, one after the other. Start at " + a + " and jump " + b + " more!",
        explain: ["End to end means add the lengths.", a + " + " + b + " = " + r + ".", "The new ribbon is " + r + " inches long. 📏"],
        scene: scene("measure", { item: "🎀", a: a, b: b, unit: "in", labels: [A.n, B.n], mode: "add" }),
        bar: { rows: [[{ v: a, label: A.n }, { v: b, label: B.n }]], total: { v: r, label: "together" }, unknown: "total" }
      });
    }
    if (t === 4) {
      var pl = pick(rng, [["sunflower", "tulip", "🌻"], ["bean plant", "pea plant", "🌱"], ["corn stalk", "tomato plant", "🌽"]]);
      a = ri(rng, 30, 100); b = ri(rng, 10, a - 5); r = a - b;
      return prob({
        story: "In the school garden, the " + pl[0] + " is " + a + " cm tall. The " + pl[1] + " is " + b + " cm tall. " + pl[2],
        question: "How many centimeters taller is the " + pl[0] + "?", answer: r, unit: "centimeters", op: "-", altOps: ["+"],
        expr: a + " - " + b, equation: a + " cm " + MINUS + " " + b + " cm = ?",
        hint: "Picture both plants side by side on a ruler. How much sticks up above the " + pl[1] + "?",
        explain: ["Taller means compare: find the difference.", a + " " + MINUS + " " + b + " = " + r + ".", "The " + pl[0] + " is " + r + " cm taller. 🌿"],
        scene: scene("measure", { item: "📏", a: a, b: b, unit: "cm", labels: [pl[0], pl[1]], mode: "compare" }),
        bar: { rows: [[{ v: a, label: pl[0] }], [{ v: b, label: pl[1] }, { v: r, label: "taller" }]], unknown: [1, 1] }
      });
    }
    a = ri(rng, 25, 100); b = ri(rng, 5, a - 10); r = a - b;
    return prob({
      story: A.n + " has a string that is " + N(a, INCH) + " long. " + A.He + " cuts off " + N(b, INCH) + " to make a kite tail. 🪁",
      question: "How long is the string now, in inches?", answer: r, unit: "inches", op: "-",
      expr: a + " - " + b, equation: a + " in " + MINUS + " " + b + " in = ?",
      hint: "Picture the string on a ruler. Snip off " + b + " inches from the end. How long is the piece that's left?",
      explain: ["Cutting off takes length away.", a + " " + MINUS + " " + b + " = " + r + ".", "The string is " + r + " inches long now. ✂️"],
      scene: scene("measure", { item: "🧵", a: a, b: b, unit: "in", labels: ["string", "cut off"], mode: "sub" }),
      bar: { rows: [[{ v: r, label: "left" }, { v: b, label: "cut off" }]], total: { v: a, label: "at first" }, unknown: [0, 0] }
    });
  }

  /* ============================================================
     w08 Two-step add/subtract within 100
     ============================================================ */
  var KID = { e: "🧒", s: "kid", p: "kids" }, BOOK = { e: "📚", s: "book", p: "books" };
  function g08(rng) {
    var k = two(rng), A = k[0], B = k[1], t = ri(rng, 0, 4), a, b, c, m, n;
    if (t === 0) {          // a + b − c
      a = ri(rng, 10, 60); b = ri(rng, 5, 95 - a); m = a + b; c = ri(rng, 5, m - 5); n = m - c;
      return prob({
        story: A.n + " has " + N(a, STK) + " 🌟. At school " + A.he + " gets " + b + " more. Then " + A.he + " gives " + c + " to " + B.n + ".",
        question: "How many stickers does " + A.n + " have now?", answer: n, unit: "stickers", op: "+", ops: ["+", "-"],
        expr: "(" + a + " + " + b + ") - " + c, equation: E(a, "+", b) + " = " + m + ", " + E(m, MINUS, c) + " = ?",
        hint: "Two parts to this story! First picture the stickers " + A.he + " gets. Then picture the ones " + A.he + " gives away.",
        explain: ["Step 1: " + a + " + " + b + " = " + m + ".", "Step 2: " + m + " " + MINUS + " " + c + " = " + n + ".", A.n + " has " + N(n, STK) + " now. 🎉"],
        scene: scene("twostep", { item: "🌟", acts: [scene("join", { item: "🌟", a: a, b: b, labels: ["had", "got"] }), scene("separate", { item: "🌟", a: m, b: c, labels: ["then", "gave"] })] }),
        bar: { rows: [[{ v: n, label: "now" }, { v: c, label: "gave" }]], total: { v: m, label: a + " + " + b }, unknown: [0, 0] }
      });
    }
    if (t === 1) {          // a − b − c
      a = ri(rng, 20, 60); b = ri(rng, 3, a - 10); c = ri(rng, 2, a - b - 1); m = a - b; n = m - c;
      return prob({
        story: "There are " + N(a, KID) + " on the school bus 🚌. At the first stop, " + b + " " + W(b, KID) + " get off. At the next stop, " + c + " more get off.",
        question: "How many kids are still on the bus?", answer: n, unit: "kids", op: "-", ops: ["-", "-"],
        expr: a + " - " + b + " - " + c, equation: E(a, MINUS, b) + " = " + m + ", " + E(m, MINUS, c) + " = ?",
        hint: "Picture the bus at each stop. First " + b + " hop off. Then " + c + " more hop off.",
        explain: ["Stop 1: " + a + " " + MINUS + " " + b + " = " + m + ".", "Stop 2: " + m + " " + MINUS + " " + c + " = " + n + ".", N(n, KID) + " " + isAre(n) + " still riding. 🚌"],
        scene: scene("twostep", { item: "🧒", acts: [scene("separate", { item: "🧒", a: a, b: b, labels: ["on the bus", "stop 1"] }), scene("separate", { item: "🧒", a: m, b: c, labels: ["on the bus", "stop 2"] })] }),
        bar: { rows: [[{ v: n, label: "still on" }, { v: b, label: "stop 1" }, { v: c, label: "stop 2" }]], total: { v: a, label: "at first" }, unknown: [0, 0] }
      });
    }
    if (t === 2) {          // a − b + c
      a = ri(rng, 20, 80); b = ri(rng, 5, Math.max(5, Math.floor(a * 0.7))); m = a - b; c = ri(rng, 3, Math.min(40, 100 - m)); n = m + c;
      return prob({
        story: "The class library has " + N(a, BOOK) + " 📚. Kids borrow " + b + " " + W(b, BOOK) + ". Later, " + c + " " + W(c, BOOK) + " " + (c === 1 ? "is" : "are") + " brought back.",
        question: "How many books are on the shelf now?", answer: n, unit: "books", op: "-", ops: ["-", "+"],
        expr: a + " - " + b + " + " + c, equation: E(a, MINUS, b) + " = " + m + ", " + E(m, "+", c) + " = ?",
        hint: "Act it out: books leave the shelf, then some come back. Do one step at a time.",
        explain: ["Step 1: " + a + " " + MINUS + " " + b + " = " + m + " on the shelf.", "Step 2: " + m + " + " + c + " = " + n + ".", "There are " + N(n, BOOK) + " on the shelf now. 📖"],
        scene: scene("twostep", { item: "📚", acts: [scene("separate", { item: "📚", a: a, b: b, labels: ["shelf", "borrowed"] }), scene("join", { item: "📚", a: m, b: c, labels: ["shelf", "back"] })] }),
        bar: { rows: [[{ v: m, label: "on the shelf" }, { v: c, label: "brought back" }]], total: { v: n, label: "now" }, unknown: "total" }
      });
    }
    if (t === 3) {          // a + b + c
      a = ri(rng, 10, 40); b = ri(rng, 10, 40); c = ri(rng, 5, 100 - a - b); m = a + b; n = m + c;
      return prob({
        story: A.n + " reads " + N(a, PAGE) + " on Monday, " + N(b, PAGE) + " on Tuesday and " + N(c, PAGE) + " on Wednesday. 📖",
        question: "How many pages does " + A.n + " read in all?", answer: n, unit: "pages", op: "+", ops: ["+", "+"],
        expr: a + " + " + b + " + " + c, equation: E(a, "+", b) + " = " + m + ", " + E(m, "+", c) + " = ?",
        hint: "Three days of reading! Add two days first, then add the last day.",
        explain: ["Monday + Tuesday: " + a + " + " + b + " = " + m + ".", "Add Wednesday: " + m + " + " + c + " = " + n + ".", A.n + " reads " + N(n, PAGE) + ". 🌟"],
        scene: scene("twostep", { item: "📖", acts: [scene("join", { item: "📖", a: a, b: b, labels: ["Mon", "Tue"] }), scene("join", { item: "📖", a: m, b: c, labels: ["Mon + Tue", "Wed"] })] }),
        bar: { rows: [[{ v: a, label: "Mon" }, { v: b, label: "Tue" }, { v: c, label: "Wed" }]], total: { v: n, label: "in all" }, unknown: "total" }
      });
    }
    // a + (a + d): compare, then total
    var it = pick(rng, [STRAW, SHELL, own("apple"), own("flower")]);
    a = ri(rng, 10, 40); var d = ri(rng, 2, Math.min(15, 100 - 2 * a)); m = a + d; n = a + m;
    return prob({
      story: A.n + " " + it.get[0] + " " + N(a, it) + " " + it.e + ". " + B.n + " " + it.get[0] + " " + d + " more " + W(d, it) + " than " + A.n + ".",
      question: "How many " + it.p + " do they " + it.get[2] + " together?", answer: n, unit: it.p, op: "+", ops: ["+", "+"],
      expr: a + " + (" + a + " + " + d + ")", equation: E(a, "+", d) + " = " + m + ", " + E(a, "+", m) + " = ?",
      hint: "First find how many " + B.n + " has (" + B.n + " has more!). Then put both kids' " + it.p + " together.",
      explain: [B.n + ": " + a + " + " + d + " = " + m + ".", "Together: " + a + " + " + m + " = " + n + ".", "They have " + N(n, it) + " together. 🤝"],
      scene: scene("twostep", { item: it.e, acts: [scene("compare", { item: it.e, a: m, b: a, labels: [B.n, A.n] }), scene("partwhole", { item: it.e, a: a, b: m, labels: [A.n, B.n] })] }),
      bar: { rows: [[{ v: a, label: A.n }, { v: m, label: B.n }]], total: { v: n, label: "together" }, unknown: "total" }
    });
  }

  /* ============================================================
     w09 Equal groups ×
     ============================================================ */
  function GC(box, boxes, it, per) { return { box: box, boxes: boxes, it: it, per: per }; }
  var GROUPS = [
    GC("bag", "bags", own("marble"), 0), GC("plate", "plates", own("cookie"), 0), GC("vase", "vases", own("flower"), 0),
    GC("box", "boxes", own("crayon"), 0), GC("nest", "nests", EGG, 0), GC("pack", "packs", { e: "🧃", s: "juice box", p: "juice boxes" }, 0),
    GC("basket", "baskets", own("apple"), 0), GC("jar", "jars", own("shell"), 0), GC("tray", "trays", own("cupcake"), 0),
    GC("spider", "spiders", { e: "🕷️", s: "leg", p: "legs" }, 8), GC("car", "cars", { e: "🛞", s: "wheel", p: "wheels" }, 4),
    GC("ladybug", "ladybugs", { e: "⚫", s: "spot", p: "spots" }, 0), GC("starfish", "starfish", { e: "⭐", s: "arm", p: "arms" }, 5),
    GC("team", "teams", { e: "⚽", s: "player", p: "players" }, 0), GC("rocket", "rockets", { e: "👩‍🚀", s: "astronaut", p: "astronauts" }, 0)
  ];
  function groupStory(c, g, p) {
    var B = { s: c.box, p: c.boxes };
    if (c.box === "spider") return "There are " + N(g, B) + " 🕷️. Each spider has 8 legs.";
    if (c.box === "car") return "There are " + N(g, B) + " 🚗 in the toy race. Each car has 4 wheels.";
    if (c.box === "starfish") return "There are " + g + " starfish in the tide pool ⭐. Each starfish has 5 arms.";
    if (c.box === "ladybug") return "There are " + N(g, B) + " 🐞 on the leaf. Each ladybug has " + N(p, c.it) + ".";
    if (c.box === "team") return "There are " + N(g, B) + " at the soccer camp. Each team has " + N(p, c.it) + ". ⚽";
    if (c.box === "rocket") return "There are " + N(g, B) + " ready for launch 🚀. Each rocket carries " + N(p, c.it) + ".";
    return "There are " + N(g, B) + ". Each " + c.box + " has " + N(p, c.it) + " " + c.it.e + ".";
  }
  function g09(rng) {
    var c = pick(rng, GROUPS), g = ri(rng, 2, 10), p = c.per || ri(rng, 2, 10), r = g * p, B = { s: c.box, p: c.boxes };
    return prob({
      story: groupStory(c, g, p), question: "How many " + c.it.p + " are there in all?", answer: r, unit: c.it.p, op: "×",
      expr: g + " * " + p, equation: g + " × " + p + " = ?",
      hint: "Picture " + N(g, B) + " with " + p + " in each one. Skip count by " + p + "s, one " + c.box + " at a time!",
      explain: [N(g, B) + " with " + p + " in each are equal groups.", g + " groups of " + p + ": " + g + " × " + p + " = " + r + ".", "There are " + N(r, c.it) + " in all. 🎉"],
      scene: scene("groups", { item: c.it.e, a: g, b: p, groups: g, per: p, labels: [c.boxes, c.it.p], mode: "times" }),
      bar: { rows: [rep(p, g, "per " + c.box)], total: { v: r, label: "in all" }, unknown: "total" }
    });
  }

  /* ============================================================
     w10 Arrays & area ×
     ============================================================ */
  function g10(rng) {
    var r = ri(rng, 2, 10), c = ri(rng, 2, 10), n = r * c, k = two(rng), A = k[0], t = ri(rng, 0, 6), story, q, unit, item;
    if (t === 0) { item = "🪑"; unit = "chairs"; story = "For the class show, " + A.n + " sets up chairs in " + r + " rows. Each row has " + c + " chairs. 🎭"; q = "How many chairs are there?"; }
    else if (t === 1) { item = "🥕"; unit = "carrots"; story = "The garden has " + r + " rows of carrots. Each row has " + c + " carrots. 🥕"; q = "How many carrots are in the garden?"; }
    else if (t === 2) { item = "🧁"; unit = "muffins"; story = "A muffin pan has " + r + " rows with " + c + " muffins in each row. 🧁"; q = "How many muffins fit in the pan?"; }
    else if (t === 3) { item = "🟦"; unit = "square units"; story = A.n + " covers a rectangle with square tiles. There are " + r + " rows of " + c + " tiles, with no gaps. 🟦"; q = "What is the area of the rectangle, in square units?"; }
    else if (t === 4) { item = "🟩"; unit = "square feet"; story = "A play rug is " + r + " feet long and " + c + " feet wide. 🟩"; q = "What is the area of the rug, in square feet?"; }
    else if (t === 5) { item = "🍫"; unit = "squares"; story = "A chocolate bar has " + r + " rows of " + c + " little squares. 🍫"; q = "How many squares are in the chocolate bar?"; }
    else { item = "🌟"; unit = "stickers"; story = A.n + "'s sticker sheet has " + r + " rows of stars. Each row has " + c + " stars. 🌟"; q = "How many star stickers are on the sheet?"; }
    var area = t === 3 || t === 4;
    return prob({
      story: story, question: q, answer: n, unit: unit, op: "×", expr: r + " * " + c, equation: r + " × " + c + " = ?",
      hint: area ? "Picture the tiles: " + r + " rows, " + c + " in each row. Count one row, then skip count by " + c + "s!" : "Picture the rows, one under the other. Each row has " + c + ". Skip count by " + c + "s down the rows!",
      explain: [r + " rows of " + c + " make an array" + (area ? " of squares." : "."), r + " × " + c + " = " + n + ".", (area ? "The area is " : "There are ") + n + " " + unit + ". 🎉"],
      scene: scene("array", { item: item, a: r, b: c, rows: r, cols: c, labels: ["rows", "in each row"] }),
      bar: { rows: [rep(c, r, "per row")], total: { v: n, label: "in all" }, unknown: "total" }
    });
  }

  /* ============================================================
     w11 Sharing fairly ÷ (how many in each group)
     ============================================================ */
  function g11(rng) {
    var g = ri(rng, 2, 10), q = ri(rng, 2, 10), t0 = g * q, A = two(rng)[0], t = ri(rng, 0, 6), story, ques, it, grp;
    if (t === 0) { it = own("sticker"); grp = { s: "friend", p: "friends" }; story = A.n + " has " + N(t0, it) + " 🌟. " + A.He + " shares them equally among " + g + " friends."; ques = "How many stickers does each friend get?"; }
    else if (t === 1) { it = own("grape"); grp = { s: "lunch box", p: "lunch boxes" }; story = A.n + " has " + N(t0, it) + " 🍇. " + A.He + " puts the same number into each of " + g + " lunch boxes."; ques = "How many grapes go in each lunch box?"; }
    else if (t === 2) { it = KID; grp = { s: "team", p: "teams" }; story = t0 + " kids split into " + g + " equal teams for relay races. 🏃"; ques = "How many kids are on each team?"; }
    else if (t === 3) { it = own("cupcake"); grp = { s: "tray", p: "trays" }; story = "The baker puts " + N(t0, it) + " 🧁 equally on " + g + " trays."; ques = "How many cupcakes are on each tray?"; }
    else if (t === 4) { it = own("crayon"); grp = { s: "table", p: "tables" }; story = "The teacher shares " + N(t0, it) + " 🖍️ equally among " + g + " tables."; ques = "How many crayons does each table get?"; }
    else if (t === 5) { it = FISH; grp = { s: "tank", p: "tanks" }; story = "The aquarium has " + t0 + " new fish 🐠. They go equally into " + g + " tanks."; ques = "How many fish go in each tank?"; }
    else { it = { e: "🎾", s: "tennis ball", p: "tennis balls" }; grp = { s: "player", p: "players" }; story = "Coach gives " + N(t0, it) + " 🎾 equally to " + g + " players."; ques = "How many tennis balls does each player get?"; }
    return prob({
      story: story, question: ques, answer: q, unit: it.p, op: "÷", altOps: ["×"], expr: t0 + " / " + g, equation: t0 + " ÷ " + g + " = ?",
      hint: "Picture " + g + " " + grp.p + ". Deal the " + it.p + " out one at a time, round and round, until they're all gone.",
      explain: ["Sharing equally into " + g + " groups is division.", t0 + " ÷ " + g + " = " + q + " (check: " + g + " × " + q + " = " + t0 + ").", "Each " + grp.s + " gets " + N(q, it) + ". 🍽️"],
      scene: scene("share", { item: it.e, a: t0, b: g, groups: g, per: q, labels: [grp.p, it.p] }),
      bar: { rows: [rep(q, g, "per " + grp.s)], total: { v: t0, label: "in all" }, unknown: [0, 0] }
    });
  }

  /* ============================================================
     w12 Making groups ÷ (how many groups)
     ============================================================ */
  function g12(rng) {
    var g = ri(rng, 2, 10), q = ri(rng, 2, 10), A = two(rng)[0], t = ri(rng, 0, 6), story, ques, it, grp;
    if (t === 5) q = 4;
    if (t === 6) q = 8;
    var t0 = g * q;
    if (t === 0) { it = own("cookie"); grp = { s: "bag", p: "bags" }; story = A.n + " bakes " + N(t0, it) + " 🍪. " + A.He + " puts " + q + " cookies in each bag."; ques = "How many bags can " + A.n + " fill?"; }
    else if (t === 1) { it = KID; grp = { s: "canoe", p: "canoes" }; story = t0 + " kids go to camp 🛶. " + q + " kids ride in each canoe."; ques = "How many canoes do they need?"; }
    else if (t === 2) { it = PAGE; grp = { s: "day", p: "days" }; story = A.n + "'s chapter book has " + t0 + " pages 📖. " + A.He + " reads " + q + " pages each day."; ques = "How many days will it take to finish the book?"; }
    else if (t === 3) { it = EGG; grp = { s: "carton", p: "cartons" }; story = "The farmer has " + t0 + " eggs 🥚. Each carton holds " + q + " eggs."; ques = "How many cartons can the farmer fill?"; }
    else if (t === 4) { it = KID; grp = { s: "line", p: "lines" }; story = t0 + " kids line up for the field trip 🚌. There are " + q + " kids in each line."; ques = "How many lines are there?"; }
    else if (t === 5) { it = { e: "🛞", s: "wheel", p: "wheels" }; grp = { s: "toy car", p: "toy cars" }; story = A.n + " has " + t0 + " toy wheels 🛞. Each toy car needs 4 wheels."; ques = "How many toy cars can " + A.n + " build?"; }
    else { it = { e: "🦑", s: "arm", p: "arms" }; grp = { s: "octopus", p: "octopuses" }; story = "At the aquarium, " + A.n + " counts " + t0 + " octopus arms 🐙. Each octopus has 8 arms."; ques = "How many octopuses are there?"; }
    return prob({
      story: story, question: ques, answer: g, unit: grp.p, op: "÷", altOps: ["×"], expr: t0 + " / " + q, equation: t0 + " ÷ " + q + " = ?",
      hint: "Picture all " + t0 + " " + it.p + ". Circle a group of " + q + ", then another, and another. Count your circles!",
      explain: ["Making groups of " + q + " is division.", t0 + " ÷ " + q + " = " + g + " (check: " + g + " × " + q + " = " + t0 + ").", "That's " + N(g, grp) + ". 🎉"],
      scene: scene("groups", { item: it.e, a: t0, b: q, groups: g, per: q, labels: [grp.p, it.p], mode: "grouping", hide: "groups" }),
      bar: { rows: [rep(q, g, q + " each"), [{ v: g, label: grp.p }]], total: { v: t0, label: "in all" }, unknown: [1, 0] }
    });
  }

  /* ============================================================
     w13 "Times as many" and missing factor
     ============================================================ */
  function g13(rng) {
    var k = two(rng), A = k[0], B = k[1], t = ri(rng, 0, 4);
    if (t <= 2) {
      var s = ri(rng, 2, 10), m = ri(rng, 2, 10), big = s * m, it, story, q, unit, la = A.n, lb = B.n, ha = A.n + "'s", hb = B.n + "'s", word = "many";
      if (t === 0) { it = pick(rng, [own("sticker"), own("marble"), own("shell"), own("trading card"), own("bead")]); unit = it.p;
        story = B.n + " has " + N(s, it) + " " + it.e + ". " + A.n + " has " + m + " times as many " + it.p + " as " + B.n + "."; q = "How many " + it.p + " does " + A.n + " have?"; }
      else if (t === 1) { it = { e: "🌳", s: "foot", p: "feet" }; unit = "feet"; la = "tree"; lb = "bush"; ha = "the tree's"; hb = "the bush's"; word = "tall";
        story = "A bush in the park is " + N(s, it) + " tall. The oak tree is " + m + " times as tall as the bush. 🌳"; q = "How tall is the oak tree, in feet?"; }
      else { it = LAP; unit = "laps";
        story = B.n + " swims " + N(s, it) + " 🏊. " + A.n + " swims " + m + " times as many laps as " + B.n + "."; q = "How many laps does " + A.n + " swim?"; }
      return prob({
        story: story, question: q, answer: big, unit: unit, op: "×", expr: m + " * " + s, equation: m + " × " + s + " = ?",
        hint: "Draw " + hb + " bar: " + s + ". Now draw " + ha + " bar as " + m + " copies of that bar, end to end.",
        explain: [m + " times as " + word + " means " + m + " groups of " + s + ".", m + " × " + s + " = " + big + ".", "The answer is " + big + " " + unit + ". 🚀"],
        scene: scene("compare", { item: it.e, a: big, b: s, groups: m, per: s, labels: [la, lb], mode: "times" }),
        bar: { rows: [rep(s, m, ""), [{ v: s, label: lb }]], total: { v: big, label: la }, unknown: "total" }
      });
    }
    var g = ri(rng, 2, 10), p = ri(rng, 2, 10), tot = g * p;
    if (t === 3) {
      var JB = { e: "🧃", s: "juice box", p: "juice boxes" };
      return prob({
        story: A.n + " buys " + g + " packs of juice boxes 🧃. Every pack has the same number. Now " + A.he + " has " + N(tot, JB) + ".",
        question: "How many juice boxes are in each pack?", answer: p, unit: "juice boxes", op: "÷", altOps: ["×"],
        expr: tot + " / " + g, equation: g + " × ? = " + tot,
        hint: "Think: " + g + " packs times what number makes " + tot + "? Picture " + g + " packs and fill them evenly.",
        explain: [g + " × ? = " + tot + ". Find the missing factor.", tot + " ÷ " + g + " = " + p + ", because " + g + " × " + p + " = " + tot + ".", "Each pack has " + N(p, JB) + ". 🧃"],
        scene: scene("groups", { item: "🧃", a: g, b: p, groups: g, per: p, labels: ["packs", "juice boxes"], hide: "per" }),
        bar: { rows: [rep(p, g, "per pack")], total: { v: tot, label: "in all" }, unknown: [0, 0] }
      });
    }
    return prob({
      story: A.n + " sets up " + tot + " chairs for the class play 🪑. " + A.He + " puts " + p + " chairs in each row.",
      question: "How many rows does " + A.n + " make?", answer: g, unit: "rows", op: "÷", altOps: ["×"],
      expr: tot + " / " + p, equation: "? × " + p + " = " + tot,
      hint: "Think: how many rows of " + p + " make " + tot + "? Skip count by " + p + "s until you reach " + tot + ".",
      explain: ["? × " + p + " = " + tot + ". Find the missing factor.", tot + " ÷ " + p + " = " + g + ", because " + g + " × " + p + " = " + tot + ".", A.n + " makes " + g + " rows. 🎭"],
      scene: scene("array", { item: "🪑", a: g, b: p, rows: g, cols: p, labels: ["rows", "in each row"], hide: "rows" }),
      bar: { rows: [rep(p, g, "per row"), [{ v: g, label: "rows" }]], total: { v: tot, label: "chairs" }, unknown: [1, 0] }
    });
  }

  /* ============================================================
     w14 Two-step with all four operations (≤ 1000), letter n
     ============================================================ */
  function about(x) { return x >= 100 ? round100(x) : round10(x); }
  function check(sa, sb, op, n) {
    var ra = about(sa), rb = about(sb), e = op === "+" ? ra + rb : ra - rb;
    return "Is it reasonable? " + sa + " is about " + ra + " and " + sb + " is about " + rb + ". " + ra + " " + (op === "+" ? "+" : MINUS) + " " + rb + " = " + e + ", close to " + n + ". ✅";
  }
  function g14(rng) {
    var k = two(rng), A = k[0], B = k[1], t = ri(rng, 0, 5), g = ri(rng, 2, 10), p = ri(rng, 2, 10), m = g * p, s, n, q, kk;
    if (t === 0) {          // s − g×p (school store)
      s = ri(rng, m + 20, 600);
      n = s - m;
      return prob({
        story: "The school store has " + s + " pencils ✏️. A class buys " + g + " boxes with " + p + " pencils in each box.",
        question: "How many pencils are left at the store?", answer: n, unit: "pencils", op: "×", ops: ["×", "-"],
        expr: s + " - " + g + " * " + p, equation: g + " × " + p + " = " + m + ", " + s + " " + MINUS + " " + m + " = n",
        hint: "Step 1: how many pencils does the class buy? Picture " + g + " boxes of " + p + ". Step 2: take those away from the store.",
        explain: ["Step 1: " + g + " × " + p + " = " + m + " pencils bought.", "Step 2: " + s + " " + MINUS + " " + m + " = " + n + ". So n = " + n + ".", check(s, m, "-", n)],
        scene: scene("twostep", { item: "✏️", acts: [scene("groups", { item: "✏️", a: g, b: p, groups: g, per: p, labels: ["boxes", "pencils"] }), scene("separate", { item: "✏️", a: s, b: m, labels: ["store", "bought"] })] }),
        bar: { rows: [[{ v: n, label: "left" }, { v: m, label: g + " × " + p }]], total: { v: s, label: "at first" }, unknown: [0, 0] }
      });
    }
    if (t === 1) {          // s + g×p (points / library)
      s = ri(rng, 100, 1000 - m);
      n = s + m;
      var lib = rng() < 0.5;
      return prob({
        story: lib ? "The library has " + s + " books 📚. It gets " + g + " boxes of new books with " + p + " books in each box."
          : A.n + " has " + s + " points in a space game 🚀. Then " + A.he + " wins " + g + " bonus rounds worth " + p + " points each.",
        question: lib ? "How many books does the library have now?" : "How many points does " + A.n + " have now?",
        answer: n, unit: lib ? "books" : "points", op: "×", ops: ["×", "+"],
        expr: s + " + " + g + " * " + p, equation: g + " × " + p + " = " + m + ", " + s + " + " + m + " = n",
        hint: "Step 1: picture " + g + " groups of " + p + ". How many is that? Step 2: add them to the " + s + ".",
        explain: ["Step 1: " + g + " × " + p + " = " + m + ".", "Step 2: " + s + " + " + m + " = " + n + ". So n = " + n + ".", check(s, m, "+", n)],
        scene: scene("twostep", { item: lib ? "📚" : "⭐", acts: [scene("groups", { item: lib ? "📚" : "⭐", a: g, b: p, groups: g, per: p, labels: [lib ? "boxes" : "rounds", lib ? "books" : "points"] }), scene("join", { item: lib ? "📚" : "⭐", a: s, b: m, labels: ["had", "new"] })] }),
        bar: { rows: [[{ v: s, label: "had" }, { v: m, label: g + " × " + p }]], total: { v: n, label: "now" }, unknown: "total" }
      });
    }
    if (t === 2) {          // (t − k) ÷ g
      kk = ri(rng, 2, 15); var tot = kk + m;
      return prob({
        story: A.n + " has " + tot + " stickers 🌟. " + A.He + " keeps " + kk + " for " + A.him + "self. Then " + A.he + " shares the rest equally among " + g + " friends.",
        question: "How many stickers does each friend get?", answer: p, unit: "stickers", op: "-", ops: ["-", "÷"],
        expr: "(" + tot + " - " + kk + ") / " + g, equation: tot + " " + MINUS + " " + kk + " = " + m + ", " + m + " ÷ " + g + " = n",
        hint: "Step 1: take away the ones " + A.n + " keeps. Step 2: deal the rest out to " + g + " friends.",
        explain: ["Step 1: " + tot + " " + MINUS + " " + kk + " = " + m + " to share.", "Step 2: " + m + " ÷ " + g + " = " + p + ". So n = " + p + ".", "Check: " + g + " × " + p + " + " + kk + " = " + tot + ". It makes sense! ✅"],
        scene: scene("twostep", { item: "🌟", acts: [scene("separate", { item: "🌟", a: tot, b: kk, labels: ["all", "kept"] }), scene("share", { item: "🌟", a: m, b: g, groups: g, per: p, labels: ["friends", "stickers"] })] }),
        bar: { rows: [rep(p, g, "per friend")], total: { v: m, label: "to share" }, unknown: [0, 0] }
      });
    }
    if (t === 3) {          // (a + b) ÷ q → how many bags
      var a = ri(rng, 1, m - 1), b = m - a, it = pick(rng, [own("apple"), STRAW, own("carrot")]);
      return prob({
        story: A.n + " " + it.get[0] + " " + N(a, it) + " and " + B.n + " " + it.get[0] + " " + N(b, it) + " " + it.e + ". They put them in bags with " + p + " in each bag.",
        question: "How many bags do they fill?", answer: g, unit: "bags", op: "+", ops: ["+", "÷"],
        expr: "(" + a + " + " + b + ") / " + p, equation: a + " + " + b + " = " + m + ", " + m + " ÷ " + p + " = n",
        hint: "Step 1: put both kids' " + it.p + " together. Step 2: make bags of " + p + " and count the bags.",
        explain: ["Step 1: " + a + " + " + b + " = " + m + ".", "Step 2: " + m + " ÷ " + p + " = " + g + ". So n = " + g + ".", "Check: " + g + " × " + p + " = " + m + ". It makes sense! ✅"],
        scene: scene("twostep", { item: it.e, acts: [scene("partwhole", { item: it.e, a: a, b: b, labels: [A.n, B.n] }), scene("groups", { item: it.e, a: m, b: p, groups: g, per: p, labels: ["bags", it.p], mode: "grouping" })] }),
        bar: { rows: [rep(p, g, "per bag"), [{ v: g, label: "bags" }]], total: { v: m, label: "in all" }, unknown: [1, 0] }
      });
    }
    if (t === 4) {          // g × p − k (empty chairs)
      kk = ri(rng, 1, m - 1); n = m - kk;
      return prob({
        story: "The gym has " + g + " rows of chairs with " + p + " chairs in each row 🪑. At the concert, " + kk + " " + (kk === 1 ? "chair is" : "chairs are") + " empty.",
        question: "How many people are sitting in chairs?", answer: n, unit: "people", op: "×", ops: ["×", "-"],
        expr: g + " * " + p + " - " + kk, equation: g + " × " + p + " = " + m + ", " + m + " " + MINUS + " " + kk + " = n",
        hint: "Step 1: picture the rows of chairs and find how many chairs there are. Step 2: take away the empty ones.",
        explain: ["Step 1: " + g + " × " + p + " = " + m + " chairs.", "Step 2: " + m + " " + MINUS + " " + kk + " = " + n + ". So n = " + n + ".", "Check: " + n + " people + " + kk + " empty = " + m + " chairs. ✅"],
        scene: scene("twostep", { item: "🪑", acts: [scene("array", { item: "🪑", a: g, b: p, rows: g, cols: p, labels: ["rows", "chairs"] }), scene("separate", { item: "🪑", a: m, b: kk, labels: ["chairs", "empty"] })] }),
        bar: { rows: [[{ v: n, label: "sitting" }, { v: kk, label: "empty" }]], total: { v: m, label: g + " × " + p }, unknown: [0, 0] }
      });
    }
    // t ÷ g + k
    kk = ri(rng, 2, 20); var tt = m; n = p + kk;
    return prob({
      story: A.n + " shares " + tt + " cookies 🍪 equally on " + g + " plates. Then Grandma adds " + kk + " more cookies to " + A.n + "'s plate.",
      question: "How many cookies are on " + A.n + "'s plate now?", answer: n, unit: "cookies", op: "÷", ops: ["÷", "+"],
      expr: tt + " / " + g + " + " + kk, equation: tt + " ÷ " + g + " = " + p + ", " + p + " + " + kk + " = n",
      hint: "Step 1: deal the cookies onto " + g + " plates. How many on one plate? Step 2: add Grandma's cookies to that plate.",
      explain: ["Step 1: " + tt + " ÷ " + g + " = " + p + " on each plate.", "Step 2: " + p + " + " + kk + " = " + n + ". So n = " + n + ".", "Yum! " + A.n + " has " + n + " cookies to share. 🍪"],
      scene: scene("twostep", { item: "🍪", acts: [scene("share", { item: "🍪", a: tt, b: g, groups: g, per: p, labels: ["plates", "cookies"] }), scene("join", { item: "🍪", a: p, b: kk, labels: ["plate", "from Grandma"] })] }),
      bar: { rows: [[{ v: p, label: "shared" }, { v: kk, label: "from Grandma" }]], total: { v: n, label: "now" }, unknown: "total" }
    });
  }

  /* ============================================================
     Lessons
     ============================================================ */
  var CAUTION = "Clue words help, but always picture the story first!";
  var LESSONS = [
    { id: "w01", band: "Starter", title: "Join the Party", emoji: "🎈", skill: "Addition: join (result unknown)", std: "CCSS K.OA.2",
      goal: "I can add when more join in.",
      teach: ["Some friends are at the party. Then more come!", "When more JOIN, the group gets bigger.", "Bigger means add: put the numbers together with +.", "Count on from the first number. Easy-peasy!"],
      clues: ["in all", "altogether", "more", "join", "now", "total"], caution: CAUTION,
      sticker: { emoji: "🎈", name: "Party Balloon" }, joke: { q: "Why did the balloon go to the party?", a: "It heard there would be POP music! 🎈" },
      master: false, quizCount: 5, gen: g01 },
    { id: "w02", band: "Starter", title: "Take Away Splash", emoji: "💦", skill: "Subtraction: take away (result unknown)", std: "CCSS K.OA.2",
      goal: "I can subtract when some go away.",
      teach: ["Some things are here. Then some go away.", "When some LEAVE, the group gets smaller.", "Smaller means subtract: use −.", "Cross out the ones that leave, then count what's left."],
      clues: ["left", "go away", "eat", "fly away", "pop", "give away"], caution: CAUTION,
      sticker: { emoji: "💦", name: "Big Splash" }, joke: { q: "Why did the cookie go to the nurse?", a: "It was feeling crummy! 🍪" },
      master: false, quizCount: 5, gen: g02 },
    { id: "w03", band: "Grade 1", title: "Part + Part = Whole", emoji: "🧩", skill: "Put together / take apart (whole or part unknown)", std: "CCSS 1.OA.1",
      goal: "I can find the whole or a missing part.",
      teach: ["Two parts make a whole, like cats and dogs make pets.", "Know both parts? Add to find the whole.", "Know the whole and one part? Take that part away to find the other.", "Draw a bar: two parts sit under the whole."],
      clues: ["in all", "altogether", "the rest", "how many are", "both", "total"], caution: CAUTION,
      sticker: { emoji: "🧩", name: "Puzzle Piece" }, joke: { q: "Why did the teddy bear say no to dessert?", a: "It was already stuffed! 🧸" },
      master: false, quizCount: 5, gen: g03 },
    { id: "w04", band: "Grade 1", title: "Who Has More?", emoji: "⚖️", skill: "Compare: difference, bigger or smaller unknown", std: "CCSS 1.OA.1",
      goal: "I can compare two amounts.",
      teach: ["To compare, line up two rows, one across from one.", "The extras are the DIFFERENCE. Find it with −.", "Watch out! \"More than\" can mean add OR subtract.", "Ask: who has more? Am I finding the big number, the small one, or the difference?"],
      clues: ["how many more", "how many fewer", "more than", "fewer than", "difference", "taller"], caution: "\"More\" doesn't always mean add! Picture the two rows first.",
      sticker: { emoji: "⚖️", name: "Balance Scale" }, joke: { q: "What did the big flower say to the little flower?", a: "Hey there, bud! 🌸" },
      master: false, quizCount: 5, gen: g04 },
    { id: "w05", band: "Grade 1", title: "Mystery Number", emoji: "🕵️", skill: "Change unknown and start unknown", std: "CCSS 1.OA.1, 1.OA.8",
      goal: "I can find a missing number in a story.",
      teach: ["Sometimes the mystery isn't the end. It's the middle or the start!", "Write it with a ?: like 4 + ? = 9.", "Find the mystery by counting on, or by subtracting.", "Check it: put your number in the ? and see if it's true."],
      clues: ["some", "at the start", "at first", "now has", "how many did", "left"], caution: "Find WHERE the mystery is before you pick a tool!",
      sticker: { emoji: "🔍", name: "Detective Glass" }, joke: { q: "Why did the detective love math class?", a: "Every problem came with clues! 🕵️" },
      master: false, quizCount: 5, gen: g05 },
    { id: "w06", band: "Grade 2", title: "Big Number Bridge", emoji: "🌉", skill: "Add and subtract within 100", std: "CCSS 2.OA.1, 2.NBT.5",
      goal: "I can solve stories with two-digit numbers.",
      teach: ["Big numbers? Break them into tens and ones!", "Add tens with tens, ones with ones.", "10 ones make a new ten. Trade them in!", "Not enough ones to take away? Trade 1 ten for 10 ones."],
      clues: ["in all", "left", "altogether", "sold", "empty", "how many more"], caution: CAUTION,
      sticker: { emoji: "🌉", name: "Number Bridge" }, joke: { q: "What did 100 say to 99?", a: "I'm just one step ahead of you! 💯" },
      master: false, quizCount: 5, gen: g06 },
    { id: "w07", band: "Grade 2", title: "Coins & Rulers", emoji: "🪙", skill: "Money (¢) and length (in, cm) stories", std: "CCSS 2.MD.5, 2.MD.8",
      goal: "I can solve money and length stories.",
      teach: ["Money stories use cents: ¢. 100¢ is the same as $1!", "Length stories use inches or centimeters.", "Spend or cut off? Subtract. Put together end to end? Add.", "Always say the unit in your answer!"],
      clues: ["spend", "cost", "left", "change", "long", "taller"], caution: CAUTION,
      sticker: { emoji: "🪙", name: "Shiny Coin" }, joke: { q: "Why did the nickel jump off the table?", a: "It wanted to make some change! 🪙" },
      master: false, quizCount: 5, gen: g07 },
    { id: "w08", band: "Grade 2", title: "Two Hops", emoji: "🐸", skill: "Two-step add and subtract within 100", std: "CCSS 2.OA.1",
      goal: "I can solve a story with two steps.",
      teach: ["Some stories have TWO things happen.", "Solve the first part. That answer is your new start.", "Then solve the second part.", "Like a frog: hop, then hop again!"],
      clues: ["then", "later", "next", "after that", "together", "now"], caution: "Two steps? Act out the story one part at a time!",
      sticker: { emoji: "🐸", name: "Hoppy Frog" }, joke: { q: "Why did the kangaroo love two-step problems?", a: "It could hop, hop all the way to the answer! 🦘" },
      master: false, quizCount: 5, gen: g08 },
    { id: "w09", band: "Grade 3", title: "Equal Groups", emoji: "🧺", skill: "Multiplication: equal groups", std: "CCSS 3.OA.1, 3.OA.3",
      goal: "I can multiply to find the total in equal groups.",
      teach: ["Equal groups have the SAME number in each.", "3 bags with 4 in each is 3 groups of 4.", "3 groups of 4 is 3 × 4. Skip count: 4, 8, 12!", "× is a super-fast way to add equal groups."],
      clues: ["each", "every", "groups of", "in all", "per", "packs of"], caution: "\"Each\" can be × OR ÷. Is the total missing? Then multiply!",
      sticker: { emoji: "🧺", name: "Picnic Basket" }, joke: { q: "Why did the eggs love the carton?", a: "Everyone got an equal spot! 🥚" },
      master: false, quizCount: 5, gen: g09 },
    { id: "w10", band: "Grade 3", title: "Rows & Tiles", emoji: "🟦", skill: "Arrays and area (rows × columns)", std: "CCSS 3.OA.3, 3.MD.7",
      goal: "I can use rows and columns to multiply.",
      teach: ["An array is things in neat rows, like seats in a theater.", "Rows × how many in each row = total.", "Area is how many squares cover a shape.", "Length × width gives the area in square units."],
      clues: ["rows", "columns", "in each row", "area", "square units", "long and wide"], caution: CAUTION,
      sticker: { emoji: "🟦", name: "Magic Tile" }, joke: { q: "What did the garden say to the farmer?", a: "Lettuce grow in rows! 🥬" },
      master: false, quizCount: 5, gen: g10 },
    { id: "w11", band: "Grade 3", title: "Fair Share", emoji: "🍕", skill: "Division: sharing (how many in each group)", std: "CCSS 3.OA.2",
      goal: "I can share equally to find how many each gets.",
      teach: ["Sharing fairly means everyone gets the SAME.", "Deal them out one by one, round and round.", "How many each? That's division: ÷.", "Check with ×: groups × each = total."],
      clues: ["equally", "shares", "each", "split", "the same number", "among"], caution: CAUTION,
      sticker: { emoji: "🍕", name: "Pizza Slice" }, joke: { q: "Why did the pizza go to the party?", a: "To share a slice of fun! 🍕" },
      master: false, quizCount: 5, gen: g11 },
    { id: "w12", band: "Grade 3", title: "Make the Groups", emoji: "🛶", skill: "Division: grouping (how many groups)", std: "CCSS 3.OA.2",
      goal: "I can find how many groups I can make.",
      teach: ["Sometimes you know how many go in each group.", "The mystery is HOW MANY groups.", "Circle a group, then another. Count the circles!", "That's division too: total ÷ size of each group."],
      clues: ["how many bags", "how many groups", "in each", "how many days", "each holds", "needs"], caution: CAUTION,
      sticker: { emoji: "🛶", name: "Team Canoe" }, joke: { q: "Why did the ducks walk in pairs?", a: "They wanted everything to be pair-fect! 🦆" },
      master: false, quizCount: 5, gen: g12 },
    { id: "w13", band: "Grade 3", title: "Times As Many", emoji: "🚀", skill: "\"Times as many\" and missing factor", std: "CCSS 3.OA.3, 3.OA.4",
      goal: "I can solve times-as-many and missing-factor stories.",
      teach: ["\"3 times as many\" means 3 copies of the small amount.", "Draw the small bar. Draw the big bar as copies of it.", "Missing factor: 3 × ? = 24. Think, 3 times what?", "Use a fact you know, or divide: 24 ÷ 3."],
      clues: ["times as many", "times as tall", "each", "same number", "how many in each", "how many rows"], caution: "\"Times as many\" is NOT \"more than\". Draw the bars!",
      sticker: { emoji: "🚀", name: "Rocket Booster" }, joke: { q: "What did the big flower say to the tiny seed?", a: "Someday you'll grow times as tall as me! 🌱" },
      master: false, quizCount: 5, gen: g13 },
    { id: "w14", band: "Grade 3", title: "Two-Step Treasure", emoji: "🗺️", skill: "Two-step problems with + − × ÷ and a letter", std: "CCSS 3.OA.8",
      goal: "I can solve two-step stories and check if my answer is reasonable.",
      teach: ["Two-step stories need two tools, like × and then −.", "Use a letter, n, for the number you don't know yet.", "Solve step 1. Use that answer in step 2.", "Round to check: is my answer reasonable?"],
      clues: ["each", "then", "the rest", "equally", "left", "in all"], caution: "Plan both steps before you start. Picture the story!",
      sticker: { emoji: "🗺️", name: "Treasure Map" }, joke: { q: "Why did the robot take two steps?", a: "It wanted to reach the answer one step at a time! 🤖" },
      master: false, quizCount: 5, gen: g14 },
    { id: "w15", band: "Grade 3", title: "Master Challenge", emoji: "🏆", skill: "Mixed word problems, all four operations", std: "CCSS 3.OA.3, 3.OA.8",
      goal: "I can solve all kinds of story problems!",
      teach: ["Welcome to the big show! 10 mixed stories.", "Use Ozzy's 4 steps on every one.", "Get 8 first-try answers to win the Master trophy!", "Take your time. You've got this! 🦦"],
      clues: ["in all", "left", "each", "equally", "times as many", "how many more"], caution: CAUTION,
      sticker: { emoji: "🏆", name: "Master Trophy" }, joke: { q: "Why did the otter become a math master?", a: "It always went with the flow! 🦦" },
      master: true, quizCount: 10, gen: null }
  ];
  var MIXED = LESSONS.slice(2, 14);          // w03..w14
  LESSONS[14].gen = function (rng) {
    var L = pick(rng, MIXED), p = L.gen(rng);
    p.from = L.id;
    return p;
  };

  /* ============================================================
     Fun pools
     ============================================================ */
  function J(q, a) { return { q: q, a: a }; }
  var JOKES = [
    J("Why was 6 afraid of 7?", "Because 7 8 9! 😱"),
    J("What did the 0 say to the 8?", "Nice belt! 👖"),
    J("Why did the two 4s skip lunch?", "They already 8! 🍽️"),
    J("How do you make seven even?", "Take away the S! 🤯"),
    J("Why was the math book sad?", "It had too many problems. 📘"),
    J("What tool is best for math?", "Multi-pliers! 🔧"),
    J("Why do plants hate math?", "It gives them square roots! 🌱"),
    J("What did the triangle say to the circle?", "You're pointless! 🔺"),
    J("What is a bird's favorite kind of math?", "Owl-gebra! 🦉"),
    J("Why should you never talk to pi?", "It goes on and on forever! 🥧"),
    J("How do you stay warm in a cold room?", "Sit in the corner. It's always 90 degrees! 📐"),
    J("What did the calculator say to the student?", "You can count on me! 🧮"),
    J("Why did the girl wear glasses in math class?", "To help with di-VISION! 👓"),
    J("Why are snakes good at math?", "They're adders! 🐍"),
    J("Which knight built the round table?", "Sir Cumference! ⚔️"),
    J("Why was the equal sign so humble?", "It knew it wasn't more or less than anyone else! 🟰"),
    J("How do you count cows?", "With a cow-culator! 🐄"),
    J("Why didn't the quarter roll down the hill with the nickel?", "It had more cents! 🪙"),
    J("What do math teachers like to eat?", "Square meals! 🟩"),
    J("Why did 7 eat 9?", "Because you should eat 3 squared meals a day! 😋"),
    J("What is a pirate's favorite kind of math?", "Arrrrr-ithmetic! 🏴‍☠️"),
    J("Where do math teachers go on vacation?", "Times Square! 🗽"),
    J("What is a math teacher's favorite season?", "SUM-mer! ☀️"),
    J("Why did the kid eat the math homework?", "The teacher said it was a piece of cake! 🍰"),
    J("How do you make ONE disappear?", "Add a G and it's GONE! 🪄"),
    J("What do you call an empty parrot cage?", "A poly-gon! 🦜"),
    J("Why did the kids do their times tables on the floor?", "The teacher said no tables allowed! 🪑"),
    J("What kind of tree does a math teacher climb?", "A geome-tree! 🌳"),
    J("Why is an octopus great at counting?", "It has 8 arms to count on! 🐙"),
    J("Why can't you trust a math teacher with graph paper?", "She's always plotting something! 📈"),
    J("Why did the pencil win a math award?", "It always got to the point! ✏️"),
    J("What did the penny say to the dime?", "Let's get together and make some cents! 💰"),
    J("Why was the circle so smart?", "It had 360 degrees! ⭕"),
    J("What did one plus sign say to the other?", "We make a great pair, plus we're positive! ➕"),
    J("Why did the ruler win the race?", "It was a whole foot ahead! 📏"),
    J("What do you call a number that can't sit still?", "A roamin' numeral! 🏃"),
    J("Why was the clock sent to the hallway?", "It tocked too much in class! ⏰"),
    J("What did the 1 say to the 10?", "Wow, you've got a zero on your team! 🔟"),
    J("Why did the boy bring a ladder to math class?", "He heard the numbers were going up! 🪜"),
    J("What is a bee's favorite shape?", "A hexa-gon, it's honey-comb-tastic! 🐝"),
    J("Why did the cupcake love division?", "It liked being shared with friends! 🧁"),
    J("What do you call a dinosaur who loves to count?", "A tri-SUM-atops! 🦕"),
    J("Why did the 5 bring an umbrella?", "It heard there was a 50% chance of rain! ☔"),
    J("What did the bar model say to the story?", "Don't worry, I've got you covered! 📊")
  ];

  var COMPLIMENTS = [
    "You pictured the story first. That's a pro move! 🎬",
    "You spotted the clue words AND checked the story. Super reader! 📖",
    "You saw it was sharing. That's division thinking! 🍕",
    "Equal groups? You spotted them like a multiplication detective! 🔍",
    "You found the mystery number. Detective brain! 🕵️",
    "You lined up the rows to compare. So smart! ⚖️",
    "You picked the right tool. Ozzy is doing flips! 🦦",
    "You counted on from the big number. Speedy thinking! ⚡",
    "You traded a ten for ones like a real banker! 🏦",
    "You checked if it makes sense. That's what mathematicians do! ✅",
    "Two steps, no problem! You planned like a pro! 🗺️",
    "You used a fact you know to find a new one. Brilliant! 💡",
    "You drew the bar model in your head. Wow! 📊",
    "You rounded to check. Super estimator! 🎯",
    "You knew 'more' meant subtract this time. Tricky, and you got it! 🧠",
    "You made equal groups. Fair and square! 🟦",
    "You read it twice and nailed it. Careful thinker! 👀",
    "Your brain is growing bigger than a whale! 🐋",
    "That was a tough one, and you didn't give up! 💪",
    "You remembered the unit. Answer champion! 🏅",
    "You found the whole from the parts. Puzzle master! 🧩",
    "You used skip counting. Hop, hop, hooray! 🐸",
    "Your answer makes sense. High five! ✋",
    "Splash-tastic! Ozzy is clapping his paws! 👏",
    "You thought like a scientist: picture, plan, solve, check! 🔬",
    "You know × and ÷ are a family. Fact family hero! 👨‍👩‍👧",
    "You split it into tens and ones. Number ninja! 🥷",
    "You worked out the missing factor. Times-table star! ⭐",
    "You kept going step by step. That's real grit! 🌟",
    "Math magic! You made that look easy! 🪄",
    "You noticed what the question was really asking. Sharp eyes! 🦅",
    "You turned words into math. That's the hardest part, and you did it! 🎉"
  ];

  var TRY_AGAIN = [
    "Ooh, so close! Let's picture the story again. 🎬",
    "Nice try! Mistakes help our brains grow. 🌱",
    "Hmm, let's read it one more time together. 📖",
    "Good thinking! Look at the picture and try again.",
    "Almost! Which part of the story is the mystery? 🕵️",
    "That's okay! Even Ozzy needs two tries sometimes. 🦦",
    "Let's slow down and count carefully. You can do it!",
    "Brave try! Check the bar model for a clue. 📊",
    "Not quite. Did the group get bigger or smaller? 🤔",
    "Keep going! Try a different tool. 🔧",
    "Oops! Every great mathematician makes mistakes. Try again!",
    "Take a deep breath. In... and out. Now let's look again. 🌬️",
    "You're learning! Let's watch the story one more time.",
    "Hmm, does that answer make sense? Let's check. ✅"
  ];

  var BRAIN_BREAKS = [
    "Sea otters hold hands while they sleep so they don't float apart! 🦦🤝🦦",
    "An octopus has 3 hearts. 2 octopuses have 3 + 3 = 6 hearts! 🐙",
    "A spider has 8 legs, so 2 spiders have 16 legs. That's a lot of socks! 🕷️🧦",
    "\"Forty\" is the only number word with its letters in ABC order! 🔤",
    "A starfish usually has 5 arms. 4 starfish have 20 arms! ⭐",
    "Your heart beats about 100,000 times a day! ❤️",
    "Honeybees build 6-sided cells called hexagons. 🐝",
    "There is no zero in Roman numerals! 🏛️",
    "If you count to 100 by 2s, you only say 50 numbers! 🔢",
    "Any number times 1 stays exactly the same. It's a magic mirror! 🪞",
    "The 9s trick: 9 × 4 = 36, and 3 + 6 = 9! Try it with 9 × 7! ✨",
    "A day has 24 hours. That's 1,440 minutes! ⏰",
    "Wiggle break! Do 5 jumping jacks, then 5 more. That's 10! 🤸",
    "A cheetah can run about 70 miles in one hour! 🐆"
  ];

  var STEPS = [
    { emoji: "📖", name: "Read it", say: "First, I read the story. Who is in it? What is happening?" },
    { emoji: "🎬", name: "Picture it", say: "Now I picture it like a movie, and draw a bar model." },
    { emoji: "🔧", name: "Pick the tool", say: "Which tool fits? Plus, minus, times or divide?" },
    { emoji: "✅", name: "Solve & check", say: "I solve it, then ask: does my answer make sense?" }
  ];

  var WP = {
    lessons: LESSONS, jokes: JOKES, compliments: COMPLIMENTS, tryAgain: TRY_AGAIN, brainBreaks: BRAIN_BREAKS,
    names: KIDS.map(function (k) { return k[0]; }), steps: STEPS
  };
  root.WP = WP;
  root.WP_LESSONS = LESSONS;            // kidbar.js reads stickers from here
  if (typeof module !== "undefined" && module.exports) module.exports = WP;
})(typeof window !== "undefined" ? window : globalThis);
