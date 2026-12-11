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
   Step shape
     { kind:"choice"|"number"|"check", q, eq?, choices?:[{label,value}],
       answer, hints:[h1,h2], explain, stage }
   The bar model draws from (problem, stage): see barRows().
   ============================================================ */
(function (root) {
  "use strict";

  var CATS = [
    { id: "units", title: "Equal Parts", glyph: "÷", lesson: "equal", blurb: "Share a total into equal boxes." },
    { id: "twice", title: "Twice as Many", glyph: "2×", lesson: "twice", blurb: "One has 2 units, one has 1." },
    { id: "times", title: "Times as Many", glyph: "3×", lesson: "times", blurb: "3, 4, 5 or 6 times as many." },
    { id: "bigger", title: "Find the Bigger Part", glyph: "×", lesson: "times", blurb: "Find one unit, then multiply." },
    { id: "mix", title: "Mystery Mix", glyph: "?", lesson: null, blurb: "Any kind. Can you tell which?" },
    { id: "hw", title: "My Worksheets", glyph: "HW", lesson: null, blurb: "The problems from your printed pages." }
  ];
  var PRACTICE = ["units", "twice", "times", "bigger", "mix"];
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
    { id: "legend", e: "🦅", name: "Sky-High Legend", how: "Fill ALL five practice mastery bars to 10.", dollar: true }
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

  // Build a full problem (with steps) from a plain data entry, e.g. a worksheet row.
  function makeProblem(d, rng) {
    rng = rng || Math.random;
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
  function generate(cat, rng) {
    rng = rng || Math.random;
    if (cat === "mix") { var p = generate(pick(rng, ["units", "twice", "times", "bigger"]), rng); p.cat = "mix"; return p; }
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
    if (PRACTICE.every(function (c) { return (m[c] || 0) >= MASTERY_MAX; })) out.push("legend");
    return out;
  }
  function newBadges(st, wsIds) { var have = st.badges || []; return earnedBadges(st, wsIds).filter(function (b) { return have.indexOf(b) < 0; }); }

  // Check an answer for a step. Returns true/false.
  function isRight(step, value) {
    if (step.kind === "check") return true;
    if (step.kind === "number") return String(value).trim() !== "" && Number(String(value).trim()) === step.answer;
    return value === step.answer;
  }

  var api = { CATS: CATS, PRACTICE: PRACTICE, LEVELS: LEVELS, BADGES: BADGES, ROUND: ROUND, MASTERY_MAX: MASTERY_MAX,
    generate: generate, round: round, makeProblem: makeProblem, barRows: barRows, isRight: isRight, kText: kText,
    stepPoints: stepPoints, scoreStep: scoreStep, problemStars: problemStars, completionBonus: completionBonus,
    addMastery: addMastery, level: level, earnedBadges: earnedBadges, newBadges: newBadges };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else { root.GBLogic = api; root.GB_BADGES = BADGES; }   // GB_BADGES: js/kidbar.js reads it for the 🎒 pocket
})(this);
