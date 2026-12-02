/* ============================================================
   Captain Coral's Idiom Island: app (G3 figurative language)
   ------------------------------------------------------------
   Island = 1 👀 Learn → 2 🎯 Quiz (2 tries each) → 3 🎉 Party.
   Learn uses FLIP CARDS: the front shows what the words SAY (a
   silly picture), the back shows what it REALLY means and how it
   is used. The Next button waits until the card has been flipped.
   Quiz games:
     real    what does it REALLY mean? (real / silly / another meaning)
     finish  finish the phrase (with its meaning as a hint)
     use     which phrase fits this story moment?
     match   join the 3 phrase starts to their endings
     kind    idiom, simile, metaphor or exaggeration? (only the
             kinds the kid has met so far)
   The master (8 of 10 right on the first try) gives a trophy, a $1
   challenge in js/dollars.js.

   Storage (per learner via profile-store):
     id_points, id_lessons {id: {done, stars, best}}, id_stickers,
     id_trophies [master|allstars], id_jokes, id_stats {answered, first, flips}, id_mute
   ============================================================ */
(function () {
  "use strict";

  var D = window.ID_DATA, ISL = D.islands, TYPES = D.types;
  var K = { pts: "id_points", les: "id_lessons", stk: "id_stickers", tro: "id_trophies", jokes: "id_jokes", stats: "id_stats", mute: "id_mute" };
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

  // every phrase knows its island's type
  var ALLP = [];
  ISL.forEach(function (L) { L.phrases.forEach(function (p) { p.type = L.type; p.isl = L.id; ALLP.push(p); }); });
  function full(p) { return p.text.replace(" | ", " "); }
  function head(p) { return p.text.split(" | ")[0]; }
  function tail(p) { return p.text.split(" | ")[1]; }
  function poolOf(L) { return L.master ? ALLP : L.phrases; }
  // phrases from this island and all the islands before it
  function upTo(i) { var out = []; ISL.slice(0, i + 1).forEach(function (L) { L.phrases.forEach(function (p) { out.push(p); }); }); return out; }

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
      u.lang = "en-US"; u.rate = rate || 0.95; u.pitch = 1.05;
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
    flip: function () { tone([400, 800], 0.08, "triangle", 0.05, 0.1); },
    silly: function () { tone([600, 400, 700, 300], 0.09, "square", 0.07, 0.05); },
    fanfare: function () { tone([523, 659, 784, 1047], 0.3, "triangle", 0.13); }
  };

  /* ---------------- Captain Coral ---------------- */
  function coralRow(msg) {
    return '<div class="coral-row"><div class="coral" id="coral" aria-hidden="true"><span>🦀</span><i>🏴‍☠️</i></div>' +
      '<div class="bubble" id="coralSay" role="status" aria-live="polite">' + esc(msg || "") + "</div></div>";
  }
  function coral(mood) { var b = $("coral"); if (!b) return; b.className = "coral " + (mood || ""); void b.offsetWidth; b.classList.add("bop"); }
  function talk(msg, mood, speak) { var b = $("coralSay"); if (b) b.textContent = msg; coral(mood); return speak === false ? Promise.resolve(true) : say(msg); }

  function hud() { $("ptsPill").textContent = "⭐ " + S.points; $("stkPill").textContent = "🎟️ " + S.stickers.length; $("muteBtn").textContent = S.mute ? "🔇" : "🔊"; }
  function confetti(n) {
    var box = $("confetti"), bits = ["🦀", "🐚", "⭐", "✨", "🌴", "💰", "🌊"];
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
  function hiPhrase(s, p) {
    var t = tail(p), i = s.toLowerCase().indexOf(full(p).toLowerCase());
    if (i >= 0) return esc(s.slice(0, i)) + "<mark>" + esc(s.slice(i, i + full(p).length)) + "</mark>" + esc(s.slice(i + full(p).length));
    return esc(s).replace(new RegExp("\\b" + t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i"), function (m) { return "<mark>" + m + "</mark>"; });
  }

  /* ============================================================
     HOME: the island map
     ============================================================ */
  function unlocked(i) { return i === 0 || !!(S.lessons[ISL[i - 1].id] || {}).done || !!(S.lessons[ISL[i].id] || {}).done; }
  function home() {
    hush(); R = null;
    setTop("Captain Coral's Idiom Island", false);
    var name = ME ? ME.name : "", done = ISL.filter(function (L) { return (S.lessons[L.id] || {}).done; }).length;
    var hello = (name ? "Ahoy " + name + "! " : "Ahoy, matey! ") + "I'm Captain Coral! Some sayings don't mean what their words say. Let's sail from island to island and crack their secret meanings!";
    view.innerHTML = coralRow(hello) +
      '<div class="home-top"><div class="meter"><b>' + done + " of " + ISL.length + ' islands</b><div class="bar"><i style="width:' + Math.round(100 * done / ISL.length) + '%"></i></div></div>' +
        '<div class="home-btns"><button class="btn" id="kindsBtn">🗺️ Kinds of sayings</button><button class="btn" id="jokeBox">😂 Joke Box <span class="badge">' + S.jokes.length + "</span></button></div></div>" +
      '<div class="sea">' + ISL.map(function (L, i) {
        var r = S.lessons[L.id] || {}, open = unlocked(i);
        return '<button class="isle' + (r.done ? " done" : "") + (L.master ? " master" : "") + '" data-l="' + i + '"' + (open ? "" : " disabled") + ' style="--d:' + (i % 2 ? 1 : 0) + '">' +
          '<span class="i-emoji">' + (open ? L.emoji : "🔒") + '</span><b>' + esc(L.title) + "</b>" +
          "<small>" + (L.master ? "💰 The treasure!" : TYPES[L.type].e + " " + TYPES[L.type].name + "s") + "</small>" +
          '<span class="l-stars">' + (r.done ? "⭐".repeat(r.stars || 1) + "☆".repeat(3 - (r.stars || 1)) : open ? "⛵ Sail!" : "") + "</span></button>";
      }).join("") + "</div>";
    talk(hello);
    $("jokeBox").onclick = jokeBox;
    $("kindsBtn").onclick = kinds;
    view.querySelectorAll("[data-l]").forEach(function (b) { b.onclick = function () { sfx.tap(); startLesson(+b.getAttribute("data-l")); }; });
  }
  function kinds() {
    popup("<h2>🗺️ Kinds of sayings</h2>" + Object.keys(TYPES).map(function (k) {
      var t = TYPES[k], ex = ALLP.filter(function (p) { return p.type === k; })[0];
      return '<div class="trophy"><span>' + t.e + "</span><div><b>" + t.name + "</b><small>" + esc(t.hint) + (ex ? ' · "' + esc(full(ex)) + '"' : "") + "</small></div></div>";
    }).join(""));
  }
  function jokeBox() {
    var list = ISL.filter(function (L) { return S.jokes.indexOf(L.id) >= 0; });
    var d = popup("<h2>😂 Captain Coral's Joke Chest</h2>" + (list.length ? "<p>Tap a joke to see the funny part!</p>" + list.map(function (L) {
      return '<button class="joke" data-j="' + L.id + '"><span class="j-q">' + L.emoji + " " + esc(L.joke.q) + '</span><span class="j-a" hidden>' + esc(L.joke.a) + "</span></button>";
    }).join("") : "<p>Finish an island to put its joke in the chest! 🎁</p>") + '<p class="small">' + list.length + " of " + ISL.length + " jokes collected</p>");
    d.querySelectorAll("[data-j]").forEach(function (b) {
      b.onclick = function () {
        var a = b.querySelector(".j-a"), q = b.querySelector(".j-q").textContent;
        if (a.hidden) { a.hidden = false; say(q).then(function (ok) { if (ok) { sfx.silly(); say(a.textContent); } }); }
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
    var L = ISL[i];
    R = { i: i, L: L, k: 0, q: 0, first: 0, total: 0, qs: [] };
    setTop(L.emoji + " " + L.title, true);
    if (window.Tracker && Tracker.log) Tracker.log("lesson", "start", { item: L.title });
    if (L.master) masterIntro(); else learn();
  }

  /* ---------- 1 Learn: flip cards ---------- */
  function learn() {
    var L = R.L, p = L.phrases[R.k], last = R.k === L.phrases.length - 1, flipped = false;
    var intro = R.k === 0 ? L.intro : "Next one: " + full(p) + "!";
    view.innerHTML = stepper(0) + coralRow(intro) +
      '<div class="w-count">' + (R.k + 1) + " of " + L.phrases.length + "</div>" +
      '<div class="flip" id="flip"><div class="flip-in">' +
        '<div class="face front"><span class="tag">😜 What the words SAY</span><div class="phrase">"' + esc(full(p)) + '"</div>' +
          '<div class="lit">' + p.lit + '</div><p class="says">' + esc(p.says) + '!</p><span class="tap">👆 Tap to flip</span></div>' +
        '<div class="face back"><span class="tag">💡 What it REALLY means</span><div class="phrase">"' + esc(full(p)) + '"</div>' +
          '<div class="lit sm">' + p.meanE + '</div><p class="mean">' + esc(p.mean) + '</p><p class="sent">' + hiPhrase(p.sent, p) + "</p>" +
          '<span class="kind-tag">' + TYPES[p.type].e + " " + TYPES[p.type].name + "</span></div>" +
      "</div></div>" +
      '<div class="row"><button class="btn go big" id="flipBtn">🔄 Flip it!</button><button class="btn" id="hearW">🔊 Hear it</button></div>' +
      '<div class="row nav"><button class="btn ghost" id="prevW"' + (R.k ? "" : " disabled") + '>⬅ Back</button><button class="btn go big" id="nextW" disabled>' + (last ? "Memory trick ➜" : "Next ➜") + "</button></div>";
    var front = "Picture the words: " + full(p) + ". That would be " + p.says + "! Silly! Tap to flip and find what it really means.";
    var back = full(p) + " really means: " + p.mean + ". " + p.sent;
    (R.k === 0 ? say(L.intro) : Promise.resolve(true)).then(function (ok) { if (ok && R && R.L === L && !flipped) say(front); });
    function doFlip() {
      flipped = !flipped; $("flip").classList.toggle("over", flipped); sfx.flip();
      if (flipped) { $("nextW").disabled = false; stat("flips"); coral("happy"); say(back); } else say(front);
    }
    $("flip").onclick = doFlip; $("flipBtn").onclick = doFlip;
    $("hearW").onclick = function () { say(flipped ? back : front); };
    $("prevW").onclick = function () { hush(); R.k--; learn(); };
    $("nextW").onclick = function () { hush(); if (last) trick(); else { R.k++; learn(); } };
  }
  function trick() {
    var L = R.L;
    view.innerHTML = stepper(0) + coralRow("Here's a captain's secret to remember it!") +
      '<div class="card trick-card"><h3>🧠 Captain\'s Secret</h3><p>' + esc(L.trick) + "</p></div>" +
      '<div class="card joke-card"><h3>😂 Captain Coral\'s Joke Chest</h3><p class="j-q">' + esc(L.joke.q) + '</p>' +
        '<button class="btn" id="punch">💰 Open the chest for the answer!</button><p class="j-a" id="jA" hidden>' + esc(L.joke.a) + "</p></div>" +
      '<div class="row nav"><button class="btn ghost" id="backW">⬅ Back</button><button class="btn go big" id="toQuiz">🎯 Start the quiz!</button></div>';
    say("Captain's secret! " + L.trick);
    $("punch").onclick = function () { sfx.silly(); $("jA").hidden = false; $("punch").hidden = true; coral("laugh"); say(L.joke.q).then(function (ok) { if (ok) say(L.joke.a); }); };
    $("backW").onclick = function () { R.k = L.phrases.length - 1; learn(); };
    $("toQuiz").onclick = startQuiz;
  }
  function masterIntro() {
    var L = R.L;
    view.innerHTML = stepper(1) + coralRow(L.intro) +
      '<div class="card trick-card"><h3>🏆 ' + esc(L.title) + "</h3><p>" + L.quiz.length + " questions from every island. Get " + passMark(L) + " right on the first try to win the treasure!</p>" +
        '<p class="tip"><b>Remember:</b> ' + esc(L.trick) + "</p></div>" +
      '<div class="row nav"><span></span><button class="btn go big" id="toQuiz">⛵ Set sail!</button></div>';
    say(L.intro);
    $("toQuiz").onclick = startQuiz;
  }
  function passMark(L) { return Math.ceil(L.quiz.length * 0.8); }

  /* ---------- 2 Quiz ---------- */
  function makeQuestion(kind, used) {
    var pool = poolOf(R.L);
    function fresh(list) { var f = list.filter(function (p) { return used.indexOf(p.text) < 0; }); return f.length ? f : list; }
    function others(p, n, list) { return shuffle((list || pool.concat(ALLP)).filter(function (x, i, a) { return x !== p && a.indexOf(x) === i && x.mean !== p.mean; })).slice(0, n); }
    if (kind === "match") {
      var three = shuffle(fresh(pool)).slice(0, 3);
      return { kind: kind, key: "match" + used.length, ps: three, right: shuffle(three.map(function (p, i) { return i; })) };
    }
    if (kind === "kind") {
      var seenTypes = [], src = R.L.master ? ALLP : upTo(R.i);
      src.forEach(function (p) { if (seenTypes.indexOf(p.type) < 0) seenTypes.push(p.type); });
      // ask about this island's own type most of the time, others for contrast
      var p0 = Math.random() < 0.6 && !R.L.master ? pick(fresh(R.L.phrases)) : pick(fresh(src));
      return { kind: kind, key: p0.text, p: p0, good: p0.type, opts: Object.keys(TYPES).filter(function (t) { return seenTypes.indexOf(t) >= 0; }) };
    }
    var p = pick(fresh(pool)), q = { kind: kind, key: p.text, p: p };
    if (kind === "real") {
      var o = others(p, 1)[0];
      q.opts = shuffle([{ a: "real", t: p.meanE + " " + p.mean }, { a: "silly", t: p.lit + " " + p.says }, { a: "other", t: o.meanE + " " + o.mean }]); q.good = "real";
    } else if (kind === "finish") {
      q.opts = shuffle([tail(p)].concat(p.no)); q.good = tail(p);
    } else if (kind === "use") {
      q.opts = shuffle([full(p)].concat(others(p, 2, R.L.master ? ALLP : pool.concat(ALLP.filter(function (x) { return x.type === p.type; }))).map(full))); q.good = full(p);
    }
    return q;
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
      coralRow(prompt) + '<div class="card q-card">' + body + "</div>" + '<div class="row nav" id="qNav"></div>';
  }
  function ask() {
    var q = R.qs[R.q], p = q.p; q.tries = 0; q.over = false;
    if (q.kind === "match") { match(q); return; }
    var prompt, body, wide = true, opts;
    if (q.kind === "real") {
      prompt = "What does it REALLY mean?";
      body = '<p class="sent big">' + hiPhrase(p.sent, p) + "</p>";
      opts = q.opts;
    } else if (q.kind === "finish") {
      prompt = "Finish the saying!";
      body = '<div class="phrase big">"' + esc(head(p)) + ' <span class="blank" id="blank">_____</span>"</div><p class="small">💡 It means: ' + esc(p.mean) + "</p>";
      opts = q.opts.map(function (t) { return { a: t, t: t }; }); wide = false;
    } else if (q.kind === "use") {
      prompt = "Which saying fits this story?";
      body = '<p class="sent big">📖 ' + esc(p.sit) + "</p>";
      opts = q.opts.map(function (t) { return { a: t, t: '"' + t + '"' }; });
    } else {
      prompt = "What kind of saying is this?";
      body = '<p class="sent big">' + hiPhrase(p.sent, p) + "</p>";
      opts = q.opts.map(function (t) { return { a: t, t: TYPES[t].e + " " + TYPES[t].name + " · " + TYPES[t].hint }; });
    }
    quizFrame(prompt, body + '<div class="opts' + (wide ? " wide" : "") + '">' + opts.map(function (o) { return '<button class="opt" data-a="' + esc(o.a) + '">' + esc(o.t) + "</button>"; }).join("") + "</div>");
    say(prompt + " " + (q.kind === "use" ? p.sit : q.kind === "finish" ? head(p) + " blank. It means " + p.mean : p.sent));
    var btns = view.querySelectorAll(".opt[data-a]");
    function explain() {
      if (q.kind === "kind") return '"' + full(p) + '" is ' + (p.type === "idiom" ? "an idiom" : p.type === "hyper" ? "an exaggeration" : "a " + TYPES[p.type].name.toLowerCase()) + ": it " + TYPES[p.type].hint + ".";
      return '"' + full(p) + '" means ' + p.mean + ".";
    }
    function showBlank() { var b = $("blank"); if (b) { b.textContent = tail(p); b.classList.add("filled"); } }
    btns.forEach(function (b) {
      b.onclick = function () {
        if (q.over) return;
        if (q.kind !== "finish") say(b.textContent);
        if (b.getAttribute("data-a") === q.good) { b.classList.add("right"); btns.forEach(function (x) { x.disabled = true; }); showBlank(); right(explain()); }
        else {
          b.classList.add("wrong"); b.disabled = true;
          var hint = b.getAttribute("data-a") === "silly" ? " That's what the words SAY! What does it really MEAN?" :
            q.kind === "kind" ? " Look for LIKE or AS, or IS, or a giant exaggeration." : q.kind === "use" ? " Think about what each saying really means." : "";
          if (q.kind === "real" && b.getAttribute("data-a") === "silly") sfx.silly();
          wrong(function () { btns.forEach(function (x) { if (x.getAttribute("data-a") === q.good) x.classList.add("right"); x.disabled = true; }); showBlank(); return explain(); }, hint);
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
    if (window.Tracker) Tracker.answer(first, "Figurative language: " + R.L.title, { kind: q.kind, item: q.key });
    var p = pick(D.praise);
    talk(p + (msg ? " " + msg : ""), "happy", false); say(p + " " + (msg || ""));
    nextBtn();
  }
  function wrong(reveal, hint) {
    var q = R.qs[R.q];
    q.tries++; if (q.kind !== "real") sfx.boop();
    if (q.tries < 2) { talk(D.kind[Math.floor(Math.random() * 3)] + (hint || " Try one more time!"), "think"); return; }
    q.over = true; stat("answered");
    if (window.Tracker) Tracker.answer(false, "Figurative language: " + R.L.title, { kind: q.kind, item: q.key });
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

  /* ---------- match starts to endings ---------- */
  function match(q) {
    var sel = null, made = 0, bad = 0;
    quizFrame("Join each saying to its ending! Tap a start, then its ending.",
      '<div class="match"><div class="m-col">' + q.ps.map(function (p, i) { return '<button class="mcard l" data-ml="' + i + '">' + esc(head(p)) + "…</button>"; }).join("") +
      '</div><div class="m-col">' + q.right.map(function (i) { return '<button class="mcard r" data-mr="' + i + '">…' + esc(tail(q.ps[i])) + "</button>"; }).join("") + "</div></div>" +
      '<div class="made" id="made"></div>');
    say("Join each saying to its ending!");
    view.querySelectorAll("[data-ml]").forEach(function (b) {
      b.onclick = function () {
        if (q.over || b.disabled) return;
        view.querySelectorAll("[data-ml]").forEach(function (x) { x.classList.remove("sel"); });
        b.classList.add("sel"); sel = +b.getAttribute("data-ml"); sfx.tap(); say(head(q.ps[sel]), 0.9);
      };
    });
    view.querySelectorAll("[data-mr]").forEach(function (b) {
      b.onclick = function () {
        if (q.over || b.disabled) return;
        if (sel == null) { talk("First tap a start on the left!", "think"); return; }
        var r = +b.getAttribute("data-mr"), p = q.ps[sel];
        if (r === sel) {
          var lb = view.querySelector('[data-ml="' + sel + '"]');
          lb.disabled = b.disabled = true; lb.classList.remove("sel"); lb.classList.add("right"); b.classList.add("right");
          $("made").innerHTML += '<span class="made-w">' + p.meanE + ' "' + esc(full(p)) + '" = ' + esc(p.mean) + "</span>";
          made++; sfx.ding(); say(full(p) + ". It means " + p.mean); sel = null;
          if (made === q.ps.length) { q.tries = bad > 1 ? 1 : 0; right("All three sayings fixed!"); }
        } else { bad++; b.classList.add("wrong"); setTimeout(function () { b.classList.remove("wrong"); }, 500); sfx.boop(); talk(pick(D.kind.slice(0, 3)) + ' "' + head(p) + '" needs a different ending.', "think"); }
      };
    });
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
    if (L.master && passed && S.trophies.indexOf("master") < 0) { S.trophies.push("master"); trophies.push("💰 Idiom Island Treasure trophy!"); }
    if (ISL.every(function (x) { return (S.lessons[x.id] || {}).stars === 3; }) && S.trophies.indexOf("allstars") < 0) { S.trophies.push("allstars"); trophies.push("🌟 All-Stars trophy: 3 stars on every island!"); }
    if (passed) addPoints(10);
    save(); hud();
    if (window.Tracker) Tracker.complete(L.id, R.first, R.total, { item: L.title, stars: stars, passed: passed });
    var next = ISL[R.i + 1];
    var head2 = passed ? (stars === 3 ? "WOW! Perfect sailing, matey!" : stars === 2 ? "Great job, word pirate!" : "You did it! Every try makes you stronger!")
      : "So close! You got " + R.first + " of " + R.total + ". Try again to win the treasure!";
    view.innerHTML = stepper(2) + coralRow(head2) +
      '<div class="card party"><div class="stars-big">' + "⭐".repeat(stars) + '<span class="off">' + "⭐".repeat(3 - stars) + "</span></div>" +
        "<p><b>" + R.first + " of " + R.total + "</b> right on the first try</p>" +
        (newSticker ? '<div class="new-stk"><span>' + L.sticker.emoji + "</span><b>New sticker: " + esc(L.sticker.name) + "</b></div>" : "") +
        trophies.map(function (t) { return '<div class="new-stk gold"><b>' + esc(t) + "</b></div>"; }).join("") +
        (passed ? '<div class="joke-card inline"><h3>😂 ' + (newJoke ? "New joke for your Joke Chest!" : "Joke time!") + '</h3><p class="j-q">' + esc(L.joke.q) + '</p><p class="j-a">' + esc(L.joke.a) + "</p></div>" : "") +
      "</div>" +
      '<div class="row nav"><button class="btn ghost" id="again">🔁 Sail again</button>' +
        (next && passed ? '<button class="btn go big" id="nextL">Next: ' + next.emoji + " " + esc(next.title) + " ➜</button>" : '<button class="btn go big" id="homeB">🗺️ Island map</button>') + "</div>";
    sfx.fanfare(); confetti(stars * 25);
    say(head2).then(function (ok) { if (ok && passed) say(L.joke.q).then(function (k) { if (k) say(L.joke.a); }); });
    $("again").onclick = function () { startLesson(R.i); };
    if ($("nextL")) $("nextL").onclick = function () { startLesson(R.i + 1); };
    if ($("homeB")) $("homeB").onclick = home;
  }

  var TROPHIES = { master: ["💰", "Island Treasure", "Win the Idiom Island Master Challenge"], allstars: ["🌟", "All-Stars", "3 stars on every island"] };
  function trophyBox() {
    popup("<h2>🏆 My Trophies</h2>" + Object.keys(TROPHIES).map(function (id) {
      var t = TROPHIES[id], has = S.trophies.indexOf(id) >= 0;
      return '<div class="trophy' + (has ? "" : " off") + '"><span>' + (has ? t[0] : "🔒") + "</span><div><b>" + esc(t[1]) + "</b><small>" + esc(t[2]) + "</small></div></div>";
    }).join("") + "<h3>🎟️ My Stickers</h3><div class=\"stk-grid\">" + ISL.map(function (L) {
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
  window.__id = { q: function () { return R && R.qs && R.qs[R.q]; } };   // for tests
  hud();
  home();
})();
