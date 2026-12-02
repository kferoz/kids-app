/* ============================================================
   Pip's Word Builder Lab: app (Grade 3 prefixes, suffixes, roots)
   ------------------------------------------------------------
   Each experiment (lesson) has 3 steps:
     1 🧪 Build: snap word-part blocks together. The meanings add
       up, e.g. un- (not) + happy → unhappy, "not happy"
     2 🎯 Quiz: mixed games, 2 tries each
     3 🎉 Party: stars, a sticker, and the joke goes in the Joke Box
   Experiments open in order. The last one is the Master Challenge:
   8 of 10 right on the first try wins the trophy, a $1 challenge
   in js/dollars.js.

   Quiz games:
     build   tap blocks into the slots to make the word for a meaning
     split   pick where the blocks join (un | happy)
     meaning what does the word mean?
     affix   what does this block mean?
     blank   which built word fits the sentence?
     family  one root, many words: tap every block that makes a real word

   Storage (per learner via profile-store):
     wl_points  number            wl_lessons {id: {done, stars, best}}
     wl_stickers [lesson id]      wl_trophies [master|allstars]
     wl_jokes   [lesson id]       wl_stats {answered, first, built, families}
     wl_mute    "1"|"0"
   ============================================================ */
(function () {
  "use strict";

  var D = window.WL_DATA, LESSONS = D.lessons, MORPH = D.morph, APP = "wordlab";
  var K = { pts: "wl_points", les: "wl_lessons", stk: "wl_stickers", tro: "wl_trophies", jokes: "wl_jokes", stats: "wl_stats", mute: "wl_mute" };
  var $ = function (id) { return document.getElementById(id); };
  var view = $("view");

  function get(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function obj(v) { return v && typeof v === "object" && !Array.isArray(v) ? v : {}; }
  function arr(v) { return Array.isArray(v) ? v : []; }

  function kid() {
    try {
      var id = localStorage.getItem("hub_activeKid"), kids = JSON.parse(localStorage.getItem("hub_kids") || "[]");
      for (var i = 0; i < kids.length; i++) if (String(kids[i].id) === String(id)) return kids[i];
    } catch (e) {}
    return null;
  }
  var ME = kid();
  var ALLW = [];
  LESSONS.forEach(function (L) { L.words.forEach(function (w) { ALLW.push(w); }); });
  function wordsOf(L) { return L.master ? ALLW : L.words; }

  var S = {
    points: +get(K.pts, 0) || 0, lessons: obj(get(K.les, {})), stickers: arr(get(K.stk, [])), trophies: arr(get(K.tro, [])),
    jokes: arr(get(K.jokes, [])), stats: obj(get(K.stats, {})), mute: localStorage.getItem(K.mute) === "1"
  };
  function save() { put(K.pts, S.points); put(K.les, S.lessons); put(K.stk, S.stickers); put(K.tro, S.trophies); put(K.jokes, S.jokes); put(K.stats, S.stats); }
  function addPoints(n) { S.points += n; put(K.pts, S.points); hud(); }
  function stat(k, n) { S.stats[k] = (S.stats[k] || 0) + (n || 1); put(K.stats, S.stats); }

  /* ---------------- voice & sound ---------------- */
  // how the voice says a block on its own (it would spell "re" as R-E)
  var SAYP = { "un-": "un", "re-": "ree", "pre-": "pree", "dis-": "diss", "mis-": "miss", "non-": "non", "-ful": "full", "-less": "less",
    "-er": "er", "-or": "or", "-ly": "lee", "-y": "ee", "-able": "able", "-ness": "ness", "tele-": "tella", "auto-": "auto",
    "photo-": "photo", "trans-": "trans", "ex-": "ex" };
  function sayPart(p) { return SAYP[p] || p.replace(/-/g, ""); }
  var speakToken = 0;
  function say(text, rate) {
    if (S.mute || !window.speechSynthesis || !text) return Promise.resolve(true);
    var my = ++speakToken;
    speechSynthesis.cancel();
    return new Promise(function (res) {
      var t = String(text).replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, "").replace(/_+/g, "blank").replace(/…/g, "blank");
      var u = new SpeechSynthesisUtterance(t), done = false;
      u.lang = "en-US"; u.rate = rate || 0.95; u.pitch = 1.1;
      function fin() { if (!done) { done = true; res(my === speakToken); } }
      u.onend = fin; u.onerror = fin;
      setTimeout(fin, 1500 + t.length * 90);
      speechSynthesis.speak(u);
    });
  }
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
    snap: function () { tone([520, 1040], 0.09, "square", 0.05, 0.08); },
    ding: function () { tone([880, 1320], 0.22, "triangle", 0.09); },
    tap: function () { tone([660], 0.05); },
    boop: function () { tone([320, 250], 0.18, "sine", 0.12); },
    fizz: function () { tone([700, 900, 1100, 1300, 1500], 0.06, "sawtooth", 0.04, 0.04); },
    fanfare: function () { tone([523, 659, 784, 1047], 0.3, "triangle", 0.13); }
  };

  /* ---------------- Pip ---------------- */
  function pipRow(msg) {
    return '<div class="pip-row"><div class="pip" id="pip" aria-hidden="true"><span>🐧</span><i>🧪</i></div>' +
      '<div class="bubble" id="pipSay" role="status" aria-live="polite">' + esc(msg || "") + "</div></div>";
  }
  function pip(mood) { var b = $("pip"); if (!b) return; b.className = "pip " + (mood || ""); void b.offsetWidth; b.classList.add("bop"); }
  function talk(msg, mood, speak) {
    var b = $("pipSay"); if (b) b.textContent = msg;
    pip(mood);
    return speak === false ? Promise.resolve(true) : say(msg);
  }

  /* ---------------- top bar, toast, confetti, popup ---------------- */
  function hud() { $("ptsPill").textContent = "⭐ " + S.points; $("stkPill").textContent = "🎟️ " + S.stickers.length; $("muteBtn").textContent = S.mute ? "🔇" : "🔊"; }
  function confetti(n) {
    var box = $("confetti"), bits = ["🧪", "⚗️", "✨", "⭐", "💥", "🫧", "💙"];
    for (var i = 0; i < n; i++) {
      var s = document.createElement("span"); s.textContent = pick(bits);
      s.style.left = Math.random() * 100 + "vw"; s.style.animationDelay = Math.random() * 0.6 + "s"; s.style.fontSize = 14 + Math.random() * 20 + "px";
      box.appendChild(s); setTimeout(function (x) { x.remove(); }.bind(null, s), 2900);
    }
  }
  function popup(html, onClose) {
    var d = document.createElement("div");
    d.className = "veil"; d.innerHTML = '<div class="pop">' + html + '<button class="btn go big" data-close>OK!</button></div>';
    document.body.appendChild(d);
    d.addEventListener("click", function (e) { if (e.target === d || e.target.hasAttribute("data-close")) { hush(); d.remove(); if (onClose) onClose(); } });
    return d;
  }
  function setTop(title, back) { $("topTitle").textContent = title; $("backBtn").hidden = !back; }

  /* ---------------- blocks ---------------- */
  function kindOf(p) { return /-$/.test(p) ? "pre" : /^-/.test(p) ? "suf" : "root"; }
  function block(p, attrs) {
    return '<span class="blk ' + kindOf(p) + '"' + (attrs || "") + ">" + esc(p) + "</span>";
  }
  function blockBtn(p, attrs) { return '<button class="blk ' + kindOf(p) + '"' + (attrs || "") + ">" + esc(p) + "</button>"; }
  function joinable(w) { return w.p.map(function (p) { return p.replace(/-/g, ""); }).join("") === w.w; }
  function partsLine(w) { return w.p.map(function (p) { return p.replace(/-/g, ""); }).join(" | "); }
  function meaningOf(p) { return MORPH[p] || "the root word"; }
  function hiSentence(w) { return esc(w.sent).replace(new RegExp("\\b" + w.w + "\\b", "i"), function (m) { return "<mark>" + m + "</mark>"; }); }
  function blankSentence(w) { return w.sent.replace(new RegExp("\\b" + w.w + "\\b", "i"), "_____"); }

  /* ============================================================
     HOME
     ============================================================ */
  function unlocked(i) { return i === 0 || !!(S.lessons[LESSONS[i - 1].id] || {}).done || !!(S.lessons[LESSONS[i].id] || {}).done; }
  function levelTag(i) { var n = LESSONS.length - 1, f = i / Math.max(1, n - 1); return f < 0.3 ? "🐣 Easy" : f < 0.6 ? "🧭 Medium" : f < 0.9 ? "⭐ Hard" : "🏆 Grade level"; }
  function home() {
    hush(); R = null;
    setTop("Pip's Word Builder Lab", false);
    var name = ME ? ME.name : "", done = LESSONS.filter(function (L) { return (S.lessons[L.id] || {}).done; }).length;
    var hello = (name ? "Hi " + name + "! " : "Hi! ") + "I'm Professor Pip! Words are made of building blocks. Snap them together and you can build hundreds of words!";
    view.innerHTML = pipRow(hello) +
      '<div class="home-top"><div class="meter"><b>' + done + " of " + LESSONS.length + ' experiments</b><div class="bar"><i style="width:' + Math.round(100 * done / LESSONS.length) + '%"></i></div></div>' +
        '<div class="home-btns"><button class="btn" id="blockBox">🧰 My Blocks</button><button class="btn" id="jokeBox">😂 Joke Box <span class="badge">' + S.jokes.length + "</span></button></div></div>" +
      '<div class="legend">' + block("pre-") + " front block (prefix) " + block("root") + " root word " + block("-suf") + " end block (suffix)</div>" +
      '<ol class="path">' + LESSONS.map(function (L, i) {
        var r = S.lessons[L.id] || {}, open = unlocked(i);
        return '<li><button class="lesson' + (r.done ? " done" : "") + (L.master ? " master" : "") + '" data-l="' + i + '"' + (open ? "" : " disabled") + ">" +
          '<span class="l-num">' + (open ? (i + 1) : "🔒") + '</span><span class="l-emoji">' + L.emoji + "</span>" +
          '<span class="l-text"><b>' + esc(L.title) + "</b><small>" + (L.master ? "The big challenge!" : levelTag(i) + " · " + L.parts.join("  ")) + "</small></span>" +
          '<span class="l-stars">' + (r.done ? "⭐".repeat(r.stars || 1) + "☆".repeat(3 - (r.stars || 1)) : open ? "▶️" : "") + "</span></button></li>";
      }).join("") + "</ol>";
    talk(hello);
    $("jokeBox").onclick = jokeBox;
    $("blockBox").onclick = blockBox;
    view.querySelectorAll("[data-l]").forEach(function (b) { b.onclick = function () { sfx.tap(); startLesson(+b.getAttribute("data-l")); }; });
  }
  // every block from the experiments the kid has opened, with its meaning
  function blockBox() {
    var seen = [];
    LESSONS.forEach(function (L, i) { if (unlocked(i)) L.parts.forEach(function (p) { if (seen.indexOf(p) < 0) seen.push(p); }); });
    var d = popup("<h2>🧰 My Blocks</h2><p>Tap a block to hear it.</p><div class=\"bbox\">" + seen.map(function (p) {
      return '<button class="bb" data-p="' + esc(p) + '">' + block(p) + "<span>" + esc(meaningOf(p)) + "</span></button>";
    }).join("") + '</div><p class="small">Open more experiments to fill your box!</p>');
    d.querySelectorAll("[data-p]").forEach(function (b) { b.onclick = function () { var p = b.getAttribute("data-p"); say(sayPart(p) + ". It means " + meaningOf(p).replace("…", "blank")); }; });
  }
  function jokeBox() {
    var list = LESSONS.filter(function (L) { return S.jokes.indexOf(L.id) >= 0; });
    var d = popup("<h2>😂 Pip's Joke Box</h2>" + (list.length ? "<p>Tap a joke to see the funny part!</p>" + list.map(function (L) {
      return '<button class="joke" data-j="' + L.id + '"><span class="j-q">' + L.emoji + " " + esc(L.joke.q) + '</span><span class="j-a" hidden>' + esc(L.joke.a) + "</span></button>";
    }).join("") : "<p>Finish an experiment to put its joke in the box! 🎁</p>") + '<p class="small">' + list.length + " of " + LESSONS.length + " jokes collected</p>");
    d.querySelectorAll("[data-j]").forEach(function (b) {
      b.onclick = function () {
        var a = b.querySelector(".j-a"), q = b.querySelector(".j-q").textContent;
        if (a.hidden) { a.hidden = false; say(q).then(function (ok) { if (ok) { tone([500, 700, 600, 900], 0.12, "square", 0.09, 0.05); say(a.textContent); } }); }
        else say(a.textContent);
      };
    });
  }

  /* ============================================================
     LESSON
     ============================================================ */
  var R = null;
  var STEPS = ["🧪 Build", "🎯 Quiz", "🎉 Party"];
  function stepper(n) { return '<div class="steps">' + STEPS.map(function (s, i) { return '<span class="' + (i < n ? "done" : i === n ? "now" : "") + '">' + s + "</span>"; }).join("") + "</div>"; }
  function startLesson(i) {
    var L = LESSONS[i];
    R = { i: i, L: L, k: -1, q: 0, first: 0, total: 0, qs: [] };
    setTop(L.emoji + " " + L.title, true);
    if (window.Tracker && Tracker.log) Tracker.log("lesson", "start", { item: L.title });
    if (L.master) { masterIntro(); return; }
    partsCard();
  }

  /* ---------- 1 Build: the new blocks, then snap each word ---------- */
  function partsCard() {
    var L = R.L;
    view.innerHTML = stepper(0) + pipRow(L.intro) +
      '<div class="card"><h3>🧰 New blocks</h3><div class="bbox">' + L.parts.map(function (p) {
        return '<button class="bb" data-p="' + esc(p) + '">' + block(p) + "<span>means <b>" + esc(meaningOf(p)) + "</b></span></button>";
      }).join("") + "</div>" +
      '<p class="small">' + (L.parts.some(function (p) { return kindOf(p) === "pre"; }) ? "Front blocks go BEFORE the root. " : "") +
        (L.parts.some(function (p) { return kindOf(p) === "suf"; }) ? "End blocks go AFTER the root." : "") + "</p></div>" +
      '<div class="row nav"><span></span><button class="btn go big" id="nextW">Start building ➜</button></div>';
    say(L.intro);
    view.querySelectorAll("[data-p]").forEach(function (b) { b.onclick = function () { var p = b.getAttribute("data-p"); say(sayPart(p) + " means " + meaningOf(p).replace("…", "blank")); }; });
    $("nextW").onclick = function () { hush(); R.k = 0; learn(); };
  }
  function learn() {
    var L = R.L, w = L.words[R.k], last = R.k === L.words.length - 1;
    view.innerHTML = stepper(0) + pipRow("Snap the blocks together!") +
      '<div class="card word-card">' +
        '<div class="w-count">Word ' + (R.k + 1) + " of " + L.words.length + "</div>" +
        '<div class="bench" id="bench">' + w.p.map(function (p, i) {
          return (i ? '<span class="plus">+</span>' : "") + '<span class="bcol">' + block(p) + '<small>' + esc(meaningOf(p)) + "</small></span>";
        }).join("") + "</div>" +
        '<div class="result" id="result" hidden><div class="w-pic" aria-hidden="true">' + w.e + '</div><div class="w-word">' + esc(w.w) + "</div>" +
          '<p class="formula">' + w.p.map(function (p) { return "<b>" + esc(p) + "</b> (" + esc(meaningOf(p)) + ")"; }).join(" + ") + "</p>" +
          '<p class="mean">💡 ' + esc(w.mean) + '</p><p class="sent">' + hiSentence(w) + "</p>" +
          (w.tip ? '<p class="tip">✏️ Spelling trick: ' + esc(w.tip) + "</p>" : "") + "</div>" +
        '<div class="row"><button class="btn go big" id="snapBtn">⚡ Snap it!</button><button class="btn" id="hearW" hidden>🔊 Hear it again</button></div>' +
      "</div>" +
      '<div class="row nav"><button class="btn ghost" id="prevW">⬅ Back</button><button class="btn go big" id="nextW" disabled>' + (last ? "Memory trick ➜" : "Next word ➜") + "</button></div>";
    var line = w.p.map(sayPart).join(", plus, ") + ", makes " + w.w + ". " + w.w + " means " + w.mean + ". " + (w.tip ? w.tip + " " : "") + w.sent;
    say("Snap " + w.p.map(sayPart).join(" and ") + " together!");
    $("snapBtn").onclick = function () {
      sfx.snap(); setTimeout(sfx.fizz, 160);
      $("bench").classList.add("snapped"); $("snapBtn").hidden = true; $("hearW").hidden = false; $("nextW").disabled = false;
      setTimeout(function () { var r = $("result"); if (r) r.hidden = false; pip("happy"); stat("built"); say(line); }, 450);
    };
    $("hearW").onclick = function () { say(line); };
    $("prevW").onclick = function () { hush(); if (R.k) { R.k--; learn(); } else partsCard(); };
    $("nextW").onclick = function () { hush(); if (last) trick(); else { R.k++; learn(); } };
  }
  function trick() {
    var L = R.L;
    view.innerHTML = stepper(0) + pipRow("Here's a trick to remember it!") +
      '<div class="card trick-card"><h3>🧠 Memory Trick</h3><p>' + esc(L.trick) + "</p></div>" +
      '<div class="card joke-card"><h3>😂 Pip\'s Joke Beaker</h3><p class="j-q">' + esc(L.joke.q) + '</p>' +
        '<button class="btn" id="punch">🧪 Shake the beaker for the answer!</button><p class="j-a" id="jA" hidden>' + esc(L.joke.a) + "</p></div>" +
      '<div class="row nav"><button class="btn ghost" id="backW">⬅ Words</button><button class="btn go big" id="toQuiz">🎯 Start the quiz!</button></div>';
    say("Memory trick! " + L.trick);
    $("punch").onclick = function () {
      sfx.fizz(); $("jA").hidden = false; $("punch").hidden = true; pip("laugh");
      say(L.joke.q).then(function (ok) { if (ok) say(L.joke.a); });
    };
    $("backW").onclick = function () { R.k = L.words.length - 1; learn(); };
    $("toQuiz").onclick = startQuiz;
  }
  function masterIntro() {
    var L = R.L;
    view.innerHTML = stepper(1) + pipRow(L.intro) +
      '<div class="card trick-card"><h3>🏆 ' + esc(L.title) + "</h3><p>" + L.quiz.length + " questions with words from every experiment. Get " + passMark(L) + " right on the first try to win the trophy!</p>" +
        '<p class="tip"><b>Remember:</b> ' + esc(L.trick) + "</p></div>" +
      '<div class="row nav"><span></span><button class="btn go big" id="toQuiz">🧪 I\'m ready!</button></div>';
    say(L.intro);
    $("toQuiz").onclick = startQuiz;
  }
  function passMark(L) { return Math.ceil(L.quiz.length * 0.8); }

  /* ---------- 2 Quiz ---------- */
  var FAM_FROM = 4;   // family questions use experiments from l5 on (the first with end blocks)
  function makeQuestion(kind, used) {
    var pool = wordsOf(R.L);
    function fresh(list) { var f = list.filter(function (w) { return used.indexOf(w.w) < 0; }); return f.length ? f : list; }
    if (kind === "family") {
      var fam = pick(D.families.filter(function (f) { return used.indexOf("fam:" + f.root) < 0; }));
      var real = Object.keys(fam.real), opts = shuffle(real.concat(shuffle(fam.fake).slice(0, Math.max(2, 6 - real.length))));
      return { kind: "family", fam: fam, opts: opts, key: "fam:" + fam.root };
    }
    var cand = kind === "split" ? pool.filter(joinable) : kind === "affix" ? pool.filter(function (w) { return w.p.some(function (p) { return MORPH[p]; }); }) : pool;
    var w = pick(fresh(cand.length ? cand : pool)), q = { kind: kind, w: w, key: w.w };
    function others(n, f) { return shuffle(pool.concat(ALLW).filter(function (x, i, a) { return x !== w && a.indexOf(x) === i && (!f || f(x)); })).slice(0, n); }
    if (kind === "meaning") { var om = []; others(12).forEach(function (x) { if (om.length < 2 && x.mean !== w.mean && om.indexOf(x.mean) < 0) om.push(x.mean); }); q.opts = shuffle([w.mean].concat(om)); q.good = w.mean; }
    else if (kind === "blank") { q.opts = shuffle([w.w].concat(others(2).map(function (x) { return x.w; }))); q.good = w.w; }
    else if (kind === "affix") {
      var ps = w.p.filter(function (p) { return MORPH[p]; }), part = R.L.master ? pick(ps) : (ps.filter(function (p) { return R.L.parts.indexOf(p) >= 0; })[0] || pick(ps));
      var bad = [];
      shuffle(Object.keys(MORPH)).forEach(function (k) { var m = MORPH[k]; if (bad.length < 2 && m !== MORPH[part] && bad.indexOf(m) < 0) bad.push(m); });
      q.part = part; q.good = MORPH[part]; q.opts = shuffle([q.good].concat(bad));
    }
    else if (kind === "split") {
      var cuts = [], at = 0;
      w.p.slice(0, -1).forEach(function (p) { at += p.replace(/-/g, "").length; cuts.push(at); });
      var good = partsLine(w), wrong = [];
      shuffle([-2, -1, 1, 2]).forEach(function (d) {
        var ci = Math.floor(Math.random() * cuts.length), c2 = cuts.slice(); c2[ci] += d;
        var ok = c2[ci] > 0 && c2[ci] < w.w.length && c2.every(function (x, j) { return !j || x > c2[j - 1]; });
        if (!ok) return;
        var out = [], a = 0; c2.forEach(function (c) { out.push(w.w.slice(a, c)); a = c; }); out.push(w.w.slice(a));
        var s = out.join(" | "); if (wrong.length < 2 && s !== good && wrong.indexOf(s) < 0) wrong.push(s);
      });
      q.good = good; q.opts = shuffle([good].concat(wrong));
    }
    else if (kind === "build") {
      var extra = [];
      shuffle(Object.keys(MORPH).filter(function (k) { return k !== "-y" && kindOf(k) !== "root" && w.p.indexOf(k) < 0; })).forEach(function (k) { if (extra.length < 2) extra.push(k); });
      var other = others(6).map(function (x) { return x.p.filter(function (p) { return kindOf(p) === "root"; })[0]; }).filter(function (r) { return r && w.p.indexOf(r) < 0; })[0];
      if (other) extra.push(other);
      q.tray = shuffle(w.p.concat(extra));
    }
    return q;
  }
  function startQuiz() {
    hush();
    var used = [], kinds = R.L.quiz.filter(function (k) { return k !== "family" || R.i >= FAM_FROM || R.L.master; });
    R.qs = kinds.map(function (k) { var q = makeQuestion(k, used); used.push(q.key); return q; });
    R.q = 0; R.first = 0; R.total = R.qs.length;
    ask();
  }
  function quizFrame(prompt, body) {
    view.innerHTML = stepper(1) + '<div class="q-top"><span>Question ' + (R.q + 1) + " of " + R.total + '</span><div class="bar"><i style="width:' + Math.round(100 * R.q / R.total) + '%"></i></div></div>' +
      pipRow(prompt) + '<div class="card q-card">' + body + "</div>" + '<div class="row nav" id="qNav"></div>';
  }
  function ask() {
    var q = R.qs[R.q]; q.tries = 0; q.over = false;
    var w = q.w;
    if (q.kind === "build") build(q);
    else if (q.kind === "family") family(q);
    else {
      var prompt = { meaning: "What does " + (w && w.w) + " mean?", blank: "Which word fits in the blank?", split: "Where do the blocks join in " + (w && w.w) + "?",
        affix: "What does the block " + q.part + " mean?" }[q.kind];
      var body = q.kind === "blank" ? '<p class="sent big">' + esc(blankSentence(w)).replace("_____", '<span class="blank" id="blank">_____</span>') + "</p>"
        : q.kind === "affix" ? '<div class="bench solo">' + block(q.part) + '</div><p class="small">in the word <b>' + esc(w.w) + "</b> " + w.e + "</p>"
        : '<div class="w-pic sm" aria-hidden="true">' + w.e + '</div><div class="q-word">' + esc(w.w) + "</div>";
      var wide = q.kind === "meaning" || q.kind === "affix";
      quizFrame(prompt, body + '<div class="opts' + (wide ? " wide" : "") + '">' + q.opts.map(function (o) {
        return '<button class="opt" data-a="' + esc(o) + '">' + esc(o) + "</button>";
      }).join("") + "</div>");
      say(q.kind === "blank" ? prompt + " " + blankSentence(w) : q.kind === "affix" ? "What does the block " + sayPart(q.part) + " mean?" : prompt);
      bindOpts(q);
    }
  }
  function explain(q) {
    var w = q.w;
    if (q.kind === "affix") return q.part + " means " + q.good + ".";
    if (q.kind === "split") return w.w + " is " + w.p.join(" + ") + ".";
    return w.w + " means " + w.mean + ".";
  }
  function bindOpts(q) {
    var btns = view.querySelectorAll(".opt[data-a]");
    btns.forEach(function (b) {
      b.onclick = function () {
        if (q.over) return;
        if (q.kind === "meaning" || q.kind === "affix") say(b.textContent);
        if (b.getAttribute("data-a") === q.good) {
          b.classList.add("right"); btns.forEach(function (x) { x.disabled = true; });
          var bl = $("blank"); if (bl) { bl.textContent = q.w.w; bl.classList.add("filled"); }
          right(explain(q));
        } else {
          b.classList.add("wrong"); b.disabled = true;
          wrong(function () {
            btns.forEach(function (x) { if (x.getAttribute("data-a") === q.good) x.classList.add("right"); x.disabled = true; });
            var bl = $("blank"); if (bl) { bl.textContent = q.w.w; bl.classList.add("filled"); }
            return explain(q);
          }, q.kind === "split" ? " Find the root word first." : q.kind === "blank" ? " Think about what each word means." : "");
        }
      };
    });
  }
  function right(msg) {
    var q = R.qs[R.q]; q.over = true;
    var first = q.tries === 0;
    if (first) { R.first++; stat("first"); }
    stat("answered");
    addPoints(first ? 3 : 1); sfx.ding(); confetti(first ? 16 : 8);
    if (window.Tracker) Tracker.answer(first, "Word parts: " + R.L.title, { word: q.w ? q.w.w : q.fam.root, kind: q.kind });
    var p = pick(D.praise);
    talk(p + (msg ? " " + msg : ""), "happy", false); say(p + " " + (msg || "").replace(/\|/g, ""));
    nextBtn();
  }
  function wrong(reveal, hint) {
    var q = R.qs[R.q];
    q.tries++; sfx.boop();
    if (q.tries < 2) { talk(D.kind[Math.floor(Math.random() * 3)] + (hint || " Try one more time!"), "think"); return; }
    q.over = true; stat("answered");
    if (window.Tracker) Tracker.answer(false, "Word parts: " + R.L.title, { word: q.w ? q.w.w : q.fam.root, kind: q.kind });
    var msg = reveal();
    talk(D.kind[3] + " " + msg, "think", false); say("Here's how it goes. " + msg);
    nextBtn();
  }
  function nextBtn() {
    var last = R.q === R.total - 1;
    $("qNav").innerHTML = '<span></span><button class="btn go big" id="nextQ">' + (last ? "🎉 See my score" : "Next ➜") + "</button>";
    $("nextQ").onclick = function () { hush(); if (last) finish(); else { R.q++; ask(); } };
    $("nextQ").focus();
  }

  /* ---------- build: tap the blocks into the slots ---------- */
  function build(q) {
    var w = q.w, slots = [];
    quizFrame("Build the word that means: " + w.mean + "!",
      '<div class="w-pic sm" aria-hidden="true">' + w.e + '</div><p class="mean big">💡 ' + esc(w.mean) + "</p>" +
      '<div class="slots" id="slots">' + w.p.map(function (p, i) { return '<span class="slot" data-s="' + i + '"></span>'; }).join("") + "</div>" +
      '<div class="tray" id="tray">' + q.tray.map(function (p, i) { return blockBtn(p, ' data-t="' + i + '"'); }).join("") + "</div>" +
      '<p class="small">Tap the blocks in order: front, root, end. Tap a block in a slot to take it back.</p>');
    say("Build the word that means " + w.mean + "!");
    function draw() {
      view.querySelectorAll(".slot").forEach(function (s, i) { var t = slots[i]; s.innerHTML = t == null ? "" : blockBtn(q.tray[t], ' data-back="' + i + '"'); });
      view.querySelectorAll("#tray [data-t]").forEach(function (b) { b.classList.toggle("gone", slots.indexOf(+b.getAttribute("data-t")) >= 0); });
      view.querySelectorAll("[data-back]").forEach(function (b) { b.onclick = function () { if (q.over) return; slots.splice(+b.getAttribute("data-back"), 1); draw(); }; });
    }
    view.querySelectorAll("#tray [data-t]").forEach(function (b) {
      b.onclick = function () {
        if (q.over || b.classList.contains("gone")) return;
        var t = +b.getAttribute("data-t"); sfx.snap(); say(sayPart(q.tray[t]), 0.85);
        slots.push(t); draw();
        if (slots.length === w.p.length) setTimeout(check, 350);
      };
    });
    function check() {
      var ok = slots.every(function (t, i) { return q.tray[t] === w.p[i]; });
      var made = '<div class="made"><b>' + esc(w.w) + "</b>" + (w.tip ? '<p class="tip">✏️ ' + esc(w.tip) + "</p>" : "") + "</div>";
      if (ok) { $("slots").classList.add("right", "snapped"); sfx.fizz(); $("tray").insertAdjacentHTML("afterend", made); right(w.p.join(" + ") + " = " + w.w + "!" + (w.tip ? " " + w.tip : "")); }
      else {
        $("slots").classList.add("shake"); setTimeout(function () { var s = $("slots"); if (s) s.classList.remove("shake"); }, 500);
        wrong(function () {
          slots = w.p.map(function (p) { return q.tray.indexOf(p); }); draw(); $("slots").classList.add("right", "snapped");
          $("tray").insertAdjacentHTML("afterend", made);
          return w.w + " is " + w.p.join(" + ") + ".";
        }, " Which block means " + (w.p.filter(function (p) { return kindOf(p) !== "root"; }).map(meaningOf)[0] || "that") + "?");
        if (!q.over) setTimeout(function () { slots = []; draw(); }, 700);
      }
    }
    draw();
  }

  /* ---------- family: one root, many words ---------- */
  function family(q) {
    var f = q.fam, real = Object.keys(f.real), chosen = {};
    quizFrame("One root, many words! Tap EVERY block that makes a real word with " + f.root + ".",
      '<div class="bench solo">' + block(f.root) + "</div>" +
      '<div class="tray fam" id="fam">' + q.opts.map(function (p) { return blockBtn(p, ' data-f="' + esc(p) + '"'); }).join("") + "</div>" +
      '<div class="fam-out" id="famOut"></div>' +
      '<div class="row"><button class="btn go big" id="famCheck">🧪 Test my words</button></div>');
    say("One root, many words! Tap every block that makes a real word with " + f.root + ".");
    function joined(p) { return f.real[p] || (kindOf(p) === "pre" ? p.replace(/-/g, "") + f.root : f.root + p.replace(/-/g, "")); }
    view.querySelectorAll("[data-f]").forEach(function (b) {
      b.onclick = function () {
        if (q.over) return;
        var p = b.getAttribute("data-f"); chosen[p] = !chosen[p];
        b.classList.toggle("sel", !!chosen[p]); sfx.snap(); if (chosen[p]) say(joined(p), 0.9);
      };
    });
    function show(revealAll) {
      $("famOut").innerHTML = q.opts.filter(function (p) { return chosen[p] || (revealAll && f.real[p]); }).map(function (p) {
        var ok = !!f.real[p];
        return '<span class="fam-w ' + (ok ? "ok" : "no") + '">' + (ok ? "✅ " : "❌ ") + esc(joined(p)) + (ok ? "" : " <small>(not a word)</small>") + "</span>";
      }).join("");
    }
    $("famCheck").onclick = function () {
      if (q.over) return;
      var picked = q.opts.filter(function (p) { return chosen[p]; });
      if (!picked.length) { talk("Tap at least one block first!", "think"); return; }
      var good = picked.filter(function (p) { return f.real[p]; }).length, badN = picked.length - good;
      show(false);
      if (good === real.length && !badN) {
        $("famCheck").hidden = true; stat("families");
        right("You built " + real.map(function (p) { return f.real[p]; }).join(", ") + "!");
        return;
      }
      wrong(function () {
        chosen = {}; real.forEach(function (p) { chosen[p] = true; });
        view.querySelectorAll("[data-f]").forEach(function (b) { b.classList.toggle("sel", !!chosen[b.getAttribute("data-f")]); });
        show(true); $("famCheck").hidden = true;
        return "The real words are " + real.map(function (p) { return f.real[p]; }).join(", ") + ".";
      }, " You found " + good + " of " + real.length + " real words" + (badN ? ", and " + badN + (badN === 1 ? " is" : " are") + " not real words. Tap them again to take them off." : ". Find the rest!"));
    };
  }

  /* ---------- 3 Party ---------- */
  function finish() {
    hush();
    var L = R.L, ratio = R.first / R.total;
    var stars = L.master ? (R.first >= R.total ? 3 : R.first >= passMark(L) ? 2 : 1) : ratio >= 0.83 ? 3 : ratio >= 0.5 ? 2 : 1;
    var passed = !L.master || R.first >= passMark(L);
    var prev = S.lessons[L.id] || {}, newSticker = passed && S.stickers.indexOf(L.id) < 0, newJoke = passed && S.jokes.indexOf(L.id) < 0;
    S.lessons[L.id] = { done: passed || !!prev.done, stars: passed ? Math.max(stars, prev.stars || 0) : prev.stars || 0, best: Math.max(R.first, prev.best || 0), last: Date.now() };
    if (newSticker) S.stickers.push(L.id);
    if (newJoke) S.jokes.push(L.id);
    var trophies = [];
    if (L.master && passed && S.trophies.indexOf("master") < 0) { S.trophies.push("master"); trophies.push("🏆 Master Word Builder trophy!"); }
    var all3 = LESSONS.every(function (x) { return (S.lessons[x.id] || {}).stars === 3; });
    if (all3 && S.trophies.indexOf("allstars") < 0) { S.trophies.push("allstars"); trophies.push("🌟 All-Stars trophy: 3 stars on every experiment!"); }
    if (passed) addPoints(10);
    save(); hud();
    if (window.Tracker) Tracker.complete(L.id, R.first, R.total, { item: L.title, stars: stars, passed: passed });
    var next = LESSONS[R.i + 1];
    var head = passed ? (stars === 3 ? "WOW! A perfect experiment!" : stars === 2 ? "Great job, word scientist!" : "You did it! Every try makes your brain stronger!")
      : "So close! You got " + R.first + " of " + R.total + ". Try again to win the trophy!";
    view.innerHTML = stepper(2) + pipRow(head) +
      '<div class="card party"><div class="stars-big">' + "⭐".repeat(stars) + '<span class="off">' + "⭐".repeat(3 - stars) + "</span></div>" +
        "<p><b>" + R.first + " of " + R.total + "</b> right on the first try</p>" +
        (newSticker ? '<div class="new-stk"><span>' + L.sticker.emoji + "</span><b>New sticker: " + esc(L.sticker.name) + "</b></div>" : "") +
        trophies.map(function (t) { return '<div class="new-stk gold"><b>' + esc(t) + "</b></div>"; }).join("") +
        (passed ? '<div class="joke-card inline"><h3>😂 ' + (newJoke ? "New joke for your Joke Box!" : "Joke time!") + '</h3><p class="j-q">' + esc(L.joke.q) + '</p><p class="j-a">' + esc(L.joke.a) + "</p></div>" : "") +
      "</div>" +
      '<div class="row nav"><button class="btn ghost" id="again">🔁 Play again</button>' +
        (next && passed ? '<button class="btn go big" id="nextL">Next: ' + next.emoji + " " + esc(next.title) + " ➜</button>" : '<button class="btn go big" id="homeB">🏠 All experiments</button>') + "</div>";
    sfx.fanfare(); confetti(stars * 25);
    say(head).then(function (ok) { if (ok && passed) say(L.joke.q).then(function (k) { if (k) say(L.joke.a); }); });
    $("again").onclick = function () { startLesson(R.i); };
    if ($("nextL")) $("nextL").onclick = function () { startLesson(R.i + 1); };
    if ($("homeB")) $("homeB").onclick = home;
  }

  /* ---------------- trophies & wiring ---------------- */
  var TROPHIES = {
    master: ["🏆", "Master Word Builder", "Win the Word Builder Master Challenge"],
    allstars: ["🌟", "All-Stars", "3 stars on every experiment"]
  };
  function trophyBox() {
    popup("<h2>🏆 My Trophies</h2>" + Object.keys(TROPHIES).map(function (id) {
      var t = TROPHIES[id], has = S.trophies.indexOf(id) >= 0;
      return '<div class="trophy' + (has ? "" : " off") + '"><span>' + (has ? t[0] : "🔒") + "</span><div><b>" + esc(t[1]) + "</b><small>" + esc(t[2]) + "</small></div></div>";
    }).join("") + "<h3>🎟️ My Stickers</h3><div class=\"stk-grid\">" + LESSONS.map(function (L) {
      var has = S.stickers.indexOf(L.id) >= 0;
      return '<span class="stk' + (has ? "" : " off") + '" title="' + esc(L.sticker.name) + '">' + (has ? L.sticker.emoji : "❔") + "</span>";
    }).join("") + "</div>");
  }

  $("backBtn").onclick = function () { home(); };
  $("trophyBtn").onclick = trophyBox;
  $("stkPill").onclick = trophyBox;
  $("muteBtn").onclick = function () { S.mute = !S.mute; localStorage.setItem(K.mute, S.mute ? "1" : "0"); if (S.mute) hush(); hud(); };
  document.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") {
      var n = $("nextQ") || $("nextW") || $("toQuiz");
      if (n && !n.disabled && document.activeElement === document.body) { e.preventDefault(); n.click(); }
    }
  });
  // for tests: the question on screen
  window.__wl = { q: function () { return R && R.qs && R.qs[R.q]; } };
  hud();
  home();
})();
