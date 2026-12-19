/* ============================================================
   Dr. Dandy's Life Cycle Lab: pure logic (no DOM)
   ------------------------------------------------------------
   window.LifeLogic / node require. Scoring, question building,
   rounds, badges and the content validator. test/lifelab.js
   covers all of it.
   ============================================================ */
(function (root) {
  "use strict";

  /* ---------- the rules (spec section 7) ----------
     PENALTY and FLOOR are the defaults; the Parent corner can change them. */
  var RULES = {
    PENALTY: 3, FLOOR: true,
    FIRST: 10, RETRY: 5, STREAK_EVERY: 3, STREAK_BONUS: 5,
    CARD: 2, MATCH: 5, STAGE: 2, CYCLE: 5, SORT_FIRST: 5, SORT_RETRY: 2, IDEA: 3, TRY: 2,
    JOKE_EVERY: 4, MEGA: 20, MEGA_GOAL: 18, MATCH_PAIRS: 6
  };
  var QUIZ_SETS = ["main", "data", "bonus", "tf", "blank", "keyword"];

  function shuffle(a, rng) {
    a = a.slice(); rng = rng || Math.random;
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  // like shuffle, but never already in the right order (for the life cycle builder)
  function scramble(a, rng) {
    if (a.length < 2) return a.slice();
    var s = shuffle(a, rng);
    return s.every(function (x, i) { return x === a[i]; }) ? a.slice(1).concat(a[0]) : s;
  }
  // A question's id comes from its wording, so adding or moving questions never
  // mixes up the saved "trouble spots".
  function idOf(set, q) {
    var h = 5381;
    for (var i = 0; i < q.length; i++) h = ((h * 33) ^ q.charCodeAt(i)) >>> 0;
    return set + "-" + h.toString(36);
  }

  /* ---------- questions ---------- */
  function listSet(content, set) {
    return (content[set] || []).map(function (q) { return { id: idOf(set, q.q), set: set, src: q }; });
  }
  function allQuestions(content) {
    return QUIZ_SETS.reduce(function (a, s) { return a.concat(listSet(content, s)); }, []);
  }
  // what each quiz activity asks
  var QUIZ_OF = { quiz: ["main", "data"], data: ["data"], bonus: ["bonus"], tf: ["tf"], blank: ["blank"], keyword: ["keyword"], mega: QUIZ_SETS };
  function round(content, act, rng) {
    var list = QUIZ_OF[act].reduce(function (a, s) { return a.concat(listSet(content, s)); }, []);
    list = shuffle(list, rng);
    return act === "mega" ? list.slice(0, RULES.MEGA) : list;
  }
  // One showing of a question: wording and option order are fresh every time.
  function ask(item, rng) {
    rng = rng || Math.random;
    var s = item.src, texts = [s.q].concat(s.alts || []);
    var opts = s.good.map(function (t) { return { t: t, ok: true }; }).concat(s.bad.map(function (t) { return { t: t, ok: false }; }));
    return { id: item.id, set: item.set, text: texts[Math.floor(rng() * texts.length)], opts: shuffle(opts, rng), need: s.good.length,
      hint: s.hint, vis: s.vis || "", say: s.say || "", found: 0, wrong: 0, done: false };
  }
  // tap(asked, i) → "wrong" | "more" (pick-TWO, one to go) | "done" | "" (ignored)
  function tap(a, i) {
    var o = a.opts[i];
    if (a.done || !o || o.used) return "";
    o.used = true;
    if (!o.ok) { a.wrong++; return "wrong"; }
    a.found++;
    if (a.found < a.need) return "more";
    a.done = true;
    return "done";
  }

  /* ---------- scoring ---------- */
  function add(points, delta, rules) {
    var p = points + delta;
    return rules && rules.FLOOR === false ? p : Math.max(0, p);
  }
  // a finished question: {points, bonus, streak}
  function right(wrongs, streak, rules) {
    var r = rules || RULES;
    if (wrongs) return { points: r.RETRY, bonus: 0, streak: 0 };
    streak++;
    return { points: r.FIRST, bonus: streak % r.STREAK_EVERY === 0 ? r.STREAK_BONUS : 0, streak: streak };
  }
  function roundTitle(first, total) {
    var p = total ? first / total : 0;
    return p > .85 ? "Life Cycle CHAMPION" : p > .6 ? "Super Scientist" : "Brave Explorer";
  }

  /* ---------- activities ---------- */
  // Sorters come from the content, so a new unit brings its own.
  function activities(content) {
    var A = [
      { id: "learn", e: "📚", name: "Learn the Facts", tip: content.cards.length + " study cards", group: "Study" },
      { id: "match", e: "🧩", name: "Word Match", tip: "Match words and meanings", group: "Study" },
      { id: "quiz", e: "🏆", name: "Quiz Challenge", tip: "All the review questions", group: "Quiz" },
      { id: "data", e: "📊", name: "Data Detective", tip: "Read the table", group: "Quiz" },
      { id: "tf", e: "⚖️", name: "True or False", tip: "Fact or fib?", group: "Quiz" },
      { id: "blank", e: "✏️", name: "Fill in the Blank", tip: "Find the missing word", group: "Quiz" },
      { id: "keyword", e: "🔑", name: "Keywords", tip: "Big science words", group: "Quiz" },
      { id: "bonus", e: "🌟", name: "Bonus Questions", tip: "Think a bit harder", group: "Quiz" },
      { id: "mega", e: "🌪️", name: "Mega Mix", tip: RULES.MEGA + " questions from everywhere", group: "Quiz" },
      { id: "cycles", e: "🔄", name: "Life Cycle Builder", tip: "Put the stages in order", group: "Play" }
    ];
    Object.keys(content.sorters).forEach(function (k) {
      A.push({ id: "sort-" + k, e: { moose: "🦌", stage: "🗂️" }[k] || "🗂️", name: content.sorters[k].title, tip: "Sort them out", group: "Play" });
    });
    return A.concat([
      { id: "argue", e: "🧱", name: "Argument Builder", tip: "Claim, evidence, reasoning", group: "Explain" },
      { id: "talk", e: "🗣️", name: "Explain Out Loud", tip: "With a grown-up", group: "Explain" }
    ]);
  }

  /* ---------- badges ----------
     u = this unit's saved progress, acts = activities(content) */
  var BADGES = [
    { id: "sprout", e: "🌱", name: "First Sprout", how: "Finish any activity", got: function (u) { return Object.keys(u.acts).length > 0; } },
    { id: "facts", e: "📚", name: "Fact Finder", how: "Say \"Got it\" to every study card", got: function (u, c) { return u.cards.length >= c.cards.length; } },
    { id: "cycles", e: "🔄", name: "Cycle Builder", how: "Build every life cycle", got: function (u) { return !!u.acts.cycles; } },
    { id: "streak", e: "🔥", name: "Hot Streak", how: "10 first-try answers in a row", got: function (u) { return u.best >= 10; } },
    { id: "argue", e: "🧱", name: "Proof Pro", how: "Finish the Argument Builder", got: function (u) { return !!u.acts.argue; } },
    { id: "talker", e: "🗣️", name: "Science Speaker", how: "Explain every question out loud", got: function (u, c) { return u.talk.length >= c.talk.length; } },
    { id: "giggle", e: "😂", name: "Giggle Seed", how: "Hear 5 jokes", got: function (u) { return u.jokes >= 5; } },
    { id: "explorer", e: "🧭", name: "Lab Explorer", how: "Finish every activity", got: function (u, c) { return activities(c).every(function (a) { return u.acts[a.id]; }); } },
    { id: "champion", e: "🏆", name: "Mega Champion", how: RULES.MEGA_GOAL + " of " + RULES.MEGA + " first try in Mega Mix", dollar: true,
      got: function (u) { return !!u.acts.mega && u.acts.mega.total >= RULES.MEGA && u.acts.mega.best >= RULES.MEGA_GOAL; } }
  ];
  function newUnitState() { return { acts: {}, cards: [], talk: [], missed: {}, best: 0, jokes: 0 }; }
  function newBadges(have, u, content) {
    return BADGES.filter(function (b) { return have.indexOf(b.id) < 0 && b.got(u, content); }).map(function (b) { return b.id; });
  }
  // an activity was played to the end
  function finish(u, act, score, total) {
    var a = u.acts[act] || { n: 0, best: 0, total: 0 };
    a.n++;
    if (score >= a.best) { a.best = score; a.total = total; }
    u.acts[act] = a;
    return a;
  }

  /* ---------- pictures under questions ("vis" in the content) ---------- */
  var VISUALS = {
    lifespan: {
      title: "Length of Life Span", head: ["Organism", "Life span"],
      rows: [   // [emoji, label, text, years]
        ["🐺", "One hyena living in a group", "12 years", 12],
        ["🐺", "One hyena living alone", "1 year", 1],
        ["🐜", "One black garden ant living in a group", "15 years", 15],
        ["🐜", "One black garden ant living alone", "2 weeks", 2 / 52]
      ]
    }
  };

  /* ---------- content validator: returns a list of problems ---------- */
  function validate(c) {
    var bad = [];
    function no(m) { bad.push(m); }
    function text(v) { return typeof v === "string" && v.trim().length > 0; }
    function question(q, tag, minBad) {
      if (!text(q.q) || !text(q.hint)) no(tag + ": needs q and hint");
      if (!Array.isArray(q.good) || q.good.length < 1 || q.good.length > 2) no(tag + ": needs 1 or 2 right answers");
      if (!Array.isArray(q.bad) || q.bad.length < minBad) no(tag + ": needs " + minBad + "+ wrong answers");
      var opts = (q.good || []).concat(q.bad || []), low = opts.map(function (o) { return String(o).trim().toLowerCase(); });
      if (!opts.every(text)) no(tag + ": empty answer");
      if (low.some(function (o, i) { return low.indexOf(o) !== i; })) no(tag + ": the same answer appears twice");
      [q.q].concat(q.alts || []).forEach(function (t) {
        if (!text(t)) no(tag + ": empty wording");
        if (/\btwo\b/i.test(t) && /choose|pick|which/i.test(t) && (q.good || []).length !== 2) no(tag + ": asks for TWO but has " + q.good.length);
        if ((q.good || []).length === 2 && !/\bTWO\b/.test(t)) no(tag + ": has two answers, so every wording must say TWO: " + t);
      });
      if (q.vis && !VISUALS[q.vis]) no(tag + ": unknown picture " + q.vis);
      if (q.vis && !text(q.say)) no(tag + ": a picture needs say text");
    }
    if (!text(c.unit)) no("unit name missing");
    c.cards.forEach(function (x, i) { if (x.length !== 4 || !x.every(text)) no("card " + (i + 1)); });
    c.vocab.forEach(function (x, i) { if (x.length !== 2 || !x.every(text)) no("vocab " + (i + 1)); });
    if (c.vocab.length < RULES.MATCH_PAIRS) no("vocab needs " + RULES.MATCH_PAIRS + " words");
    var ids = {};
    QUIZ_SETS.forEach(function (s) {
      if (!c[s] || !c[s].length) return no(s + ": no questions");
      c[s].forEach(function (q, i) {
        var tag = s + " " + (i + 1), id = idOf(s, q.q);
        question(q, tag, s === "tf" ? 1 : 2);          // true/false has one wrong answer by nature
        if (s === "blank" && q.q.indexOf("____") < 0) no(tag + ": no blank");
        if (ids[id]) no(tag + ": same question twice"); ids[id] = 1;
      });
    });
    c.arguments.forEach(function (a) {
      if (a.steps.map(function (s) { return s.label; }).join() !== "CLAIM,EVIDENCE,REASONING") no("argument " + a.title + ": needs claim, evidence, reasoning");
      a.steps.forEach(function (s) { question(s, "argument " + a.title + " " + s.label, 1); });   // Unit 3 reasoning steps have 1
    });
    c.lifecycles.forEach(function (l) {
      if (!text(l.name) || l.stages.length < 3 || !l.stages.every(function (s) { return s.length === 2 && s.every(text); })) no("life cycle " + l.name);
      if (!l.stages.some(function (s) { return /reproduction/i.test(s[1]); })) no("life cycle " + l.name + ": no reproduction stage");
    });
    Object.keys(c.sorters).forEach(function (k) {
      var s = c.sorters[k];
      s.items.forEach(function (it) { if (!text(it[0]) || !(it[1] >= 0 && it[1] < s.bins.length)) no("sorter " + k + ": " + it[0]); });
      s.bins.forEach(function (b, i) { if (!s.items.some(function (it) { return it[1] === i; })) no("sorter " + k + ": nothing goes in " + b); });
    });
    c.talk.forEach(function (t) { if (!text(t.q) || !text(t.sample) || !t.ideas.length) no("talk: " + t.q); });
    if (c.jokes.length < 5) no("needs 5+ jokes");
    c.jokes.forEach(function (j) { if (j.length !== 2 || !j.every(text)) no("joke: " + j[0]); });
    return bad;
  }

  // spoken text: no emoji, blanks said as "blank"
  function speakable(t) {
    return String(t).replace(/_{2,}/g, " blank ")
      .replace(/[\u{1F000}-\u{1FAFF}\u{2190}-\u{21FF}\u{2300}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}]/gu, "")
      .replace(/\bvs\b\.?/g, "versus").replace(/…/g, ".").replace(/\s+([.,!?])/g, "$1").replace(/\s+/g, " ").trim();
  }

  var api = { RULES: RULES, QUIZ_SETS: QUIZ_SETS, QUIZ_OF: QUIZ_OF, BADGES: BADGES, VISUALS: VISUALS, shuffle: shuffle, scramble: scramble, idOf: idOf,
    listSet: listSet, allQuestions: allQuestions, round: round, ask: ask, tap: tap, add: add, right: right, roundTitle: roundTitle, activities: activities,
    newUnitState: newUnitState, newBadges: newBadges, finish: finish, validate: validate, speakable: speakable };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else { root.LifeLogic = api; root.LCL_BADGES = BADGES; }   // LCL_BADGES: js/kidbar.js reads it for the 🎒 pocket
})(typeof window !== "undefined" ? window : this);
