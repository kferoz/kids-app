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
    var off = opts.off || [], lastSub = opts.lastSub, now = opts.now, focus = opts.focus || [];
    var cands = [];
    subtests.forEach(function (S) {
      if (off.indexOf(S.id) >= 0 || !S.ready || S.tour) return;
      S.skills.forEach(function (k, order) {
        var r = skills[k.id], lv = level(r);
        var pri = isDue(r, now) ? 0 : (r && r.n && levelRank(lv) < 3) ? 1 : !r || !r.n ? 2 : 3;
        // this week's focus camps win ties (a due review still comes first)
        cands.push({ sub: S.id, skill: k.id, pri: pri, rank: levelRank(lv), order: order, foc: pri > 0 && focus.indexOf(S.id) < 0 ? 1 : 0 });
      });
    });
    if (!cands.length) return null;
    cands.sort(function (a, b) { return (a.pri === 0 || b.pri === 0 ? a.pri - b.pri : a.foc - b.foc || a.pri - b.pri) || a.rank - b.rank || a.order - b.order; });
    var best = cands[0];
    if (best.sub === lastSub) {
      var other = cands.filter(function (c) { return c.sub !== lastSub && c.pri === best.pri && c.foc === best.foc; })[0];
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

  /* ---------- Starting Check (diagnostic) ----------
     3 questions per camp. The first is medium; a right answer steps
     up to hard, a miss steps down to easy; the third follows both. */
  function diagNextDiff(rights) {
    if (!rights.length) return "m";
    if (rights.length === 1) return rights[0] ? "h" : "e";
    var r = rights.slice(-2);      // longer checks (KG Math: 6) follow the last two answers
    return r[0] && r[1] ? "h" : !r[0] && !r[1] ? "e" : "m";
  }
  // rights + the difficulty of each → a band for the camp
  var BANDS = [
    { id: "start", name: "Just starting", leaf: "🌱" },
    { id: "grow", name: "Growing", leaf: "🌿" },
    { id: "strong", name: "Strong", leaf: "🌳" }
  ];
  function diagBand(right, n) { var r = n ? right / n : 0; return r >= 0.99 ? BANDS[2] : r >= 0.6 ? BANDS[1] : BANDS[0]; }

  /* ---------- the study plan ----------
     need(camp): lower = needs more practice. */
  //   played (a quest finished): the camp's leaf, 1 🌱 … 4 ⭐
  //   only a Starting Check: 0 (none right) … 3 (all right)
  //   nothing yet: 1.5, between a weak and a strong check
  function campNeed(S, skills, diag) {
    var played = S.skills.some(function (k) { return skills[k.id] && skills[k.id].quests; }), d = diag && diag[S.id];
    if (played) return levelRank(campLevel(S, skills));
    if (d) return 3 * d.right / Math.max(1, d.n);
    return 1.5;
  }
  // Monday-based week number for a day number
  function weekOf(day) { return Math.floor((day + 3) / 7); }      // day 0 (1970-01-01) was a Thursday
  // { stage, daysLeft, weeksLeft, focus: [subId, subId], goal, weeks: [{ week, from, stage, focus }] }
  //   stage: nodate | learn | practice (last 4 weeks) | rest (last 3 days) | after
  function weekPlan(subtests, skills, opts) {
    opts = opts || {};
    var now = today(opts.now), off = opts.off || [], diag = opts.diag || {};
    var camps = subtests.filter(function (S) { return !S.tour && S.ready && off.indexOf(S.id) < 0; });
    var order = camps.map(function (S, i) { return { id: S.id, need: campNeed(S, skills, diag), i: i }; })
      .sort(function (a, b) { return a.need - b.need || a.i - b.i; }).map(function (x) { return x.id; });
    var testDay = opts.date ? today(Date.parse(opts.date + "T12:00:00")) : null;
    var daysLeft = testDay == null ? null : testDay - now;
    function stageFor(d) { return d == null ? "nodate" : d < 0 ? "after" : d <= 3 ? "rest" : d <= 28 ? "practice" : "learn"; }
    function focusFor(w) {
      if (!order.length) return [];
      if (order.length === 1) return [order[0]];
      var a = (2 * w) % order.length, b = (2 * w + 1) % order.length;
      return [order[a], order[b]];
    }
    var stage = stageFor(daysLeft);
    var plan = { stage: stage, daysLeft: daysLeft, weeksLeft: daysLeft == null ? null : Math.max(0, Math.ceil(daysLeft / 7)),
      focus: stage === "rest" || stage === "after" ? [] : focusFor(0), goal: stage === "rest" ? 2 : stage === "practice" ? 4 : 5, order: order, weeks: [] };
    if (daysLeft != null && daysLeft >= 0) {
      var thisMon = now - ((now + 3) % 7);      // Monday of this week
      for (var w = 0; thisMon + 7 * w <= testDay && w < 30; w++) {
        var from = thisMon + 7 * w, st = stageFor(Math.max(0, testDay - Math.max(from, now)));
        plan.weeks.push({ week: w, from: from, stage: st, focus: st === "rest" ? [] : focusFor(w) });
      }
    }
    return plan;
  }
  // quests finished this week (Monday start), from ip_v1.hist
  function questsThisWeek(hist, now) {
    var wk = weekOf(today(now));
    return (hist || []).filter(function (h) { return h.sub !== "tour" && h.k !== "diag" && weekOf(today(h.t)) === wk; }).length;
  }

  /* ---------- practice tests ----------
     testItems: a section from one camp's questions. Stories stay whole
     (whole passages until there are about n questions); otherwise the
     skills take turns and difficulty is mixed about 3 easy : 4 medium :
     3 hard, unseen questions first. The section runs easy → hard, like
     the real test. seen = {itemId: true} across all skills. */
  function testItems(pool, n, rnd, seen) {
    rnd = rnd || Math.random; seen = seen || {};
    var D = { e: 0, m: 1, h: 2 };
    var fresh = function (it) { return seen[it.id] ? 1 : 0; };
    if (pool.some(function (it) { return it.p; })) {
      var groups = {};
      pool.forEach(function (it) { if (it.p) (groups[it.p] = groups[it.p] || []).push(it); });
      var ps = Object.keys(groups).map(function (p) { return { p: p, f: groups[p].filter(fresh).length / groups[p].length + rnd() * 0.5 }; })
        .sort(function (a, b) { return a.f - b.f; });
      var out = [];
      for (var i = 0; i < ps.length && out.length < n - 2; i++) out = out.concat(groups[ps[i].p]);
      return out;
    }
    // greedy: each pick scores unseen (+3), a difficulty the mix still needs (+2),
    // and a skill picked fewer times so far (−1 per earlier pick); random breaks ties
    var want = { e: Math.round(n * 0.3), h: Math.round(n * 0.3) }; want.m = n - want.e - want.h;
    var left = pool.slice(), picked = [], perSkill = {};
    while (picked.length < n && left.length) {
      var best = -1, bestScore = -1e9;
      for (var j = 0; j < left.length; j++) {
        var it = left[j], sc = (seen[it.id] ? 0 : 3) + (want[it.d] > 0 ? 2 : 0) - (perSkill[it.skill] || 0) + rnd() * 0.5;
        if (sc > bestScore) { bestScore = sc; best = j; }
      }
      var got = left.splice(best, 1)[0];
      picked.push(got); want[got.d]--; perSkill[got.skill] = (perSkill[got.skill] || 0) + 1;
    }
    return picked.sort(function (a, b) { return D[a.d] - D[b.d]; });
  }
  // answers[i] = chosen option index (in the prepared order) or null
  function testScore(items, answers) {
    var right = 0, bySkill = {};
    items.forEach(function (q, i) {
      var ok = answers[i] === q.good, k = q.it.skill;
      bySkill[k] = bySkill[k] || { right: 0, n: 0 }; bySkill[k].n++;
      if (ok) { right++; bySkill[k].right++; }
    });
    return { right: right, n: items.length, pct: items.length ? Math.round(100 * right / items.length) : 0, bySkill: bySkill, blank: answers.filter(function (a) { return a == null; }).length };
  }
  // the gentle pace bar: 0 → 1 over the suggested time, with a calm word
  function pace(elapsedMs, n) {
    var r = elapsedMs / (n * 60000);
    return { r: Math.min(1, r), word: r < 0.5 ? "🐢 Plenty of time" : r < 0.85 ? "⏳ About halfway there" : r < 1 ? "🙂 Almost at the suggested time" : "🌼 Past the suggested time. Finish calmly!" };
  }

  // for grown-ups: plain numbers per skill
  function report(r) {
    if (!r || !r.n) return { level: "new", n: 0, acc: 0, hint: 0, lucky: 0 };
    var right = r.h.filter(function (v) { return v === 1; }).length;
    return { level: level(r), n: r.n, acc: Math.round(100 * right / r.h.length), hint: Math.round(100 * r.hints / r.n), lucky: r.lucky || 0, due: r.due, box: r.box };
  }

  var api = { LEVELS: LEVELS, GAP: GAP, today: today, blank: blank, rec: rec, scoreAnswer: scoreAnswer, avg: avg, level: level,
    levelInfo: levelInfo, levelRank: levelRank, answer: answer, endQuest: endQuest, isDue: isDue, pickItems: pickItems,
    todaysQuest: todaysQuest, campLevel: campLevel, report: report,
    diagNextDiff: diagNextDiff, diagBand: diagBand, BANDS: BANDS, campNeed: campNeed, weekOf: weekOf, weekPlan: weekPlan, questsThisWeek: questsThisWeek,
    testItems: testItems, testScore: testScore, pace: pace };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.IPLogic = api;
})(typeof window !== "undefined" ? window : this);
