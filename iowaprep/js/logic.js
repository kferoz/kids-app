/* ============================================================
   Scout's Test Trek: logic (no DOM, so node test/iowaprep.js
   can check it). Mastery, spaced review and quest picking.
   ------------------------------------------------------------
   A skill record (one per skill id, in ip_v1.skills):
     { n: answers, h: last 10 scores (1 / .5 / 0), box: 1–5,
       due: day number, last: ms, hints: n, lucky: n, quests: n,
       seen: {itemId: last score} }
   Scores per answer:
     1    right on the first try, no hint
     0.5  right after a hint, or on the second try
     0    wrong twice (the answer is shown)
   Levels (never shown as numbers to the child):
     new · beginning · developing · proficient · mastered
   A quest moves the Leitner box: ≥80% up, <50% back to 1.
   "mastered" = proficient AND box ≥ 4, i.e. it held up on
   later review days, not only on one good afternoon.
   ============================================================ */
(function (root) {
  "use strict";

  var LEVELS = [
    { id: "new",        name: "Not started", leaf: "🌰", color: "#ced4da" },
    { id: "beginning",  name: "Beginning",   leaf: "🌱", color: "#ffa94d" },
    { id: "developing", name: "Developing",  leaf: "🌿", color: "#ffd43b" },
    { id: "proficient", name: "Proficient",  leaf: "🌳", color: "#69db7c" },
    { id: "mastered",   name: "Mastered",    leaf: "⭐", color: "#4dabf7" }
  ];
  var GAP = [0, 1, 2, 4, 7, 14];          // days until the next review, by box
  var DAY = 86400000;

  function today(now) { var d = new Date(now == null ? Date.now() : now); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / DAY); }
  function blank() { return { n: 0, h: [], box: 1, due: 0, last: 0, hints: 0, lucky: 0, quests: 0, seen: {} }; }
  function rec(skills, id) { if (!skills[id]) skills[id] = blank(); var r = skills[id]; if (!r.seen) r.seen = {}; if (!r.h) r.h = []; return r; }

  // score for one answer: tries = wrong picks before this one
  function scoreAnswer(tries, hinted, right) { return !right ? 0 : tries === 0 && !hinted ? 1 : 0.5; }

  // recency-weighted average of the last scores: newest counts most
  function avg(h) {
    if (!h || !h.length) return 0;
    var sw = 0, s = 0;
    h.forEach(function (v, i) { var w = i + 1; sw += w; s += w * v; });
    return s / sw;
  }

  function level(r) {
    if (!r || !r.n) return "new";
    var a = avg(r.h);
    if (r.n < 3) return a >= 0.5 ? "developing" : "beginning";
    if (a < 0.5) return "beginning";
    if (a < 0.75 || r.n < 5) return "developing";
    return r.box >= 4 ? "mastered" : "proficient";
  }
  function levelInfo(id) { for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].id === id) return LEVELS[i]; return LEVELS[0]; }
  function levelRank(id) { for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].id === id) return i; return 0; }

  // record one answer
  function answer(skills, skillId, itemId, tries, hinted, right, now) {
    var r = rec(skills, skillId), s = scoreAnswer(tries, hinted, right);
    r.n++; r.h.push(s); if (r.h.length > 10) r.h.shift();
    if (hinted) r.hints++;
    r.seen[itemId] = s; r.last = now || Date.now();
    return s;
  }

  // a quest ended: move the Leitner box, plan the next review
  // feel: "easy" | "ok" | "tricky" (the confidence faces)
  function endQuest(skills, skillId, scores, feel, now) {
    var r = rec(skills, skillId), tot = scores.reduce(function (a, b) { return a + b; }, 0), pct = scores.length ? tot / scores.length : 0;
    r.quests++;
    if (pct >= 0.8) r.box = Math.min(5, r.box + 1);
    else if (pct < 0.5) r.box = 1;
    // right on the first try but it felt tricky: maybe a lucky guess, review sooner
    if (feel === "tricky" && pct >= 0.8) { r.lucky++; r.box = Math.max(1, r.box - 1); }
    r.due = today(now) + GAP[r.box];
    return { pct: pct, box: r.box, level: level(r) };
  }

  function isDue(r, now) { return !!(r && r.n && r.due <= today(now)); }

  // pick the questions for a quest: unseen first, then missed, then the rest;
  // easy → medium → hard so the quest warms up
  function pickItems(items, r, n, rnd) {
    rnd = rnd || Math.random;
    var seen = (r && r.seen) || {};
    function key(it) {
      var s = seen[it.id];
      var pri = s == null ? 0 : s < 1 ? 1 : 2;      // unseen, missed, known
      return pri * 10 + rnd();
    }
    var picked = items.slice().sort(function (a, b) { return key(a) - key(b); }).slice(0, n);
    var D = { e: 0, m: 1, h: 2 };
    // passage items stay together, in the passage's own order
    return picked.sort(function (a, b) {
      if (a.p && a.p === b.p) return items.indexOf(a) - items.indexOf(b);
      return (D[a.d] || 0) - (D[b.d] || 0) || (a.p || "").localeCompare(b.p || "");
    });
  }

  // Today's Quest: a due review first, then the weakest started skill,
  // then the next skill nobody has tried. Never the same camp twice in a row
  // when another choice exists.
  function todaysQuest(subtests, skills, opts) {
    opts = opts || {};
    var off = opts.off || [], lastSub = opts.lastSub, now = opts.now;
    var cands = [];
    subtests.forEach(function (S) {
      if (off.indexOf(S.id) >= 0 || !S.ready || S.tour) return;
      S.skills.forEach(function (k, order) {
        var r = skills[k.id], lv = level(r);
        var pri = isDue(r, now) ? 0 : (r && r.n && levelRank(lv) < 3) ? 1 : !r || !r.n ? 2 : 3;
        cands.push({ sub: S.id, skill: k.id, pri: pri, rank: levelRank(lv), order: order });
      });
    });
    if (!cands.length) return null;
    cands.sort(function (a, b) { return a.pri - b.pri || a.rank - b.rank || a.order - b.order; });
    var best = cands[0];
    if (best.sub === lastSub) {
      var other = cands.filter(function (c) { return c.sub !== lastSub && c.pri === best.pri; })[0];
      if (other) best = other;
    }
    return best;
  }

  // a camp's leaf: the average level of its skills (not started counts as 0),
  // at least 🌱 once any skill has started
  function campLevel(S, skills) {
    if (!S.skills.length) return "new";
    var started = S.skills.filter(function (k) { return skills[k.id] && skills[k.id].n; });
    if (!started.length) return "new";
    var sum = S.skills.reduce(function (a, k) { return a + levelRank(level(skills[k.id])); }, 0);
    return LEVELS[Math.max(1, Math.floor(sum / S.skills.length))].id;
  }

  // for grown-ups: plain numbers per skill
  function report(r) {
    if (!r || !r.n) return { level: "new", n: 0, acc: 0, hint: 0, lucky: 0 };
    var right = r.h.filter(function (v) { return v === 1; }).length;
    return { level: level(r), n: r.n, acc: Math.round(100 * right / r.h.length), hint: Math.round(100 * r.hints / r.n), lucky: r.lucky || 0, due: r.due, box: r.box };
  }

  var api = { LEVELS: LEVELS, GAP: GAP, today: today, blank: blank, rec: rec, scoreAnswer: scoreAnswer, avg: avg, level: level,
    levelInfo: levelInfo, levelRank: levelRank, answer: answer, endQuest: endQuest, isDue: isDue, pickItems: pickItems,
    todaysQuest: todaysQuest, campLevel: campLevel, report: report };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.IPLogic = api;
})(typeof window !== "undefined" ? window : this);
