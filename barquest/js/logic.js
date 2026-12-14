/* ============================================================
   Gigglebeak Bar Model Quest: pure logic (no DOM, no storage)
   ------------------------------------------------------------
   Generators, step builder, scoring, stars, mastery, levels and
   badges. Works in the browser (window.GBLogic) and in node
   (require) so test/barquest.js can check it.

   Problem shape
     equal: { id, type:"equal", cat, text, total, n, u, item, unit, units, answer, steps }
     ratio: { id, type:"ratio", cat, text, total, k, u, ask:"small"|"large",
              small:{label}, large:{label}, item, answer, steps }
     chain: { id, type:"chain", gen, cat, text, note?, final, answer, steps, bars }
            the engine for every other kind (Chapter 6): a generator in GEN
            builds the ordered steps and one bar picture per stage.
   Step shape
     { kind:"choice"|"number"|"check", q, eq?, choices?:[{label,value}],
       answer, hints:[h1,h2], explain, stage, op? }
     op:true = "Pick the operation": choices are always + − × ÷ in that order.
   The bar model draws from (problem, stage): see barRows().
   Bar shape { rows, brace?, cap? }; a row is either
     boxes    { label, n, cls, vals:[n values], tag?, hl?, dashed? }
              hl = how many boxes at the END of the row are highlighted
     segments { label, segs:[{ w, txt, cls }], tag? }   widths ∝ w
   ============================================================ */
(function (root) {
  "use strict";

  var CATS = [
    { id: "units", title: "Equal Parts", glyph: "÷", lesson: "equal", blurb: "Share a total into equal boxes." },
    { id: "twice", title: "Twice as Many", glyph: "2×", lesson: "twice", blurb: "One has 2 units, one has 1." },
    { id: "times", title: "Times as Many", glyph: "3×", lesson: "times", blurb: "3, 4, 5 or 6 times as many." },
    { id: "bigger", title: "Find the Bigger Part", glyph: "×", lesson: "times", blurb: "Find one unit, then multiply." },
    { id: "groups", title: "Groups and Totals", glyph: "×÷", lesson: "groups", blurb: "Pick × or ÷ for equal groups." },
    { id: "total", title: "Find Them All", glyph: "All", lesson: "total", blurb: "Times as many, then the total." },
    { id: "twostep", title: "Two-Step Stories", glyph: "1,2", lesson: "twostep", blurb: "What do I need to know FIRST?" },
    { id: "mix", title: "Mystery Mix", glyph: "?", lesson: null, blurb: "Any kind. Can you tell which?" },
    { id: "hw", title: "My Worksheets", glyph: "HW", lesson: null, blurb: "The problems from your printed pages." }
  ];
  var PRACTICE = ["units", "twice", "times", "bigger", "groups", "total", "twostep", "mix"];
  // the $1 Sky-High Legend badge: kept on the original five quests so the goal a
  // child was already working toward did not move when the Chapter 6 quests came.
  var LEGEND = ["units", "twice", "times", "bigger", "mix"];
  var LEVELS = [[0, "Hatchling"], [100, "Fledgling"], [250, "Flyer"], [500, "Soarer"], [900, "Sky Captain"], [1400, "Bar Model Legend"]];
  var ROUND = 5, MASTERY_MAX = 10;

  var BADGES = [
    { id: "first", e: "🧱", name: "First Bar Built", how: "Solve your first problem." },
    { id: "streak5", e: "🔥", name: "Hot Streak", how: "Get 5 steps in a row on the first try." },
    { id: "streak10", e: "⚡", name: "Unstoppable", how: "Get 10 steps in a row on the first try." },
    { id: "boss", e: "📊", name: "Bar Boss", how: "Solve 10 problems." },
    { id: "crusher", e: "💪", name: "Problem Crusher", how: "Solve 25 problems." },
    { id: "pointpro", e: "💯", name: "Point Pro", how: "Earn 500 points." },
    { id: "giggle", e: "😂", name: "Giggle Fan", how: "Hear 5 jokes." },
    { id: "questmaster", e: "👑", name: "Quest Master", how: "Fill one quest's mastery bar to 10." },
    { id: "homework", e: "📝", name: "Homework Hero", how: "Finish every worksheet problem." },
    // the one "really hard" win: every practice quest mastered. js/dollars.js turns it into $1.
    { id: "legend", e: "🦅", name: "Sky-High Legend", how: "Fill the first five quests' mastery bars to 10 (Equal Parts to Bigger Part, plus Mystery Mix).", dollar: true }
  ];

  function ri(rng, a, b) { return a + Math.floor(rng() * (b - a + 1)); }
  function pick(rng, a) { return a[Math.floor(rng() * a.length)]; }
  function shuffle(rng, a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function kText(k) { return k === 2 ? "twice" : k + " times"; }
  function skip(by, upto) { var out = []; for (var v = by; v <= upto && out.length < 3; v += by) out.push(v); return out.join(", ") + ", …"; }

  /* ---------------- contexts ---------------- */
  var PEOPLE = [["Maya", "she"], ["Leo", "he"], ["Nora", "she"], ["Sam", "he"], ["Zoe", "she"], ["Ben", "he"], ["Lily", "she"], ["Max", "he"],
    ["Ava", "she"], ["Jay", "he"], ["Mia", "she"], ["Omar", "he"], ["Priya", "she"], ["Kai", "he"], ["Elena", "she"], ["Toby", "he"]];
  // equal groups: text(name, Pronoun, pronoun, total, n)
  var EQUAL = [
    { item: "pages", unit: "day", units: "days", text: function (w, P, p, t, n) { return w + " read a total of " + t + " pages in " + n + " days. " + P + " read an equal number of pages each day. How many pages did " + p + " read each day?"; } },
    { item: "miles", unit: "day", units: "days", text: function (w, P, p, t, n) { return w + " walked a total of " + t + " miles in " + n + " days. " + P + " walked an equal number of miles each day. How many miles did " + p + " walk each day?"; } },
    { item: "dollars", unit: "week", units: "weeks", text: function (w, P, p, t, n) { return w + " saved a total of " + t + " dollars in " + n + " weeks. " + P + " saved an equal amount each week. How many dollars did " + p + " save each week?"; } },
    { item: "eggs", unit: "day", units: "days", text: function (w, P, p, t, n) { return "A baker named " + w + " used " + t + " eggs in " + n + " days. " + P + " used an equal number of eggs each day. How many eggs did " + p + " use each day?"; } },
    { item: "seashells", unit: "day", units: "days", text: function (w, P, p, t, n) { return w + " found " + t + " seashells in " + n + " days at the beach. " + P + " found the same number each day. How many seashells did " + p + " find each day?"; } },
    { item: "flowers", unit: "row", units: "rows", text: function (w, P, p, t, n) { return w + " planted " + t + " flowers in " + n + " equal rows. How many flowers are in each row?"; } },
    { item: "cookies", unit: "tray", units: "trays", text: function (w, P, p, t, n) { return w + " baked " + t + " cookies on " + n + " trays. Each tray has the same number of cookies. How many cookies are on each tray?"; } },
    { item: "berries", unit: "basket", units: "baskets", text: function (w, P, p, t, n) { return w + " picked " + t + " berries and shared them equally into " + n + " baskets. How many berries are in each basket?"; } }
  ];
  var KID_ITEMS = [
    { item: "apples", past: "picked", base: "pick" }, { item: "seashells", past: "collected", base: "collect" },
    { item: "paper cranes", past: "folded", base: "fold" }, { item: "stickers", past: "earned", base: "earn" },
    { item: "cookies", past: "baked", base: "bake" }, { item: "pages", past: "read", base: "read" },
    { item: "baseball cards", past: "traded", base: "trade" }, { item: "acorns", past: "gathered", base: "gather" }
  ];
  var PAIRS = [
    { item: "marbles", a: "red", b: "blue" }, { item: "beads", a: "green", b: "yellow" }, { item: "crayons", a: "short", b: "long" },
    { item: "fish", a: "orange", b: "silver" }, { item: "balloons", a: "pink", b: "purple" }, { item: "blocks", a: "square", b: "round" },
    { item: "buttons", a: "big", b: "small" }, { item: "socks", a: "striped", b: "spotted" }
  ];

  /* ---------------- step builder ---------------- */
  function uniqNums(list) { var seen = {}, out = []; list.forEach(function (v) { if (v > 0 && !seen[v]) { seen[v] = 1; out.push(v); } }); return out; }

  function equalSteps(p, rng) {
    var n = p.n, u = p.u, t = p.total;
    var opts = uniqNums([n, n + 1, n - 1, u !== n ? u : n + 2]).slice(0, 4);
    return [
      { kind: "choice", stage: 1, q: "How many equal units (boxes) should our bar have?",
        choices: shuffle(rng, opts).map(function (v) { return { label: v + " " + (v === 1 ? p.unit : p.units), value: v }; }), answer: n,
        hints: ["Each " + p.unit + " gets its own box. How many " + p.units + " are in the story?", "Look for the number of " + p.units + ". It is " + (n > 5 ? "more" : "not more") + " than 5."],
        explain: "There are " + n + " " + p.units + ", so the bar has " + n + " equal boxes." },
      { kind: "number", stage: 2, q: "Share " + t + " into " + n + " equal boxes. How much is in one box?", eq: t + " ÷ " + n + " = ?", answer: u,
        hints: [t + " " + p.item + " are shared into " + n + " boxes. What number times " + n + " makes " + t + "?", "Count by " + n + "s until you reach " + t + ": " + skip(n, t) + " How many jumps did you make?"],
        explain: t + " ÷ " + n + " = " + u + ", because " + u + " × " + n + " = " + t + "." },
      { kind: "check", stage: 3, q: "Let's check! Do " + n + " boxes of " + u + " make " + t + "?", eq: u + " × " + n + " = " + t, answer: true,
        hints: ["", ""], explain: u + " × " + n + " = " + t + ". It checks out!" }
    ];
  }

  function ratioSteps(p, rng) {
    var k = p.k, u = p.u, t = p.total, m = k + 1, s = p.small.label, l = p.large.label, steps = [];
    steps.push({ kind: "choice", stage: 1, q: "Who has the SMALLER amount? That one gets just 1 unit.",
      choices: shuffle(rng, [{ label: s, value: "small" }, { label: l, value: "large" }]), answer: "small",
      hints: ["The story says one has " + kText(k) + " as many as the other. The one being compared TO is smaller.", l + " has " + kText(k) + " as many as " + s + ". So who has less?"],
      explain: l + " has " + kText(k) + " as many, so " + s + " is the small one with 1 unit, and " + l + " gets " + k + " units." });
    var opts = uniqNums([m, k, m + 1, k === 2 ? 2 * k + 1 : 2]);
    if (opts.indexOf(k) < 0) opts.push(k);   // "forgot the small unit" is the classic slip, always offer it
    steps.push({ kind: "choice", stage: 2, q: "Count ALL the units in BOTH bars. How many units in all?",
      choices: shuffle(rng, opts.slice(0, 4)).map(function (v) { return { label: v + " units", value: v }; }), answer: m,
      hints: ["Count the boxes in " + s + "'s bar AND in " + l + "'s bar.", s + " has 1 unit and " + l + " has " + k + " units. What is 1 + " + k + "?"],
      explain: "1 unit + " + k + " units = " + m + " units in all. Don't forget the small one's unit!" });
    steps.push({ kind: "number", stage: 3, q: "All " + m + " units together make " + t + ". How much is ONE unit?", eq: t + " ÷ " + m + " = ?", answer: u,
      hints: ["Share " + t + " into " + m + " equal units. What number times " + m + " makes " + t + "?", "Count by " + m + "s until you reach " + t + ": " + skip(m, t) + " How many jumps did you make?"],
      explain: t + " ÷ " + m + " = " + u + ", because " + u + " × " + m + " = " + t + ". One unit is " + u + "." });
    if (p.ask === "large") {
      steps.push({ kind: "number", stage: 4, q: l + " has " + k + " units of " + u + ". How many is that?", eq: k + " × " + u + " = ?", answer: k * u,
        hints: [l + "'s bar has " + k + " boxes and each box is " + u + ". Multiply!", "Count by " + u + "s, " + k + " times: " + skip(u, k * u)],
        explain: k + " × " + u + " = " + k * u + ". " + l + " has " + k * u + "." });
    }
    steps.push({ kind: "check", stage: 5, q: "Let's check! Do both bars add up to " + t + "?", eq: u + " + " + k * u + " = " + t, answer: true,
      hints: ["", ""], explain: s + " " + u + " + " + l + " " + k * u + " = " + t + ". It checks out!" });
    return steps;
  }

  /* ---------------- chain problems (Chapter 6) ----------------
     Each GEN[name](rng, args?) returns { type:"chain", gen, text, final, steps, bars, args }.
     With args (a worksheet row) the numbers and words are fixed; without, they are random.
     New problem kinds are new generators; the engine does not change. */
  var OPS = [{ label: "Add (+)", value: "+" }, { label: "Subtract (−)", value: "−" }, { label: "Multiply (×)", value: "×" }, { label: "Divide (÷)", value: "÷" }];
  function opStep(stage, ans, q, h1, h2, explain) { return { kind: "choice", op: true, stage: stage, q: q, choices: OPS.slice(), answer: ans, hints: [h1, h2], explain: explain }; }
  function numStep(stage, q, eq, ans, h1, h2, explain) { return { kind: "number", stage: stage, q: q, eq: eq, answer: ans, hints: [h1, h2], explain: explain }; }
  function checkStep(stage, q, eq, explain) { return { kind: "check", stage: stage, q: q, eq: eq, answer: true, hints: ["", ""], explain: explain }; }
  function boxes(label, n, val, cls, tag, hl) { var v = []; for (var i = 0; i < n; i++) v.push(val); return { label: label, n: n, cls: cls, vals: v, tag: tag || "", hl: hl || 0 }; }
  function dashRow(label) { return { label: label, n: 1, cls: "plain", dashed: true, vals: [""] }; }
  function segRow(label, segs, tag) { return { label: label, segs: segs, tag: tag || "" }; }
  function repeatSegs(n, w, txt, cls) { var s = []; for (var i = 0; i < n; i++) s.push({ w: w, txt: String(txt), cls: cls }); return s; }
  function poss(pr) { return pr === "she" ? "her" : pr === "he" ? "his" : "their"; }
  function unitsWord(n) { return n + (n === 1 ? " unit" : " units"); }
  function countBack(from, n) { var out = []; for (var v = from - 1; v > from - n && out.length < 2; v--) out.push(v); return "Count back " + n + " from " + from + (out.length ? ": " + out.join(", ") + ", …" : ". What number comes just before " + from + "?"); }
  function countUp(a, b) {
    var t = Math.ceil(a / 10) * 10; if (t === a) t = Math.floor(b / 10) * 10;
    if (t <= a || t >= b) return "Count up from " + a + " to " + b + ". How many jumps did you make?";
    return "Count up from " + a + " to " + b + ": " + a + " to " + t + " is " + (t - a) + ", and " + t + " to " + b + " is " + (b - t) + ". Add the jumps!";
  }
  function addHint(a, b) {
    var ta = a - a % 10, tb = b - b % 10;
    return "Add the tens first: " + ta + " + " + tb + " = " + (ta + tb) + ". Then add the ones: " + a % 10 + " + " + b % 10 + " = " + (a % 10 + b % 10) + ". Put them together!";
  }

  // contexts for the random versions
  var GROUP_CTX = [
    { item: "comic books", grp: "box", grps: "boxes", tot: function (w, p, a, b) { return "There are " + a + " comic books in a box. " + w + " bought " + b + " boxes of comic books. How many comic books did " + p + " buy in all?"; },
      cnt: function (w, p, a, t) { return "There are " + a + " comic books in each box. " + w + " has " + t + " comic books. How many boxes of comic books does " + p + " have?"; } },
    { item: "pencils", grp: "pack", grps: "packs", tot: function (w, p, a, b) { return "A pack has " + a + " pencils. " + w + " bought " + b + " packs. How many pencils did " + p + " buy in all?"; },
      cnt: function (w, p, a, t) { return "A pack has " + a + " pencils. " + w + " needs " + t + " pencils for the class. How many packs should " + p + " buy?"; } },
    { item: "wheels", grp: "bus", grps: "buses", tot: function (w, p, a, b) { return "A bus has " + a + " wheels. " + w + " washed the wheels of " + b + " buses. How many wheels did " + p + " wash in all?"; },
      cnt: function (w, p, a, t) { return "A bus has " + a + " wheels. " + w + " washed " + t + " bus wheels in a morning. How many buses did " + p + " wash?"; } },
    { item: "eggs", grp: "carton", grps: "cartons", tot: function (w, p, a, b) { return "Each carton holds " + a + " eggs. " + w + " bought " + b + " cartons. How many eggs did " + p + " buy in all?"; },
      cnt: function (w, p, a, t) { return "Each carton holds " + a + " eggs. " + w + " packed " + t + " eggs. How many cartons did " + p + " fill?"; } },
    { item: "stickers", grp: "sheet", grps: "sheets", tot: function (w, p, a, b) { return "A sheet has " + a + " stickers. " + w + " has " + b + " sheets of stickers. How many stickers does " + p + " have in all?"; },
      cnt: function (w, p, a, t) { return "A sheet has " + a + " stickers. " + w + " has " + t + " stickers. How many sheets of stickers does " + p + " have?"; } },
    { item: "cupcakes", grp: "tray", grps: "trays", tot: function (w, p, a, b) { return w + " baked " + b + " trays of cupcakes. Each tray has " + a + " cupcakes. How many cupcakes did " + p + " bake in all?"; },
      cnt: function (w, p, a, t) { return w + " baked " + t + " cupcakes. Each tray holds " + a + " cupcakes. How many trays did " + p + " use?"; } },
    { item: "marbles", grp: "bag", grps: "bags", tot: function (w, p, a, b) { return "There are " + a + " marbles in each bag. " + w + " has " + b + " bags. How many marbles does " + p + " have in all?"; },
      cnt: function (w, p, a, t) { return w + " put " + t + " marbles into bags. Each bag holds " + a + " marbles. How many bags did " + p + " fill?"; } },
    { item: "seeds", grp: "row", grps: "rows", tot: function (w, p, a, b) { return w + " planted " + b + " rows of seeds with " + a + " seeds in each row. How many seeds did " + p + " plant in all?"; },
      cnt: function (w, p, a, t) { return w + " planted " + t + " seeds in rows of " + a + ". How many rows did " + p + " plant?"; } }
  ];
  var HAVE_ITEMS = ["cookies", "trading cards", "stickers", "marbles", "seashells", "books", "toy cars", "crayons", "shirts", "stamps"];
  var GIVE_CTX = [
    { item: "squishies", grp: "friends", txt: function (w, P, p, a, b, s, it) { return w + " wants to give " + a + " " + it + " to each of " + poss(p) + " " + b + " friends, but " + p + " is short of " + s + " " + it + ". How many " + it + " does " + p + " have?"; } },
    { item: "pencils", grp: "bags", txt: function (w, P, p, a, b, s, it) { return w + " wants to put " + a + " " + it + " in each of " + b + " party bags, but " + p + " is short of " + s + " " + it + ". How many " + it + " does " + p + " have?"; } }
  ];
  var SHORT_ITEMS = ["squishies", "stickers", "pencils", "cookies", "bracelets", "balloons", "erasers", "cards"];
  var JAR_CTX = [
    { item: "dollars", grp: "jar", grps: "jars", act: "spent", txt: function (w, P, p, t, n, m) { return w + " had " + t + " dollars. " + P + " divided the money equally among " + n + " jars. " + P + " spent the money from " + m + " of the jars. How much money did " + p + " spend?"; } },
    { item: "cookies", grp: "plate", grps: "plates", act: "gave away", txt: function (w, P, p, t, n, m) { return w + " baked " + t + " cookies and put them equally on " + n + " plates. " + P + " gave away the cookies on " + m + " plates. How many cookies did " + p + " give away?"; } },
    { item: "stickers", grp: "page", grps: "pages", act: "used", txt: function (w, P, p, t, n, m) { return w + " had " + t + " stickers on " + n + " pages, the same number on each page. " + P + " used the stickers from " + m + " pages. How many stickers did " + p + " use?"; } }
  ];
  var LEFT_CTX = [
    { item: "buttons", grp: "pack", grps: "packs", did: "gave away", short: "gave", txt: function (w, P, p, t, g, n) { return w + " had " + t + " buttons. " + P + " gave " + g + " buttons to " + poss(p) + " friend. " + P + " put the remaining buttons equally into " + n + " packs. How many buttons did " + p + " put in each pack?"; } },
    { item: "marbles", grp: "bag", grps: "bags", did: "lost", short: "lost", txt: function (w, P, p, t, g, n) { return w + " had " + t + " marbles. " + P + " lost " + g + " marbles. " + P + " put the rest equally into " + n + " bags. How many marbles are in each bag?"; } },
    { item: "strawberries", grp: "bowl", grps: "bowls", did: "ate", short: "ate", txt: function (w, P, p, t, g, n) { return w + " picked " + t + " strawberries and ate " + g + " of them. " + P + " shared the rest equally into " + n + " bowls. How many strawberries went in each bowl?"; } }
  ];
  var SHARE_CTX = [
    { item: "juice boxes", grp: "pack", grps: "packs" }, { item: "granola bars", grp: "box", grps: "boxes" },
    { item: "apples", grp: "bag", grps: "bags" }, { item: "crayons", grp: "box", grps: "boxes" }, { item: "stickers", grp: "pack", grps: "packs" }
  ];

  function chain(gen, a, text, final, steps, bars) { return { type: "chain", gen: gen, args: a, text: text, final: final, steps: steps, bars: bars }; }
  function person(rng) { var w = pick(rng, PEOPLE); return { who: w[0], pr: w[1] }; }

  var GEN = {
    // equal groups joined: [op ×] then groups × per, check by dividing back
    groups_total: function (rng, a) {
      var text = null;
      if (!a) { var c = pick(rng, GROUP_CTX), ps = person(rng); a = { per: ri(rng, 2, 12), n: ri(rng, 2, 9), item: c.item, grp: c.grp, grps: c.grps, who: ps.who, pr: ps.pr }; text = c.tot(a.who, a.pr, a.per, a.n); }
      var t = a.per * a.n, lbl = cap(a.grps);
      return chain("groups_total", a, text, t, [
        opStep(1, "×", "Pick the operation. Every " + a.grp + " has " + a.per + " " + a.item + ", and there are " + a.n + " " + a.grps + ". To find how many in all, what do we do?",
          "The " + a.grps + " are all the same size. Putting equal groups together is a fast way to add.",
          a.n + " groups of " + a.per + " is " + a.per + " + " + a.per + " + … Adding the same number again and again is called…?",
          "Equal groups put together: multiply!"),
        numStep(2, a.n + " " + a.grps + " with " + a.per + " in each. How many " + a.item + " in all?", a.n + " × " + a.per + " = ?", t,
          "Multiply the number of " + a.grps + " by how many are in each " + a.grp + ".",
          "Count by " + a.per + "s, " + a.n + " times: " + skip(a.per, t),
          a.n + " × " + a.per + " = " + t + ". There are " + t + " " + a.item + " in all."),
        checkStep(3, "Let's check by dividing back! Share " + t + " into " + a.n + " groups. Is each one " + a.per + "?", t + " ÷ " + a.n + " = " + a.per,
          t + " ÷ " + a.n + " = " + a.per + ". It checks out!")
      ], [
        { rows: [boxes(lbl, a.n, a.per, "equal")], brace: "? in all", cap: a.n + " " + a.grps + " of " + a.per },
        { rows: [boxes(lbl, a.n, a.per, "equal")], brace: "? in all", cap: "Equal groups: multiply!" },
        { rows: [boxes(lbl, a.n, a.per, "equal")], brace: t + " in all", cap: a.n + " × " + a.per + " = " + t }
      ]);
    },
    // how many groups: [op ÷] then total ÷ per, check by multiplying back
    groups_count: function (rng, a) {
      var text = null;
      if (!a) { var c = pick(rng, GROUP_CTX), ps = person(rng); a = { per: ri(rng, 2, 12), n: ri(rng, 2, 9), item: c.item, grp: c.grp, grps: c.grps, who: ps.who, pr: ps.pr }; text = c.cnt(a.who, a.pr, a.per, a.per * a.n); }
      var t = a.per * a.n, unknown = segRow(cap(a.item), [{ w: a.per, txt: String(a.per), cls: "equal" }, { w: t - a.per, txt: "? more groups of " + a.per, cls: "dash" }]);
      return chain("groups_count", a, text, a.n, [
        opStep(1, "÷", "Pick the operation. There are " + t + " " + a.item + " in all, and " + a.per + " in each " + a.grp + ". To find how many " + a.grps + ", what do we do?",
          "We are splitting " + t + " into equal groups of " + a.per + ".",
          "How many groups of " + a.per + " fit into " + t + "? Splitting a total into equal groups is…?",
          "We know the total and the size of each group, so we divide!"),
        numStep(2, "How many groups of " + a.per + " make " + t + "?", t + " ÷ " + a.per + " = ?", a.n,
          "What number times " + a.per + " makes " + t + "?",
          "Count by " + a.per + "s until you reach " + t + ": " + skip(a.per, t) + " How many jumps did you make?",
          t + " ÷ " + a.per + " = " + a.n + ". That is " + a.n + " " + a.grps + "."),
        checkStep(3, "Let's check by multiplying back! Do " + a.n + " " + a.grps + " of " + a.per + " make " + t + "?", a.n + " × " + a.per + " = " + t,
          a.n + " × " + a.per + " = " + t + ". It checks out!")
      ], [
        { rows: [unknown], brace: t + " in all", cap: "How many groups of " + a.per + "?" },
        { rows: [unknown], brace: t + " in all", cap: "Equal groups from a total: divide!" },
        { rows: [boxes(cap(a.grps), a.n, a.per, "equal", a.n + " " + a.grps)], brace: t + " in all", cap: t + " ÷ " + a.per + " = " + a.n }
      ]);
    },
    // "k times as many", small amount given, find them all: [op ×] k × u, u + k·u, check (k+1) × u
    times_total: function (rng, a) {
      var text = null;
      if (!a) {
        var two = shuffle(rng, PEOPLE).slice(0, 2), it = pick(rng, HAVE_ITEMS);
        a = { k: ri(rng, 2, 6), u: ri(rng, 2, 15), s: two[0][0], l: two[1][0], item: it };
        text = rng() < 0.5 ? a.l + " has " + kText(a.k) + " as many " + it + " as " + a.s + ". " + a.s + " has " + a.u + " " + it + ". How many " + it + " do they have in all?"
          : a.s + " has " + a.u + " " + it + ". " + a.l + " has " + kText(a.k) + " as many " + it + ". How many " + it + " do they have in all?";
      }
      var k = a.k, u = a.u, big = k * u, t = big + u;
      var sRow = boxes(a.s, 1, u, "small"), lRow = boxes(a.l, k, u, "large");
      var sTag = boxes(a.s, 1, u, "small", "= " + u), lTag = boxes(a.l, k, u, "large", "= " + big);
      return chain("times_total", a, text, t, [
        opStep(1, "×", "Step 1: What do we need to know FIRST? How many " + a.item + " " + a.l + " has. " + a.l + " has " + kText(k) + " as many as " + a.s + ". Which operation?",
          kText(k) + " as many means " + k + " equal units, each as big as " + a.s + "'s " + u + ".",
          a.l + " has " + k + " groups of " + u + ". Equal groups put together is…?",
          "'" + cap(kText(k)) + " as many' means multiply!"),
        numStep(2, "How many " + a.item + " does " + a.l + " have?", k + " × " + u + " = ?", big,
          a.l + "'s bar has " + k + " boxes, and each box is " + u + ".",
          "Count by " + u + "s, " + k + " times: " + skip(u, big),
          k + " × " + u + " = " + big + ". " + a.l + " has " + big + "."),
        numStep(3, "Step 2: Put both bars together. How many " + a.item + " do they have in all?", u + " + " + big + " = ?", t,
          "Add " + a.s + "'s " + u + " and " + a.l + "'s " + big + ".", addHint(u, big),
          u + " + " + big + " = " + t + ". They have " + t + " in all."),
        checkStep(4, "Let's check! " + a.s + " has 1 unit and " + a.l + " has " + k + ", so there are " + (k + 1) + " units of " + u + " in all.", (k + 1) + " × " + u + " = " + t,
          (k + 1) + " × " + u + " = " + t + ". It checks out!")
      ], [
        { rows: [sRow, dashRow(a.l)], brace: "? in all", cap: a.l + " has " + kText(k) + " as many" },
        { rows: [sRow, lRow], brace: "? in all", cap: a.l + " gets " + unitsWord(k) + " of " + u },
        { rows: [sTag, lTag], brace: "? in all" },
        { rows: [sTag, lTag], brace: t + " in all" },
        { rows: [sTag, lTag], brace: t + " in all", cap: (k + 1) + " units × " + u + " = " + t }
      ]);
    },
    // "k times as many" and "d fewer": difference = k−1 units → unit → (k+1) × unit
    difference: function (rng, a) {
      var text = null;
      if (!a) {
        var two = shuffle(rng, PEOPLE).slice(0, 2), it = pick(rng, HAVE_ITEMS);
        a = { k: ri(rng, 2, 4), u: ri(rng, 2, 9), s: two[0][0], l: two[1][0], item: it };
        text = a.l + " has " + kText(a.k) + " as many " + it + " as " + a.s + ". " + a.s + " has " + (a.k - 1) * a.u + " fewer " + it + " than " + a.l + ". How many " + it + " do they have in all?";
      }
      var k = a.k, u = a.u, d = (k - 1) * u, t = (k + 1) * u, opts = shuffle(rng, [k - 1, k, k + 1]);
      return chain("difference", a, text, t, [
        { kind: "choice", stage: 1, q: "Look at the bars. " + a.l + " has " + unitsWord(k) + " and " + a.s + " has 1. How many units is the DIFFERENCE?",
          choices: opts.map(function (v) { return { label: unitsWord(v), value: v }; }), answer: k - 1,
          hints: ["Line up the two bars. The extra boxes in " + a.l + "'s bar are the difference.", k + " units take away 1 unit is how many units?"],
          explain: "The extra " + unitsWord(k - 1) + " in " + a.l + "'s bar " + (k - 1 === 1 ? "is" : "are") + " the " + d + " more." },
        numStep(2, "The difference is " + d + " " + a.item + ", and that is " + unitsWord(k - 1) + ". How much is ONE unit?", d + " ÷ " + (k - 1) + " = ?", u,
          "Share " + d + " into " + unitsWord(k - 1) + ".",
          "Count by " + (k - 1) + "s until you reach " + d + ": " + skip(k - 1, d) + " How many jumps did you make?",
          d + " ÷ " + (k - 1) + " = " + u + ". One unit is " + u + "."),
        numStep(3, "There are " + (k + 1) + " units in both bars, and each unit is " + u + ". How many " + a.item + " in all?", (k + 1) + " × " + u + " = ?", t,
          "Count ALL the units: 1 in " + a.s + "'s bar and " + k + " in " + a.l + "'s. Each one is " + u + ".",
          "Count by " + u + "s, " + (k + 1) + " times: " + skip(u, t),
          (k + 1) + " × " + u + " = " + t + ". They have " + t + " in all."),
        checkStep(4, "Let's check! " + a.s + " has " + u + " and " + a.l + " has " + k * u + ". Is that " + d + " fewer, and " + t + " in all?", u + " + " + k * u + " = " + t,
          k * u + " − " + u + " = " + d + ", and " + u + " + " + k * u + " = " + t + ". It checks out!")
      ], [
        { rows: [boxes(a.s, 1, "?", "small"), boxes(a.l, k, "?", "large")], brace: "? in all", cap: a.s + " has " + d + " fewer" },
        { rows: [boxes(a.s, 1, "?", "small"), boxes(a.l, k, "?", "large", "", k - 1)], brace: "? in all", cap: "Difference: " + unitsWord(k - 1) + " = " + d },
        { rows: [boxes(a.s, 1, u, "small"), boxes(a.l, k, u, "large", "", k - 1)], brace: "? in all", cap: "One unit = " + u },
        { rows: [boxes(a.s, 1, u, "small"), boxes(a.l, k, u, "large")], brace: t + " in all" },
        { rows: [boxes(a.s, 1, u, "small", "= " + u), boxes(a.l, k, u, "large", "= " + k * u)], brace: t + " in all" }
      ]);
    },
    // "short of": a × b needed, needed − short = has, check by adding back
    short: function (rng, a) {
      var text = null;
      if (!a) {
        var c = pick(rng, GIVE_CTX), ps = person(rng), it = c.grp === "friends" ? pick(rng, SHORT_ITEMS) : pick(rng, ["pencils", "stickers", "candies", "erasers"]);
        a = { a: ri(rng, 2, 6), b: ri(rng, 2, 6), item: it, grp: c.grp, who: ps.who, pr: ps.pr };
        a.s = ri(rng, 1, Math.min(6, a.a * a.b - 1));
        text = c.txt(a.who, cap(a.pr), a.pr, a.a, a.b, a.s, it);
      }
      var need = a.a * a.b, has = need - a.s, pr = a.pr;
      var needRow = boxes("Needs", a.b, a.a, "equal"), needTag = boxes("Needs", a.b, a.a, "equal", "= " + need);
      function hasRow(txt, tag) { return segRow("Has", [{ w: has, txt: String(txt), cls: "small" }, { w: a.s, txt: "short " + a.s, cls: "dash" }], tag); }
      return chain("short", a, text, has, [
        numStep(1, "Step 1: What do we need to know FIRST? How many " + a.item + " does " + a.who + " NEED for " + a.b + " " + a.grp + "?", a.b + " × " + a.a + " = ?", need,
          "Each of the " + a.b + " " + a.grp + " gets " + a.a + ". That is " + a.b + " equal groups of " + a.a + ".",
          "Count by " + a.a + "s, " + a.b + " times: " + skip(a.a, need),
          a.b + " × " + a.a + " = " + need + ". " + a.who + " needs " + need + "."),
        numStep(2, "Step 2: \"Short of " + a.s + "\" means " + pr + " has " + a.s + " FEWER than " + pr + " needs. How many " + a.item + " does " + a.who + " have?", need + " − " + a.s + " = ?", has,
          "Take away the " + a.s + " that are missing from the " + need + " " + pr + " needs.", countBack(need, a.s),
          need + " − " + a.s + " = " + has + ". " + a.who + " has " + has + "."),
        checkStep(3, "Let's check! If " + a.who + " gets " + a.s + " more, will " + pr + " have exactly enough?", has + " + " + a.s + " = " + need,
          has + " + " + a.s + " = " + need + ". That's just enough, so it checks out!")
      ], [
        { rows: [needRow, hasRow("?")], cap: "Short of " + a.s + " means " + a.s + " fewer than needed" },
        { rows: [needTag, hasRow("?")], cap: a.b + " × " + a.a + " = " + need + " needed" },
        { rows: [needTag, hasRow(has, "= " + has)], cap: need + " − " + a.s + " = " + has }
      ]);
    },
    // divide then multiply: total ÷ n = one group, m × unit
    divmult: function (rng, a) {
      var text = null;
      if (!a) {
        var c = pick(rng, JAR_CTX), ps = person(rng), n = ri(rng, 3, 8);
        a = { n: n, u: ri(rng, 2, 12), m: ri(rng, 2, n - 1), item: c.item, grp: c.grp, grps: c.grps, act: c.act, who: ps.who, pr: ps.pr };
        text = c.txt(a.who, cap(a.pr), a.pr, a.n * a.u, a.n, a.m);
      }
      var t = a.n * a.u, got = a.m * a.u, lbl = cap(a.grps);
      return chain("divmult", a, text, got, [
        numStep(1, "Step 1: What do we need to know FIRST? How many " + a.item + " are in ONE " + a.grp + "?", t + " ÷ " + a.n + " = ?", a.u,
          "Share " + t + " equally into " + a.n + " " + a.grps + ".",
          "Count by " + a.n + "s until you reach " + t + ": " + skip(a.n, t) + " How many jumps did you make?",
          t + " ÷ " + a.n + " = " + a.u + ". Each " + a.grp + " has " + a.u + "."),
        numStep(2, "Step 2: " + cap(a.pr) + " " + a.act + " the " + a.item + " from " + a.m + " " + a.grps + ". How many " + a.item + " is that?", a.m + " × " + a.u + " = ?", got,
          a.m + " " + a.grps + " with " + a.u + " in each.",
          "Count by " + a.u + "s, " + a.m + " times: " + skip(a.u, got),
          a.m + " × " + a.u + " = " + got + "."),
        checkStep(3, "Let's check! The " + got + " " + a.pr + " " + a.act + ", plus the " + (a.n - a.m) + " " + (a.n - a.m === 1 ? a.grp : a.grps) + " left, should make " + t + ".",
          got + " + " + (a.n - a.m) * a.u + " = " + t, got + " + " + (a.n - a.m) * a.u + " = " + t + ". It checks out!")
      ], [
        { rows: [boxes(lbl, a.n, "?", "equal")], brace: t + " in all" },
        { rows: [boxes(lbl, a.n, a.u, "equal")], brace: t + " in all", cap: "One " + a.grp + " = " + a.u },
        { rows: [boxes(lbl, a.n, a.u, "equal", "", a.m)], brace: t + " in all", cap: a.m + " " + a.grps + " = " + got }
      ]);
    },
    // subtract then divide: total − given = left, left ÷ n
    subdiv: function (rng, a) {
      var text = null;
      if (!a) {
        var c = pick(rng, LEFT_CTX), ps = person(rng);
        a = { n: ri(rng, 3, 9), u: ri(rng, 2, 9), g: ri(rng, 5, 40), item: c.item, grp: c.grp, grps: c.grps, did: c.did, short: c.short, who: ps.who, pr: ps.pr };
        a.total = a.g + a.n * a.u;
        text = c.txt(a.who, cap(a.pr), a.pr, a.total, a.g, a.n);
      }
      var left = a.n * a.u, T = a.total;
      function top(txt) { return segRow(cap(a.item), [{ w: a.g, txt: a.short + " " + a.g, cls: "plain" }, { w: left, txt: txt, cls: "equal" }], "= " + T); }
      return chain("subdiv", a, text, a.u, [
        numStep(1, "Step 1: What do we need to know FIRST? How many " + a.item + " are LEFT after " + a.who + " " + a.did + " " + a.g + "?", T + " − " + a.g + " = ?", left,
          "Start with " + T + " and take away the " + a.g + ".", countUp(a.g, T),
          T + " − " + a.g + " = " + left + ". There are " + left + " left."),
        numStep(2, "Step 2: Share the " + left + " left into " + a.n + " equal " + a.grps + ". How many in each " + a.grp + "?", left + " ÷ " + a.n + " = ?", a.u,
          "What number times " + a.n + " makes " + left + "?",
          "Count by " + a.n + "s until you reach " + left + ": " + skip(a.n, left) + " How many jumps did you make?",
          left + " ÷ " + a.n + " = " + a.u + ". Each " + a.grp + " gets " + a.u + "."),
        checkStep(3, "Let's check! " + a.n + " " + a.grps + " of " + a.u + " is " + left + ". Add back the " + a.g + ". Do we get " + T + "?", left + " + " + a.g + " = " + T,
          left + " + " + a.g + " = " + T + ". It checks out!")
      ], [
        { rows: [top("? left")], cap: "Take away first, then share" },
        { rows: [top(left + " left"), boxes(cap(a.grps), a.n, "?", "small", "= " + left)], cap: T + " − " + a.g + " = " + left },
        { rows: [top(left + " left"), boxes(cap(a.grps), a.n, a.u, "small", "= " + left)], cap: left + " ÷ " + a.n + " = " + a.u }
      ]);
    },
    // multiply then divide: b groups of a = total, total ÷ n
    muldiv: function (rng, a) {
      var text = null;
      if (!a) {
        var c = pick(rng, SHARE_CTX), ps = person(rng), per = ri(rng, 2, 12), b = ri(rng, 2, 5), divs = [];
        for (var d = 2; d <= 9; d++) if ((per * b) % d === 0) divs.push(d);
        a = { a: per, b: b, n: pick(rng, divs), item: c.item, grp: c.grp, grps: c.grps, who: ps.who, pr: ps.pr };
        text = a.who + " buys " + b + " " + c.grps + " of " + c.item + ". Each " + c.grp + " has " + per + " " + c.item + ". The " + c.item + " are shared equally among " + a.n + " children. How many " + c.item + " does each child get?";
      }
      var t = a.a * a.b, each = t / a.n, lbl = cap(a.grps);
      var top = segRow(lbl, repeatSegs(a.b, a.a, a.a, "equal"));
      return chain("muldiv", a, text, each, [
        numStep(1, "Step 1: What do we need to know FIRST? How many " + a.item + " are there in all?", a.b + " × " + a.a + " = ?", t,
          a.b + " " + a.grps + " with " + a.a + " in each.",
          "Count by " + a.a + "s, " + a.b + " times: " + skip(a.a, t),
          a.b + " × " + a.a + " = " + t + ". There are " + t + " in all."),
        numStep(2, "Step 2: Share the " + t + " " + a.item + " equally among " + a.n + " children. How many does each child get?", t + " ÷ " + a.n + " = ?", each,
          "What number times " + a.n + " makes " + t + "?",
          "Count by " + a.n + "s until you reach " + t + ": " + skip(a.n, t) + " How many jumps did you make?",
          t + " ÷ " + a.n + " = " + each + ". Each child gets " + each + "."),
        checkStep(3, "Let's check! Do " + a.n + " children with " + each + " each make " + t + "?", each + " × " + a.n + " = " + t,
          each + " × " + a.n + " = " + t + ". It checks out!")
      ], [
        { rows: [top, segRow("Children", repeatSegs(a.n, each, "?", "dash"))], brace: "? in all" },
        { rows: [top, segRow("Children", repeatSegs(a.n, each, "?", "small"))], brace: t + " in all" },
        { rows: [top, segRow("Children", repeatSegs(a.n, each, each, "small"))], brace: t + " in all", cap: t + " ÷ " + a.n + " = " + each }
      ]);
    }
  };
  var CAT_GENS = { groups: ["groups_total", "groups_count"], total: ["times_total", "difference"], twostep: ["short", "divmult", "subdiv", "muldiv"] };

  function makeChain(d, rng) {
    var g = GEN[d.gen];
    if (!g) throw new Error("unknown generator " + d.gen);
    var p = g(rng, d.args), key;
    for (key in d) if (Object.prototype.hasOwnProperty.call(d, key) && key !== "args" && d[key] != null) p[key] = d[key];
    p.type = "chain"; p.answer = p.final;
    return p;
  }

  // Build a full problem (with steps) from a plain data entry, e.g. a worksheet row.
  function makeProblem(d, rng) {
    rng = rng || Math.random;
    if (d.type === "chain") return makeChain(d, rng);
    var p = {};
    for (var key in d) if (Object.prototype.hasOwnProperty.call(d, key)) p[key] = d[key];
    if (p.type === "equal") {
      p.u = p.u || p.total / p.n;
      p.item = p.item || "things"; p.unit = p.unit || "group"; p.units = p.units || "groups";
      p.answer = p.u;
      p.steps = equalSteps(p, rng);
    } else {
      p.u = p.u || p.total / (p.k + 1);
      p.ask = p.ask || "small";
      p.answer = p.ask === "large" ? p.k * p.u : p.u;
      p.steps = ratioSteps(p, rng);
    }
    p.order = rng() < 0.5 ? ["small", "large"] : ["large", "small"];   // placeholder order before step 1
    return p;
  }

  /* ---------------- generators ---------------- */
  var seq = 0;
  function genEqual(rng) {
    var c = pick(rng, EQUAL), who = pick(rng, PEOPLE), n = ri(rng, 3, 9), u = ri(rng, 2, 12), t = n * u;
    return makeProblem({ id: "g" + (++seq), type: "equal", cat: "units", total: t, n: n, u: u, item: c.item, unit: c.unit, units: c.units,
      text: c.text(who[0], cap(who[1]), who[1], t, n) }, rng);
  }
  function genRatio(rng, k, ask, cat) {
    var u = ri(rng, 2, Math.min(12, Math.floor(100 / (k + 1)))), t = (k + 1) * u, text, small, large, item;
    if (rng() < 0.5) {
      var c = pick(rng, KID_ITEMS), two = shuffle(rng, PEOPLE).slice(0, 2), A = two[0][0], B = two[1][0];
      item = c.item; small = A; large = B;
      var names = rng() < 0.5 ? A + " and " + B : B + " and " + A;
      text = names + " " + c.past + " " + t + " " + item + " altogether. " + B + " " + c.past + " " + kText(k) + " as many " + item + " as " + A + ". How many " + item + " did " + (ask === "small" ? A : B) + " " + c.base + "?";
    } else {
      var pr = pick(rng, PAIRS), w = pick(rng, PEOPLE), P = cap(w[1]);
      item = pr.item; small = cap(pr.b) + " " + item; large = cap(pr.a) + " " + item;
      var ab = rng() < 0.5 ? pr.a + " and " + pr.b : pr.b + " and " + pr.a;
      text = w[0] + " has " + t + " " + ab + " " + item + " in all. " + P + " has " + kText(k) + " as many " + pr.a + " " + item + " as " + pr.b + " " + item + ". How many " + (ask === "small" ? pr.b : pr.a) + " " + item + " does " + w[0] + " have?";
    }
    return makeProblem({ id: "g" + (++seq), type: "ratio", cat: cat, total: t, k: k, u: u, ask: ask, item: item, text: text,
      small: { label: small }, large: { label: large } }, rng);
  }
  function genChain(rng, gen, cat) { var p = makeChain({ id: "g" + (++seq), type: "chain", gen: gen }, rng); p.cat = cat; return p; }
  function generate(cat, rng) {
    rng = rng || Math.random;
    if (cat === "mix") { var p = generate(pick(rng, ["units", "twice", "times", "bigger", "groups", "total", "twostep"]), rng); p.cat = "mix"; return p; }
    if (CAT_GENS[cat]) return genChain(rng, pick(rng, CAT_GENS[cat]), cat);
    if (cat === "units") return genEqual(rng);
    if (cat === "twice") return genRatio(rng, 2, "small", "twice");
    if (cat === "times") return genRatio(rng, ri(rng, 3, 6), "small", "times");
    if (cat === "bigger") return genRatio(rng, ri(rng, 2, 6), "large", "bigger");
    throw new Error("unknown category " + cat);
  }
  function round(cat, rng) { var out = []; for (var i = 0; i < ROUND; i++) out.push(generate(cat, rng)); return out; }

  /* ---------------- bar model (what to draw at a stage) ---------------- */
  // rows: [{label, n, cls, vals:[...] , tag, dashed}], brace: "32 in all"
  function barRows(p, stage) {
    var t = p.total, i, vals;
    if (p.type === "chain") return p.bars[Math.max(0, Math.min(stage, p.bars.length - 1))];
    if (p.type === "equal") {
      if (stage < 1) return { rows: [{ label: cap(p.item), n: 1, cls: "equal", dashed: true, vals: [""] }], brace: t + " in all" };
      vals = []; for (i = 0; i < p.n; i++) vals.push(stage >= 2 ? p.u : "?");
      return { rows: [{ label: cap(p.item), n: p.n, cls: "equal", vals: vals, tag: stage >= 3 ? "= " + t : "" }], brace: t + " in all" };
    }
    var s = p.small.label, l = p.large.label;
    if (stage < 1) {
      return { rows: p.order.map(function (w) { return { label: w === "small" ? s : l, n: 1, cls: "plain", dashed: true, vals: [""] }; }), brace: t + " in all" };
    }
    var unit = stage >= 3 ? p.u : "?", lv = [];
    for (i = 0; i < p.k; i++) lv.push(stage === 2 ? String(i + 2) : unit);
    var sv = [stage === 2 ? "1" : unit];
    // stage 4 = the bigger part was multiplied out; stage 5 = checked, both totals show
    return { count: stage === 2, rows: [
      { label: s, n: 1, cls: "small", vals: sv, tag: stage >= 5 ? "= " + p.u : "" },
      { label: l, n: p.k, cls: "large", vals: lv, tag: stage >= 4 ? "= " + p.k * p.u : "" }
    ], brace: t + " in all" };
  }

  /* ---------------- scoring ---------------- */
  // tries: the attempt that got it right (1, 2, 3); 0 when the answer was revealed
  function stepPoints(tries, clue) {
    var base = tries === 1 ? 10 : tries === 2 ? 5 : tries === 3 ? 2 : 0;
    return clue ? Math.min(base, 5) : base;
  }
  // r: {tries, clue, wrong (count this step)} → {points, bonus, streak, best}
  function scoreStep(stats, r) {
    var pts = stepPoints(r.tries, r.clue), bonus = 0, streak = stats.streak || 0;
    if (r.wrong > 0) streak = 0;
    else if (r.tries === 1 && !r.clue) { streak += 1; if (streak % 5 === 0) bonus = 15; }
    return { points: pts, bonus: bonus, streak: streak, best: Math.max(stats.bestStreak || 0, streak) };
  }
  function problemStars(wrong, revealed) { return revealed || wrong >= 3 ? 1 : wrong >= 1 ? 2 : 3; }
  function completionBonus(stars) { return stars * 5; }
  function addMastery(mastery, cat, stars) {
    var m = {}; for (var c in mastery) m[c] = mastery[c];
    if (stars >= 2 && PRACTICE.indexOf(cat) >= 0) m[cat] = Math.min(MASTERY_MAX, (m[cat] || 0) + 1);
    return m;
  }
  function level(points) {
    var i = 0; while (i + 1 < LEVELS.length && points >= LEVELS[i + 1][0]) i++;
    var cur = LEVELS[i][0], next = LEVELS[i + 1] ? LEVELS[i + 1][0] : null;
    return { idx: i, title: LEVELS[i][1], next: next, nextTitle: next != null ? LEVELS[i + 1][1] : null,
      pct: next == null ? 100 : Math.round(100 * (points - cur) / (next - cur)) };
  }
  // state: {solved, bestStreak, points, jokes, mastery, ws:{id:stars}}, wsIds: all worksheet ids
  function earnedBadges(st, wsIds) {
    var m = st.mastery || {}, ws = st.ws || {}, out = [];
    if ((st.solved || 0) >= 1) out.push("first");
    if ((st.bestStreak || 0) >= 5) out.push("streak5");
    if ((st.bestStreak || 0) >= 10) out.push("streak10");
    if ((st.solved || 0) >= 10) out.push("boss");
    if ((st.solved || 0) >= 25) out.push("crusher");
    if ((st.points || 0) >= 500) out.push("pointpro");
    if ((st.jokes || 0) >= 5) out.push("giggle");
    if (PRACTICE.some(function (c) { return (m[c] || 0) >= MASTERY_MAX; })) out.push("questmaster");
    if (wsIds && wsIds.length && wsIds.every(function (id) { return ws[id] > 0; })) out.push("homework");
    if (LEGEND.every(function (c) { return (m[c] || 0) >= MASTERY_MAX; })) out.push("legend");
    return out;
  }
  function newBadges(st, wsIds) { var have = st.badges || []; return earnedBadges(st, wsIds).filter(function (b) { return have.indexOf(b) < 0; }); }

  // Check an answer for a step. Returns true/false.
  function isRight(step, value) {
    if (step.kind === "check") return true;
    if (step.kind === "number") return String(value).trim() !== "" && Number(String(value).trim()) === step.answer;
    return value === step.answer;
  }

  var api = { CATS: CATS, PRACTICE: PRACTICE, LEGEND: LEGEND, GEN: GEN, CAT_GENS: CAT_GENS, OPS: OPS, LEVELS: LEVELS, BADGES: BADGES, ROUND: ROUND, MASTERY_MAX: MASTERY_MAX,
    generate: generate, round: round, makeProblem: makeProblem, barRows: barRows, isRight: isRight, kText: kText,
    stepPoints: stepPoints, scoreStep: scoreStep, problemStars: problemStars, completionBonus: completionBonus,
    addMastery: addMastery, level: level, earnedBadges: earnedBadges, newBadges: newBadges };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else { root.GBLogic = api; root.GB_BADGES = BADGES; }   // GB_BADGES: js/kidbar.js reads it for the 🎒 pocket
})(this);
