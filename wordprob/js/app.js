/* ============================================================
   Ozzy's Story Problem Theater: app (Starter → Grade 3 word problems)
   ------------------------------------------------------------
   Content comes from js/data.js (window.WP, see PROMPTS.md "Build
   contract"). This file is the shell, the Story Theater engine and
   the fun layer.

   Lesson = 1 📚 Learn → 2 🛶 Practice → 3 🎯 Quiz → 4 🎉 Party
     Learn     Ozzy's teach lines (read aloud), clue-word chips, the
               caution, then one worked example on the Story Theater
               with its explain lines.
     Practice  3 problems with Ozzy's 4 steps:
               📖 Read it → 🎬 Picture it → 🔧 Pick the tool → ✅ Solve.
               Wrong tool → hint + replay. Wrong answer → hint, try
               again; the third miss shows the explain lines.
     Quiz      L.quizCount problems, scene + bar model still shown,
               no tool step, first try counts (2 tries, then explain).
     Party     stars, confetti, sticker, the lesson joke into the Joke
               Box, a compliment.
   w15 (master) skips Learn/Practice: 10 problems, 8 first-try → the
   'master' trophy, which js/dollars.js turns into the $1 challenge.
   Band trophies starter/grade1/grade2/grade3 when a band is all done.

   Story Theater: one builder per scene.kind (join, separate, partwhole,
   compare, groups, array, share, measure, twostep). Default CSS is the
   FINAL picture and the keyframes animate from the start state, so
   prefers-reduced-motion just shows the finished picture. Any single
   collection over 20 is drawn as base-ten blocks.

   Storage (per learner via profile-store):
     wp_points, wp_lessons {id: {done, stars, best, last}}, wp_stickers,
     wp_trophies, wp_jokes, wp_stats {answered, first, streak, bestStreak},
     wp_mute, wp_unlock (grown-up "unlock all", needs the parent PIN)
   ============================================================ */
(function () {
  "use strict";

  var WP = window.WP || {};
  var LES = Array.isArray(WP.lessons) ? WP.lessons : [];
  var K = { pts: "wp_points", les: "wp_lessons", stk: "wp_stickers", tro: "wp_trophies", jokes: "wp_jokes", stats: "wp_stats", mute: "wp_mute", unlock: "wp_unlock" };
  var $ = function (id) { return document.getElementById(id); };
  var view = $("view");
  var REDUCE = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  var PRACTICE = 3;

  function get(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function pick(a) { return a && a.length ? a[Math.floor(Math.random() * a.length)] : null; }
  function obj(v) { return v && typeof v === "object" && !Array.isArray(v) ? v : {}; }
  function arr(v) { return Array.isArray(v) ? v : []; }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function num(v) { v = Math.round(+v || 0); return v < 0 ? 0 : v; }

  function kid() {
    try {
      var id = localStorage.getItem("hub_activeKid"), kids = JSON.parse(localStorage.getItem("hub_kids") || "[]");
      for (var i = 0; i < kids.length; i++) if (String(kids[i].id) === String(id)) return kids[i];
    } catch (e) {}
    return null;
  }
  var ME = kid();

  /* ---------- content helpers (tolerant of string or object shapes) ---------- */
  function textOf(x) { return x == null ? "" : typeof x === "string" ? x : x.text || x.fact || x.line || x.say || x.q || ""; }
  function jokeOf(j) {
    if (!j) return { q: "Why was the math book sad?", a: "It had too many problems!" };
    if (typeof j === "string") { var i = j.indexOf("?"); return i > 0 ? { q: j.slice(0, i + 1).trim(), a: j.slice(i + 1).trim() } : { q: j, a: "" }; }
    return { q: j.q || j.question || j.setup || "", a: j.a || j.answer || j.punchline || "" };
  }
  var DEF_COMP = ["Splash-tastic!", "Otterly amazing!", "You're a math star!", "Super thinking!", "Wow, great job!"];
  var DEF_TRY = ["Hmm, not quite. Let's picture it again!", "Good try! Let's look one more time.", "Almost! You can do it!"];
  // Many compliments name a skill ("You saw it was sharing"). Only use those when this problem
  // really used that skill; with no problem (Party) only the general ones are used.
  var COMP_RULES = [
    [/sharing|division thinking/i, function (p) { return has(p, "÷"); }],
    [/equal groups|skip counting|missing factor|× and ÷|times-table/i, function (p) { return has(p, "×") || has(p, "÷"); }],
    [/rows to compare/i, function (p) { return kindOf(p) === "compare"; }],
    [/mystery number/i, function (p) { return Array.isArray((p.bar || {}).unknown) || /n/.test(p.equation || ""); }],
    [/counted on/i, function (p) { return has(p, "+"); }],
    [/traded a ten/i, function (p) { return has(p, "-") && big(p, 10); }],
    [/two steps/i, function (p) { return arr(p.ops).length > 1; }],
    [/rounded/i, function (p) { return /round/i.test(arr(p.explain).join(" ")); }],
    [/'more' meant subtract/i, function (p) { return has(p, "-") && /more/i.test((p.story || "") + " " + (p.question || "")); }],
    [/whole from the parts/i, function (p) { return kindOf(p) === "partwhole" && (p.bar || {}).unknown === "total"; }],
    [/tens and ones/i, function (p) { return big(p, 10); }]
  ];
  function has(p, op) { return arr(p.ops).indexOf(op) >= 0 || p.op === op; }
  function kindOf(p) { return (p.scene || {}).kind; }
  function big(p, n) { return String(p.expr || "").split(/[^0-9]+/).some(function (x) { return x && +x >= n; }); }
  function compFits(c, p) {
    for (var i = 0; i < COMP_RULES.length; i++) if (COMP_RULES[i][0].test(c)) return !!p && COMP_RULES[i][1](p);
    return true;
  }
  function compliment(p) {
    var ok = arr(WP.compliments).map(textOf).filter(function (c) { return c && compFits(c, p); });
    return pick(ok) || pick(DEF_COMP);
  }
  function tryLine() { return textOf(pick(arr(WP.tryAgain))) || pick(DEF_TRY); }
  function brainBreak() { return textOf(pick(arr(WP.brainBreaks))) || "Otters hold hands when they sleep so they don't float away!"; }
  var DEF_STEPS = [{ e: "📖", n: "Read it" }, { e: "🎬", n: "Picture it" }, { e: "🔧", n: "Pick the tool" }, { e: "✅", n: "Solve & check" }];
  var STEP4 = DEF_STEPS.map(function (d, i) {
    var s = arr(WP.steps)[i];
    if (s && typeof s === "object") return { e: s.emoji || s.e || d.e, n: s.name || s.title || s.n || d.n };
    return d;
  });

  var BAND_ORDER = ["Starter", "Grade 1", "Grade 2", "Grade 3"];
  var BAND_INFO = { "Starter": ["🐣", "Starter Stream"], "Grade 1": ["🌱", "Grade 1 Rapids"], "Grade 2": ["🌊", "Grade 2 Rapids"], "Grade 3": ["🏔️", "Grade 3 Waterfall"] };
  function bandId(b) { return String(b || "").toLowerCase().replace(/[^a-z0-9]/g, ""); }
  var BANDS = BAND_ORDER.slice();
  LES.forEach(function (L) { if (BANDS.indexOf(L.band) < 0) BANDS.push(L.band); });
  BANDS = BANDS.filter(function (b) { return LES.some(function (L) { return L.band === b; }); });

  var S = {
    points: +get(K.pts, 0) || 0, lessons: obj(get(K.les, {})), stickers: arr(get(K.stk, [])), trophies: arr(get(K.tro, [])),
    jokes: arr(get(K.jokes, [])), stats: obj(get(K.stats, {})), mute: localStorage.getItem(K.mute) === "1", unlock: get(K.unlock, false) === true
  };
  ["answered", "first", "streak", "bestStreak"].forEach(function (k) { S.stats[k] = +S.stats[k] || 0; });
  function save() { put(K.pts, S.points); put(K.les, S.lessons); put(K.stk, S.stickers); put(K.tro, S.trophies); put(K.jokes, S.jokes); put(K.stats, S.stats); }
  function addPoints(n) { S.points += n; put(K.pts, S.points); hud(); }

  /* ---------------- voice & sound ---------------- */
  var speakToken = 0;
  function clean(t) {
    return String(t).replace(/\d️?⃣/g, "").replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}]/gu, "")
      .replace(/×/g, " times ").replace(/÷/g, " divided by ").replace(/−/g, " minus ").replace(/(\d)\s*-\s*(\d)/g, "$1 minus $2")
      .replace(/(\d)\s*\+\s*(\d)/g, "$1 plus $2").replace(/=\s*\?/g, "equals what").replace(/\?\s*=/g, "what equals").replace(/=/g, " equals ")
      .replace(/(\d+)¢/g, "$1 cents").replace(/_+/g, "blank");
  }
  function say(text, rate) {
    if (S.mute || !window.speechSynthesis || !window.SpeechSynthesisUtterance || !text) return Promise.resolve(true);
    var my = ++speakToken;
    try { speechSynthesis.cancel(); } catch (e) {}
    return new Promise(function (res) {
      var t = clean(text), done = false;
      function fin() { if (!done) { done = true; res(my === speakToken); } }
      try {
        var u = new SpeechSynthesisUtterance(t);
        u.lang = "en-US"; u.rate = rate || 0.95; u.pitch = 1.1;
        u.onend = fin; u.onerror = fin;
        setTimeout(fin, 1500 + t.length * 90);
        speechSynthesis.speak(u);
      } catch (e) { fin(); }
    });
  }
  // like say(), but when muted it still waits a moment so step-by-step reveals stay readable
  function sayPaced(text) { return S.mute || !window.speechSynthesis ? wait(1000).then(function () { return true; }) : say(text); }
  function hush() { speakToken++; try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {} }
  var actx = null;
  function tone(freqs, dur, type, gap, vol) {
    if (S.mute) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      freqs.forEach(function (f, i) {
        var o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + i * (gap || 0.1);
        o.type = type || "sine"; o.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.16, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + dur + 0.05);
      });
    } catch (e) {}
  }
  var sfx = {
    ding: function () { tone([880, 1320], 0.22, "triangle", 0.09); },
    tap: function () { tone([660], 0.05); },
    boop: function () { tone([340, 280], 0.16, "sine", 0.12, 0.1); },
    splash: function () { tone([500, 900, 700, 1200], 0.09, "triangle", 0.05, 0.1); },
    silly: function () { tone([600, 400, 700, 300], 0.09, "square", 0.07, 0.05); },
    curtain: function () { tone([300, 260], 0.2, "sine", 0.15, 0.08); },
    fanfare: function () { tone([523, 659, 784, 1047], 0.3, "triangle", 0.13); }
  };

  /* ---------------- Ozzy ---------------- */
  function ozzyRow(msg) {
    return '<div class="ozzy-row"><div class="ozzy" id="ozzy" aria-hidden="true"><span>🦦</span><i>🎭</i></div>' +
      '<div class="bubble" id="ozzySay" role="status" aria-live="polite">' + esc(msg || "") + "</div></div>";
  }
  // moods: splash (happy), think, laugh
  function ozzy(mood) { var b = $("ozzy"); if (!b) return; b.className = "ozzy"; void b.offsetWidth; b.className = "ozzy bop " + (mood || ""); }
  function talk(msg, mood, speak) { var b = $("ozzySay"); if (b) b.textContent = msg; ozzy(mood); return speak === false ? Promise.resolve(true) : say(msg); }

  function hud() {
    $("ptsPill").textContent = "⭐ " + S.points;
    $("stkPill").textContent = "🏅 " + S.stickers.length;
    $("jokePill").textContent = "😂 " + S.jokes.length;
    $("muteBtn").textContent = S.mute ? "🔇" : "🔊";
    var sp = $("streakPill"), st = S.stats.streak || 0;
    sp.hidden = st < 2; sp.textContent = "🔥 " + st;
    sp.classList.toggle("hot", st >= 5);
  }
  function confetti(n) {
    var box = $("confetti"), bits = ["🦦", "💦", "⭐", "✨", "🐟", "🌊", "🎉", "➕", "✖️"];
    if (REDUCE) n = Math.min(n, 8);
    for (var i = 0; i < n; i++) {
      var s = document.createElement("span"); s.textContent = pick(bits);
      s.style.left = Math.random() * 100 + "vw"; s.style.animationDelay = Math.random() * 0.6 + "s"; s.style.fontSize = 14 + Math.random() * 20 + "px";
      box.appendChild(s); setTimeout(function (x) { x.remove(); }.bind(null, s), 2900);
    }
  }
  var toastT = 0;
  function toast(msg) { var t = $("toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove("show"); }, 2600); }
  function popup(html, okText) {
    var d = document.createElement("div");
    d.className = "veil"; d.innerHTML = '<div class="pop" role="dialog">' + html + '<button class="btn go big" data-close>' + (okText || "OK!") + "</button></div>";
    document.body.appendChild(d);
    d.addEventListener("click", function (e) { if (e.target === d || e.target.hasAttribute("data-close")) { hush(); d.remove(); } });
    var b = d.querySelector("[data-close]"); if (b) b.focus();
    return d;
  }
  function setTop(title, back) { $("topTitle").textContent = title; $("backBtn").hidden = !back; }

  /* ============================================================
     PROBLEMS
     ============================================================ */
  function normOp(o) {
    o = String(o == null ? "" : o).trim();
    if (o === "-" || o === "−" || o === "–") return "-";
    if (o === "*" || o === "x" || o === "×") return "×";
    if (o === "/" || o === "÷") return "÷";
    return "+";
  }
  var OPS = [["+", "➕", "Add"], ["-", "➖", "Subtract"], ["×", "✖️", "Multiply"], ["÷", "➗", "Divide"]];
  function opName(o) { return { "+": "add", "-": "subtract", "×": "multiply", "÷": "divide" }[o]; }
  function fallbackProblem() {
    return { story: "Ozzy has 2 🐟. His friend gives him 3 more 🐟.", question: "How many fish does Ozzy have now?", answer: 5, unit: "fish",
      op: "+", ops: ["+"], expr: "2 + 3", equation: "2 + 3 = ?", hint: "Picture 2 fish, then 3 more join them.",
      explain: ["2 fish and 3 more fish.", "2 + 3 = 5.", "Ozzy has 5 fish."],
      scene: { kind: "join", item: "🐟", a: 2, b: 3, labels: ["Ozzy", "Friend"] },
      bar: { rows: [[{ v: 2, label: "Ozzy" }, { v: 3, label: "Friend" }]], total: { v: 5, label: "in all" }, unknown: "total" } };
  }
  function norm(p) {
    p.answer = num(p.answer);
    p.op = normOp(p.op || (arr(p.ops)[0]));
    p.ops = arr(p.ops).length ? p.ops.map(normOp) : [p.op];
    if (p.ops[0] !== p.op) p.ops[0] = p.op;
    p.scene = obj(p.scene); p.bar = obj(p.bar);
    p.explain = arr(p.explain).length ? p.explain : [String(p.equation || "").replace(/\?|\bn\b/, p.answer)];
    p.hint = p.hint || "Picture the story first. What is happening?";
    p.equation = p.equation || p.expr || "";
    return p;
  }
  function genProblem(L, used) {
    var p = null;
    for (var t = 0; t < 10; t++) {
      try { p = L.gen(Math.random); } catch (e) { if (window.console) console.warn("wordprob gen", L.id, e); p = null; }
      if (!p) continue;
      var key = p.story + "|" + p.question;
      if (used.indexOf(key) < 0 || t === 9) { used.push(key); break; }
    }
    return norm(p || fallbackProblem());
  }

  /* ============================================================
     STORY THEATER
     ============================================================ */
  var playTok = 0, playTimers = [];
  function clearPlay() { playTok++; playTimers.forEach(clearTimeout); playTimers = []; }
  function later(fn, s) { playTimers.push(setTimeout(fn, REDUCE ? 0 : s * 1000)); }
  function stepFor(n, total) { return Math.max(0.03, Math.min(0.14, total / Math.max(1, n))); }
  function tokenList(n, item) {
    n = num(n); var out = [], i;
    if (n > 20) {
      for (i = 0; i < Math.floor(n / 10); i++) out.push('<span class="rod" title="ten">' + new Array(11).join("<i></i>") + "</span>");
      for (i = 0; i < n % 10; i++) out.push('<span class="cube" title="one"></span>');
    } else for (i = 0; i < n; i++) out.push('<span class="em">' + esc(item || "⭐") + "</span>");
    return out;
  }
  function tk(inner, anim, dl, extra) { return '<span class="tk ' + anim + (extra ? " " + extra : "") + '" style="--dl:' + dl.toFixed(2) + 's">' + inner + "</span>"; }
  function grp(list, anim, start, step, label, cls) {
    return '<div class="grp ' + (cls || "") + '"><div class="tks">' + list.map(function (h, i) { return tk(h, anim, start + i * step); }).join("") + "</div>" +
      (label ? '<b class="glab">' + label + "</b>" : "") + "</div>";
  }
  function bag(label, dl) { return '<div class="grp mystery"><div class="tks">' + tk('<span class="bag">❓</span>', "popin", dl) + '</div><b class="glab">' + label + "</b></div>"; }
  function lab(name, n, hide) { return (name ? esc(name) + " · " : "") + (hide ? "?" : esc(n)); }
  function sign(s, dl) { return '<span class="sign" style="--dl:' + (dl || 0).toFixed(2) + 's">' + s + "</span>"; }
  function money(v, unit) { return unit === "$" ? "$" + v : v + "¢"; }
  function coins(v, unit) {
    v = num(v); var out = [], set = unit === "$" ? [20, 10, 5, 1] : [25, 10, 5, 1];
    set.forEach(function (c) { while (v >= c && out.length < 14) { out.push('<span class="coin ' + (unit === "$" ? "bill" : "c" + c) + '">' + money(c, unit) + "</span>"); v -= c; } });
    if (v > 0) out.push('<span class="coin c1">+' + money(v, unit) + "</span>");
    return out;
  }
  function lenBar(v, max, cls, label, dl, unit) {
    return '<div class="track"><div class="len ' + cls + '" style="width:' + Math.max(4, 100 * v / max).toFixed(1) + "%;--dl:" + dl.toFixed(2) + 's"><b>' + label + "</b></div>" +
      '<div class="ticks" style="--u:' + (max > 40 ? 1000 / max : 100 / max).toFixed(3) + '%"></div></div>';
  }

  // ctx = { answer, mys (bar.unknown is a part), revealed, expr, op, speed }
  function build(sc, ctx) {
    sc = obj(sc);
    var kind = sc.kind, item = sc.item || ctx.item || "⭐", L0 = arr(sc.labels)[0] || "", L1 = arr(sc.labels)[1] || "";
    var a = num(sc.a), b = num(sc.b), sp = ctx.speed || 1, h = "", d = 0, hideA = false, hideB = false;
    // the mystery number: data.js says which one (scene.hide); older data falls back to a guess
    var hide = "";
    if (!ctx.revealed) {
      if (typeof sc.hide === "string") hide = sc.hide;
      else if (ctx.mys && (kind === "join" || kind === "separate" || kind === "partwhole")) {
        if (a === ctx.answer) hide = "a";
        else if (b === ctx.answer && !(kind === "separate" && new RegExp("^\\s*\\(?\\s*" + a + "\\s*[-−]\\s*" + b + "\\s*\\)?\\s*$").test(ctx.expr || ""))) hide = "b";
      }
    }
    hideA = hide === "a"; hideB = hide === "b";
    var la, lb, sa, sb, t1;
    if (kind === "join") {
      la = tokenList(a, item); lb = tokenList(b, item); sa = stepFor(la.length, 0.7 * sp); sb = stepFor(lb.length, 1.0 * sp);
      t1 = hideA ? 0.4 : la.length * sa + 0.3 * sp;
      h = '<div class="sc row">' + (hideA ? bag(lab(L0, a, true), 0) : grp(la, "popin", 0, sa, lab(L0, a), "c0")) + sign("+", t1 - 0.1) +
        (hideB ? bag(lab(L1, b, true), t1) : grp(lb, "slidein", t1, sb, lab(L1, b), "c1")) + "</div>";
      d = t1 + (hideB ? 0.4 : lb.length * sb) + 0.6;
    } else if (kind === "separate") {
      la = tokenList(a, item); lb = tokenList(b, item); sa = stepFor(la.length, 0.8 * sp); sb = stepFor(lb.length, 0.9 * sp);
      if (hideA) {
        h = '<div class="sc row">' + bag(lab(L0 || "at first", a, true), 0) + sign("−", 0.4) + grp(lb, "leave", 0.5, sb, lab(L1 || "went away", b), "c1") + "</div>";
        d = 0.5 + lb.length * sb + 0.9;
      } else if (hideB) {
        var left = tokenList(a - b, item);
        h = '<div class="sc row">' + grp(left, "popin", 0, stepFor(left.length, 0.8 * sp), lab(L0 || "left", a - b)) + sign("−", 0.8) + bag(lab(L1 || "went away", b, true), 0.9) + "</div>";
        d = 1.6;
      } else if (a <= 20) {
        t1 = la.length * sa + 0.3 * sp;
        var cells = la.map(function (x, i) {
          return i >= a - b ? tk(x, "popin", i * sa, "leave-late").replace('style="', 'style="--fl:' + (t1 + (i - (a - b)) * 0.08).toFixed(2) + "s;") : tk(x, "popin", i * sa);
        });
        h = '<div class="sc row"><div class="grp c0"><div class="tks">' + cells.join("") + '</div><b class="glab">' + lab(L0, a) + "</b></div>" +
          '<span class="away" style="--dl:' + t1.toFixed(2) + 's">👋 ' + (L1 ? esc(L1) + " · " : "") + b + " go away</span></div>";
        d = t1 + b * 0.08 + 1.0;
      } else {
        t1 = la.length * sa + 0.3 * sp;
        h = '<div class="sc row">' + grp(la, "popin", 0, sa, lab(L0, a), "c0") + sign("−", t1 - 0.1) + grp(lb, "leave", t1, sb, lab(L1 || "go away", b), "c1") + "</div>";
        d = t1 + lb.length * sb + 0.9;
      }
    } else if (kind === "partwhole") {
      la = tokenList(a, item); lb = tokenList(b, sc.item2 || item); sa = stepFor(la.length, 0.7 * sp); sb = stepFor(lb.length, 0.7 * sp);
      t1 = (hideA ? 0.4 : la.length * sa) + 0.2;
      var t2 = t1 + (hideB ? 0.4 : lb.length * sb) + 0.2;
      var totLab = (ctx.bar && ctx.bar.total && ctx.bar.total.label) || "in all";
      h = '<div class="sc"><div class="box" style="--dl:' + t2.toFixed(2) + 's">' +
        (hideA ? bag(lab(L0, a, true), 0) : grp(la, "fromL", 0, sa, lab(L0, a), "c0")) + sign("+", t2) +
        (hideB ? bag(lab(L1, b, true), t1) : grp(lb, "fromR", t1, sb, lab(L1, b), "c1")) +
        '<span class="box-lab">📦 ' + esc(totLab) + "</span></div></div>";
      d = t2 + 0.8;
    } else if (kind === "compare") {
      var big = Math.max(a, b), small = Math.min(a, b);
      if (big <= 20) {
        var s = stepFor(big, 0.7 * sp), tl = big * s + 0.2, sl = stepFor(small, 0.8 * sp), tg = tl + small * sl + 0.2;
        var rowA = [], rowB = [], links = [], i;
        for (i = 0; i < a; i++) rowA.push(tk('<span class="em">' + esc(item) + "</span>", "popin", i * s, i >= b ? "extra" : "").replace('style="', 'style="--gl:' + tg.toFixed(2) + "s;"));
        for (i = 0; i < b; i++) rowB.push(tk('<span class="em">' + esc(sc.item2 || item) + "</span>", "popin", i * s, i >= a ? "extra" : "").replace('style="', 'style="--gl:' + tg.toFixed(2) + "s;"));
        for (i = 0; i < small; i++) links.push('<span class="lk" style="--dl:' + (tl + i * sl).toFixed(2) + 's"></span>');
        h = '<div class="sc"><div class="cmp" style="--n:' + big + '">' +
          '<b class="cmp-lab">' + lab(L0, a, hideA) + '</b><div class="cmp-row c0">' + rowA.join("") + "</div>" +
          '<div class="cmp-links">' + links.join("") + "</div>" +
          '<div class="cmp-row c1">' + rowB.join("") + '</div><b class="cmp-lab">' + lab(L1, b, hideB) + "</b>" +
          '<span class="away glowtag" style="--dl:' + tg.toFixed(2) + 's">✨ the extras glow ✨</span></div></div>';
        d = tg + 0.9;
      } else {
        var mx = big;
        h = '<div class="sc"><div class="lens">' + lenBar(a, mx, "c0", lab(L0, a, hideA), 0) + lenBar(b, mx, "c1", lab(L1, b, hideB), 0.5 * sp) +
          '<div class="track"><div class="len diff" style="margin-left:' + (100 * small / mx).toFixed(1) + "%;width:" + Math.max(3, 100 * (big - small) / mx).toFixed(1) + '%;--dl:' + (1.1 * sp).toFixed(2) + 's"><b>difference</b></div></div></div></div>';
        d = 2.0 * sp;
      }
    } else if (kind === "groups") {
      var G = Math.max(1, num(sc.groups)), P = num(sc.per), hideP = hide === "per", hideG = hide === "groups";
      var list = hideP ? ['<span class="bag sm">❓</span>'] : tokenList(P, item), st = stepFor(G * list.length, 2.2 * sp), plates = [], gpile = "";
      for (var g = 0; g < G; g++) plates.push('<div class="plate">' +
        list.map(function (x, j) { return tk(x, "drop", (g * list.length + j) * st + 0.15); }).join("") + "</div>");
      if (sc.mode === "grouping" && num(sc.a) > 0 && num(sc.a) <= 100 && !hideP) {
        var tot = num(sc.a);
        gpile = tot > 20 ? '<div class="pile big-pile" style="--dl:' + (G * list.length * st).toFixed(2) + 's">' + tokenList(tot, item).join("") + "</div>"
          : '<div class="pile">' + tokenList(tot, item).map(function (x, k) { return tk(x, "taken", k * st + 0.15); }).join("") + "</div>";
        gpile += '<b class="glab">' + tot + " in all · make groups of " + P + "</b>";
      }
      h = '<div class="sc">' + gpile + '<div class="plates">' + plates.join("") + '</div><b class="glab">' + (hideG ? "?" : G) + (G === 1 && !hideG ? " group" : " groups") + " of " + (hideP ? "?" : P) +
        (L0 && L1 ? " (" + esc(L0) + " · " + esc(L1) + ")" : "") + "</b></div>";
      d = G * list.length * st + 0.7;
    } else if (kind === "array") {
      var hideR = hide === "rows", hideC = hide === "cols";
      var Rr = Math.max(1, num(sc.rows)), C = Math.max(1, num(sc.cols)), Rd = hideR ? 1 : Rr, rs = Math.min(0.32, 2.0 * sp / Rr), cs = Math.min(0.05, 0.6 / C), cellsA = [];
      var unitSq = !sc.item || /sq|square/i.test(String(sc.unit || ""));
      for (var r = 0; r < Rd; r++) for (var c = 0; c < C; c++)
        cellsA.push(tk(unitSq ? '<span class="sq"></span>' : '<span class="em">' + esc(item) + "</span>", "popin", r * rs + c * cs));
      h = '<div class="sc"><div class="arr-wrap"><b class="arr-top">' + (hideC ? "?" : C) + " in each row →</b>" +
        '<div class="arr" style="--c:' + C + '">' + cellsA.join("") + (hideR ? '<span class="arr-more" style="grid-column:1 / -1">❓ more rows…</span>' : "") +
        '</div><b class="arr-side">↓ ' + (hideR ? "?" : Rr) + " rows</b></div></div>";
      d = Rd * rs + C * cs + 0.6;
    } else if (kind === "share") {
      var A = num(sc.a), N = Math.max(1, num(sc.groups)), stp = stepFor(A, 2.3 * sp), pile, plts = [];
      if (A > 20) pile = '<div class="pile big-pile" style="--dl:' + (A * stp).toFixed(2) + 's">' + tokenList(A, item).join("") + "</div>";
      else pile = '<div class="pile">' + tokenList(A, item).map(function (x, k) { return tk(x, "taken", k * stp); }).join("") + "</div>";
      for (var q = 0; q < N; q++) {
        var mine = [];
        for (var k2 = q; k2 < A; k2 += N) mine.push(tk('<span class="em">' + esc(item) + "</span>", "deal", k2 * stp));
        plts.push('<div class="plate">' + mine.join("") + "</div>");
      }
      h = '<div class="sc">' + pile + '<b class="glab">' + A + " shared into " + N + (N === 1 ? " group" : " groups") + '</b><div class="plates">' + plts.join("") + "</div></div>";
      d = A * stp + 0.7;
    } else if (kind === "measure") {
      var unit = sc.unit || "", op = sc.mode === "add" ? "+" : sc.mode === "sub" || sc.mode === "compare" ? "-" : ctx.op;
      if (unit === "¢" || unit === "$") {
        la = coins(a, unit); lb = coins(b, unit); sa = stepFor(la.length, 0.7 * sp); sb = stepFor(lb.length, 0.7 * sp); t1 = la.length * sa + 0.3;
        h = '<div class="sc row">' + grp(la, "popin", 0, sa, lab(L0, money(a, unit), hideA), "c0") + sign(op === "-" ? "−" : "+", t1 - 0.1) +
          grp(lb, op === "-" ? "leave" : "slidein", t1, sb, lab(L1, money(b, unit), hideB), "c1") + "</div>";
        d = t1 + lb.length * sb + 0.9;
      } else {
        var u = unit ? " " + esc(unit) : "", hA = hideA, hB = hideB;
        if (op === "+") {
          var m = Math.max(1, a + b);
          h = '<div class="sc"><div class="lens"><div class="track"><div class="len c0" style="width:' + (100 * a / m).toFixed(1) + '%;--dl:0s"><b>' + lab(L0, hA ? "?" : a + u) + "</b></div>" +
            '<div class="len c1" style="width:' + (100 * b / m).toFixed(1) + "%;--dl:" + (0.9 * sp).toFixed(2) + 's"><b>' + lab(L1, hB ? "?" : b + u) + "</b></div>" +
            '<div class="ticks" style="--u:' + (m > 40 ? 1000 / m : 100 / m).toFixed(3) + '%"></div></div></div><b class="glab">📏 ' + (unit ? "measured in " + esc(unit) : "lengths") + "</b></div>";
        } else {
          var m2 = Math.max(1, a, b);
          h = '<div class="sc"><div class="lens">' + lenBar(a, m2, "c0", lab(L0, hA ? "?" : a + u), 0) + lenBar(b, m2, "c1", lab(L1, hB ? "?" : b + u), 0.8 * sp) +
            '</div><b class="glab">📏 ' + (unit ? "measured in " + esc(unit) : "lengths") + "</b></div>";
        }
        d = 1.9 * sp;
      }
    } else {
      la = tokenList(a || ctx.answer, item);
      h = '<div class="sc row">' + grp(la, "popin", 0, stepFor(la.length, 1), "") + "</div>";
      d = 1.2;
    }
    // keep every play short (≈3 s, ≈1.9 s per act): squeeze all the delays if needed
    var cap = sp < 1 ? 1.9 : 3.0;
    if (d > cap) {
      var f = (cap - 0.5) / Math.max(0.1, d - 0.5);
      h = h.replace(/--(dl|fl|gl):(-?[\d.]+)s/g, function (m, k, v) { return "--" + k + ":" + (+v * f).toFixed(2) + "s"; });
      d = cap;
    }
    var n = (h.match(/class="tk /g) || []).length;
    return { h: '<div class="scene ' + (n > 40 ? "sm" : n > 16 ? "mid" : "lg") + '">' + h + "</div>", d: REDUCE ? 0 : d };
  }

  // Plays problem p on #stage. Returns the duration (seconds).
  function playScene(p, revealed, stageId) {
    var st = $(stageId || "stage"); if (!st) return 0;
    clearPlay();
    var my = playTok, sc = p.scene || {};
    var ctx = { answer: p.answer, mys: Array.isArray(p.bar && p.bar.unknown), revealed: !!revealed, expr: p.expr, op: p.op, bar: p.bar, item: sc.item };
    if (sc.kind === "twostep" && arr(sc.acts).length) {
      var acts = sc.acts.slice(0, 2), ops = p.ops || [p.op];
      var b1 = build(acts[0], { answer: -1, op: ops[0], speed: 0.5, item: sc.item, bar: {} });
      var b2 = acts[1] ? build(acts[1], { answer: -1, op: ops[1] || ops[0], speed: 0.5, item: sc.item, bar: {} }) : null;
      var tag = function (n) { return '<span class="act-tag">🎬 Act ' + n + "</span>"; };
      if (REDUCE || !b2) {
        st.innerHTML = '<div class="acts">' + '<div class="act-box">' + tag(1) + b1.h + "</div>" + (b2 ? '<div class="act-box">' + tag(2) + b2.h + "</div>" : "") + "</div>";
        return 0;
      }
      st.innerHTML = '<div class="act-box">' + tag(1) + b1.h + '</div><div class="curtain" id="curtain"></div>';
      later(function () { if (my !== playTok) return; var c = $("curtain"); if (c) c.classList.add("shut"); sfx.curtain(); }, b1.d + 0.3);
      later(function () {
        if (my !== playTok) return;
        st.innerHTML = '<div class="act-box">' + tag(2) + b2.h + '</div><div class="curtain shut" id="curtain"></div>';
        var c = $("curtain"); void c.offsetWidth; c.classList.remove("shut");
      }, b1.d + 0.75);
      return b1.d + 0.75 + b2.d;
    }
    var b = build(sc, ctx);
    st.innerHTML = b.h;
    return b.d;
  }

  /* ---------------- bar model + equation ---------------- */
  function barHtml(p, revealed) {
    var B = p.bar || {}, rows = arr(B.rows).filter(function (r) { return arr(r).length; });
    if (!rows.length) return "";
    var unk = B.unknown;
    function isUnk(r, i) { return Array.isArray(unk) && +unk[0] === r && +unk[1] === i; }
    function val(v, u) { return u ? (revealed ? "<mark>" + esc(v != null && v !== "" ? v : p.answer) + "</mark>" : '<span class="q">?</span>') : esc(v); }
    var sums = rows.map(function (row, r) { return row.reduce(function (s, x, i) { return s + (+x.v > 0 ? +x.v : isUnk(r, i) ? p.answer || 1 : 1); }, 0); });
    var tot = B.total && B.total.v != null ? +B.total.v : 0;
    var max = Math.max.apply(null, sums.concat([tot, 1]));
    var html = '<div class="bm" aria-label="bar model">';
    if (B.total) {
      var tu = unk === "total";
      html += '<div class="bm-total" style="width:' + (100 * Math.max(tot || sums[0], 1) / max).toFixed(1) + '%"><span class="brace"></span><span class="bm-tl">' +
        val(B.total.v, tu) + (B.total.label ? " <small>" + esc(B.total.label) + "</small>" : "") + "</span></div>";
    }
    rows.forEach(function (row, r) {
      html += '<div class="bm-row" style="width:' + (100 * Math.max(sums[r], 1) / max).toFixed(1) + '%">' + row.map(function (s, i) {
        var u = isUnk(r, i), v = +s.v > 0 ? +s.v : u ? p.answer || 1 : 1;
        return '<div class="seg c' + ((r * 2 + i) % 4) + (u ? " unk" : "") + '" style="flex:' + v + ' 1 0">' + "<b>" + val(s.v, u) + "</b>" + (s.label ? "<small>" + esc(s.label) + "</small>" : "") + "</div>";
      }).join("") + "</div>";
    });
    return html + "</div>";
  }
  function eqHtml(p, revealed) {
    var e = esc(p.equation || "");
    if (/\?/.test(e)) e = e.replace(/\?/g, revealed ? "<mark>" + p.answer + "</mark>" : '<span class="q">?</span>');
    if (/\bn\b/.test(e)) e = e.replace(/\bn\b/g, '<span class="n">n</span>') + (revealed ? ' <span class="nis">→ n = <mark>' + p.answer + "</mark></span>" : "");
    return '<span class="eq-lab">🧮</span> ' + e;
  }
  function storyCard(p, tag) {
    return '<div class="card story">' + (tag ? '<span class="st-tag">' + tag + "</span>" : "") +
      '<p class="st-story">' + esc(p.story) + '</p><p class="st-q">❓ ' + esc(p.question) + "</p>" +
      '<button class="btn hear" id="hearStory" title="Read it to me">🔊 Read it to me</button></div>';
  }
  function theaterHtml(hidden) {
    return '<div class="theater"' + (hidden ? " hidden" : "") + ' id="theater"><div class="stage-top"><span>🎭 Story Theater</span>' +
      '<button class="btn mini" id="replay" title="Play it again">🔁 Replay</button></div><div class="stage" id="stage"></div>' +
      '<div class="barwrap" id="bar" hidden></div><div class="eq" id="eq" hidden></div></div>';
  }
  function readStory(p) { return say(p.story + " " + p.question); }
  function showBar(p, revealed) { var b = $("bar"); if (b) { b.innerHTML = '<span class="bm-tag">📊 Bar model</span>' + barHtml(p, revealed); b.hidden = false; } }
  function showEq(p, revealed) { var e = $("eq"); if (e) { e.innerHTML = eqHtml(p, revealed); e.hidden = false; } }
  function explainHtml(p) { return '<ol class="explain">' + p.explain.map(function (l) { return "<li>" + esc(l) + "</li>"; }).join("") + "</ol>"; }

  /* ============================================================
     HOME: the river map
     ============================================================ */
  function isDone(L) { return !!(L && (S.lessons[L.id] || {}).done); }
  function unlocked(i) { return S.unlock || i === 0 || isDone(LES[i - 1]) || isDone(LES[i]); }
  var WIND = [0, 0.5, 1, 0.5];
  function home() {
    hush(); clearPlay(); R = null;
    setTop("Ozzy's Story Problem Theater", false);
    var name = ME ? ME.name : "", done = LES.filter(isDone).length;
    var hello = (name ? "Hi " + name + "! " : "Hi friend! ") + "I'm Ozzy the Otter! Every math story is a little play. We read it, picture it, pick the tool and solve it. Hop on the first stone!";
    if (!LES.length) { view.innerHTML = ozzyRow("Oops, my story book is missing. Ask a grown-up to check the app files.") ; return; }
    var idx = 0;
    view.innerHTML = ozzyRow(hello) +
      '<div class="home-top"><div class="meter"><b>' + done + " of " + LES.length + ' stones</b><div class="bar"><i style="width:' + Math.round(100 * done / LES.length) + '%"></i></div></div>' +
        '<div class="home-btns"><button class="btn" id="jokeBox">😂 Joke Box <span class="badge">' + S.jokes.length + '</span></button>' +
        '<button class="btn" id="stkBox">🏅 Stickers <span class="badge">' + S.stickers.length + "</span></button></div></div>" +
      '<div class="river">' + BANDS.map(function (band) {
        var info = BAND_INFO[band] || ["🌊", band], has = S.trophies.indexOf(bandId(band)) >= 0;
        return '<section class="reach"><h2 class="reach-h">' + info[0] + " " + esc(info[1]) + (has ? ' <span class="reach-tro">🏆</span>' : "") + "</h2>" +
          LES.map(function (L, i) {
            if (L.band !== band) return "";
            var r = S.lessons[L.id] || {}, open = unlocked(i), x = WIND[idx++ % WIND.length];
            return '<button class="stone' + (r.done ? " done" : "") + (L.master ? " master" : "") + (open && !r.done ? " next" : "") + '" data-l="' + i + '"' + (open ? "" : " disabled") +
              ' style="--k:' + x + '"><span class="s-num">' + (i + 1) + '</span><span class="s-emoji">' + (open ? esc(L.emoji) : "🔒") + "</span>" +
              '<span class="s-text"><b>' + esc(L.title) + "</b><small>" + esc(L.master ? "💰 Master Challenge" : L.skill || "") + "</small></span>" +
              '<span class="l-stars">' + (r.done ? "⭐".repeat(r.stars || 1) + '<span class="off">' + "⭐".repeat(3 - (r.stars || 1)) + "</span>" : open ? "🛶 Go!" : "") + "</span></button>";
          }).join("") + "</section>";
      }).join("") + "</div>" +
      '<p class="small"><button class="link" id="grownBtn">' + (S.unlock ? "🔒 Grown-ups: lock the stones again" : "🔓 Grown-ups: unlock every stone") + "</button></p>";
    talk(hello);
    $("jokeBox").onclick = function () { sfx.tap(); jokeBox(); };
    $("stkBox").onclick = trophyBox;
    $("grownBtn").onclick = grownUps;
    view.querySelectorAll("[data-l]").forEach(function (b) { b.onclick = function () { sfx.tap(); startLesson(+b.getAttribute("data-l")); }; });
  }
  function grownUps() {
    if (S.unlock) { S.unlock = false; put(K.unlock, false); toast("🔒 Stones lock in order again"); home(); return; }
    var AP = window.AdminPin;
    if (!AP || !AP.isSet()) { popup("<h2>🔓 Unlock every stone</h2><p>Please set the grown-up PIN in Admin first (hold the 🎒 on the Hub for 3 seconds).</p>"); return; }
    var d = popup('<h2>🔓 Grown-ups only</h2><p>Enter the 4-digit parent PIN to unlock every stone.</p>' +
      '<input class="pin" id="pinIn" type="password" inputmode="numeric" maxlength="4" autocomplete="off" aria-label="Parent PIN" />' +
      '<p class="small" id="pinMsg"></p><div class="row"><button class="btn go" id="pinGo">Unlock</button></div>', "Cancel");
    var inp = d.querySelector("#pinIn"); inp.focus();
    function go() {
      var r = AP.verify(inp.value);
      if (r && r.ok) { S.unlock = true; put(K.unlock, true); d.remove(); toast("🔓 Every stone is open"); home(); }
      else { d.querySelector("#pinMsg").textContent = r && r.locked ? "Too many tries. Please wait a little." : "That PIN didn't match."; inp.value = ""; inp.focus(); }
    }
    d.querySelector("#pinGo").onclick = go;
    inp.addEventListener("keydown", function (e) { e.stopPropagation(); if (e.key === "Enter") go(); });
  }

  /* ---------------- Joke Box ---------------- */
  function jokeBox() {
    hush(); clearPlay(); R = null;
    setTop("😂 Ozzy's Joke Box", true);
    var have = LES.filter(function (L) { return S.jokes.indexOf(L.id) >= 0 && L.joke; });
    view.innerHTML = ozzyRow(have.length ? "Tap a joke to hear the funny part! Or ask me for a brand new one." : "Finish a stone to unlock its joke! Want to hear one right now?") +
      '<div class="card joke-card"><h3>🎤 Ozzy\'s Joke Stage</h3><p class="j-q" id="tellQ">Tap the button and I\'ll tell you a joke!</p><p class="j-a" id="tellA" hidden></p>' +
      '<div class="row"><button class="btn go big" id="tellOne">😂 Tell me one!</button></div></div>' +
      "<h3 class=\"sec-h\">🔓 My lesson jokes (" + have.length + " of " + LES.length + ")</h3>" +
      '<div class="jokes">' + LES.map(function (L) {
        var j = jokeOf(L.joke);
        if (S.jokes.indexOf(L.id) < 0) return '<div class="joke off"><span class="j-q">🔒 Finish stone ' + (LES.indexOf(L) + 1) + " (" + esc(L.title) + ") to unlock</span></div>";
        return '<button class="joke" data-j="' + esc(L.id) + '"><span class="j-q">' + esc(L.emoji) + " " + esc(j.q) + '</span><span class="j-a" hidden>' + esc(j.a) + '</span><span class="j-tap">👆 tap</span></button>';
      }).join("") + "</div>";
    talk(have.length ? "Here's my Joke Box!" : "Finish a stone to unlock its joke!");
    $("tellOne").onclick = function () {
      var j = jokeOf(pick(arr(WP.jokes)) || (have.length ? pick(have).joke : null)), A = $("tellA");
      $("tellQ").textContent = j.q; A.hidden = true; A.textContent = j.a; ozzy("laugh");
      say(j.q).then(function (ok) { return ok ? wait(S.mute ? 1200 : 700).then(function () { return true; }) : false; }).then(function (ok) {
        if (!ok || !$("tellA")) return; A.hidden = false; sfx.silly(); ozzy("laugh"); say(j.a);
      });
    };
    view.querySelectorAll("[data-j]").forEach(function (b) {
      b.onclick = function () {
        var a = b.querySelector(".j-a"), q = b.querySelector(".j-q").textContent;
        if (a.hidden) { a.hidden = false; b.classList.add("open"); sfx.silly(); ozzy("laugh"); say(q).then(function (ok) { if (ok) say(a.textContent); }); }
        else say(a.textContent);
      };
    });
  }

  /* ============================================================
     LESSON
     ============================================================ */
  var R = null;
  var STEPS = ["📚 Learn", "🛶 Practice", "🎯 Quiz", "🎉 Party"];
  function stepper(n) { return '<div class="steps">' + STEPS.map(function (s, i) { return '<span class="' + (i < n ? "done" : i === n ? "now" : "") + '">' + s + "</span>"; }).join("") + "</div>"; }
  function live(r) { return R && R === r; }
  function startLesson(i) {
    var L = LES[i]; if (!L) return;
    hush(); clearPlay();
    R = { i: i, L: L, used: [], mode: "learn", k: 0, first: 0, total: 0, p: null, padOn: false, entry: "" };
    setTop(L.emoji + " " + L.title, true);
    if (window.Tracker && Tracker.log) Tracker.log("lesson", "start", { item: L.title });
    window.scrollTo(0, 0);
    if (L.master) masterIntro(); else learn();
  }

  /* ---------- 1 Learn ---------- */
  function learn() {
    var L = R.L, r = R, teach = arr(L.teach), clues = arr(L.clues);
    R.mode = "learn";
    view.innerHTML = stepper(0) + ozzyRow(L.goal || teach[0] || "") +
      '<div class="card learn"><h3>' + esc(L.emoji) + " " + esc(L.title) + "</h3>" + (L.std ? '<span class="std">' + esc(L.std) + "</span>" : "") +
        (L.goal ? '<p class="goal">🎯 ' + esc(L.goal) + "</p>" : "") +
        '<ol class="teach">' + teach.map(function (t, i) { return '<li data-t="' + i + '">' + esc(t) + "</li>"; }).join("") + "</ol>" +
        '<button class="btn hear" id="hearTeach">🔊 Hear Ozzy again</button></div>' +
      (clues.length ? '<div class="card clues"><h3>🔎 Clue words</h3><div class="chips">' + clues.map(function (c) { return '<button class="chip" data-c="' + esc(c) + '">' + esc(c) + "</button>"; }).join("") + "</div>" +
        '<p class="caution">⚠️ ' + esc(L.caution || "Clue words help, but always picture the story!") + "</p></div>" : "") +
      '<div class="row nav"><button class="btn ghost" id="mapB">⬅ River map</button><button class="btn go big" id="toEx">🎬 Show me an example ➜</button></div>';
    function readTeach() {
      var i = 0, lines = teach.slice();
      (function next() {
        if (!live(r) || R.mode !== "learn" || i >= lines.length) { view.querySelectorAll(".teach li").forEach(function (x) { x.classList.remove("now"); }); return; }
        var k = i++;
        view.querySelectorAll(".teach li").forEach(function (x, j) { x.classList.toggle("now", j === k); x.classList.toggle("seen", j <= k); });
        sayPaced(lines[k]).then(function (ok) { if (ok) next(); });
      })();
    }
    ozzy("bop"); readTeach();
    $("hearTeach").onclick = readTeach;
    view.querySelectorAll("[data-c]").forEach(function (b) { b.onclick = function () { sfx.tap(); b.classList.add("seen"); say(b.getAttribute("data-c")); }; });
    $("mapB").onclick = home;
    $("toEx").onclick = function () { hush(); example(); };
  }
  function example() {
    var L = R.L, r = R, p = genProblem(L, R.used);
    R.mode = "example"; R.p = p;
    view.innerHTML = stepper(0) + ozzyRow("Watch my Story Theater! I'll solve this one with you.") +
      storyCard(p, "🎬 Worked example") + theaterHtml(false) +
      '<div class="card exp-card" id="expCard"><h3>🧠 Ozzy thinks out loud</h3><ol class="explain" id="expList"></ol></div>' +
      '<div class="row nav"><button class="btn ghost" id="backL">⬅ Back</button><button class="btn go big" id="toPr">🛶 My turn! ➜</button></div>';
    function run() {
      $("expList").innerHTML = ""; $("bar").hidden = true; $("eq").hidden = true;
      readStory(p).then(function () {
        if (!live(r) || R.mode !== "example") return;
        var d = playScene(p, false);
        return wait(d * 1000 + 300).then(function () {
          if (!live(r) || R.mode !== "example") return;
          showBar(p, false); showEq(p, false);
          var i = 0;
          return (function next() {
            if (!live(r) || R.mode !== "example") return;
            if (i >= p.explain.length) { showBar(p, true); showEq(p, true); ozzy("splash"); sfx.ding(); return; }
            var li = document.createElement("li"); li.textContent = p.explain[i++]; $("expList").appendChild(li);
            return sayPaced(li.textContent).then(next);
          })();
        });
      });
    }
    run();
    $("hearStory").onclick = function () { readStory(p); };
    $("replay").onclick = function () { playScene(p, true); };
    $("backL").onclick = function () { hush(); clearPlay(); learn(); };
    $("toPr").onclick = function () { hush(); clearPlay(); startPractice(); };
  }
  function masterIntro() {
    var L = R.L, n = L.quizCount || 10;
    R.mode = "intro";
    var msg = "Welcome to the Master Challenge! " + n + " story problems from every stone. Get " + passMark(n) + " right on the first try to win the master trophy!";
    view.innerHTML = stepper(2) + ozzyRow(msg) +
      '<div class="card learn master-card"><h3>💰 ' + esc(L.title) + "</h3><p>" + n + " mixed story problems: add, subtract, multiply and divide.</p>" +
        '<p class="goal">Win = <b>' + passMark(n) + " of " + n + "</b> right on the first try 🏆</p>" +
        '<p class="caution">🦦 Remember Ozzy\'s 4 steps: ' + STEP4.map(function (s) { return s.e + " " + esc(s.n); }).join(" → ") + "</p></div>" +
      '<div class="row nav"><button class="btn ghost" id="mapB">⬅ River map</button><button class="btn go big" id="toQuiz">🏁 Let\'s go!</button></div>';
    talk(msg);
    $("mapB").onclick = home;
    $("toQuiz").onclick = startQuiz;
  }
  function passMark(n) { return Math.ceil(n * 0.8); }

  /* ---------- 2 Practice (Ozzy's 4 steps) ---------- */
  function startPractice() { R.mode = "practice"; R.k = 0; R.total = PRACTICE; R.first = 0; practiceQ(); }
  function practiceQ() {
    var p = genProblem(R.L, R.used);
    R.p = p; R.step = 0; R.tries = 0; R.toolIdx = 0; R.padOn = false; R.entry = ""; R.over = false;
    view.innerHTML = stepper(1) + qTop("Practice") + ozzyRow("Step 1: read the story with me!") +
      '<div class="four">' + STEP4.map(function (s, i) { return '<span data-s="' + i + '">' + s.e + " " + esc(s.n) + "</span>"; }).join("") + "</div>" +
      storyCard(p) + theaterHtml(true) + '<div class="card act" id="act"></div><div class="extra" id="extra"></div><div class="row nav" id="qNav"></div>';
    $("hearStory").onclick = function () { readStory(p); };
    $("replay").onclick = function () { playScene(p, R.over); };
    setStep(0);
  }
  function setStep(n) {
    var p = R.p, r = R; R.step = n;
    view.querySelectorAll(".four [data-s]").forEach(function (s, i) { s.className = i < n ? "done" : i === n ? "now" : ""; });
    var act = $("act");
    if (n === 0) {
      act.innerHTML = '<h3>📖 Read it</h3><p>Who is in the story? What is happening? Listen, then go on.</p><button class="btn go big" id="goPic">🎬 Picture it ➜</button>';
      readStory(p);
      $("goPic").onclick = function () { hush(); setStep(1); };
    } else if (n === 1) {
      $("theater").hidden = false;
      act.innerHTML = '<h3>🎬 Picture it</h3><p>Watch the story come alive. Then look at the bar model.</p><button class="btn go big" id="goTool" disabled>🔧 Pick the tool ➜</button>';
      talk("Step 2: picture it! Watch my theater.", "bop");
      var d = playScene(p, false);
      setTimeout(function () { if (!live(r) || R.p !== p) return; showBar(p, false); var g = $("goTool"); if (g) { g.disabled = false; g.focus(); } }, d * 1000 + 200);
      $("goTool").onclick = function () { setStep(2); };
      $("theater").scrollIntoView && $("theater").scrollIntoView({ block: "nearest", behavior: REDUCE ? "auto" : "smooth" });
    } else if (n === 2) {
      var two = p.ops.length > 1;
      act.innerHTML = '<h3>🔧 Pick the tool</h3><p>' + (two ? "This story has two steps! Which tool comes <b>" + (R.toolIdx ? "second" : "first") + "</b>?" : "Which tool fits the story?") + "</p>" +
        '<div class="tools">' + OPS.map(function (o) { return '<button class="tool" data-op="' + o[0] + '"><b>' + o[1] + "</b><small>" + o[2] + "</small></button>"; }).join("") + "</div>";
      talk(two ? (R.toolIdx ? "Now the second step. Which tool?" : "Two steps! Which tool do we use first?") : "Step 3: pick the tool! Add, subtract, multiply or divide?", "think");
      act.querySelectorAll("[data-op]").forEach(function (b) { b.onclick = function () { pickTool(b.getAttribute("data-op"), b); }; });
    } else {
      $("theater").hidden = false; showBar(p, false); showEq(p, false);
      act.innerHTML = '<h3>✅ Solve &amp; check</h3>' + padHtml(p);
      talk("Step 4: solve it! Type your answer.", "bop");
      wirePad();
    }
  }
  var OP_WORDS = { "+": "adding", "-": "subtracting", "×": "multiplying", "÷": "dividing" };
  var KIND_PRAISE = {
    join: "more joined in, so that's addition thinking!", separate: "some went away, so that's subtraction thinking!",
    partwhole: "two parts make a whole! Part-part-whole thinking!", compare: "you compared and found the difference!",
    groups: "equal groups, so that's multiplication thinking!", array: "rows and columns make an array, so that's multiplication thinking!",
    share: "sharing fairly, so that's division thinking!", measure: "you measured like a real scientist!", twostep: "two steps, one smart otter brain!"
  };
  function skillPraise(p) { return "You spotted it: " + (KIND_PRAISE[(p.scene || {}).kind] || OP_WORDS[p.op] + " was the right tool!"); }
  function pickTool(op, btn) {
    var p = R.p, want = p.ops[R.toolIdx], alt = R.toolIdx === 0 ? arr(p.altOps).map(normOp) : [];
    if (op === want || alt.indexOf(op) >= 0) {
      btn.classList.add("right"); sfx.ding(); ozzy("splash");
      var more = R.toolIdx + 1 < p.ops.length;
      talk((op === want ? "Yes! " + opName(op).charAt(0).toUpperCase() + opName(op).slice(1) + " it is! " : "That works too! You could " + opName(op) + " to find the missing number, or " + opName(want) + ". ") +
        (more ? "Great first step." : skillPraise(p)), "splash");
      R.toolIdx++;
      view.querySelectorAll(".tool").forEach(function (b) { b.disabled = true; });
      var r = R;
      setTimeout(function () { if (!live(r) || R.p !== p) return; setStep(more ? 2 : 3); }, more ? 1100 : 1300);
    } else {
      btn.classList.add("nope"); btn.disabled = true; sfx.boop();
      talk(tryLine() + " " + p.hint, "think");
      playScene(p, false);
    }
  }

  /* ---------- number pad ---------- */
  function padHtml(p) {
    var keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "back", "0", "ok"];
    return '<div class="ans-row"><span class="ans-lab">Answer:</span><output class="ans" id="ans" aria-live="polite">?</output>' + (p.unit ? '<span class="ans-unit">' + esc(p.unit) + "</span>" : "") + "</div>" +
      '<div class="pad" id="pad">' + keys.map(function (k) {
        return '<button class="key' + (k === "ok" ? " ok" : k === "back" ? " back" : "") + '" data-k="' + k + '" aria-label="' + (k === "ok" ? "Check" : k === "back" ? "Delete" : k) + '">' +
          (k === "ok" ? "✔ Check" : k === "back" ? "⌫" : k) + "</button>";
      }).join("") + "</div>";
  }
  function wirePad() {
    R.padOn = true; R.entry = ""; drawEntry();
    view.querySelectorAll("#pad [data-k]").forEach(function (b) { b.onclick = function () { padKey(b.getAttribute("data-k")); }; });
  }
  function drawEntry() { var a = $("ans"); if (a) { a.textContent = R.entry || "?"; a.classList.toggle("empty", !R.entry); a.classList.remove("oops"); } }
  function padKey(k) {
    if (!R || !R.padOn) return;
    if (k === "back") R.entry = R.entry.slice(0, -1);
    else if (k === "ok") { if (!R.entry) { talk("Tap some numbers first!", "think"); return; } check(+R.entry); return; }
    else if (/^\d$/.test(k) && R.entry.length < 4) { R.entry = (R.entry === "0" ? "" : R.entry) + k; sfx.tap(); }
    drawEntry();
  }

  /* ---------- checking (practice + quiz) ---------- */
  function check(n) {
    var p = R.p, r = R;
    if (n === p.answer) { R.padOn = false; onRight(); return; }
    R.tries++; sfx.boop();
    var a = $("ans"); if (a) { a.classList.remove("oops"); void a.offsetWidth; a.classList.add("oops"); }
    var maxTries = R.mode === "quiz" ? 2 : 3;
    if (R.tries < maxTries) {
      var nudge = n > p.answer ? " Hmm, that's a bit too big." : " Hmm, that's a bit too small.";
      talk(tryLine() + nudge + " " + p.hint, "think");
      if (R.tries >= 1) playScene(p, false);
      R.entry = ""; setTimeout(function () { if (live(r) && R.p === p) drawEntry(); }, 450);
      return;
    }
    R.padOn = false; R.over = true;
    answered(false);
    showBar(p, true); showEq(p, true);
    var act = $("act");
    if (act) act.innerHTML = '<h3>🧠 Let\'s work it out together</h3><ol class="explain" id="expList"></ol>';
    talk("That's okay! Let's work it out together, step by step.", "think", false);
    var i = 0;
    (function next() {
      if (!live(r) || R.p !== p) return;
      if (i >= p.explain.length) { nextBtn(); return; }
      var li = document.createElement("li"); li.textContent = p.explain[i++]; var l = $("expList"); if (l) l.appendChild(li);
      sayPaced(li.textContent).then(next);
    })();
    playScene(p, true);
  }
  function answered(first) {
    S.stats.answered++;
    if (first) { S.stats.first++; S.stats.streak++; if (S.stats.streak > S.stats.bestStreak) S.stats.bestStreak = S.stats.streak; }
    else S.stats.streak = 0;
    put(K.stats, S.stats); hud();
    if (window.Tracker) Tracker.answer(first, "Word problems: " + (R.L.skill || R.L.title), { item: R.p.story, lesson: R.L.id, mode: R.mode });
  }
  function onRight() {
    var p = R.p, first = R.tries === 0;
    R.over = true;
    if (R.mode === "quiz" && first) R.first++;
    answered(first);
    addPoints(R.mode === "quiz" ? (first ? 3 : 1) : (first ? 2 : 1));
    sfx.ding(); sfx.splash(); confetti(first ? 16 : 8);
    var a = $("ans"); if (a) a.classList.add("yes");
    showBar(p, true); showEq(p, true);
    var c = compliment(p), praise = (first ? c + " " : "You got it! ") + skillPraise(p);
    talk(praise, "splash", false);
    var sense = p.explain[p.explain.length - 1] || "";
    var act = $("act");
    if (act) act.insertAdjacentHTML("beforeend", '<div class="sense">🤔 <b>Does it make sense?</b> ' + esc(sense) + "</div>");
    say(praise + " Does it make sense? " + sense);
    var ex = $("extra");
    if (ex && first && S.stats.streak > 0 && S.stats.streak % 3 === 0) ex.innerHTML = jokeCard();
    else if (ex && Math.random() < 0.2) ex.innerHTML = '<div class="card brain"><h3>🧠 Brain break!</h3><p>' + esc(brainBreak()) + "</p></div>";
    wireJokeCard();
    nextBtn();
  }
  function jokeCard() {
    var j = jokeOf(pick(arr(WP.jokes)));
    return '<div class="card joke-card pop-in"><h3>🔥 ' + S.stats.streak + " in a row! Joke time! 😂</h3>" +
      '<p class="j-q">' + esc(j.q) + '</p><button class="btn" id="punch">👆 Tap for the funny part</button><p class="j-a" id="jA" hidden>' + esc(j.a) + "</p></div>";
  }
  function wireJokeCard() {
    var b = $("punch"); if (!b) return;
    var q = view.querySelector(".joke-card .j-q");
    b.onclick = function () { sfx.silly(); $("jA").hidden = false; b.hidden = true; ozzy("laugh"); say(q.textContent).then(function (ok) { if (ok) say($("jA").textContent); }); };
  }
  function qTop(word) {
    var fl = S.stats.streak >= 2 ? '<span class="flames" title="in a row">' + "🔥".repeat(Math.min(S.stats.streak, 5)) + " " + S.stats.streak + "</span>" : "";
    return '<div class="q-top"><span>' + word + " " + (R.k + 1) + " of " + R.total + '</span><div class="bar"><i style="width:' + Math.round(100 * R.k / R.total) + '%"></i></div>' + fl + "</div>";
  }
  function nextBtn() {
    var last = R.k === R.total - 1, label = R.mode === "practice" ? (last ? "🎯 On to the quiz ➜" : "Next story ➜") : (last ? "🎉 See my stars" : "Next ➜");
    var nav = $("qNav"); if (!nav) return;
    var pad = $("pad"); if (pad) pad.hidden = true;
    nav.innerHTML = '<span></span><button class="btn go big" id="nextQ">' + label + "</button>";
    $("nextQ").onclick = function () {
      hush(); clearPlay();
      if (!last) { R.k++; if (R.mode === "practice") practiceQ(); else ask(); window.scrollTo(0, 0); return; }
      if (R.mode === "practice") brainBreakPage(); else finish();
    };
    $("nextQ").focus({ preventScroll: true });
    var tgt = view.querySelector(".sense") || $("nextQ");
    if (tgt.scrollIntoView) tgt.scrollIntoView({ block: "center", behavior: REDUCE ? "auto" : "smooth" });
  }
  function brainBreakPage() {
    R.mode = "break";
    var fact = brainBreak();
    view.innerHTML = stepper(1) + ozzyRow("Great practice! Time for a quick brain break.") +
      '<div class="card brain big-brain"><h3>🧠 Brain break!</h3><p>' + esc(fact) + '</p><p class="small">🙆 Stretch up high like an otter reaching for a fish!</p></div>' +
      '<div class="row nav"><span></span><button class="btn go big" id="toQuiz">🎯 Start the quiz!</button></div>';
    ozzy("laugh"); say("Brain break! " + fact);
    $("toQuiz").onclick = startQuiz;
    $("toQuiz").focus();
  }

  /* ---------- 3 Quiz ---------- */
  function startQuiz() {
    hush();
    R.mode = "quiz"; R.k = 0; R.first = 0; R.total = Math.max(1, R.L.quizCount || 5);
    ask();
  }
  function ask() {
    var p = genProblem(R.L, R.used), r = R;
    R.p = p; R.tries = 0; R.over = false; R.entry = "";
    view.innerHTML = stepper(2) + qTop(R.L.master ? "Challenge" : "Question") + ozzyRow(p.question) +
      storyCard(p) + theaterHtml(false) + '<div class="card act" id="act">' + padHtml(p) + '</div><div class="extra" id="extra"></div><div class="row nav" id="qNav"></div>';
    $("hearStory").onclick = function () { readStory(p); };
    $("replay").onclick = function () { playScene(p, R.over); };
    var d = playScene(p, false);
    setTimeout(function () { if (live(r) && R.p === p) showBar(p, false); }, d * 1000 + 200);
    readStory(p);
    wirePad();
  }

  /* ---------- 4 Party ---------- */
  function finish() {
    hush(); clearPlay();
    var L = R.L, n = R.total, ratio = R.first / n;
    var stars = ratio >= 0.9 ? 3 : ratio >= 0.7 ? 2 : 1;
    var passed = !L.master || R.first >= passMark(n);
    var prev = S.lessons[L.id] || {}, newSticker = passed && S.stickers.indexOf(L.id) < 0, newJoke = passed && S.jokes.indexOf(L.id) < 0;
    S.lessons[L.id] = { done: passed || !!prev.done, stars: passed ? Math.max(stars, prev.stars || 0) : prev.stars || 0, best: Math.max(R.first, prev.best || 0), last: Date.now() };
    if (newSticker) S.stickers.push(L.id);
    if (newJoke) S.jokes.push(L.id);
    var won = [];
    if (L.master && passed && S.trophies.indexOf("master") < 0) { S.trophies.push("master"); won.push("💰 Master Storyteller trophy!"); }
    BANDS.forEach(function (b) {
      var id = bandId(b), all = LES.filter(function (x) { return x.band === b; });
      if (all.length && all.every(isDone) && S.trophies.indexOf(id) < 0) { S.trophies.push(id); won.push(TROPHIES[id] ? TROPHIES[id][0] + " " + TROPHIES[id][1] + " trophy!" : "🏆 " + b + " trophy!"); }
    });
    if (passed) addPoints(10);
    save(); hud();
    if (window.Tracker) Tracker.complete(L.id, R.first, n, { item: L.title, stars: stars, passed: passed });
    var next = LES[R.i + 1], j = jokeOf(L.joke), comp = compliment();
    var head = passed ? (stars === 3 ? "WOW! Splash-tastic! " + comp : stars === 2 ? "Great job, story solver! " + comp : "You did it! Every story makes your brain stronger!")
      : "So close! You got " + R.first + " of " + n + " on the first try. You need " + passMark(n) + ". Let's try again!";
    R.mode = "party";
    view.innerHTML = stepper(3) + ozzyRow(head) +
      '<div class="card party"><div class="stars-big">' + "⭐".repeat(stars) + '<span class="off">' + "⭐".repeat(3 - stars) + "</span></div>" +
        "<p><b>" + R.first + " of " + n + "</b> right on the first try</p>" +
        (newSticker ? '<div class="new-stk"><span>' + esc((L.sticker || {}).emoji || L.emoji) + "</span><b>New sticker: " + esc((L.sticker || {}).name || L.title) + "</b></div>" : "") +
        won.map(function (t) { return '<div class="new-stk gold"><b>' + esc(t) + "</b></div>"; }).join("") +
        (passed && j.q ? '<div class="joke-card inline"><h3>😂 ' + (newJoke ? "New joke for your Joke Box!" : "Joke time!") + '</h3><p class="j-q">' + esc(j.q) + "</p>" +
          '<button class="btn" id="punch">👆 Tap for the funny part</button><p class="j-a" id="jA" hidden>' + esc(j.a) + "</p></div>" : "") +
      "</div>" +
      '<div class="row nav"><button class="btn ghost" id="again">🔁 Play again</button>' +
        (next && passed ? '<button class="btn go big" id="nextL">Next: ' + esc(next.emoji) + " " + esc(next.title) + " ➜</button>" : '<button class="btn go big" id="homeB">🗺️ River map</button>') + "</div>";
    sfx.fanfare(); confetti(passed ? stars * 25 : 10); ozzy(passed ? "splash" : "think");
    say(head);
    wireJokeCard();
    $("again").onclick = function () { startLesson(R.i); };
    if ($("nextL")) $("nextL").onclick = function () { startLesson(R.i + 1); };
    if ($("homeB")) $("homeB").onclick = home;
  }

  var TROPHIES = {
    master: ["💰", "Master Storyteller", "Win the Master Challenge (8 of 10 on the first try)"],
    starter: ["🐣", "Starter Stream", "Finish every Starter stone"],
    grade1: ["🌱", "Grade 1 Rapids", "Finish every Grade 1 stone"],
    grade2: ["🌊", "Grade 2 Rapids", "Finish every Grade 2 stone"],
    grade3: ["🏔️", "Grade 3 Waterfall", "Finish every Grade 3 stone"]
  };
  function trophyBox() {
    popup("<h2>🏆 My Trophies</h2>" + Object.keys(TROPHIES).map(function (id) {
      var t = TROPHIES[id], has = S.trophies.indexOf(id) >= 0;
      return '<div class="trophy' + (has ? "" : " off") + '"><span>' + (has ? t[0] : "🔒") + "</span><div><b>" + esc(t[1]) + "</b><small>" + esc(t[2]) + "</small></div></div>";
    }).join("") + '<h3>🏅 My Stickers</h3><div class="stk-grid">' + LES.map(function (L) {
      var has = S.stickers.indexOf(L.id) >= 0, s = L.sticker || {};
      return '<span class="stk' + (has ? "" : " off") + '" title="' + esc(s.name || L.title) + '">' + (has ? esc(s.emoji || L.emoji) : "❔") + "</span>";
    }).join("") + "</div>" + '<p class="small">🔥 Best streak: ' + S.stats.bestStreak + " · ✅ " + S.stats.first + " first-try answers</p>");
  }

  /* ---------------- wiring ---------------- */
  $("backBtn").onclick = function () { home(); };
  $("trophyBtn").onclick = trophyBox;
  $("stkPill").onclick = trophyBox;
  $("jokePill").onclick = jokeBox;
  $("muteBtn").onclick = function () { S.mute = !S.mute; localStorage.setItem(K.mute, S.mute ? "1" : "0"); if (S.mute) hush(); hud(); };
  document.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var t = e.target && e.target.tagName;
    if (t === "INPUT" || t === "TEXTAREA") return;
    if (document.querySelector(".veil")) return;
    if (R && R.padOn) {
      if (/^\d$/.test(e.key)) { e.preventDefault(); padKey(e.key); return; }
      if (e.key === "Backspace") { e.preventDefault(); padKey("back"); return; }
      if (e.key === "Enter") { e.preventDefault(); padKey("ok"); return; }
    }
    if (R && R.mode === "practice" && R.step === 2) {
      var m = { "+": "+", "-": "-", "*": "×", "x": "×", "/": "÷" }[e.key];
      var b = m && view.querySelector('.tool[data-op="' + m + '"]:not([disabled])');
      if (b) { e.preventDefault(); b.click(); return; }
    }
    if (e.key === "Enter" && (document.activeElement === document.body || !document.activeElement)) {
      var n = $("nextQ") || $("toQuiz") || $("goPic") || $("goTool") || $("toEx") || $("toPr");
      if (n && !n.disabled) { e.preventDefault(); n.click(); }
    }
  });
  // for tests and the integrator
  window.__wp = {
    state: function () { return R; }, problem: function () { return R && R.p; },
    start: startLesson, home: home, jokeBox: jokeBox, key: padKey,
    answer: function (n) { if (!R || !R.padOn) return false; R.entry = String(n); check(+n); return true; },
    play: function (p) { return playScene(p || (R && R.p), false); }, build: build
  };
  hud();
  home();
})();
