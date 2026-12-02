/* ============================================================
   Bo & Jo's Word Twins: app (Grade 3 word relationships)
   ------------------------------------------------------------
   Lesson = 1 👀 Learn → 2 🎯 Quiz (2 tries each) → 3 🎉 Party.
   What Learn shows depends on the lesson type:
     sound  twin cards side by side, then a spelling trick
     look   one word with its two meaning cards
     shade  a word ladder with a slider: drag to feel each word
            get stronger
   Quiz games:
     pick     which twin fits the blank?
     spot     find the sentence with the wrong twin
     match    flip cards to pair each twin with its meaning
     meaning  which meaning does the twin have in this sentence?
     sort     tap the right meaning for 4 sentences
     ladder   tap the words in order from weakest to strongest
     best     which word is just the right strength?
     compare  which word is MORE (hotter, louder…)?
   The master challenge (8 of 10 right on the first try) gives a
   trophy, a $1 challenge in js/dollars.js.

   Storage (per learner via profile-store):
     wt_points, wt_lessons {id: {done, stars, best}}, wt_stickers,
     wt_trophies [master|allstars], wt_jokes, wt_stats {answered, first}, wt_mute
   ============================================================ */
(function () {
  "use strict";

  var D = window.WT_DATA, LESSONS = D.lessons, APP = "wordtwins";
  var K = { pts: "wt_points", les: "wt_lessons", stk: "wt_stickers", tro: "wt_trophies", jokes: "wt_jokes", stats: "wt_stats", mute: "wt_mute" };
  var $ = function (id) { return document.getElementById(id); };
  var view = $("view");

  function get(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function obj(v) { return v && typeof v === "object" && !Array.isArray(v) ? v : {}; }
  function arr(v) { return Array.isArray(v) ? v : []; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  function kid() {
    try {
      var id = localStorage.getItem("hub_activeKid"), kids = JSON.parse(localStorage.getItem("hub_kids") || "[]");
      for (var i = 0; i < kids.length; i++) if (String(kids[i].id) === String(id)) return kids[i];
    } catch (e) {}
    return null;
  }
  var ME = kid();

  // everything of each kind, for the master challenge
  var ALL = { sets: [], looks: [], ladders: [] };
  LESSONS.forEach(function (L) { arr(L.sets).forEach(function (s) { ALL.sets.push(s); }); arr(L.words).forEach(function (m) { ALL.looks.push(m); }); arr(L.ladders).forEach(function (l) { ALL.ladders.push(l); }); });
  function poolOf(L) { return L.master ? ALL : { sets: arr(L.sets), looks: arr(L.words), ladders: arr(L.ladders) }; }

  var S = {
    points: +get(K.pts, 0) || 0, lessons: obj(get(K.les, {})), stickers: arr(get(K.stk, [])), trophies: arr(get(K.tro, [])),
    jokes: arr(get(K.jokes, [])), stats: obj(get(K.stats, {})), mute: localStorage.getItem(K.mute) === "1"
  };
  function save() { put(K.pts, S.points); put(K.les, S.lessons); put(K.stk, S.stickers); put(K.tro, S.trophies); put(K.jokes, S.jokes); put(K.stats, S.stats); }
  function addPoints(n) { S.points += n; put(K.pts, S.points); hud(); }
  function stat(k, n) { S.stats[k] = (S.stats[k] || 0) + (n || 1); put(K.stats, S.stats); }

  /* ---------------- voice & sound ---------------- */
  var speakToken = 0;
  function say(text, rate) {
    if (S.mute || !window.speechSynthesis || !text) return Promise.resolve(true);
    var my = ++speakToken;
    speechSynthesis.cancel();
    return new Promise(function (res) {
      var t = String(text).replace(/\d️?⃣/g, "").replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, "").replace(/_+/g, "blank");
      var u = new SpeechSynthesisUtterance(t), done = false;
      u.lang = "en-US"; u.rate = rate || 0.95; u.pitch = 1.15;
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
    ding: function () { tone([880, 1320], 0.22, "triangle", 0.09); },
    tap: function () { tone([660], 0.05); },
    boop: function () { tone([320, 250], 0.18, "sine", 0.12); },
    flip: function () { tone([500, 750], 0.06, "triangle", 0.04, 0.08); },
    boing: function () { tone([300, 600, 450], 0.1, "sine", 0.06, 0.1); },
    fanfare: function () { tone([523, 659, 784, 1047], 0.3, "triangle", 0.13); }
  };

  /* ---------------- Bo & Jo ---------------- */
  function boRow(msg) {
    return '<div class="bo-row"><div class="bo" id="bo" aria-hidden="true"><span>🐰</span><i>🐇</i></div>' +
      '<div class="bubble" id="boSay" role="status" aria-live="polite">' + esc(msg || "") + "</div></div>";
  }
  function bo(mood) { var b = $("bo"); if (!b) return; b.className = "bo " + (mood || ""); void b.offsetWidth; b.classList.add("bop"); }
  function talk(msg, mood, speak) { var b = $("boSay"); if (b) b.textContent = msg; bo(mood); return speak === false ? Promise.resolve(true) : say(msg); }

  function hud() { $("ptsPill").textContent = "⭐ " + S.points; $("stkPill").textContent = "🎟️ " + S.stickers.length; $("muteBtn").textContent = S.mute ? "🔇" : "🔊"; }
  function confetti(n) {
    var box = $("confetti"), bits = ["🐰", "🥕", "✨", "⭐", "👯", "💜", "🌸"];
    for (var i = 0; i < n; i++) {
      var s = document.createElement("span"); s.textContent = pick(bits);
      s.style.left = Math.random() * 100 + "vw"; s.style.animationDelay = Math.random() * 0.6 + "s"; s.style.fontSize = 14 + Math.random() * 20 + "px";
      box.appendChild(s); setTimeout(function (x) { x.remove(); }.bind(null, s), 2900);
    }
  }
  function popup(html) {
    var d = document.createElement("div");
    d.className = "veil"; d.innerHTML = '<div class="pop">' + html + '<button class="btn go big" data-close>OK!</button></div>';
    document.body.appendChild(d);
    d.addEventListener("click", function (e) { if (e.target === d || e.target.hasAttribute("data-close")) { hush(); d.remove(); } });
    return d;
  }
  function setTop(title, back) { $("topTitle").textContent = title; $("backBtn").hidden = !back; }

  /* ---------------- sentence helpers ---------------- */
  // fill "___" with a word (capitalised at the start of the sentence)
  function fill(s, w) { return s.replace("___", s.indexOf("___") === 0 ? cap(w) : w); }
  function fillHi(s, w) { var t = s.indexOf("___") === 0 ? cap(w) : w; return esc(s).replace("___", "<mark>" + esc(t) + "</mark>"); }
  function hiWord(s, w) { return esc(s).replace(new RegExp("\\b" + w + "\\b", "i"), function (m) { return "<mark>" + m + "</mark>"; }); }

  /* ============================================================
     HOME
     ============================================================ */
  var TYPE = { sound: ["🔊", "Sound-alike twins"], look: ["👀", "Look-alike twins"], shade: ["🪜", "Word ladders"], master: ["🏆", "The big challenge!"] };
  function unlocked(i) { return i === 0 || !!(S.lessons[LESSONS[i - 1].id] || {}).done || !!(S.lessons[LESSONS[i].id] || {}).done; }
  function home() {
    hush(); R = null;
    setTop("Bo & Jo's Word Twins", false);
    var name = ME ? ME.name : "", done = LESSONS.filter(function (L) { return (S.lessons[L.id] || {}).done; }).length;
    var hello = (name ? "Hi " + name + "! " : "Hi! ") + "We're Bo and Jo, the twin bunnies! Some words are twins too. Let's learn to tell them apart!";
    var last = null;
    view.innerHTML = boRow(hello) +
      '<div class="home-top"><div class="meter"><b>' + done + " of " + LESSONS.length + ' lessons</b><div class="bar"><i style="width:' + Math.round(100 * done / LESSONS.length) + '%"></i></div></div>' +
        '<div class="home-btns"><button class="btn" id="jokeBox">😂 Joke Box <span class="badge">' + S.jokes.length + "</span></button></div></div>" +
      '<ol class="path">' + LESSONS.map(function (L, i) {
        var r = S.lessons[L.id] || {}, open = unlocked(i), head = "";
        if (L.type !== last) { last = L.type; head = '<li class="type-head">' + TYPE[L.type][0] + " " + TYPE[L.type][1] + "</li>"; }
        return head + '<li><button class="lesson' + (r.done ? " done" : "") + (L.master ? " master" : "") + '" data-l="' + i + '"' + (open ? "" : " disabled") + ">" +
          '<span class="l-num">' + (open ? (i + 1) : "🔒") + '</span><span class="l-emoji">' + L.emoji + "</span>" +
          '<span class="l-text"><b>' + esc(L.title) + "</b><small>" + TYPE[L.type][1] + "</small></span>" +
          '<span class="l-stars">' + (r.done ? "⭐".repeat(r.stars || 1) + "☆".repeat(3 - (r.stars || 1)) : open ? "▶️" : "") + "</span></button></li>";
      }).join("") + "</ol>";
    talk(hello);
    $("jokeBox").onclick = jokeBox;
    view.querySelectorAll("[data-l]").forEach(function (b) { b.onclick = function () { sfx.tap(); startLesson(+b.getAttribute("data-l")); }; });
  }
  function jokeBox() {
    var list = LESSONS.filter(function (L) { return S.jokes.indexOf(L.id) >= 0; });
    var d = popup("<h2>😂 Bo & Jo's Joke Box</h2>" + (list.length ? "<p>Tap a joke to see the funny part!</p>" + list.map(function (L) {
      return '<button class="joke" data-j="' + L.id + '"><span class="j-q">' + L.emoji + " " + esc(L.joke.q) + '</span><span class="j-a" hidden>' + esc(L.joke.a) + "</span></button>";
    }).join("") : "<p>Finish a lesson to put its joke in the box! 🎁</p>") + '<p class="small">' + list.length + " of " + LESSONS.length + " jokes collected</p>");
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
  var STEPS = ["👀 Learn", "🎯 Quiz", "🎉 Party"];
  function stepper(n) { return '<div class="steps">' + STEPS.map(function (s, i) { return '<span class="' + (i < n ? "done" : i === n ? "now" : "") + '">' + s + "</span>"; }).join("") + "</div>"; }
  function startLesson(i) {
    var L = LESSONS[i];
    R = { i: i, L: L, k: 0, q: 0, first: 0, total: 0, qs: [] };
    setTop(L.emoji + " " + L.title, true);
    if (window.Tracker && Tracker.log) Tracker.log("lesson", "start", { item: L.title });
    if (L.master) masterIntro(); else learn();
  }
  function items(L) { return L.type === "sound" ? L.sets : L.type === "look" ? L.words : L.ladders; }

  /* ---------- 1 Learn ---------- */
  function learn() {
    var L = R.L, list = items(L), it = list[R.k], last = R.k === list.length - 1, body = "", line = "";
    if (L.type === "sound") {
      body = '<div class="twins">' + it.twins.map(function (t, j) {
        return '<button class="twin c' + j + '" data-say="' + j + '"><span class="t-pic">' + t.e + '</span><b class="t-word">' + esc(t.w) + '</b><span class="t-mean">' + esc(t.mean) + '</span><span class="t-sent">' + fillHi(t.s[0], t.w) + "</span><span class=\"t-hear\">🔊</span></button>";
      }).join("") + '</div><p class="tip">💡 ' + esc(it.trick) + "</p>";
      line = it.twins.map(function (t) { return t.w.replace("'", "") + ", " + t.mean + ". " + fill(t.s[0], t.w); }).join(" ... ");
    } else if (L.type === "look") {
      body = '<div class="look-word">' + esc(it.w) + '</div><div class="twins">' + it.ab.map(function (m, j) {
        return '<button class="twin c' + j + '" data-say="' + j + '"><span class="t-pic">' + m.e + '</span><span class="t-mean"><b>' + esc(it.w) + "</b> = " + esc(m.mean) + '</span><span class="t-sent">' + hiWord(m.s[0], it.w) + "</span><span class=\"t-hear\">🔊</span></button>";
      }).join("") + "</div>";
      line = it.w + " has two meanings. " + it.ab.map(function (m) { return m.mean + ": " + m.s[0]; }).join(" ... Or ... ");
    } else {
      body = '<h3 class="ladder-q">' + esc(it.q) + '</h3><div class="ladder">' + it.words.map(function (w, j) {
        return '<button class="rung" data-say="' + j + '" style="--lvl:' + (j / (it.words.length - 1)) + '"><span>' + w.e + "</span><b>" + esc(w.w) + "</b></button>";
      }).join('<span class="arrow">➜</span>') + "</div>" +
        '<div class="slide-box"><div class="slide-show" id="slideShow"></div><input type="range" id="slider" min="0" max="' + (it.words.length - 1) + '" value="0" step="1" aria-label="Slide to make the word stronger">' +
        '<div class="slide-ends"><span>a little</span><span>a LOT!</span></div></div>';
      line = it.q + " From a little to a lot: " + it.words.map(function (w) { return w.w; }).join(", ") + ".";
    }
    view.innerHTML = stepper(0) + boRow(R.k === 0 ? L.intro : "Next twins!") +
      '<div class="card">' + '<div class="w-count">' + (R.k + 1) + " of " + list.length + "</div>" + body + "</div>" +
      '<div class="row nav"><button class="btn ghost" id="prevW"' + (R.k ? "" : " disabled") + '>⬅ Back</button><button class="btn go big" id="nextW">' + (last ? "Memory trick ➜" : "Next ➜") + "</button></div>";
    (R.k === 0 ? say(L.intro) : Promise.resolve(true)).then(function (ok) { if (ok && R && R.L === L) say(line); });
    view.querySelectorAll("[data-say]").forEach(function (b) {
      b.onclick = function () {
        var j = +b.getAttribute("data-say"); sfx.tap();
        if (L.type === "sound") { var t = it.twins[j]; say(t.w.replace("'", "") + " means " + t.mean + ". " + fill(t.s[0], t.w)); }
        else if (L.type === "look") say(it.w + " means " + it.ab[j].mean + ". " + it.ab[j].s[0]);
        else { var sl = $("slider"); sl.value = j; slide(); }
      };
    });
    if (L.type === "shade") {
      var slide = function () {
        var j = +$("slider").value, w = it.words[j];
        $("slideShow").innerHTML = '<span style="font-size:' + (2.2 + j * 0.9) + 'rem">' + w.e + '</span><b style="font-size:' + (1.4 + j * 0.35) + 'rem">' + esc(w.w) + "</b>";
        view.querySelectorAll(".rung").forEach(function (r, x) { r.classList.toggle("on", x === j); });
        sfx.boing(); say(w.w, 0.85);
      };
      $("slider").oninput = slide;
      $("slideShow").innerHTML = '<span style="font-size:2.2rem">' + it.words[0].e + "</span><b>" + esc(it.words[0].w) + "</b>";
    }
    $("prevW").onclick = function () { hush(); R.k--; learn(); };
    $("nextW").onclick = function () { hush(); if (last) trick(); else { R.k++; learn(); } };
  }
  function trick() {
    var L = R.L;
    view.innerHTML = stepper(0) + boRow("Here's a trick to remember it!") +
      '<div class="card trick-card"><h3>🧠 Memory Trick</h3><p>' + esc(L.trick) + "</p></div>" +
      '<div class="card joke-card"><h3>😂 Bo & Jo\'s Joke Carrot</h3><p class="j-q">' + esc(L.joke.q) + '</p>' +
        '<button class="btn" id="punch">🥕 Crunch the carrot for the answer!</button><p class="j-a" id="jA" hidden>' + esc(L.joke.a) + "</p></div>" +
      '<div class="row nav"><button class="btn ghost" id="backW">⬅ Back</button><button class="btn go big" id="toQuiz">🎯 Start the quiz!</button></div>';
    say("Memory trick! " + L.trick);
    $("punch").onclick = function () { sfx.boing(); $("jA").hidden = false; $("punch").hidden = true; bo("laugh"); say(L.joke.q).then(function (ok) { if (ok) say(L.joke.a); }); };
    $("backW").onclick = function () { R.k = items(L).length - 1; learn(); };
    $("toQuiz").onclick = startQuiz;
  }
  function masterIntro() {
    var L = R.L;
    view.innerHTML = stepper(1) + boRow(L.intro) +
      '<div class="card trick-card"><h3>🏆 ' + esc(L.title) + "</h3><p>" + L.quiz.length + " questions from every lesson. Get " + passMark(L) + " right on the first try to win the trophy!</p>" +
        '<p class="tip"><b>Remember:</b> ' + esc(L.trick) + "</p></div>" +
      '<div class="row nav"><span></span><button class="btn go big" id="toQuiz">🐰 We\'re ready!</button></div>';
    say(L.intro);
    $("toQuiz").onclick = startQuiz;
  }
  function passMark(L) { return Math.ceil(L.quiz.length * 0.8); }

  /* ---------- 2 Quiz ---------- */
  function makeQuestion(kind, used) {
    var P = poolOf(R.L);
    function fresh(list, key) { var f = list.filter(function (x) { return used.indexOf(key(x)) < 0; }); return f.length ? f : list; }
    if (kind === "pick") {
      var set = pick(P.sets), t = pick(fresh(set.twins, function (x) { return x.w; })), s = pick(t.s);
      return { kind: kind, key: t.w, t: t, s: s, good: t.w, opts: shuffle(set.twins.map(function (x) { return x.w; })) };
    }
    if (kind === "spot") {
      // 3 sentences; one has the wrong twin in it
      var sets = shuffle(P.sets), lines = [], bad = Math.floor(Math.random() * 3);
      for (var k = 0; k < 3; k++) {
        var st = sets[k % sets.length], tw = pick(st.twins), sent = pick(tw.s);
        for (var g = 0; g < 12 && lines.some(function (l) { return l.s === sent; }); g++) { st = pick(sets); tw = pick(st.twins); sent = pick(tw.s); }
        var others = st.twins.filter(function (x) { return x !== tw; }), used2 = k === bad ? pick(others) : tw;
        lines.push({ s: sent, right: tw.w, shown: used2.w, bad: k === bad });
      }
      return { kind: kind, key: "spot" + used.length, lines: lines };
    }
    if (kind === "match") {
      var tw2 = [];
      shuffle(P.sets).forEach(function (st) { shuffle(st.twins).forEach(function (x) { if (tw2.length < 3 && !tw2.some(function (y) { return y.mean === x.mean; })) tw2.push(x); }); });
      var cards = shuffle(tw2.map(function (x, i) { return { id: i, side: "w", t: x.w }; }).concat(tw2.map(function (x, i) { return { id: i, side: "m", t: x.e + " " + x.mean }; })));
      return { kind: kind, key: "match" + used.length, twins: tw2, cards: cards };
    }
    if (kind === "meaning") {
      var m = pick(fresh(P.looks, function (x) { return x.w; })), side = Math.floor(Math.random() * 2);
      return { kind: kind, key: m.w, m: m, side: side, s: pick(m.ab[side].s) };
    }
    if (kind === "sort") {
      var m2 = pick(fresh(P.looks, function (x) { return x.w; }));
      var rows = shuffle([0, 1].reduce(function (a, sd) { return a.concat(m2.ab[sd].s.map(function (s2) { return { s: s2, side: sd }; })); }, []));
      return { kind: kind, key: m2.w, m: m2, rows: rows };
    }
    var lad = pick(fresh(P.ladders, function (x) { return x.q; }));
    if (kind === "ladder") return { kind: kind, key: lad.q, lad: lad, order: shuffle(lad.words.map(function (w, i) { return i; })) };
    if (kind === "best") {
      var b = pick(lad.best), ti = lad.words.map(function (w) { return w.w; }).indexOf(b.a);
      var far = lad.words.filter(function (w, i) { return Math.abs(i - ti) >= 2; }).map(function (w) { return w.w; });
      if (!far.length) far = lad.words.filter(function (w, i) { return i !== ti; }).map(function (w) { return w.w; });
      return { kind: kind, key: lad.q, lad: lad, b: b, good: b.a, opts: shuffle([b.a].concat(shuffle(far).slice(0, 2))) };
    }
    // compare: two words from one ladder
    var ij = shuffle(lad.words.map(function (w, i) { return i; })).slice(0, 2);
    return { kind: "compare", key: lad.q, lad: lad, good: lad.words[Math.max(ij[0], ij[1])].w, opts: ij.map(function (i) { return lad.words[i].w; }) };
  }
  function startQuiz() {
    hush();
    var used = [];
    R.qs = R.L.quiz.map(function (k) { var q = makeQuestion(k, used); used.push(q.key); return q; });
    R.q = 0; R.first = 0; R.total = R.qs.length;
    ask();
  }
  function quizFrame(prompt, body) {
    view.innerHTML = stepper(1) + '<div class="q-top"><span>Question ' + (R.q + 1) + " of " + R.total + '</span><div class="bar"><i style="width:' + Math.round(100 * R.q / R.total) + '%"></i></div></div>' +
      boRow(prompt) + '<div class="card q-card">' + body + "</div>" + '<div class="row nav" id="qNav"></div>';
  }
  function optsHtml(q, wide) { return '<div class="opts' + (wide ? " wide" : "") + '">' + q.opts.map(function (o) { return '<button class="opt" data-a="' + esc(o) + '">' + esc(o) + "</button>"; }).join("") + "</div>"; }
  function ask() {
    var q = R.qs[R.q]; q.tries = 0; q.over = false;
    if (q.kind === "pick") {
      var start = q.s.indexOf("___") === 0;
      q.opts = q.opts.map(function (o) { return start ? cap(o) : o; }); q.good = start ? cap(q.good) : q.good;
      quizFrame("Which twin fits in the blank?", '<p class="sent big">' + esc(q.s).replace("___", '<span class="blank" id="blank">_____</span>') + "</p>" + optsHtml(q));
      say("Which twin fits? " + q.s);
      bindOpts(q, function () { return '"' + fill(q.s, q.t.w) + '" ' + q.t.w + " means " + q.t.mean + "."; });
    }
    else if (q.kind === "spot") spot(q);
    else if (q.kind === "match") match(q);
    else if (q.kind === "meaning") {
      q.opts = q.m.ab.map(function (m) { return m.e + " " + m.mean; }); q.good = q.opts[q.side];
      quizFrame("What does " + q.m.w + " mean in this sentence?", '<p class="sent big">' + hiWord(q.s, q.m.w) + "</p>" + optsHtml(q, true));
      say("What does " + q.m.w + " mean here? " + q.s);
      bindOpts(q, function () { return "Here, " + q.m.w + " means " + q.m.ab[q.side].mean + "."; });
    }
    else if (q.kind === "sort") sortQ(q);
    else if (q.kind === "ladder") ladder(q);
    else if (q.kind === "best") {
      quizFrame("Which word is just the right strength?", '<p class="small">' + esc(q.lad.q) + " " + q.lad.words.map(function (w) { return w.e; }).join(" ➜ ") + '</p><p class="sent big">' + esc(q.b.s).replace("___", '<span class="blank" id="blank">_____</span>') + "</p>" + optsHtml(q));
      say("Which word is just right? " + q.b.s);
      bindOpts(q, function () { return fill(q.b.s, q.b.a); });
    }
    else if (q.kind === "compare") {
      quizFrame("Which one is " + q.lad.more + "?", '<div class="opts big-opts">' + q.opts.map(function (o) {
        var w = q.lad.words.filter(function (x) { return x.w === o; })[0];
        return '<button class="opt tall" data-a="' + esc(o) + '"><span class="t-pic">' + w.e + "</span>" + esc(o) + "</button>";
      }).join('<span class="vs">or</span>') + "</div>");
      say("Which one is " + q.lad.more + ": " + q.opts.join(", or ") + "?");
      bindOpts(q, function () { return q.good + " is " + q.lad.more + ". The ladder goes " + q.lad.words.map(function (w) { return w.w; }).join(", ") + "."; });
    }
  }
  function bindOpts(q, explain) {
    var btns = view.querySelectorAll(".opt[data-a]");
    function showBlank() { var b = $("blank"); if (b) { b.textContent = q.good; b.classList.add("filled"); } }
    btns.forEach(function (b) {
      b.onclick = function () {
        if (q.over) return;
        if (b.getAttribute("data-a") === q.good) { b.classList.add("right"); btns.forEach(function (x) { x.disabled = true; }); showBlank(); right(explain()); }
        else {
          b.classList.add("wrong"); b.disabled = true;
          wrong(function () { btns.forEach(function (x) { if (x.getAttribute("data-a") === q.good) x.classList.add("right"); x.disabled = true; }); showBlank(); return explain(); },
            q.kind === "pick" ? " Think about what each twin means." : q.kind === "meaning" ? " Look for clue words in the sentence." : "");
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
    if (window.Tracker) Tracker.answer(first, "Word twins: " + R.L.title, { kind: q.kind, item: q.key });
    var p = pick(D.praise);
    talk(p + (msg ? " " + msg : ""), "happy", false); say(p + " " + (msg || ""));
    nextBtn();
  }
  function wrong(reveal, hint) {
    var q = R.qs[R.q];
    q.tries++; sfx.boop();
    if (q.tries < 2) { talk(D.kind[Math.floor(Math.random() * 3)] + (hint || " Try one more time!"), "think"); return; }
    q.over = true; stat("answered");
    if (window.Tracker) Tracker.answer(false, "Word twins: " + R.L.title, { kind: q.kind, item: q.key });
    var msg = reveal();
    talk(D.kind[3] + " " + msg, "think", false); say("Here's the answer. " + msg);
    nextBtn();
  }
  function nextBtn() {
    var last = R.q === R.total - 1;
    $("qNav").innerHTML = '<span></span><button class="btn go big" id="nextQ">' + (last ? "🎉 See my score" : "Next ➜") + "</button>";
    $("nextQ").onclick = function () { hush(); if (last) finish(); else { R.q++; ask(); } };
    $("nextQ").focus();
  }

  /* ---------- spot the mistake ---------- */
  function spot(q) {
    quizFrame("One sentence uses the WRONG twin. Tap it!", '<div class="spot">' + q.lines.map(function (l, i) {
      return '<button class="opt line" data-l="' + i + '">' + esc(fill(l.s, l.shown)) + "</button>";
    }).join("") + "</div>");
    say("One sentence uses the wrong twin. Find it!");
    var btns = view.querySelectorAll("[data-l]"), badI = q.lines.map(function (l) { return l.bad; }).indexOf(true), L0 = q.lines[badI];
    function fix() {
      var b = btns[badI]; b.classList.add("right");
      b.innerHTML = '<s>' + esc(fill(L0.s, L0.shown)) + "</s><br>✏️ " + fillHi(L0.s, L0.right);
      btns.forEach(function (x) { x.disabled = true; });
      return 'It should be "' + fill(L0.s, L0.right) + '"';
    }
    btns.forEach(function (b, i) {
      b.onclick = function () {
        if (q.over) return;
        if (i === badI) right(fix());
        else { b.classList.add("wrong"); b.disabled = true; wrong(fix, " That one is correct. Read the others carefully!"); }
      };
    });
  }

  /* ---------- memory match ---------- */
  function match(q) {
    quizFrame("Flip two cards to match each twin with its meaning!", '<div class="mem" id="mem">' + q.cards.map(function (c, i) {
      return '<button class="mcard" data-c="' + i + '"><span class="back">🐰</span><span class="face ' + c.side + '">' + esc(c.t) + "</span></button>";
    }).join("") + '</div><p class="small" id="memNote">Find all 3 pairs.</p>');
    say("Flip two cards to match each twin with its meaning!");
    var open = [], got = 0, miss = 0, lock = false;
    view.querySelectorAll("[data-c]").forEach(function (b) {
      b.onclick = function () {
        if (q.over || lock || b.classList.contains("up")) return;
        var c = q.cards[+b.getAttribute("data-c")];
        b.classList.add("up"); sfx.flip(); open.push(b);
        if (c.side === "w") say(c.t.replace("'", ""), 0.85); else say(c.t);
        if (open.length < 2) return;
        var a = q.cards[+open[0].getAttribute("data-c")], z = c;
        if (a.id === z.id && a.side !== z.side) {
          open.forEach(function (x) { x.classList.add("done"); }); open = []; got++; sfx.ding();
          if (got === q.twins.length) { q.tries = miss > 3 ? 1 : 0; right("You matched " + q.twins.map(function (t) { return t.w; }).join(", ") + "!"); }
        } else {
          miss++; lock = true; sfx.boop();
          $("memNote").textContent = miss > 3 ? "Keep going! Remember where the cards are." : "Not a pair. Try again!";
          setTimeout(function () { open.forEach(function (x) { x.classList.remove("up"); }); open = []; lock = false; }, 1100);
        }
      };
    });
  }

  /* ---------- sort sentences by meaning ---------- */
  function sortQ(q) {
    var m = q.m;
    quizFrame("Which " + m.w + " is it? Tap the right picture for each sentence.",
      '<div class="sort-key">' + m.ab.map(function (x) { return "<span>" + x.e + " " + esc(x.mean) + "</span>"; }).join("") + "</div>" +
      '<div class="sort">' + q.rows.map(function (r, i) {
        return '<div class="srow" data-r="' + i + '"><p>' + hiWord(r.s, m.w) + '</p><div class="sbtns">' + m.ab.map(function (x, sd) {
          return '<button class="sbtn" data-sd="' + sd + '">' + x.e + "</button>";
        }).join("") + "</div></div>";
      }).join("") + "</div>");
    say("Which " + m.w + " is it? Tap the right picture for each sentence.");
    var done = 0, miss = 0;
    view.querySelectorAll(".srow").forEach(function (row) {
      var r = q.rows[+row.getAttribute("data-r")];
      row.querySelector("p").onclick = function () { say(r.s); };
      row.querySelectorAll(".sbtn").forEach(function (b) {
        b.onclick = function () {
          if (q.over || row.classList.contains("ok")) return;
          if (+b.getAttribute("data-sd") === r.side) {
            row.classList.add("ok"); b.classList.add("right"); done++; sfx.ding();
            if (done === q.rows.length) { q.tries = miss ? 1 : 0; right("Every " + m.w + " sorted!"); }
          } else { miss++; b.classList.add("wrong"); sfx.boop(); setTimeout(function () { b.classList.remove("wrong"); }, 500); talk("Hmm, read the clue words in that sentence again!", "think"); }
        };
      });
    });
  }

  /* ---------- word ladder order ---------- */
  function ladder(q) {
    var L = q.lad, picked = [];
    quizFrame(L.q + " Tap the words from a LITTLE to a LOT!",
      '<div class="slots" id="slots">' + L.words.map(function () { return '<span class="slot"></span>'; }).join('<span class="arrow">➜</span>') + "</div>" +
      '<div class="tray" id="tray">' + q.order.map(function (i) { return '<button class="opt rungq" data-w="' + i + '"><span class="t-pic">' + L.words[i].e + "</span>" + esc(L.words[i].w) + "</button>"; }).join("") + "</div>" +
      '<p class="small">Tap a word in a box to take it back.</p>');
    say(L.q + " Tap the words from a little to a lot!");
    function draw() {
      view.querySelectorAll(".slot").forEach(function (s, k) {
        var i = picked[k]; s.innerHTML = i == null ? "" : '<button class="chip-w" data-back="' + k + '">' + L.words[i].e + " " + esc(L.words[i].w) + "</button>";
      });
      view.querySelectorAll("#tray [data-w]").forEach(function (b) { b.classList.toggle("gone", picked.indexOf(+b.getAttribute("data-w")) >= 0); });
      view.querySelectorAll("[data-back]").forEach(function (b) { b.onclick = function () { if (q.over) return; picked.splice(+b.getAttribute("data-back"), 1); draw(); }; });
    }
    view.querySelectorAll("#tray [data-w]").forEach(function (b) {
      b.onclick = function () {
        if (q.over || b.classList.contains("gone")) return;
        var i = +b.getAttribute("data-w"); picked.push(i); sfx.boing(); say(L.words[i].w, 0.85); draw();
        if (picked.length === L.words.length) setTimeout(check, 350);
      };
    });
    function check() {
      var ok = picked.every(function (i, k) { return i === k; }), order = L.words.map(function (w) { return w.w; }).join(", ");
      if (ok) { $("slots").classList.add("right"); right("From a little to a lot: " + order + "!"); }
      else {
        $("slots").classList.add("shake"); setTimeout(function () { var s = $("slots"); if (s) s.classList.remove("shake"); }, 500);
        wrong(function () { picked = L.words.map(function (w, i) { return i; }); draw(); $("slots").classList.add("right"); return "The ladder goes " + order + "."; },
          " Which word is the weakest? Start with that one.");
        if (!q.over) setTimeout(function () { picked = []; draw(); }, 700);
      }
    }
    draw();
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
    if (L.master && passed && S.trophies.indexOf("master") < 0) { S.trophies.push("master"); trophies.push("🏆 Twin Master trophy!"); }
    if (LESSONS.every(function (x) { return (S.lessons[x.id] || {}).stars === 3; }) && S.trophies.indexOf("allstars") < 0) { S.trophies.push("allstars"); trophies.push("🌟 All-Stars trophy: 3 stars on every lesson!"); }
    if (passed) addPoints(10);
    save(); hud();
    if (window.Tracker) Tracker.complete(L.id, R.first, R.total, { item: L.title, stars: stars, passed: passed });
    var next = LESSONS[R.i + 1];
    var head = passed ? (stars === 3 ? "WOW! Perfect twin spotting!" : stars === 2 ? "Great job, word detective!" : "You did it! Every try makes you stronger!")
      : "So close! You got " + R.first + " of " + R.total + ". Try again to win the trophy!";
    view.innerHTML = stepper(2) + boRow(head) +
      '<div class="card party"><div class="stars-big">' + "⭐".repeat(stars) + '<span class="off">' + "⭐".repeat(3 - stars) + "</span></div>" +
        "<p><b>" + R.first + " of " + R.total + "</b> right on the first try</p>" +
        (newSticker ? '<div class="new-stk"><span>' + L.sticker.emoji + "</span><b>New sticker: " + esc(L.sticker.name) + "</b></div>" : "") +
        trophies.map(function (t) { return '<div class="new-stk gold"><b>' + esc(t) + "</b></div>"; }).join("") +
        (passed ? '<div class="joke-card inline"><h3>😂 ' + (newJoke ? "New joke for your Joke Box!" : "Joke time!") + '</h3><p class="j-q">' + esc(L.joke.q) + '</p><p class="j-a">' + esc(L.joke.a) + "</p></div>" : "") +
      "</div>" +
      '<div class="row nav"><button class="btn ghost" id="again">🔁 Play again</button>' +
        (next && passed ? '<button class="btn go big" id="nextL">Next: ' + next.emoji + " " + esc(next.title) + " ➜</button>" : '<button class="btn go big" id="homeB">🏠 All lessons</button>') + "</div>";
    sfx.fanfare(); confetti(stars * 25);
    say(head).then(function (ok) { if (ok && passed) say(L.joke.q).then(function (k) { if (k) say(L.joke.a); }); });
    $("again").onclick = function () { startLesson(R.i); };
    if ($("nextL")) $("nextL").onclick = function () { startLesson(R.i + 1); };
    if ($("homeB")) $("homeB").onclick = home;
  }

  var TROPHIES = { master: ["🏆", "Twin Master", "Win the Twin Master Challenge"], allstars: ["🌟", "All-Stars", "3 stars on every lesson"] };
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
    if (e.key === "Enter" || e.key === " ") { var n = $("nextQ") || $("nextW") || $("toQuiz"); if (n && !n.disabled && document.activeElement === document.body) { e.preventDefault(); n.click(); } }
  });
  window.__wt = { q: function () { return R && R.qs && R.qs[R.q]; } };   // for tests
  hud();
  home();
})();
