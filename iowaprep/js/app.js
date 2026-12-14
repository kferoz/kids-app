/* ============================================================
   Scout's Test Trek: app (Grade 3 Iowa-style practice)
   ------------------------------------------------------------
   Trail Map → Camp (one per Iowa subtest) → Quest:
     👀 Learn a trick → 🎯 5 questions (or one story + its
     questions) → 🙂 How did that feel? → 🎉 Party
   Question formats (see PROMPTS.md): mc4, passage, mistake, usage,
   notgiven, listen, pic. Every answer goes on a mini answer sheet
   (bubbles), like the paper test. Two tries per question; a hint
   or a second try counts as half (js/logic.js), and right-but-
   "tricky" answers are flagged as possible lucky guesses.

   Storage (per learner via profile-store):
     ip_v1        { skills: {skillId: record}, quests, stickers[],
                    jokes, lastSub, done: {questKey: best stars},
                    hist: [{t, k, sub, first, n}] (last 60) }
     ip_points    ⭐ for the Rewards Center / kidbar
     ip_stickers  sticker ids (mirror of ip_v1.stickers, for kidbar)
     ip_trophies  [] until Phase 6 ($1 challenges)
     ip_mute
   Shared by every learner (hub_* stays global):
     hub_iowa     { off: [subtest ids], date: "YYYY-MM-DD" }  (Grown-ups)
   ============================================================ */
(function () {
  "use strict";

  var D = window.IP, LG = window.IPLogic, SVG = window.IP_SVG;
  var K = { v: "ip_v1", pts: "ip_points", stk: "ip_stickers", tro: "ip_trophies", mute: "ip_mute", cfg: "hub_iowa" };
  var LET = ["A", "B", "C", "D", "E"];
  var SHUFFLE = { mc4: 1, passage: 1, listen: 1, pic: 1 };      // the others keep their order, like the real test
  var $ = function (id) { return document.getElementById(id); };
  var view = $("view");

  function get(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function obj(v) { return v && typeof v === "object" && !Array.isArray(v) ? v : {}; }
  function arr(v) { return Array.isArray(v) ? v : []; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  // *word* → underlined, [[part]] → underlined part (usage), **word** → bold
  function md(s) { return esc(s).replace(/\[\[(.+?)\]\]/g, '<u class="ul">$1</u>').replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\*(.+?)\*/g, '<u class="ul">$1</u>'); }
  function plain(s) { return String(s).replace(/\[\[|\]\]|\*/g, ""); }
  // KG picture choices: "🐶 dog" → big emoji + the word Scout says; plain "b" or "7" → big text
  var EMO = /^((?:[\p{Extended_Pictographic}\u200d\ufe0f\u20e3\u{1F3FB}-\u{1F3FF}]|\s)+)(.*)$/u;
  function kSplit(o) { var m = EMO.exec(String(o)); return m && /\p{Extended_Pictographic}/u.test(m[1]) ? { e: m[1].trim(), t: m[2].trim() } : { e: "", t: String(o) }; }
  function kCls(it) { return it.fmt === "kpic" ? " kopt" + (kSplit(it.o[0]).e ? "" : " ktxt") : ""; }
  function kAria(o, it) { return it.fmt === "kpic" && it.nolab && kSplit(o).t ? ' aria-label="' + esc(kSplit(o).t) + '"' : ""; }
  function optInner(o, it) {
    if (it.fmt !== "kpic") return '<span class="o-text">' + md(o) + "</span>";
    var p = kSplit(o);
    return p.e ? '<span class="k-pic" aria-hidden="true">' + esc(p.e) + "</span>" + (p.t && !it.nolab ? '<span class="k-lab">' + esc(p.t) + "</span>" : "") : '<span class="k-txt">' + esc(p.t) + "</span>";
  }
  function optPlain(o, it) { if (it.fmt !== "kpic") return md(o); var p = kSplit(o); return esc((p.e + " " + p.t).trim()); }
  // what Scout reads for the choices: KG says each picture's word ("A, cow."), unless the item is quiet
  function choiceSay(q) {
    if (q.it.fmt !== "kpic") return q.opts.map(function (o, i) { return LET[i] + ". " + o; }).join(". ");
    var labs = q.opts.map(function (o) { return kSplit(o).t; });
    if (q.it.quiet || labs.some(function (l) { return !l; })) return "Look at each picture, then tap your answer.";
    return labs.map(function (l, i) { return LET[i] + ", " + l + "."; }).join(" ");
  }
  function showSay(it) { return it.showSay ? it.showSay + " " : ""; }

  function kid() {
    try {
      var id = localStorage.getItem("hub_activeKid"), kids = JSON.parse(localStorage.getItem("hub_kids") || "[]");
      for (var i = 0; i < kids.length; i++) if (String(kids[i].id) === String(id)) return kids[i];
    } catch (e) {}
    return null;
  }
  var ME = kid();

  /* ---------------- track: Grade 3, or Kindergarten (Scout's Test Trek Jr.) ----------------
     #g=kg or #g=g3 picks it; otherwise a Pre-K, K or Grade 1 learner gets the KG trek.
     KG keeps its own progress (ipk_v1, ipk_stickers, hub_iowa_kg); ⭐ and 🏆 are shared. */
  var HG = /[#&]g=(kg|g3)\b/.exec(location.hash);
  var KG = HG ? HG[1] === "kg" : !!(ME && ["pk", "kg", "g1"].indexOf(ME.grade) >= 0);
  if (KG && D.kg) { D = D.kg; K = { v: "ipk_v1", pts: "ip_points", stk: "ipk_stickers", tro: "ip_trophies", mute: "ip_mute", cfg: "hub_iowa_kg" }; } else KG = false;
  var TP = KG ? "kg-" : "", SP = KG ? "k" : "", APP = KG ? "Scout's Test Trek Jr." : "Scout's Test Trek";
  document.body.classList.toggle("kg", KG);
  window.addEventListener("hashchange", function () { var h = /[#&]g=(kg|g3)\b/.exec(location.hash); if (h && (h[1] === "kg") !== KG) location.reload(); });

  /* ---------------- state ---------------- */
  var V = obj(get(K.v, {}));
  V.skills = obj(V.skills); V.stickers = arr(V.stickers); V.done = obj(V.done); V.hist = arr(V.hist);
  V.quests = +V.quests || 0; V.jokes = +V.jokes || 0;
  V.diag = obj(V.diag); V.diag.subs = obj(V.diag.subs); V.diag.parts = obj(V.diag.parts);   // Starting Check results
  V.tests = obj(V.tests); V.tests.mini = obj(V.tests.mini); V.tests.full = obj(V.tests.full); V.tests.full.sec = obj(V.tests.full.sec);   // practice tests
  if (V.pace == null) V.pace = !KG;
  var S = { points: +get(K.pts, 0) || 0, mute: localStorage.getItem(K.mute) === "1" };
  function cfg() { var c = obj(get(K.cfg, {})); c.off = arr(c.off); return c; }
  function save() { put(K.v, V); put(K.stk, V.stickers); put(K.pts, S.points); if (get(K.tro, null) == null) put(K.tro, []); }
  function addPoints(n) { if (!n) return; S.points += n; put(K.pts, S.points); hud(); }

  // camps, with what is ready (has items) and what Grown-ups switched off
  var SUBS = D.subtests;
  var BY = {}, SKILL = {}, ITEMS_OF = {}, PASS_ITEMS = {};
  SUBS.forEach(function (s) { BY[s.id] = s; s.skills.forEach(function (k) { SKILL[k.id] = { k: k, sub: s }; ITEMS_OF[k.id] = []; }); });
  D.items.forEach(function (it) { if (ITEMS_OF[it.skill]) ITEMS_OF[it.skill].push(it); if (it.p) (PASS_ITEMS[it.p] = PASS_ITEMS[it.p] || []).push(it); });
  SUBS.forEach(function (s) { s.ready = s.skills.some(function (k) { return ITEMS_OF[k.id].length; }); });
  function isOff(s) { return !s.tour && cfg().off.indexOf(s.id) >= 0; }
  function tourDone() { return BY.tour.skills.every(function (k) { return V.done["skill:" + k.id]; }); }

  /* ---------------- voice & sound ---------------- */
  var speakToken = 0;
  function say(text, rate) {
    if (S.mute || !window.speechSynthesis || !text) return Promise.resolve(true);
    var my = ++speakToken;
    speechSynthesis.cancel();
    return new Promise(function (res) {
      var t = plain(text).replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, "").replace(/_+/g, "blank").replace(/[●◐✓✗]/g, "")
        .replace(/ − /g, " minus ").replace(/ × /g, " times ").replace(/ ÷ /g, " divided by ").replace(/ =$/, " equals").replace(/(\d) (\d\/\d)/g, "$1 and $2").replace(/\b(\d+)\/(\d+)\b/g, fracWords);
      var u = new SpeechSynthesisUtterance(t), done = false;
      u.lang = "en-US"; u.rate = rate || 0.92; u.pitch = 1.1;
      function fin() { if (!done) { done = true; res(my === speakToken); } }
      u.onend = fin; u.onerror = fin;
      setTimeout(fin, 1500 + t.length * 90);
      speechSynthesis.speak(u);
    });
  }
  // 3/4 → "3 fourths", 1/2 → "1 half": a voice reads "1/4" as a date otherwise
  var DEN = { 1: ["whole", "wholes"], 2: ["half", "halves"], 3: ["third", "thirds"], 4: ["fourth", "fourths"], 5: ["fifth", "fifths"], 6: ["sixth", "sixths"], 8: ["eighth", "eighths"], 10: ["tenth", "tenths"] };
  function fracWords(m, n, d) { var w = DEN[d]; return w ? n + " " + w[+n === 1 ? 0 : 1] : n + " over " + d; }
  function hush() { speakToken++; if (window.speechSynthesis) speechSynthesis.cancel(); }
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
    boop: function () { tone([320, 250], 0.18, "sine", 0.12); },
    hoot: function () { tone([440, 392], 0.22, "sine", 0.18, 0.12); },
    fanfare: function () { tone([523, 659, 784, 1047], 0.3, "triangle", 0.13); }
  };

  /* ---------------- Scout ---------------- */
  function scoutRow(msg) {
    return '<div class="sc-row"><div class="scout" id="scout" aria-hidden="true"><span>🦉</span></div>' +
      '<div class="bubble" id="scoutSay" role="status" aria-live="polite">' + esc(msg || "") + "</div></div>";
  }
  function scout(mood) { var b = $("scout"); if (!b) return; b.className = "scout " + (mood || ""); void b.offsetWidth; b.classList.add("bop"); }
  function talk(msg, mood, speak) { var b = $("scoutSay"); if (b) b.textContent = msg; scout(mood); return speak === false ? Promise.resolve(true) : say(msg); }

  function hud() { $("ptsPill").textContent = "⭐ " + S.points; $("stkPill").textContent = "🎟️ " + V.stickers.length; $("muteBtn").textContent = S.mute ? "🔇" : "🔊"; }
  function confetti(n) {
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var box = $("confetti"), cols = ["#f03e3e", "#fab005", "#40c057", "#228be6", "#be4bdb", "#fd7e14"];
    for (var i = 0; i < n; i++) {
      var p = document.createElement("i");
      p.style.left = Math.random() * 100 + "vw"; p.style.background = pick(cols);
      p.style.animationDelay = Math.random() * 0.4 + "s"; p.style.animationDuration = 1.6 + Math.random() * 1.2 + "s";
      box.appendChild(p);
      setTimeout(function (el) { el.remove(); }.bind(null, p), 3400);
    }
  }
  function popup(html, close) {
    var d = document.createElement("div");
    d.className = "veil"; d.innerHTML = '<div class="pop" role="dialog" aria-modal="true">' + html + '<button class="btn go big" data-close>' + (close || "OK!") + "</button></div>";
    document.body.appendChild(d);
    d.addEventListener("click", function (e) { if (e.target === d || e.target.hasAttribute("data-close")) { hush(); d.remove(); } });
    var b = d.querySelector("[data-close]"); if (b) b.focus();
    return d;
  }
  function toast(msg) { var t = $("toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove("on"); }, 2600); }
  function setTop(title, back) { $("topTitle").textContent = title; $("backBtn").hidden = !back; }

  function leaf(level) { var L = LG.levelInfo(level); return '<span class="leaf lv-' + L.id + '" title="' + L.name + '">' + L.leaf + "</span>"; }

  /* ============================================================
     TODAY'S QUEST
     ============================================================ */
  function questFor(skillId) {
    var s = SKILL[skillId].sub;
    if (s.id !== "reading") return { sub: s.id, skill: skillId };
    // reading skills are practised inside a story: the story with the most
    // unseen questions for that skill
    var rec = V.skills[skillId] || {}, seen = obj(rec.seen), best = null, bestN = -1;
    Object.keys(D.passages).forEach(function (pid) {
      var its = arr(PASS_ITEMS[pid]), n = its.filter(function (it) { return it.skill === skillId; }).length;
      if (!n) return;
      var fresh = its.filter(function (it) { return seen[it.id] == null; }).length * 10 + n + Math.random();
      if (fresh > bestN) { bestN = fresh; best = pid; }
    });
    return { sub: "reading", skill: skillId, passage: best };
  }
  function todays() {
    if (!tourDone()) { var t = BY.tour.skills.filter(function (k) { return !V.done["skill:" + k.id]; })[0]; return { sub: "tour", skill: t.id, why: "Start here: a quick tour of the test!" }; }
    if (!Object.keys(V.diag.parts).length && !V.diag.skipped) return { diag: true, sub: "tour", why: "A short check to see where to start. No grades!" };
    var c = LG.todaysQuest(SUBS, V.skills, { off: cfg().off, lastSub: V.lastSub, focus: plan().focus });
    if (!c) return null;
    var q = questFor(c.skill);
    q.why = c.pri === 0 ? "Time for a quick review!" : c.pri === 1 ? "Let's help this skill grow." : c.pri === 2 ? "Something new to explore!" : "Keep it strong!";
    return q;
  }
  function questTitle(q) {
    if (q.passage) return D.passages[q.passage].emoji + " " + D.passages[q.passage].title;
    return SKILL[q.skill].k.name;
  }

  /* ============================================================
     HOME: the Trail Map
     ============================================================ */
  function home() {
    hush(); stopPace(); Q = null; T = null; B = null;
    setTop(APP, false);
    var name = ME ? ME.name : "";
    var hello = (name ? "Hoo-hoo, " + name + "! " : "Hoo-hoo! ") + (KG ? "I'm Scout. Let's go on a little trek! I'll read everything to you." : "I'm Scout. Let's hike the Test Trek, one camp at a time!");
    var tq = todays();
    var camps = SUBS.filter(function (s) { return !isOff(s); });
    view.innerHTML = scoutRow(hello) +
      (tq ? '<button class="today" id="todayBtn"><span class="t-tag">🎯 Today\'s Quest</span><span class="t-what">' + (tq.diag ? "🔎 Starting Check" : BY[tq.sub].emoji + " " + esc(BY[tq.sub].name) + ": " + esc(questTitle(tq))) +
        '</span><span class="t-why">' + esc(tq.why) + '</span><span class="t-go">Start ➜</span></button>' : "") +
      (tourDone() ? weekCard() : "") +
      '<ol class="trail">' + camps.map(function (s, i) {
        var lv = LG.campLevel(s, V.skills), started = s.skills.filter(function (k) { return V.skills[k.id] && V.skills[k.id].n; }).length;
        var due = s.skills.some(function (k) { return LG.isDue(V.skills[k.id]); });
        var sub = !s.ready ? "🚧 Opens soon" : s.tour ? (tourDone() ? "✅ Tour finished" : "Start here!") : started + " of " + s.skills.length + " skills started";
        return '<li class="' + (i % 2 ? "r" : "l") + '"><button class="camp' + (s.ready ? "" : " soon") + '" data-c="' + s.id + '" style="--cc:' + s.color + '"' + (s.ready ? "" : " disabled") + ">" +
          '<span class="c-emoji">' + s.emoji + '</span><span class="c-text"><b>' + esc(s.name) + "</b><small>" + sub + "</small></span>" +
          (s.ready && !s.tour ? leaf(lv) : "") + (due ? '<span class="due" title="Review time">⏰</span>' : "") + "</button></li>";
      }).join("") + "</ol>" +
      '<div class="home-btns"><button class="btn" id="stkBtn">🎟️ Sticker Book</button><button class="btn" id="jokeBtn">😂 Joke Vault <span class="badge">' + V.jokes + "</span></button>" +
        '<button class="btn" id="testBtn">📝 Practice Tests</button><button class="btn" id="breakBtn">🎮 Brain Breaks</button><button class="btn" id="diagBtn">🔎 Starting Check</button><button class="btn" id="leafBtn">🌳 What do the leaves mean?</button><button class="btn ghost" id="grownBtn">👪 Grown-ups</button></div>' +
      '<p class="disclaimer">Iowa-style practice made for this app. These are not real Iowa Assessments questions, and the app does not give official scores.</p>';
    talk(hello);
    if (tq) $("todayBtn").onclick = function () { sfx.tap(); if (tq.diag) diagHome(); else startQuest(tq); };
    $("diagBtn").onclick = function () { sfx.tap(); diagHome(); };
    $("testBtn").onclick = function () { sfx.tap(); testsHome(); };
    $("breakBtn").onclick = function () { sfx.tap(); breaksHome(); };
    if ($("weekTest")) $("weekTest").onclick = function () { sfx.tap(); testsHome(); };
    view.querySelectorAll("[data-focus]").forEach(function (b) { b.onclick = function () { sfx.tap(); camp(b.getAttribute("data-focus")); }; });
    view.querySelectorAll("[data-c]").forEach(function (b) { b.onclick = function () { sfx.tap(); camp(b.getAttribute("data-c")); }; });
    $("stkBtn").onclick = stickerBook; $("jokeBtn").onclick = jokeVault; $("leafBtn").onclick = leafKey; $("grownBtn").onclick = grownUps;
  }
  function leafKey() {
    popup("<h2>🌳 How skills grow</h2>" + LG.LEVELS.map(function (L) { return '<div class="lk"><span class="leaf lv-' + L.id + '">' + L.leaf + "</span><b>" + L.name + "</b></div>"; }).join("") +
      '<p class="small">Skills grow when you answer on your own. ⏰ means a skill is ready for a quick review.</p>');
  }

  /* ============================================================
     CAMP
     ============================================================ */
  function camp(id) {
    hush(); Q = null;
    var s = BY[id];
    setTop(s.emoji + " " + s.name, true);
    var msg = s.tour ? "Welcome to the Test Tour! Try each part so test day feels familiar." : s.blurb;
    var passages = id === "reading" ? Object.keys(D.passages).filter(function (p) { return PASS_ITEMS[p] && PASS_ITEMS[p][0].sub === "reading"; }) : [];
    view.innerHTML = scoutRow(msg) +
      (passages.length ? '<h2 class="sec">📚 Stories, poems & articles</h2><div class="pgrid">' + passages.map(function (p) {
        var P = D.passages[p], best = V.done["p:" + p];
        return '<button class="pcard" data-p="' + p + '"><span class="p-emoji">' + P.emoji + '</span><b>' + esc(P.title) + "</b><small>" + P.kind + " · " + PASS_ITEMS[p].length + " questions</small>" +
          '<span class="p-stars">' + (best ? "⭐".repeat(best) + "☆".repeat(3 - best) : "▶️") + "</span></button>";
      }).join("") + "</div>" : "") +
      '<h2 class="sec">' + (s.tour ? "🧭 Tour stops" : "🌱 Skills") + '</h2><ol class="skills">' + s.skills.map(function (k) {
        var r = V.skills[k.id], lv = LG.level(r), has = ITEMS_OF[k.id].length, due = LG.isDue(r), done = V.done["skill:" + k.id];
        return '<li><button class="skill" data-k="' + k.id + '"' + (has ? "" : " disabled") + ">" + (s.tour ? '<span class="leaf">' + (done ? "✅" : "▶️") + "</span>" : leaf(lv)) +
          '<span class="k-text"><b>' + esc(k.name) + "</b><small>" + (has ? (s.tour ? (done ? "Done! Tap to try again" : "Try it") : LG.levelInfo(lv).name + (due ? " · ⏰ review time" : "")) : "🚧 Coming soon") + "</small></span>" +
          '<span class="k-go">' + (has ? "Go ➜" : "") + "</span></button></li>";
      }).join("") + "</ol>" +
      (s.links && s.links.length ? '<div class="more"><b>More practice in the Hub:</b> ' + s.links.map(function (l) { return '<a class="chip" href="' + l.href + '">' + l.emoji + " " + esc(l.name) + "</a>"; }).join("") + "</div>" : "");
    talk(msg);
    view.querySelectorAll("[data-p]").forEach(function (b) { b.onclick = function () { sfx.tap(); startQuest({ sub: "reading", passage: b.getAttribute("data-p") }); }; });
    view.querySelectorAll("[data-k]").forEach(function (b) { b.onclick = function () { sfx.tap(); startQuest(questFor(b.getAttribute("data-k"))); }; });
  }

  /* ============================================================
     QUEST
     ============================================================ */
  var Q = null;
  var STEPS = ["👀 Learn", "🎯 Practice", "🎉 Party"];
  function stepper(n) { return '<div class="steps">' + STEPS.map(function (s, i) { return '<span class="' + (i < n ? "done" : i === n ? "now" : "") + '">' + s + "</span>"; }).join("") + "</div>"; }

  function startQuest(spec) {
    var s = BY[spec.sub], items;
    if (spec.passage) items = arr(PASS_ITEMS[spec.passage]).slice();
    else if (s.tour) items = ITEMS_OF[spec.skill].slice();
    else items = LG.pickItems(ITEMS_OF[spec.skill], V.skills[spec.skill], 5);
    if (!items.length) { toast("🚧 This one is coming soon!"); return; }
    Q = { spec: spec, sub: s, items: items.map(prepare), i: 0, scores: [], first: 0, key: spec.passage ? "p:" + spec.passage : "skill:" + spec.skill, start: {} };
    items.forEach(function (it) { Q.start[it.skill] = LG.level(V.skills[it.skill]); });
    setTop(s.emoji + " " + questTitle(spec), true);
    if (window.Tracker && Tracker.log) Tracker.log("lesson", "start", { item: s.name + ": " + questTitle(spec) });
    learn();
  }
  // shuffle choices where the real test would not care about order
  function prepare(it) {
    var order = it.o.map(function (o, i) { return i; });
    if (SHUFFLE[it.fmt] && !it.keep) order = shuffle(order);     // keep: numbered choices ("Sentence 1"…) stay in order
    // a spelling list of single words can be mixed too; "No mistakes" always stays last
    else if (it.fmt === "mistake" && it.o.slice(0, 3).every(function (w) { return !/\s/.test(w); })) order = shuffle([0, 1, 2]).concat(3);
    return { it: it, opts: order.map(function (i) { return it.o[i]; }), good: order.indexOf(it.a), tries: 0, hinted: false, over: false, crossed: [] };
  }

  /* ---------- 1 Learn ---------- */
  function learn() {
    var sp = Q.spec, k = sp.skill ? SKILL[sp.skill].k : null, tr = k && k.trick;
    var P = sp.passage && D.passages[sp.passage];
    var msg = P ? (k ? "Today's reading skill: " + k.name + ". Read the " + P.kind.toLowerCase() + ", then answer the questions." : "Read the " + P.kind.toLowerCase() + " carefully. You can look back at it any time!")
      : tr ? "Here's a trick: " + tr.t + "!" : "Let's practice!";
    view.innerHTML = stepper(0) + scoutRow(msg) +
      (tr ? '<div class="card trick"><h3>🦉 ' + esc(tr.t) + "</h3><ul>" + tr.l.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + '</ul><p class="ex"><b>Example:</b> ' + tr.ex + "</p></div>" : "") +
      (P ? passageCard(sp.passage, true) : "") +
      '<div class="row nav"><span></span><button class="btn go big" id="toQ">' + (P ? "I read it! Questions ➜" : "Let's go! ➜") + "</button></div>";
    say(msg + (tr ? " " + tr.l.join(" ") : ""));
    bindPassage();
    $("toQ").onclick = function () { hush(); Q.i = 0; ask(); };
  }
  function passageCard(pid, open) {
    var P = D.passages[pid];
    var body = P.text.map(function (t) {
      if (t.indexOf("## ") === 0) return "<h4>" + esc(t.slice(3)) + "</h4>";
      if (t.indexOf("> ") === 0) return '<p class="cap">' + md(t.slice(2)) + "</p>";
      return "<p" + (P.poem ? ' class="poem"' : "") + ">" + md(t).replace(/\n/g, "<br>") + "</p>";
    }).join("");
    return '<details class="passage"' + (open ? " open" : "") + '><summary><span>' + P.emoji + " <b>" + esc(P.title) + "</b> <small>(" + P.kind + ")</small></span>" +
      '<button class="mini" id="readP" title="Read it to me" aria-label="Read it to me">🔊</button></summary><div class="p-body" id="pBody">' + body + "</div></details>";
  }
  function bindPassage() {
    var b = $("readP"); if (!b) return;
    b.onclick = function (e) {
      e.preventDefault(); e.stopPropagation();
      var P = D.passages[Q.spec.passage];
      say(P.title + ". " + P.text.map(function (t) { return t.replace(/^## |^> /, ""); }).join(" "), 0.88);
    };
  }

  /* ---------- 2 Practice ---------- */
  function ask() {
    var q = Q.items[Q.i], it = q.it, total = Q.diag ? Q.diag.total : Q.items.length;
    var listen = it.fmt === "listen" || !!it.say;
    var noVoice = S.mute || !window.speechSynthesis;
    var prompt = it.q;
    view.innerHTML = (Q.diag ? '<div class="steps"><span class="now">🔎 Starting Check: ' + esc(DIAG_PARTS[Q.diag.part].name) + "</span></div>" : stepper(1)) +
      '<div class="q-top"><span>Question ' + (Q.i + 1) + " of " + total + '</span><div class="bar"><i style="width:' + Math.round(100 * Q.i / total) + '%"></i></div></div>' +
      (it.p ? passageCard(it.p, window.innerWidth >= 700) : "") +
      scoutRow(listen ? "Listen carefully!" : "Take your time. You can do this!") +
      '<div class="card q-card fmt-' + it.fmt + '">' +
        (it.svg ? '<div class="pic">' + SVG.draw(it.svg, it.alt) + "</div>" : "") +
        (it.show ? '<div class="k-show' + (/\p{Extended_Pictographic}/u.test(it.show) ? "" : " k-words") + '">' + esc(it.show) + "</div>" : "") +
        (it.ctx ? '<div class="ctx">' + md(it.ctx).replace(/_{3,}/g, '<span class="blank">______</span>') + "</div>" : "") +
        (it.vert ? '<div class="vert-wrap"><div class="vert" aria-hidden="true"><span>' + it.vert[0] + '</span><span class="op"><b>' + it.vert[1] + "</b>" + it.vert[2] + '</span><span class="ans"></span></div></div>' : "") +
        '<p class="q-text">' + (it.vert ? (it.vert[1] === "+" ? "Add." : "Subtract.") + ' <span class="sr">' + esc(prompt) + "</span>" : md(prompt)) + "</p>" +
        (listen ? '<div class="row"><button class="btn go" id="hearBtn">🔊 Hear it again</button><button class="btn ghost" id="wordsBtn">👀 Show the words</button></div><p class="say-text" id="sayText"' + (noVoice ? "" : " hidden") + ">" + esc(it.say) + "</p>" : "") +
        '<div class="opts" role="group" aria-label="Answer choices">' + q.opts.map(function (o, i) {
          return '<button class="opt' + kCls(it) + '" data-i="' + i + '"' + kAria(o, it) + '><span class="let">' + LET[i] + "</span>" + optInner(o, it) + "</button>";
        }).join("") + "</div>" +
        '<div class="sheet" aria-hidden="true"><span>Answer sheet ' + (Q.i + 1) + ":</span>" + q.opts.map(function (o, i) { return '<i class="bub" id="bub' + i + '">' + LET[i] + "</i>"; }).join("") + "</div>" +
        '<div class="row tools"><button class="btn ghost" id="readQ">🔊 Read it</button>' + (Q.diag ? "" : '<button class="btn ghost" id="hintBtn">💡 Hint</button>') + "</div>" +
        '<p class="hint" id="hintText" hidden></p>' +
      "</div>" + '<div class="row nav" id="qNav"></div>';
    bindPassage();
    var choices = function () { return choiceSay(q); };
    var speakQ = function () { say(listen ? it.say + " " + (it.fmt === "kpic" ? plain(prompt) + " " : "") + choices() : (it.show && KG ? showSay(it) : "") + (it.ctx ? plain(it.ctx) + " " : "") + plain(prompt) + " " + choices()); };
    if (listen) {
      $("hearBtn").onclick = function () { say(it.say, 0.88); };
      $("wordsBtn").onclick = function () { $("sayText").hidden = false; };
      // Listening needs no reading: Scout reads the story, then the choices
      say(it.say, 0.88).then(function (ok) { if (ok && Q && Q.items[Q.i] === q && !q.over) say(it.fmt === "kpic" ? plain(prompt) + " " + choices() : "The choices are: " + choices()); });
    } else speakQ();
    $("readQ").onclick = speakQ;
    if ($("hintBtn")) $("hintBtn").onclick = function () {
      if (q.over) return;
      q.hinted = true;
      $("hintText").hidden = false; $("hintText").textContent = "💡 " + it.hint; $("hintBtn").disabled = true;
      say(it.hint);
    };
    view.querySelectorAll(".opt").forEach(function (b) {
      b.onclick = function () { choose(+b.getAttribute("data-i")); };
    });
  }
  function bubble(i, cls) { var b = $("bub" + i); if (b) { b.className = "bub " + cls; } }
  function choose(i) {
    var q = Q.items[Q.i];
    if (!q || q.over || q.crossed.indexOf(i) >= 0) return;
    var btns = view.querySelectorAll(".opt"), it = q.it;
    if (Q.diag) { diagChoose(q, i, btns); return; }
    for (var j = 0; j < 5; j++) bubble(j, q.crossed.indexOf(j) >= 0 ? "x" : "");
    bubble(i, "fill");
    if (i === q.good) {
      q.over = true; btns[i].classList.add("right"); btns.forEach(function (x) { x.disabled = true; });
      var first = q.tries === 0, sc = LG.answer(V.skills, it.skill, it.id, q.tries, q.hinted, true);
      Q.scores.push({ skill: it.skill, s: sc });
      if (first) Q.first++;
      addPoints(sc === 1 ? 3 : 1); sfx.ding(); confetti(first ? 14 : 6);
      track(first && !q.hinted, it);
      var p = pick(D.praise);
      talk(p + " " + it.why, "happy", false); say(p + " " + it.why);
      nextBtn();
    } else {
      q.tries++; q.crossed.push(i);
      btns[i].classList.add("wrong"); btns[i].disabled = true; bubble(i, "x"); sfx.boop();
      if (q.tries < 2) {
        talk(D.kind[Math.floor(Math.random() * 3)] + (q.hinted ? "" : " Try the 💡 hint!"), "think");
        return;
      }
      q.over = true;
      LG.answer(V.skills, it.skill, it.id, q.tries, q.hinted, false);
      Q.scores.push({ skill: it.skill, s: 0 });
      track(false, it);
      btns.forEach(function (x, j) { if (j === q.good) x.classList.add("right"); x.disabled = true; });
      bubble(q.good, "fill good");
      talk(D.kind[3] + " The answer is " + LET[q.good] + ". " + it.why, "think", false); say("That's okay! The answer is " + LET[q.good] + ". " + it.why);
      nextBtn();
    }
    save();
  }
  function track(ok, it) {
    if (window.Tracker) Tracker.answer(ok, "Iowa " + (KG ? "KG " : "") + BY[it.sub].name + ": " + SKILL[it.skill].k.name, { item: it.id, fmt: it.fmt });
  }
  function nextBtn() {
    var last = Q.i === Q.items.length - 1;
    $("qNav").innerHTML = '<span></span><button class="btn go big" id="nextQ">' + (last ? "Finish ➜" : "Next ➜") + "</button>";
    $("nextQ").onclick = function () { hush(); if (last) { if (Q.diag) diagFinish(); else feel(); } else { Q.i++; ask(); } };
    $("nextQ").focus();
  }

  /* ---------- How did that feel? ---------- */
  function feel() {
    view.innerHTML = stepper(2) + scoutRow("How did that feel?") +
      '<div class="card"><h3>How did that feel?</h3><div class="feels">' +
        '<button class="feel" data-f="easy"><span>😀</span>Easy</button><button class="feel" data-f="ok"><span>🙂</span>Getting it</button><button class="feel" data-f="tricky"><span>😬</span>Tricky</button>' +
      "</div></div>";
    say("How did that feel? Easy, getting it, or tricky?");
    view.querySelectorAll("[data-f]").forEach(function (b) { b.onclick = function () { sfx.tap(); finish(b.getAttribute("data-f")); }; });
  }

  /* ---------- 3 Party ---------- */
  function finish(how) {
    hush();
    var bySkill = {}, grew = {};
    Q.scores.forEach(function (x) { (bySkill[x.skill] = bySkill[x.skill] || []).push(x.s); });
    Object.keys(bySkill).forEach(function (k) {
      var r = LG.endQuest(V.skills, k, bySkill[k], how);
      if (LG.levelRank(r.level) > LG.levelRank(Q.start[k] || "new")) grew[k] = true;
    });
    var total = Q.items.length, ratio = Q.first / total;
    var stars = ratio >= 0.8 ? 3 : ratio >= 0.5 ? 2 : 1;
    V.done[Q.key] = Math.max(stars, V.done[Q.key] || 0);
    if (Q.spec.skill && Q.spec.passage) V.done["skill:" + Q.spec.skill] = Math.max(stars, V.done["skill:" + Q.spec.skill] || 0);
    if (!Q.sub.tour) V.lastSub = Q.sub.id;
    V.quests++;
    V.hist.push({ t: Date.now(), k: Q.key, sub: Q.sub.id, first: Q.first, n: total, feel: how }); if (V.hist.length > 60) V.hist.shift();
    var newJoke = V.jokes < D.jokes.length; if (newJoke) V.jokes++;
    var joke = D.jokes[(V.jokes - 1 + D.jokes.length) % D.jokes.length];
    addPoints(5);
    var newStk = checkStickers();
    save(); hud();
    if (window.Tracker) Tracker.complete(Q.key, Q.first, total, { item: Q.sub.name + ": " + questTitle(Q.spec), stars: stars, feel: how });
    var head = stars === 3 ? "Owl-standing! You're a test-trek star!" : stars === 2 ? "Great hiking! You're getting stronger!" : "You finished! Every quest makes your brain stronger.";
    var grow = Object.keys(bySkill).map(function (k) {
      var lv = LG.level(V.skills[k]);
      return '<li' + (grew[k] ? ' class="up"' : "") + ">" + leaf(lv) + " <b>" + esc(SKILL[k].k.name) + "</b>: " + LG.levelInfo(lv).name + (grew[k] ? " ⬆️ grew!" : "") + "</li>";
    }).join("");
    var weak = Object.keys(bySkill).filter(function (k) { return LG.levelRank(LG.level(V.skills[k])) <= 1; });
    view.innerHTML = stepper(3) + scoutRow(head) +
      '<div class="card party"><div class="stars-big">' + "⭐".repeat(stars) + '<span class="off">' + "⭐".repeat(3 - stars) + "</span></div>" +
        "<p><b>" + Q.first + " of " + total + "</b> right on the first try</p>" +
        (Q.sub.tour ? "" : '<ul class="grow">' + grow + "</ul>") +
        newStk.map(function (s) { return '<div class="new-stk"><span>' + s.e + "</span><b>New sticker: " + esc(s.name) + "</b></div>"; }).join("") +
        '<div class="joke-card"><h3>😂 ' + (newJoke ? "New joke for your Joke Vault!" : "Joke time!") + '</h3><p class="j-q">' + esc(joke[0]) + '</p><button class="btn" id="punch">🦉 Tap for the answer</button><p class="j-a" id="jA" hidden>' + esc(joke[1]) + "</p></div>" +
        (weak.length && BY[Q.sub.id].links && BY[Q.sub.id].links.length ? '<p class="more">🌱 Want extra practice? Try ' + BY[Q.sub.id].links.map(function (l) { return '<a href="' + l.href + '">' + l.emoji + " " + esc(l.name) + "</a>"; }).join(" or ") + "</p>" : "") +
      "</div>" +
      '<div class="row nav"><button class="btn ghost" id="again">🔁 Try again</button>' + (V.quests % 2 === 0 ? '<button class="btn" id="brkB">🎮 Brain break</button>' : "") + '<button class="btn go big" id="homeB">🗺️ Back to the trail</button></div>';
    sfx.fanfare(); confetti(stars * 22);
    if ($("brkB")) $("brkB").onclick = breaksHome;
    say(head);
    $("punch").onclick = function () { $("jA").hidden = false; $("punch").hidden = true; scout("laugh"); sfx.hoot(); say(joke[0]).then(function (ok) { if (ok) say(joke[1]); }); };
    var spec = Q.spec;
    $("again").onclick = function () { startQuest(spec); };
    $("homeB").onclick = home;
  }

  function checkStickers() {
    var got = [];
    checkAllCamps();
    function give(id) { if (V.stickers.indexOf(id) >= 0) return; V.stickers.push(id); var s = D.stickers.filter(function (x) { return x.id === id; })[0]; if (s) got.push(s); }
    [[1, "q1"], [5, "q5"], [10, "q10"], [25, "q25"]].forEach(function (m) { if (V.quests >= m[0]) give(SP + m[1]); });
    if (tourDone()) give(SP + "camp-tour");
    SUBS.forEach(function (s) {
      if (s.tour || !s.ready) return;
      if (s.skills.every(function (k) { return LG.levelRank(LG.level(V.skills[k.id])) >= 2; })) give(SP + "camp-" + s.id);
    });
    return got;
  }

  /* ============================================================
     STUDY PLAN (week by week, counted back from the test date)
     ============================================================ */
  function plan() { var c = cfg(); return LG.weekPlan(SUBS, V.skills, { off: c.off, diag: V.diag.subs, date: c.date }); }
  var STAGE_KID = {
    nodate: "This week, Scout picked two camps to grow.",
    learn: "This week, Scout picked two camps to grow.",
    practice: "Practice-test weeks! Keep your camps strong.",
    rest: "Easy week! Short reviews, good sleep, big breakfast. You're ready!",
    after: "You did it! Keep exploring any camp you like."
  };
  function weekCard() {
    var P = plan(), done = LG.questsThisWeek(V.hist), goal = P.goal;
    var dots = ""; for (var i = 0; i < goal; i++) dots += '<i class="' + (i < done ? "on" : "") + '"></i>';
    return '<div class="week"><div class="w-head"><b>🗓️ This week</b><span class="w-dots" title="' + Math.min(done, goal) + " of " + goal + ' quests">' + dots + "</span></div>" +
      "<p>" + esc(STAGE_KID[P.stage]) + "</p>" +
      (P.focus.length ? '<div class="w-focus">' + P.focus.map(function (id) { var s = BY[id]; return '<button class="chip" data-focus="' + id + '" style="--cc:' + s.color + '">' + s.emoji + " " + esc(s.name) + "</button>"; }).join("") + "</div>" : "") +
      (P.stage === "practice" ? '<button class="btn go" id="weekTest">📝 Try a practice test</button>' : "") +
      (done >= goal ? '<p class="w-done">🎉 Week goal done! Extra quests still grow your leaves.</p>' : "") + "</div>";
  }
  function dayStr(day, opts) { return new Date(day * 86400000).toLocaleDateString(undefined, Object.assign({ timeZone: "UTC" }, opts || { month: "short", day: "numeric" })); }
  var STAGE_GROWN = { nodate: "No test date yet. Focus camps still rotate by need.", learn: "Learning weeks: 5 quests a week, focused on the 2 camps that need it most.",
    practice: "Last 4 weeks: practice tests plus 4 quests a week.", rest: "Rest week: 2 light reviews, no new skills.", after: "The test date has passed." };
  function planHtml() {
    var P = plan();
    var rows = P.weeks.map(function (w) {
      return "<tr><td>" + (w.week === 0 ? "<b>This week</b>" : "Week of " + dayStr(w.from)) + "</td><td>" + { learn: "📚 Learn", practice: "📝 Practice tests", rest: "😴 Rest" }[w.stage] + "</td><td>" +
        (w.focus.length ? w.focus.map(function (id) { return BY[id].emoji + " " + esc(BY[id].name); }).join(", ") : "Light review") + "</td></tr>";
    }).join("");
    var weak = [];
    SUBS.forEach(function (s) {
      if (s.tour || !s.ready || isOff(s)) return;
      s.skills.forEach(function (k) { var r = V.skills[k.id]; if (r && r.n >= 3 && LG.levelRank(LG.level(r)) <= 1) weak.push({ s: s, k: k }); });
    });
    var diagRows = SUBS.filter(function (s) { return V.diag.subs[s.id]; }).map(function (s) {
      var d = V.diag.subs[s.id], b = LG.diagBand(d.right, d.n);
      return "<tr><td>" + s.emoji + " " + esc(s.name) + "</td><td>" + b.leaf + " " + b.name + "</td><td>" + d.right + " of " + d.n + "</td><td>" + new Date(d.at).toLocaleDateString() + "</td></tr>";
    }).join("");
    return "<h3>🧭 Study plan</h3>" + '<p class="left">' + esc(STAGE_GROWN[P.stage]) + "</p>" +
      (P.focus.length ? '<p class="left"><b>This week\'s focus:</b> ' + P.focus.map(function (id) { return BY[id].emoji + " " + esc(BY[id].name); }).join(" and ") + " · " + LG.questsThisWeek(V.hist) + " of " + P.goal + " quests done</p>" : "") +
      (rows ? '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Week</th><th>Stage</th><th>Focus camps</th></tr></thead><tbody>' + rows + "</tbody></table></div>" +
        '<p class="small left">Later weeks are a forecast. Each Monday the plan looks again at what has grown and picks the camps that need it most.</p>' : "") +
      "<h3>🔎 Starting Check</h3>" + (diagRows ? '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Camp</th><th>Result</th><th>Right</th><th>Date</th></tr></thead><tbody>' + diagRows + "</tbody></table></div>" +
        '<p class="small left">3 questions per camp that get easier or harder as your child answers. It only sets a starting point; quests soon take over.</p>' : "<p class=\"left\">Not taken yet. It's on the Trail Map (🔎 Starting Check).</p>") +
      testsHtml() +
      "<h3>🌱 Needs a boost</h3>" + (weak.length ? '<ul class="hist">' + weak.map(function (w) {
        return "<li>" + w.s.emoji + " <b>" + esc(w.k.name) + "</b> (" + esc(w.s.name) + ")" + ((w.s.links || []).length ? ": practice more in " + w.s.links.map(function (l) { return '<a href="' + l.href + '">' + l.emoji + " " + esc(l.name) + "</a>"; }).join(", ") : "") + "</li>";
      }).join("") + "</ul>" : "<p class=\"left\">Nothing yet. Skills show up here after 3+ answers at 🌱.</p>");
  }

  function testsHtml() {
    var F = fullState(), rows = F.camps.map(function (c) {
      var sec = V.tests.full.sec[c.id], m = V.tests.mini[c.id];
      return "<tr><td>" + c.emoji + " " + esc(c.name) + "</td><td>" + (sec ? sec.right + " of " + sec.n : "–") + "</td><td>" + (m ? m.last + "% (best " + m.best + "%)" : "–") + "</td></tr>";
    }).join("");
    return "<h3>📝 Practice tests</h3>" + '<p class="left">Big Practice Test: ' + F.done.length + " of " + F.camps.length + " sections" + (F.n ? ", " + F.pct + "% right so far" : "") + (V.tests.full.best != null ? " · best whole test " + V.tests.full.best + "%" : "") + "</p>" +
      '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Camp</th><th>Big test section</th><th>Mini test: last (best)</th></tr></thead><tbody>' + rows + "</tbody></table></div>" +
      '<p class="small left">Tests use one try and no hints, like the real thing. The pace bar is a gentle guide (about 1 minute a question) and never stops a test. $1 challenges: 80%+ on the whole Big Practice Test, and every camp at 🌳.</p>';
  }

  /* ============================================================
     STARTING CHECK (diagnostic): 4 short parts, 3 questions per
     camp, adaptive (medium first, then harder or easier). One try,
     no hints, calm feedback. Answers count toward each skill.
     ============================================================ */
  var DIAG_PARTS = KG ? {
    words: { name: "Words & Letters", emoji: "🔤", subs: ["kvocab", "kword", "kread"] },
    lang: { name: "Listening & Language", emoji: "👂", subs: ["klisten", "klang"] },
    math: { name: "Math", emoji: "🔢", subs: ["kmath"] }
  } : {
    words: { name: "Reading & Words", emoji: "📖", subs: ["reading", "vocab", "wordan"] },
    lang: { name: "Language", emoji: "✏️", subs: ["spell", "caps", "punct", "written", "listen"] },
    math: { name: "Math", emoji: "📐", subs: ["mathcp", "mathcomp"] },
    world: { name: "Science & Social Studies", emoji: "🔬", subs: ["science", "social"] }
  };
  // questions per camp in the Starting Check: 3, but 6 for KG Math (7 skills, the biggest K subtest)
  function diagN(sid) { return KG && sid === "kmath" ? 6 : 3; }
  function diagQs(subs) { return subs.reduce(function (a, sid) { return a + diagN(sid); }, 0); }
  function diagSubs(part) { return DIAG_PARTS[part].subs.filter(function (id) { return BY[id] && BY[id].ready && !isOff(BY[id]); }); }
  function diagHome() {
    hush(); Q = null;
    setTop("🔎 Starting Check", true);
    var msg = "This check shows where to start. It is not a test and there are no grades. Do one part at a time!";
    view.innerHTML = scoutRow(msg) + '<div class="dparts">' + Object.keys(DIAG_PARTS).map(function (id) {
      var P = DIAG_PARTS[id], subs = diagSubs(id), done = V.diag.parts[id];
      if (!subs.length) return "";
      return '<button class="dpart' + (done ? " done" : "") + '" data-part="' + id + '"><span class="c-emoji">' + P.emoji + "</span><span class=\"c-text\"><b>" + esc(P.name) + "</b><small>" + diagQs(subs) + " questions · " +
        (done ? "✅ done, tap to redo" : "about " + Math.round(diagQs(subs) * 2 / 3) + " minutes") + "</small></span>" +
        (done ? '<span class="dres">' + subs.map(function (sid) { var d = V.diag.subs[sid]; return d ? LG.diagBand(d.right, d.n).leaf : ""; }).join("") + "</span>" : '<span class="k-go">Go ➜</span>') + "</button>";
    }).join("") + "</div>" +
      (Object.keys(V.diag.parts).length || V.diag.skipped ? "" : '<div class="row nav"><button class="btn ghost" id="skipDiag">Skip it for now</button><span></span></div>');
    talk(msg);
    view.querySelectorAll("[data-part]").forEach(function (b) { b.onclick = function () { sfx.tap(); startDiag(b.getAttribute("data-part")); }; });
    if ($("skipDiag")) $("skipDiag").onclick = function () { V.diag.skipped = true; save(); home(); };
  }
  function startDiag(part) {
    var subs = diagSubs(part);
    Q = { diag: { part: part, subs: subs, si: 0, rights: [], used: {}, res: {}, total: diagQs(subs) }, items: [], i: 0, scores: [], first: 0, key: "diag", start: {}, spec: { sub: subs[0] }, sub: BY[subs[0]] };
    var first = diagNext();
    if (!first) { toast("🚧 Nothing to check here yet!"); diagHome(); return; }
    Q.items.push(first);
    setTop("🔎 " + DIAG_PARTS[part].name, true);
    if (window.Tracker && Tracker.log) Tracker.log("lesson", "start", { item: "Starting Check: " + DIAG_PARTS[part].name });
    ask();
  }
  // the next question for the current camp, at the difficulty the answers so far call for
  function diagNext() {
    var D2 = Q.diag;
    if (D2.subs[D2.si] && D2.rights.length === diagN(D2.subs[D2.si])) { D2.si++; D2.rights = []; D2.pass = null; }
    var sid = D2.subs[D2.si];
    if (!sid) return null;
    var want = LG.diagNextDiff(D2.rights), used = D2.used, seen = {};
    var pool;
    if (sid === "reading") {
      // one story for all three reading questions
      if (!D2.pass) { var ps = Object.keys(D.passages).filter(function (p) { return PASS_ITEMS[p] && PASS_ITEMS[p][0].sub === "reading"; }); D2.pass = ps[Math.floor(Math.random() * ps.length)]; }
      pool = PASS_ITEMS[D2.pass].filter(function (it) { return !used[it.id]; });
    } else {
      pool = [];
      BY[sid].skills.forEach(function (k) { pool = pool.concat(ITEMS_OF[k.id].filter(function (it) { return !used[it.id]; })); });
    }
    if (!pool.length) return null;
    Object.keys(used).forEach(function (id) { var it = used[id]; if (it.sub === sid) seen[it.skill] = 1; });
    var DR = { e: 0, m: 1, h: 2 };
    // best: a skill not yet asked in this camp, at the wanted difficulty; a little randomness breaks ties
    pool.sort(function (a, b) {
      var ka = (seen[a.skill] ? 4 : 0) + Math.abs(DR[a.d] - DR[want]), kb = (seen[b.skill] ? 4 : 0) + Math.abs(DR[b.d] - DR[want]);
      return ka - kb || Math.random() - 0.5;
    });
    var it = pool[0]; used[it.id] = it;
    Q.start[it.skill] = Q.start[it.skill] || LG.level(V.skills[it.skill]);
    return prepare(it);
  }
  function diagChoose(q, i, btns) {
    var it = q.it, right = i === q.good;
    q.over = true;
    btns[i].classList.add("picked"); btns.forEach(function (x) { x.disabled = true; });
    bubble(i, "fill");
    LG.answer(V.skills, it.skill, it.id, right ? 0 : 1, false, right);
    Q.diag.rights.push(right);
    var r = Q.diag.res[it.sub] = Q.diag.res[it.sub] || { right: 0, n: 0 };
    r.n++; if (right) { r.right++; Q.first++; }
    if (window.Tracker) Tracker.answer(right, "Iowa Starting Check: " + BY[it.sub].name, { item: it.id, fmt: it.fmt });
    sfx.tap();
    talk(pick(["Got it! On to the next one.", "Thanks! Next one.", "Nice focus! Keep going.", "Okay! Here comes another."]), "happy");
    var nx = diagNext(); if (nx) Q.items.push(nx);
    save(); nextBtn();
  }
  function diagFinish() {
    var D2 = Q.diag, now = Date.now(), part = D2.part;
    Object.keys(D2.res).forEach(function (sid) { V.diag.subs[sid] = { right: D2.res[sid].right, n: D2.res[sid].n, at: now }; });
    V.diag.parts[part] = now;
    V.hist.push({ t: now, k: "diag", sub: "diag", first: Q.first, n: Q.items.length, feel: "" }); if (V.hist.length > 60) V.hist.shift();
    addPoints(5); save(); hud();
    if (window.Tracker) Tracker.complete("diag-" + part, Q.first, Q.items.length, { item: "Starting Check: " + DIAG_PARTS[part].name });
    var next = Object.keys(DIAG_PARTS).filter(function (p) { return !V.diag.parts[p] && diagSubs(p).length; })[0];
    var head = next ? "Part done! Rest a bit, then try the next part when you're ready." : "All done! Now Scout knows where to start your trek.";
    view.innerHTML = scoutRow(head) + '<div class="card party"><h3>🔎 ' + esc(DIAG_PARTS[part].name) + ": done!</h3>" +
      '<ul class="grow">' + D2.subs.filter(function (sid) { return D2.res[sid]; }).map(function (sid) {
        var b = LG.diagBand(D2.res[sid].right, D2.res[sid].n);
        return "<li>" + b.leaf + " <b>" + BY[sid].emoji + " " + esc(BY[sid].name) + "</b>: " + b.name + "</li>";
      }).join("") + "</ul>" +
      '<p class="small">🌱 Just starting · 🌿 Growing · 🌳 Strong. Every camp grows with quests!</p></div>' +
      '<div class="row nav">' + (next ? '<button class="btn ghost" id="homeB">🗺️ Back to the trail</button><button class="btn go big" id="nextPart">' + DIAG_PARTS[next].emoji + " Next part ➜</button>" : '<span></span><button class="btn go big" id="homeB">🗺️ Back to the trail</button>') + "</div>";
    sfx.fanfare(); confetti(30); say(head);
    $("homeB").onclick = home;
    if (next) $("nextPart").onclick = function () { startDiag(next); };
  }

  /* ============================================================
     PRACTICE TESTS (Phase 6)
     Mini tests: 10 questions from one camp. The Big Practice Test:
     one 8-question section per camp, done over several days.
     Test rules, like the real thing: one answer per question (you
     may change it before you finish), no hints, skip and come back,
     a full answer sheet, and an optional, gentle pace bar that never
     stops the test. Mistakes are reviewed at the end.
     ============================================================ */
  var T = null, paceTimer = null;
  var TIPS = ["Read ALL the choices before you pick.", "Not sure? Skip it, then come back at the end.", "Cross out answers you know are wrong.", "Check your answer sheet: one bubble for each question.",
    "Reading questions? Look back in the story. That's allowed!", "Math: work it out first, then find your answer in the list.", "Take a deep breath. Calm brains think best."];
  function trophies() { return arr(get(K.tro, [])); }
  function giveTrophy(id, title) {
    var t = trophies(); if (t.indexOf(id) >= 0) return false;
    t.push(id); put(K.tro, t);
    if (window.Tracker && Tracker.log) Tracker.log("trophy", "won", { item: title });
    return true;
  }
  // $1 challenge: every camp that is switched on has grown to 🌳 or ⭐
  function checkAllCamps() {
    var camps = SUBS.filter(function (s) { return !s.tour && s.ready && !isOff(s); });
    if (camps.length && camps.every(function (s) { return LG.levelRank(LG.campLevel(s, V.skills)) >= 3; }) && giveTrophy(TP + "all-camps", "Every camp grown to Proficient"))
      setTimeout(function () { popup("<h2>🏆 Super challenge!</h2><p>Every camp has grown to 🌳! That earns a real dollar: ask a grown-up to check the Dollar Bank.</p>", "Hooray!"); confetti(80); sfx.fanfare(); }, 1200);
  }
  function testCamps() { return SUBS.filter(function (s) { return !s.tour && s.ready && !isOff(s); }); }
  function fullState() {
    var F = V.tests.full, camps = testCamps(), done = camps.filter(function (s) { return F.sec[s.id]; });
    var right = done.reduce(function (a, s) { return a + F.sec[s.id].right; }, 0), n = done.reduce(function (a, s) { return a + F.sec[s.id].n; }, 0);
    return { camps: camps, done: done, right: right, n: n, pct: n ? Math.round(100 * right / n) : 0, finished: done.length === camps.length };
  }
  function testsHome() {
    hush(); stopPace(); Q = null; T = null; B = null;
    setTop("📝 Practice Tests", true);
    var F = fullState(), tro = trophies();
    var msg = "Practice tests feel like the real test: one try, no hints. Skip a hard one and come back. You've got this!";
    view.innerHTML = scoutRow(msg) +
      '<div class="card big-test"><h3>🏔️ The Big Practice Test</h3><p>One short section for each camp. Do one or two a day!</p>' +
        '<div class="secs">' + F.camps.map(function (s) { var r = V.tests.full.sec[s.id]; return '<button class="sec-dot' + (r ? " done" : "") + '" data-full="' + s.id + '" title="' + esc(s.name) + '"><span>' + s.emoji + "</span><small>" + (r ? r.right + "/" + r.n : "▶") + "</small></button>"; }).join("") + "</div>" +
        "<p><b>" + F.done.length + " of " + F.camps.length + " sections done</b>" + (F.n ? " · " + F.pct + "% right so far" : "") + "</p>" +
        (F.finished ? '<button class="btn" id="fullAgain">🔁 Start a new Big Practice Test</button>' : '<button class="btn go big" id="fullGo">' + (F.done.length ? "Next section ➜" : "Start ➜") + "</button>") +
        (V.tests.full.best != null ? '<p class="small">Best whole test: ' + V.tests.full.best + "%</p>" : "") + "</div>" +
      '<div class="card"><h3>⚡ Mini tests</h3><p class="small">' + (KG ? 6 : 10) + ' questions from one camp.</p><div class="pgrid">' + F.camps.map(function (s) {
        var m = V.tests.mini[s.id];
        return '<button class="pcard" data-mini="' + s.id + '"><span class="p-emoji">' + s.emoji + "</span><b>" + esc(s.name) + "</b><small>" + (m ? "Best " + m.best + "%" : "Not tried yet") + "</small></button>";
      }).join("") + "</div></div>" +
      '<div class="card"><h3>🏆 $1 challenges</h3><ul class="grow left">' +
        "<li>" + (tro.indexOf(TP + "full-test") >= 0 ? "✅" : "⬜") + " Score 80% or more on the whole Big Practice Test</li>" +
        "<li>" + (tro.indexOf(TP + "all-camps") >= 0 ? "✅" : "⬜") + " Grow every camp to 🌳 Proficient</li></ul></div>" +
      '<label class="tg pace-tg"><input type="checkbox" id="paceTg"' + (V.pace ? " checked" : "") + "> ⏳ Show the gentle pace bar</label>";
    talk(msg);
    view.querySelectorAll("[data-mini]").forEach(function (b) { b.onclick = function () { sfx.tap(); startTest("mini", b.getAttribute("data-mini")); }; });
    view.querySelectorAll("[data-full]").forEach(function (b) { b.onclick = function () { sfx.tap(); startTest("full", b.getAttribute("data-full")); }; });
    if ($("fullGo")) $("fullGo").onclick = function () { sfx.tap(); startTest("full", F.camps.filter(function (s) { return !V.tests.full.sec[s.id]; })[0].id); };
    if ($("fullAgain")) $("fullAgain").onclick = function () { V.tests.full.sec = {}; save(); testsHome(); };
    $("paceTg").onchange = function () { V.pace = this.checked; save(); };
  }
  function startTest(kind, sid) {
    var s = BY[sid], pool = [];
    s.skills.forEach(function (k) { pool = pool.concat(ITEMS_OF[k.id]); });
    var seen = {}; s.skills.forEach(function (k) { Object.keys(obj((V.skills[k.id] || {}).seen)).forEach(function (id) { seen[id] = 1; }); });
    var items = LG.testItems(pool, KG ? (kind === "full" ? 5 : 6) : (kind === "full" ? 8 : 10), Math.random, seen);
    if (!items.length) { toast("🚧 Nothing here yet!"); return; }
    T = { kind: kind, sub: s, items: items.map(prepare), ans: items.map(function () { return null; }), i: 0, t0: Date.now(), done: false, tip: pick(TIPS) };
    if (window.Tracker && Tracker.log) Tracker.log("lesson", "start", { item: "Practice test: " + s.name });
    setTop("📝 " + s.emoji + " " + s.name, true);
    view.innerHTML = scoutRow("Smart tip: " + T.tip) + '<div class="card"><h3>' + (kind === "full" ? "🏔️ Big Practice Test: " : "⚡ Mini test: ") + s.emoji + " " + esc(s.name) + "</h3>" +
      "<p>" + T.items.length + " questions · one answer each · no hints</p><p>💡 " + esc(T.tip) + "</p></div>" +
      '<div class="row nav"><span></span><button class="btn go big" id="tGo">I\'m ready! ➜</button></div>';
    say("Smart tip: " + T.tip);
    $("tGo").onclick = function () { hush(); T.t0 = Date.now(); startPace(); testAsk(); };
  }
  function startPace() { stopPace(); if (V.pace) paceTimer = setInterval(drawPace, 5000); }
  function stopPace() { if (paceTimer) { clearInterval(paceTimer); paceTimer = null; } }
  function drawPace() {
    var b = $("paceBar"); if (!b || !T) return;
    var P = LG.pace(Date.now() - T.t0, T.items.length);
    b.querySelector("i").style.width = Math.round(P.r * 100) + "%"; b.querySelector("span").textContent = P.word;
  }
  function testAsk() {
    var q = T.items[T.i], it = q.it, n = T.items.length, listen = it.fmt === "listen" || !!it.say;
    var noVoice = S.mute || !window.speechSynthesis;
    view.innerHTML =
      (V.pace ? '<div class="pace" id="paceBar"><i></i><span></span></div>' : "") +
      '<div class="t-sheet" aria-label="Answer sheet">' + T.items.map(function (x, i) {
        return '<button class="t-row' + (i === T.i ? " now" : "") + (T.ans[i] != null ? " ans" : "") + '" data-go="' + i + '"><b>' + (i + 1) + "</b>" + x.opts.map(function (o, j) { return '<i class="' + (T.ans[i] === j ? "on" : "") + '">' + LET[j] + "</i>"; }).join("") + "</button>";
      }).join("") + "</div>" +
      (it.p ? passageCard(it.p, window.innerWidth >= 700) : "") +
      '<div class="card q-card fmt-' + it.fmt + '" id="tCard"><p class="t-num">Question ' + (T.i + 1) + " of " + n + "</p>" +
        (it.svg ? '<div class="pic">' + SVG.draw(it.svg, it.alt) + "</div>" : "") +
        (it.show ? '<div class="k-show' + (/\p{Extended_Pictographic}/u.test(it.show) ? "" : " k-words") + '">' + esc(it.show) + "</div>" : "") +
        (it.ctx ? '<div class="ctx">' + md(it.ctx).replace(/_{3,}/g, '<span class="blank">______</span>') + "</div>" : "") +
        (it.vert ? '<div class="vert-wrap"><div class="vert" aria-hidden="true"><span>' + it.vert[0] + '</span><span class="op"><b>' + it.vert[1] + "</b>" + it.vert[2] + '</span><span class="ans"></span></div></div>' : "") +
        '<p class="q-text">' + (it.vert ? (it.vert[1] === "+" ? "Add." : "Subtract.") + ' <span class="sr">' + esc(it.q) + "</span>" : md(it.q)) + "</p>" +
        (listen ? '<div class="row"><button class="btn go" id="hearBtn">🔊 Hear it again</button><button class="btn ghost" id="wordsBtn">👀 Show the words</button></div><p class="say-text" id="sayText"' + (noVoice ? "" : " hidden") + ">" + esc(it.say) + "</p>" : "") +
        '<div class="opts" role="group" aria-label="Answer choices">' + q.opts.map(function (o, i) {
          return '<button class="opt' + kCls(it) + (T.ans[T.i] === i ? " picked" : "") + '" data-i="' + i + '"' + kAria(o, it) + '><span class="let">' + LET[i] + "</span>" + optInner(o, it) + "</button>";
        }).join("") + "</div>" +
        '<div class="row tools"><button class="btn ghost" id="readQ">🔊 Read it</button></div>' +
      "</div>" +
      '<div class="row nav"><button class="btn ghost" id="tPrev"' + (T.i ? "" : " disabled") + ">◀ Back</button>" +
        (T.i < n - 1 ? '<button class="btn ' + (T.ans[T.i] != null ? "go" : "ghost") + '" id="tNext">' + (T.ans[T.i] != null ? "Next ▶" : "Skip for now ▶") + "</button>" : "") +
        '<button class="btn ' + (T.i === n - 1 ? "go big" : "ghost") + '" id="tDone">✅ Finish</button></div>';
    drawPace();
    var choices = function () { return choiceSay(q); };
    var speakQ = function () { say(listen ? it.say + " " + (it.fmt === "kpic" ? plain(it.q) + " " : "The choices are: ") + choices() : (it.show && KG ? showSay(it) : "") + (it.ctx ? plain(it.ctx) + " " : "") + plain(it.q) + " " + choices()); };
    $("readQ").onclick = speakQ;
    if (listen) { $("hearBtn").onclick = function () { say(it.say, 0.88); }; $("wordsBtn").onclick = function () { $("sayText").hidden = false; }; speakQ(); }
    else if (KG) speakQ();      // little ones hear every test question (the real KG test is read aloud too)
    var rp = $("readP"); if (rp) rp.onclick = function (e) { e.preventDefault(); e.stopPropagation(); var P = D.passages[it.p]; say(P.title + ". " + P.text.map(function (t) { return t.replace(/^## |^> /, ""); }).join(" "), 0.88); };
    view.querySelectorAll(".opt").forEach(function (b) { b.onclick = function () { testPick(+b.getAttribute("data-i")); }; });
    view.querySelectorAll("[data-go]").forEach(function (b) { b.onclick = function () { hush(); T.i = +b.getAttribute("data-go"); testAsk(); }; });
    $("tPrev").onclick = function () { hush(); if (T.i) { T.i--; testAsk(); } };
    if ($("tNext")) $("tNext").onclick = function () { hush(); T.i++; testAsk(); };
    $("tDone").onclick = function () { hush(); testFinishAsk(); };
  }
  function testPick(i) {
    T.ans[T.i] = i; sfx.tap();
    view.querySelectorAll(".opt").forEach(function (b, j) { b.classList.toggle("picked", j === i); });
    var row = view.querySelector('[data-go="' + T.i + '"]');
    if (row) { row.classList.add("ans"); row.querySelectorAll("i").forEach(function (x, j) { x.className = j === i ? "on" : ""; }); }
    var nx = $("tNext"); if (nx) { nx.textContent = "Next ▶"; nx.className = "btn go"; nx.focus(); }
  }
  // leaving mid-test: nothing to lose if nothing is answered; otherwise ask in the app (no browser dialogs)
  function confirmLeave() {
    if (T.ans.every(function (a) { return a == null; })) return true;
    var d = popup("<h2>Leave this test?</h2><p>Your answers in this section will not be saved.</p>" + '<button class="btn ghost" id="leaveYes">Leave the test</button>', "Keep going");
    $("leaveYes").onclick = function () { d.remove(); stopPace(); testsHome(); };
    return false;
  }
  function testFinishAsk() {
    var blank = T.ans.filter(function (a) { return a == null; }).length;
    if (!blank) { testFinish(); return; }
    var d = popup("<h2>🤔 " + blank + " skipped</h2><p>You skipped " + blank + " question" + (blank > 1 ? "s" : "") + ". A guess is better than a blank! Go back to " + (blank > 1 ? "them" : "it") + "?</p>" +
      '<button class="btn ghost" id="finAnyway">Finish anyway</button>', "↩️ Go back");
    d.querySelector("[data-close]").addEventListener("click", function () { T.i = T.ans.indexOf(null); testAsk(); });
    $("finAnyway").onclick = function () { d.remove(); testFinish(); };
  }
  function testFinish() {
    stopPace(); hush();
    T.done = true;
    var R = LG.testScore(T.items, T.ans), now = Date.now(), s = T.sub;
    T.items.forEach(function (q, i) { var ok = T.ans[i] === q.good; LG.answer(V.skills, q.it.skill, q.it.id, ok ? 0 : 1, false, ok); });
    if (window.Tracker) T.items.forEach(function (q, i) { Tracker.answer(T.ans[i] === q.good, "Iowa " + (KG ? "KG " : "") + "practice test: " + s.name, { item: q.it.id, fmt: q.it.fmt }); });
    var extra = "";
    if (T.kind === "mini") {
      var m = V.tests.mini[s.id] = obj(V.tests.mini[s.id]); m.last = R.pct; m.best = Math.max(m.best || 0, R.pct); m.at = now;
    } else {
      V.tests.full.sec[s.id] = { right: R.right, n: R.n, at: now };
      var F = fullState();
      if (F.finished) {
        V.tests.full.best = Math.max(V.tests.full.best || 0, F.pct); V.tests.full.last = F.pct; V.tests.full.at = now;
        extra = '<div class="new-stk"><span>🏔️</span><b>Whole Big Practice Test: ' + F.pct + "% right!</b></div>";
        if (F.pct >= 80 && giveTrophy(TP + "full-test", "Big Practice Test 80%+")) { extra += '<div class="new-stk"><span>🏆</span><b>$1 challenge won! Ask a grown-up to check the Dollar Bank.</b></div>'; confetti(80); }
      }
    }
    V.hist.push({ t: now, k: "test:" + T.kind, sub: s.id, first: R.right, n: R.n, feel: "" }); if (V.hist.length > 60) V.hist.shift();
    addPoints(10); checkStickers(); save(); hud();
    if (window.Tracker) Tracker.complete("test-" + T.kind + "-" + s.id, R.right, R.n, { item: "Practice test: " + s.name, pct: R.pct });
    var stars = R.pct >= 80 ? 3 : R.pct >= 60 ? 2 : 1;
    var head = stars === 3 ? "Wow! A super test score!" : stars === 2 ? "Nice work! You're getting test-ready." : "You finished! Let's look at the tricky ones together.";
    var wrong = T.items.map(function (q, i) { return i; }).filter(function (i) { return T.ans[i] !== T.items[i].good; });
    var FS = fullState();
    view.innerHTML = scoutRow(head) + '<div class="card party"><div class="stars-big">' + "⭐".repeat(stars) + '<span class="off">' + "⭐".repeat(3 - stars) + "</span></div>" +
      "<p><b>" + R.right + " of " + R.n + "</b> right (" + R.pct + "%)" + (T.kind === "full" ? " · section " + FS.done.length + " of " + FS.camps.length : "") + "</p>" +
      '<ul class="grow">' + Object.keys(R.bySkill).map(function (k) { var b = R.bySkill[k]; return "<li>" + (b.right === b.n ? "✅" : "🌱") + " <b>" + esc(SKILL[k].k.name) + "</b>: " + b.right + " of " + b.n + "</li>"; }).join("") + "</ul>" + extra +
      "</div>" +
      '<div class="row nav">' + (wrong.length ? '<button class="btn" id="revBtn">🔍 Look at my mistakes (' + wrong.length + ")</button>" : "<span></span>") + '<button class="btn go big" id="tBack">📝 Back to tests</button></div>';
    sfx.fanfare(); confetti(stars * 20); say(head);
    $("tBack").onclick = testsHome;
    if ($("revBtn")) $("revBtn").onclick = function () { testReview(wrong); };
  }
  function testReview(wrong) {
    setTop("🔍 Mistakes", true);
    view.innerHTML = scoutRow("Mistakes help your brain grow. Let's see what happened!") + wrong.map(function (i) {
      var q = T.items[i], it = q.it, mine = T.ans[i];
      return '<div class="card review"><p class="t-num">Question ' + (i + 1) + "</p>" + (it.p ? '<p class="small">' + D.passages[it.p].emoji + " " + esc(D.passages[it.p].title) + "</p>" : "") +
        (it.ctx ? '<div class="ctx">' + md(it.ctx).replace(/_{3,}/g, '<span class="blank">______</span>') + "</div>" : "") +
        (it.svg ? '<div class="pic">' + SVG.draw(it.svg, it.alt) + "</div>" : "") +
        '<p class="q-text">' + md(it.fmt === "listen" ? it.say : it.q) + "</p>" +
        (mine != null ? '<p class="rv-no">✗ You chose ' + LET[mine] + ": " + optPlain(q.opts[mine], it) + "</p>" : '<p class="rv-no">⬜ Skipped</p>') +
        '<p class="rv-yes">✓ Answer ' + LET[q.good] + ": " + optPlain(q.opts[q.good], it) + "</p><p>🦉 " + esc(it.why) + "</p></div>";
    }).join("") + '<div class="row nav"><span></span><button class="btn go big" id="tBack">📝 Back to tests</button></div>';
    say("Mistakes help your brain grow. Let's see what happened!");
    $("tBack").onclick = testsHome;
  }

  /* ============================================================
     BRAIN BREAKS (Phase 7): two quick games, no mistakes count.
     A wrong tap only wiggles and Scout gives a friendly nudge.
     Word Builder: put the word part on the base that makes a real word.
     Fraction Pizza: tap slices to shade the fraction.
     ============================================================ */
  var B = null;
  function breaksHome() {
    hush(); stopPace(); B = null; Q = null; T = null;
    setTop("🎮 Brain Breaks", true);
    var msg = "Time for a brain break! Pick a game. There's no way to lose.";
    view.innerHTML = scoutRow(msg) + '<div class="pgrid">' +
      (KG ? '<button class="pcard" id="bWord"><span class="p-emoji">🧩</span><b>Sound Builder</b><small>Find the first letter</small></button>' +
        '<button class="pcard" id="bPizza"><span class="p-emoji">🍕</span><b>Pizza Party</b><small>Count the cheesy slices</small></button></div>'
      : '<button class="pcard" id="bWord"><span class="p-emoji">🧩</span><b>Word Builder</b><small>Snap word parts together</small></button>' +
        '<button class="pcard" id="bPizza"><span class="p-emoji">🍕</span><b>Fraction Pizza</b><small>Shade the slices</small></button></div>') +
      '<p class="small center">Brain breaks played: ' + (V.breaks || 0) + "</p>";
    talk(msg);
    $("bWord").onclick = function () { sfx.tap(); startBreak("word"); };
    $("bPizza").onclick = function () { sfx.tap(); startBreak("pizza"); };
  }
  function startBreak(kind) {
    B = { kind: kind, i: 0, rounds: shuffle(kind === "word" ? D.builder : D.pizza).slice(0, 6) };
    if (window.Tracker && Tracker.log) Tracker.log("lesson", "start", { item: "Brain break: " + (kind === "word" ? (KG ? "Sound Builder" : "Word Builder") : (KG ? "Pizza Party" : "Fraction Pizza")) });
    kind === "word" ? wordRound() : pizzaRound();
  }
  function breakDone() {
    V.breaks = (V.breaks || 0) + 1; addPoints(3); save();
    if (window.Tracker) Tracker.complete("break-" + B.kind, B.rounds.length, B.rounds.length, { item: "Brain break" });
    var msg = "Break done! Your brain is refreshed and ready.";
    view.innerHTML = scoutRow(msg) + '<div class="card party"><div class="stars-big">🎉</div><p>+3 ⭐ for taking a smart break!</p></div>' +
      '<div class="row nav"><button class="btn ghost" id="bMore">🎮 Another break</button><button class="btn go big" id="homeB">🗺️ Back to the trail</button></div>';
    sfx.fanfare(); confetti(30); say(msg);
    $("bMore").onclick = breaksHome; $("homeB").onclick = home;
  }
  function breakNext() { B.i++; setTimeout(function () { if (!B) return; if (B.i >= B.rounds.length) breakDone(); else (B.kind === "word" ? wordRound : pizzaRound)(); }, 1300); }
  function wiggle(el) { el.classList.remove("wig"); void el.offsetWidth; el.classList.add("wig"); }
  function wordRound() {
    var r = B.rounds[B.i], bases = shuffle([r.good].concat(r.bad)), shape = r.pre ? r.part + " + ___" : "___ + " + r.part;
    setTop((KG ? "🧩 Sound Builder " : "🧩 Word Builder ") + (B.i + 1) + "/" + B.rounds.length, true);
    var msg = KG ? "Which letter makes " + r.emoji + " " + r.word + "? It ends with " + r.part + "." : r.pre ? "Which word can wear the prefix " + r.part + "?" : "Which word can take the suffix " + r.part + "?";
    view.innerHTML = scoutRow(msg) + '<div class="card center">' + (KG ? '<div class="k-show">' + r.emoji + "</div>" : "") + '<div class="wb-part" id="wbPart">' + esc(shape) + "</div>" +
      '<div class="wb-bases">' + bases.map(function (b) { return '<button class="wb-base" data-b="' + esc(b) + '">' + esc(b) + "</button>"; }).join("") + "</div></div>";
    talk(msg);
    view.querySelectorAll(".wb-base").forEach(function (btn) {
      btn.onclick = function () {
        var b = btn.getAttribute("data-b"), made = r.pre ? r.part + b : b + r.part;
        if (b === r.good) {
          view.querySelectorAll(".wb-base").forEach(function (x) { x.disabled = true; });
          btn.classList.add("ok"); $("wbPart").innerHTML = "<b>" + esc(r.word) + "</b>"; sfx.ding(); confetti(10);
          talk(r.word + "! A real word!", "", true); breakNext();
        } else { wiggle(btn); sfx.boop(); talk("Hmm, " + made + " isn't a word. Try another!", "", true); }
      };
    });
  }
  function pizzaSvg(n, on) {
    var cx = 100, cy = 100, R = 88, p = "";
    for (var i = 0; i < n; i++) {
      var a0 = -Math.PI / 2 + 2 * Math.PI * i / n, a1 = a0 + 2 * Math.PI / n;
      var x0 = cx + R * Math.cos(a0), y0 = cy + R * Math.sin(a0), x1 = cx + R * Math.cos(a1), y1 = cy + R * Math.sin(a1);
      p += '<path class="slice' + (on[i] ? " on" : "") + '" data-s="' + i + '" role="button" tabindex="0" aria-pressed="' + !!on[i] + '" aria-label="Slice ' + (i + 1) + '" d="M' + cx + " " + cy + " L" + x0.toFixed(1) + " " + y0.toFixed(1) + " A" + R + " " + R + " 0 0 1 " + x1.toFixed(1) + " " + y1.toFixed(1) + ' Z"/>';
    }
    return '<svg class="pizza" viewBox="0 0 200 200" role="group" aria-label="Pizza with ' + n + ' equal slices"><circle cx="100" cy="100" r="95" class="crust"/>' + p + "</svg>";
  }
  function pizzaRound() {
    var r = B.rounds[B.i], top = r[0], bot = r[1], on = [];
    setTop((KG ? "🍕 Pizza Party " : "🍕 Fraction Pizza ") + (B.i + 1) + "/" + B.rounds.length, true);
    var msg = KG ? "Tap slices to put cheese on " + r[2] + "." : "Tap slices to put cheese on " + r[2] + " of the pizza.";
    view.innerHTML = scoutRow(msg) + '<div class="card center">' + (KG ? '<div class="k-show">' + top + "</div>" : '<div class="frac-big"><span>' + top + "</span><span>" + bot + "</span></div>") +
      '<div id="pz"></div><p class="small" id="pzN">0 of ' + bot + ' slices</p><button class="btn go big" id="pzCheck">✅ Check</button></div>';
    talk(msg);
    function draw() {
      $("pz").innerHTML = pizzaSvg(bot, on);
      var n = on.filter(Boolean).length; $("pzN").textContent = n + " of " + bot + " slices";
      $("pz").querySelectorAll(".slice").forEach(function (s) {
        var tog = function () { var i = +s.getAttribute("data-s"); on[i] = !on[i]; sfx.tap(); draw(); };
        s.onclick = tog; s.onkeydown = function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tog(); } };
      });
    }
    draw();
    $("pzCheck").onclick = function () {
      var n = on.filter(Boolean).length;
      if (n === top) { this.disabled = true; sfx.ding(); confetti(10); talk("Yum! " + top + " out of " + bot + " slices is " + r[2] + "!", "", true); breakNext(); }
      else { wiggle($("pz")); sfx.boop(); talk("You have " + n + " slice" + (n === 1 ? "" : "s") + ". " + r[2].charAt(0).toUpperCase() + r[2].slice(1) + " needs " + top + " of the " + bot + ". " + (n < top ? "Add more!" : "Take some off!"), "", true); }
    };
  }

  /* ============================================================
     STICKER BOOK & JOKE VAULT
     ============================================================ */
  function stickerBook() {
    popup("<h2>🎟️ My Sticker Book</h2><div class=\"stk-grid\">" + D.stickers.map(function (s) {
      var has = V.stickers.indexOf(s.id) >= 0;
      return '<div class="stk' + (has ? "" : " off") + '"><span>' + (has ? s.e : "❔") + "</span><b>" + esc(s.name) + "</b><small>" + esc(s.why) + "</small></div>";
    }).join("") + '</div><p class="small">' + V.stickers.length + " of " + D.stickers.length + " stickers</p>");
  }
  function jokeVault() {
    var list = D.jokes.slice(0, V.jokes);
    var d = popup("<h2>😂 Scout's Joke Vault</h2>" + (list.length ? "<p>Tap a joke to see the funny part!</p>" + list.map(function (j, i) {
      return '<button class="joke" data-j="' + i + '"><span class="j-q">' + esc(j[0]) + '</span><span class="j-a" hidden>' + esc(j[1]) + "</span></button>";
    }).join("") : "<p>Finish a quest to unlock your first joke! 🔐</p>") + '<p class="small">' + list.length + " of " + D.jokes.length + " jokes unlocked</p>");
    d.querySelectorAll("[data-j]").forEach(function (b) {
      b.onclick = function () { var a = b.querySelector(".j-a"); a.hidden = false; var j = list[+b.getAttribute("data-j")]; say(j[0]).then(function (ok) { if (ok) say(j[1]); }); };
    });
  }

  /* ============================================================
     GROWN-UPS (parent PIN)
     ============================================================ */
  function grownUps() {
    hush();
    var AP = window.AdminPin;
    if (!AP) { showGrown(); return; }
    AP.gate({ title: APP + ": Grown-ups", back: "index.html", onOpen: showGrown });
  }
  function showGrown() {
    Q = null;
    setTop("👪 Grown-ups", true);
    var c = cfg(), days = null;
    if (c.date) { days = Math.ceil((new Date(c.date + "T00:00:00").getTime() - Date.now()) / 86400000); }
    var rows = [];
    SUBS.forEach(function (s) {
      if (s.tour || !s.ready) return;
      s.skills.forEach(function (k) {
        if (!ITEMS_OF[k.id].length) return;
        var r = LG.report(V.skills[k.id]), info = LG.levelInfo(r.level);
        rows.push("<tr><td>" + s.emoji + " " + esc(s.name) + "</td><td>" + esc(k.name) + "</td><td>" + info.leaf + " " + info.name + "</td><td>" + r.n + "</td><td>" + (r.n ? r.acc + "%" : "–") + "</td><td>" + (r.n ? r.hint + "%" : "–") + "</td><td>" + (r.lucky || "") + "</td><td>" +
          (r.n ? (LG.isDue(V.skills[k.id]) ? "due now" : "in " + (r.due - LG.today()) + " d") : "–") + "</td></tr>");
      });
    });
    view.innerHTML = '<div class="card grown">' +
      "<h2>👪 Grown-up corner" + (ME ? ": " + esc(ME.name) : "") + "</h2>" +
      '<p class="small left">Practice results here are for learning only. They are not Iowa Assessments scores and do not predict them.</p>' +
      '<p class="small left">' + (KG ? "This is the <b>Kindergarten</b> trek (Iowa Levels 5–6 style). " : "This is the <b>Grade 3</b> trek (Iowa Level 9 style). ") +
        '<a href="#g=' + (KG ? "g3" : "kg") + '">Switch to the ' + (KG ? "Grade 3" : "Kindergarten") + ' trek</a> (each keeps its own progress).</p>' +
      "<h3>🗓️ Test day</h3>" +
      '<p class="left"><label>Test date: <input type="date" id="dateIn" value="' + esc(c.date || "") + '"></label> ' + (days != null ? "<b>" + (days >= 0 ? days + " days to go" : "Test day has passed") + "</b>" : "") + "</p>" +
      '<p class="small left">The weekly plan below counts back from this date. Children never see a countdown, only "this week\'s focus".</p>' +
      planHtml() +
      "<h3>🏕️ Camps to practice</h3>" + '<p class="small left">Switch off any part your school\'s test does not include. It hides that camp for every learner on this device.</p>' +
      '<div class="toggles">' + SUBS.filter(function (s) { return !s.tour; }).map(function (s) {
        return '<label class="tg"><input type="checkbox" data-sub="' + s.id + '"' + (c.off.indexOf(s.id) < 0 ? " checked" : "") + "> " + s.emoji + " " + esc(s.name) + (s.ready ? "" : ' <small>(phase ' + s.phase + ")</small>") + "</label>";
      }).join("") + "</div>" +
      "<h3>🌳 Skills</h3>" +
      (rows.length ? '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Camp</th><th>Skill</th><th>Level</th><th>Answers</th><th>First try, no hint</th><th>Hints used</th><th>Lucky?</th><th>Next review</th></tr></thead><tbody>' + rows.join("") + "</tbody></table></div>" : "<p>No skills yet.</p>") +
      '<p class="small left"><b>How to read this:</b> "First try, no hint" counts the last 10 answers. "Lucky?" counts quests that went well but felt tricky to your child: worth a quick chat. Levels only move up after good results on different days.</p>' +
      "<h3>📅 Recent quests</h3>" +
      (V.hist.length ? '<ul class="hist">' + V.hist.slice(-10).reverse().map(function (h) {
        var s = BY[h.sub] || (h.sub === "diag" ? { emoji: "🔎", name: "Starting Check" } : {}); return "<li>" + new Date(h.t).toLocaleDateString() + " · " + (s.emoji || "") + " " + esc(s.name || h.sub) + " · " + h.first + " of " + h.n + " first try · felt " + esc(h.feel || "") + "</li>";
      }).join("") + "</ul>" : "<p>No quests yet.</p>") +
      "</div>";
    $("dateIn").onchange = function () { var c2 = cfg(); c2.date = this.value || ""; put(K.cfg, c2); showGrown(); };
    view.querySelectorAll("[data-sub]").forEach(function (b) {
      b.onchange = function () {
        var c2 = cfg(), id = b.getAttribute("data-sub"), i = c2.off.indexOf(id);
        if (b.checked && i >= 0) c2.off.splice(i, 1); else if (!b.checked && i < 0) c2.off.push(id);
        put(K.cfg, c2); toast(b.checked ? "Camp switched on" : "Camp switched off");
      };
    });
  }

  /* ---------------- wiring ---------------- */
  $("backBtn").onclick = function () { if (B) { if (B.kind) breaksHome(); else home(); } else if (T) { if (T.done || confirmLeave()) testsHome(); } else if (Q && Q.diag) diagHome(); else if (Q) camp(Q.sub.id); else home(); };
  $("stkPill").onclick = stickerBook;
  $("muteBtn").onclick = function () { S.mute = !S.mute; localStorage.setItem(K.mute, S.mute ? "1" : "0"); if (S.mute) hush(); hud(); };
  document.addEventListener("keydown", function (e) {
    if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    var q = Q && Q.items[Q.i];
    var k = e.key.toUpperCase(), li = LET.indexOf(k);
    if (T && !T.done && $("tCard") && li >= 0 && li < T.items[T.i].opts.length) { e.preventDefault(); testPick(li); return; }
    if (q && !q.over && li >= 0 && li < q.opts.length && $("qNav")) { e.preventDefault(); choose(li); return; }
    if ((e.key === "Enter" || e.key === " ") && document.activeElement === document.body) {
      var n = $("nextQ") || $("toQ"); if (n && !n.disabled) { e.preventDefault(); n.click(); }
    }
  });
  window.__ip = { b: function () { return B; }, t: function () { return T; }, q: function () { return Q && Q.items[Q.i]; }, state: function () { return V; }, plan: function () { return plan(); } };   // for tests
  save(); hud();
  home();
})();
