/* ============================================================
   Scout's Test Trek: grown-up report (Phase 7), no DOM.
   ------------------------------------------------------------
   IPReport.build(v, opts) → everything the Admin 🧭 Iowa tab and
   the printable report show, from one learner's ip_v1:
     camps     [{ id, name, emoji, level, skills: [{ id, name, level,
                 leaf, color, n, acc, hint, lucky }] }]   (heatmap)
     answers, hintPct, firstTryPct
     conf      { easy|ok|tricky: { n, acc } }  how quests felt vs how
               they went (accuracy = first-try right / questions)
     flags     [{ kind: "over"|"under", text }]
     next      the 3 things to do at home: weakest started skills,
               then due reviews, then untried skills in the neediest
               camps; each with Scout's trick and a Hub app to use
     tests, diag, plan (from IPLogic.weekPlan)
   Needs IP (data.js) and IPLogic (logic.js).
   ============================================================ */
(function (root) {
  "use strict";
  var IP = root.IP || require("./data.js"), LG = root.IPLogic || require("./logic.js");

  function obj(v) { return v && typeof v === "object" && !Array.isArray(v) ? v : {}; }
  function arr(v) { return Array.isArray(v) ? v : []; }

  function build(v, opts) {
    v = obj(v); opts = opts || {};
    var skills = obj(v.skills), hist = arr(v.hist), off = arr(opts.off), now = opts.now;
    // track "kg" = Scout's Test Trek Jr. (needs kg-data.js loaded)
    var SRC = opts.track === "kg" ? (IP.kg || require("./kg-data.js")) : IP;
    var subs = SRC.subtests.filter(function (s) { return !s.tour && off.indexOf(s.id) < 0; });
    // a camp is "ready" when it has questions; without the item files, assume all are
    subs.forEach(function (s) { if (s.ready == null) s.ready = true; });
    var answers = 0, hints = 0, firsts = 0, seenAns = 0;
    var camps = subs.map(function (s) {
      return { id: s.id, name: s.name, emoji: s.emoji, level: LG.campLevel(s, skills), skills: s.skills.map(function (k) {
        var r = skills[k.id], rep = LG.report(r), L = LG.levelInfo(rep.level);
        if (r && r.n) { answers += r.n; hints += r.hints || 0; firsts += arr(r.h).filter(function (x) { return x === 1; }).length; seenAns += arr(r.h).length; }
        return { id: k.id, name: k.name, level: rep.level, leaf: L.leaf, color: L.color, n: rep.n, acc: rep.acc, hint: rep.hint, lucky: rep.lucky, due: LG.isDue(r, now) };
      }) };
    });
    // confidence vs accuracy, from finished quests
    var conf = { easy: { n: 0, acc: 0 }, ok: { n: 0, acc: 0 }, tricky: { n: 0, acc: 0 } }, flags = [];
    hist.forEach(function (h) {
      var c = conf[h.feel]; if (!c || !h.n) return;
      var a = h.first / h.n; c.acc = (c.acc * c.n + a) / (c.n + 1); c.n++;
    });
    Object.keys(conf).forEach(function (k) { conf[k].acc = Math.round(conf[k].acc * 100); });
    if (conf.easy.n >= 2 && conf.easy.acc < 60) flags.push({ kind: "over", text: "Quests that felt \"easy\" averaged only " + conf.easy.acc + "% first-try right. A quick look back at the mistakes after each quest can help." });
    if (conf.tricky.n >= 2 && conf.tricky.acc >= 80) flags.push({ kind: "under", text: "Quests that felt \"tricky\" still averaged " + conf.tricky.acc + "% first-try right. Your child may know more than they feel. Say so!" });
    var lucky = 0; camps.forEach(function (c) { c.skills.forEach(function (k) { lucky += k.lucky || 0; }); });
    if (lucky >= 3) flags.push({ kind: "under", text: lucky + " quests went well but felt tricky (possible lucky guesses). Those skills come back for review sooner." });
    var hintPct = answers ? Math.round(100 * hints / answers) : 0;
    if (answers >= 20 && hintPct >= 30) flags.push({ kind: "over", text: "Hints were used on " + hintPct + "% of answers. Try one quest where your child reads every choice first, before any hint." });

    // the next 3 things to do at home
    var plan = LG.weekPlan(subs, skills, { off: off, diag: obj(obj(v.diag).subs), date: opts.date, now: now });
    var flat = [];
    subs.forEach(function (s) { s.skills.forEach(function (k, i) { flat.push({ s: s, k: k, r: skills[k.id], i: i }); }); });
    var weak = flat.filter(function (x) { return x.r && x.r.n && LG.levelRank(LG.level(x.r)) <= 2; })
      .sort(function (a, b) { return LG.levelRank(LG.level(a.r)) - LG.levelRank(LG.level(b.r)) || LG.avg(a.r.h) - LG.avg(b.r.h); });
    var due = flat.filter(function (x) { return LG.isDue(x.r, now) && weak.indexOf(x) < 0; });
    var fresh = [];
    plan.order.forEach(function (id) { flat.forEach(function (x) { if (x.s.id === id && (!x.r || !x.r.n)) fresh.push(x); }); });
    var picks = [], seenCamp = {};
    // at most 2 from one camp, so home practice stays varied
    weak.concat(due, fresh).forEach(function (x) {
      if (picks.length >= 3 || picks.indexOf(x) >= 0 || (seenCamp[x.s.id] || 0) >= 2) return;
      seenCamp[x.s.id] = (seenCamp[x.s.id] || 0) + 1; picks.push(x);
    });
    var next = picks.map(function (x) {
      var lv = LG.level(x.r), why = !x.r || !x.r.n ? "Not tried yet" : LG.isDue(x.r, now) && LG.levelRank(lv) > 2 ? "Due for a review" : LG.levelInfo(lv).leaf + " " + LG.levelInfo(lv).name;
      var t = x.k.trick;
      return { skill: x.k.id, name: x.k.name, camp: x.s.name, emoji: x.s.emoji, why: why,
        tip: t ? t.t + ": " + t.l[0] : "", example: t ? String(t.ex).replace(/<[^>]+>/g, "") : "", link: arr(x.s.links)[0] || null };
    });
    var tests = obj(v.tests), full = obj(tests.full), sec = obj(full.sec);
    return { camps: camps, answers: answers, hintPct: hintPct, firstTryPct: seenAns ? Math.round(100 * firsts / seenAns) : 0,
      quests: +v.quests || 0, conf: conf, flags: flags, next: next, plan: plan,
      diag: obj(obj(v.diag).subs), tests: { mini: obj(tests.mini), sections: Object.keys(sec).length, best: full.best }, stickers: arr(v.stickers).length };
  }
  var api = { build: build };
  root.IPReport = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : this);
