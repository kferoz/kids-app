/* ============================================================
   Echo's Story Listener: app (Grade 3 listening comprehension)
   ------------------------------------------------------------
   Episode = 1 🎯 Mission (what to listen for, plus listening tips)
           → 2 🎧 Listen: a radio-style player. Each scene shows a
             picture card and who is talking, never the words. Each
             character has its own voice (pitch and rate). Pause,
             replay the scene, and "hear it all again" once.
           → 3 ❓ Questions: the mission question first, then the
             details, "put it in order" with the scene cards, and
             "what was it mostly about?". 2 tries each. 🎧 "Hear that
             part" replays the scene that holds the answer.
           → 4 🎉 Party: stars, a sticker, a 👂 Super Ears badge when
             nothing was replayed, and 📜 Read the story (the words
             at last).
   The Listening Champion (8 of 10 right on the first try) gives a
   trophy, a $1 challenge in js/dollars.js.
   Without speech synthesis, the story is shown as text instead.

   Storage (per learner via profile-store):
     ls_points, ls_lessons {id: {done, stars, best, ears}}, ls_stickers,
     ls_trophies [champion|allstars], ls_stats {answered, first, replays, superEars}, ls_mute
   ============================================================ */
(function () {
  "use strict";

  var D = window.LS_DATA, ST = D.stories;
  var K = { pts: "ls_points", les: "ls_lessons", stk: "ls_stickers", tro: "ls_trophies", stats: "ls_stats", mute: "ls_mute" };
  var $ = function (id) { return document.getElementById(id); };
  var view = $("view");
  var CAN_SPEAK = !!window.speechSynthesis;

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

  var S = {
    points: +get(K.pts, 0) || 0, lessons: obj(get(K.les, {})), stickers: arr(get(K.stk, [])), trophies: arr(get(K.tro, [])),
    stats: obj(get(K.stats, {})), mute: localStorage.getItem(K.mute) === "1"
  };
  function save() { put(K.pts, S.points); put(K.les, S.lessons); put(K.stk, S.stickers); put(K.tro, S.trophies); put(K.stats, S.stats); }
  function addPoints(n) { S.points += n; put(K.pts, S.points); hud(); }
  function stat(k, n) { S.stats[k] = (S.stats[k] || 0) + (n || 1); put(K.stats, S.stats); }

  /* ---------------- voice & sound ---------------- */
  var speakToken = 0;
  // v = {pitch, rate}; resolves true when it finished and wasn't interrupted
  function say(text, v) {
    if (S.mute || !CAN_SPEAK || !text) return Promise.resolve(true);
    v = v || {};
    var my = ++speakToken;
    speechSynthesis.cancel();
    return new Promise(function (res) {
      var t = String(text).replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, "");
      var u = new SpeechSynthesisUtterance(t), done = false;
      u.lang = "en-US"; u.rate = v.rate || 0.95; u.pitch = v.pitch || 1.05;
      function fin() { if (!done) { done = true; res(my === speakToken); } }
      u.onend = fin; u.onerror = fin;
      setTimeout(fin, 1800 + t.length * 95 / (v.rate || 0.95));
      speechSynthesis.speak(u);
    });
  }
  function hush() { speakToken++; if (CAN_SPEAK) speechSynthesis.cancel(); }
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
    chime: function () { tone([1047, 1319, 1568], 0.25, "sine", 0.12, 0.08); },
    fanfare: function () { tone([523, 659, 784, 1047], 0.3, "triangle", 0.13); }
  };

  /* ---------------- Echo ---------------- */
  function echoRow(msg) {
    return '<div class="echo-row"><div class="echo" id="echo" aria-hidden="true"><span>🦇</span><i>🎧</i></div>' +
      '<div class="bubble" id="echoSay" role="status" aria-live="polite">' + esc(msg || "") + "</div></div>";
  }
  function echo(mood) { var b = $("echo"); if (!b) return; b.className = "echo " + (mood || ""); void b.offsetWidth; b.classList.add("bop"); }
  function talk(msg, mood, speak) { var b = $("echoSay"); if (b) b.textContent = msg; echo(mood); return speak === false ? Promise.resolve(true) : say(msg); }

  function hud() { $("ptsPill").textContent = "⭐ " + S.points; $("stkPill").textContent = "🎟️ " + S.stickers.length; $("muteBtn").textContent = S.mute ? "🔇" : "🔊"; }
  function confetti(n) {
    var box = $("confetti"), bits = ["🎧", "🦇", "⭐", "✨", "🎵", "💜", "👂"];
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

  /* ============================================================
     HOME
     ============================================================ */
  var LEVEL = { 1: "🎧 Level 1: short stories", 2: "🎧🎧 Level 2: longer stories", 3: "🎧🎧🎧 Level 3: big stories" };
  function unlocked(i) { return i === 0 || !!(S.lessons[ST[i - 1].id] || {}).done || !!(S.lessons[ST[i].id] || {}).done; }
  function home() {
    stop(); R = null;
    setTop("Echo's Story Listener", false);
    var name = ME ? ME.name : "", done = ST.filter(function (L) { return (S.lessons[L.id] || {}).done; }).length, last = 0;
    var hello = (name ? "Hi " + name + "! " : "Hi! ") + "I'm Echo the bat. Bats are the best listeners in the world! I'll tell you stories, and you listen with your super ears. No words on the screen, just pictures!";
    view.innerHTML = echoRow(hello) +
      (CAN_SPEAK ? "" : '<p class="warn">🔇 This device can\'t speak out loud, so the stories will show their words instead.</p>') +
      '<div class="home-top"><div class="meter"><b>' + done + " of " + ST.length + ' stories</b><div class="bar"><i style="width:' + Math.round(100 * done / ST.length) + '%"></i></div></div>' +
        '<div class="home-btns"><span class="pill-note">👂 Super Ears: <b>' + (S.stats.superEars || 0) + "</b></span></div></div>" +
      '<ol class="path">' + ST.map(function (L, i) {
        var r = S.lessons[L.id] || {}, open = unlocked(i), h = "";
        if (L.level !== last && !L.master) { last = L.level; h = '<li class="type-head">' + LEVEL[L.level] + "</li>"; }
        if (L.master) h = '<li class="type-head">🏆 The big challenge</li>';
        return h + '<li><button class="lesson' + (r.done ? " done" : "") + (L.master ? " master" : "") + '" data-l="' + i + '"' + (open ? "" : " disabled") + ">" +
          '<span class="l-num">' + (open ? (i + 1) : "🔒") + '</span><span class="l-emoji">' + L.emoji + "</span>" +
          '<span class="l-text"><b>' + esc(L.title) + "</b><small>" + L.scenes.length + " scenes · " + (L.qs.length + 2) + " questions" + (r.ears ? " · 👂 Super Ears" : "") + "</small></span>" +
          '<span class="l-stars">' + (r.done ? "⭐".repeat(r.stars || 1) + "☆".repeat(3 - (r.stars || 1)) : open ? "🎧" : "") + "</span></button></li>";
      }).join("") + "</ol>";
    talk(hello);
    view.querySelectorAll("[data-l]").forEach(function (b) { b.onclick = function () { sfx.tap(); startStory(+b.getAttribute("data-l")); }; });
  }

  /* ============================================================
     EPISODE
     ============================================================ */
  var R = null;
  var STEPS = ["🎯 Mission", "🎧 Listen", "❓ Questions", "🎉 Party"];
  function stepper(n) { return '<div class="steps">' + STEPS.map(function (s, i) { return '<span class="' + (i < n ? "done" : i === n ? "now" : "") + '">' + s + "</span>"; }).join("") + "</div>"; }
  function stop() { hush(); playing++; }
  function startStory(i) {
    var L = ST[i];
    R = { i: i, L: L, sc: 0, line: 0, again: false, replays: 0, q: 0, first: 0, qs: [] };
    setTop(L.emoji + " " + L.title, true);
    if (window.Tracker && Tracker.log) Tracker.log("lesson", "start", { item: L.title });
    view.innerHTML = stepper(0) + echoRow("Before we listen, here's your mission!") +
      '<div class="card mission"><h3>🎯 Your listening mission</h3><p class="m-q">' + esc(L.mission) + "</p></div>" +
      '<div class="card"><h3>🦇 Super-ear tips</h3><ul class="tips">' + D.tips.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>" +
        '<p class="small">The story has <b>' + L.scenes.length + " scenes</b>. Characters: " + Object.keys(L.voices).filter(function (k) { return k !== "n"; }).map(function (k) { return L.voices[k].e + " " + esc(L.voices[k].name); }).join(", ") + ".</p></div>" +
      '<div class="row nav"><span></span><button class="btn go big" id="goBtn">🎧 Start listening</button></div>';
    say("Your listening mission: " + L.mission);
    $("goBtn").onclick = function () {
      if (S.mute) { S.mute = false; localStorage.setItem(K.mute, "0"); hud(); }
      R.sc = 0; R.line = 0; listen();
    };
  }

  /* ---------- 2 the radio player ---------- */
  var playing = 0;
  function sceneCard(L, si, opt) {
    var sc = L.scenes[si];
    return '<div class="scene' + (opt && opt.mini ? " mini" : "") + '"><div class="s-pic">' + sc.e + '</div><div class="speaker" id="speaker"></div></div>';
  }
  function listen() {
    var L = R.L;
    view.innerHTML = stepper(1) + '<div class="radio"><div class="dots">' + L.scenes.map(function (s, i) { return '<span class="dot' + (i < R.sc ? " done" : i === R.sc ? " now" : "") + '"></span>'; }).join("") + "</div>" +
      '<div class="s-count">Scene ' + (R.sc + 1) + " of " + L.scenes.length + "</div>" + sceneCard(L, R.sc) +
      (CAN_SPEAK ? "" : '<div class="fallback">' + L.scenes[R.sc].say.map(function (x) { return "<p><b>" + esc(L.voices[x[0]].name) + ":</b> " + esc(x[1]) + "</p>"; }).join("") + "</div>") +
      '<div class="row"><button class="btn big" id="ppBtn">⏸ Pause</button><button class="btn" id="repBtn">🔁 Replay scene</button></div></div>' +
      '<div class="row nav" id="lnav"></div>';
    $("ppBtn").onclick = function () {
      if (/Pause/.test(this.textContent)) { stop(); this.textContent = "▶ Play"; }
      else { this.textContent = "⏸ Pause"; play(); }
    };
    $("repBtn").onclick = function () { R.replays++; stat("replays"); R.line = 0; $("ppBtn").textContent = "⏸ Pause"; play(); };
    if (!CAN_SPEAK) { $("ppBtn").hidden = $("repBtn").hidden = true; endOfScene(); return; }
    play();
  }
  function play() {
    var my = ++playing, L = R.L, sc = L.scenes[R.sc];
    if (S.mute) { var pb = $("ppBtn"); if (pb) pb.textContent = "▶ Play"; var sp0 = $("speaker"); if (sp0) { sp0.className = "speaker on"; sp0.innerHTML = "🔇 <b>Sound is off. Tap 🔊 at the top, then ▶ Play.</b>"; } return; }
    (function next() {
      if (my !== playing) return;
      if (R.line >= sc.say.length) { endOfScene(); return; }
      var ln = sc.say[R.line], v = L.voices[ln[0]], sp = $("speaker");
      if (sp) { sp.innerHTML = '<span class="who">' + v.e + "</span><b>" + esc(v.name) + '</b><span class="wave"><i></i><i></i><i></i><i></i></span>'; sp.className = "speaker on" + (ln[0] === "n" ? " narr" : ""); }
      say(ln[1], v).then(function (ok) {
        if (!ok || my !== playing) return;
        R.line++; setTimeout(next, 280);
      });
    })();
  }
  function endOfScene() {
    var L = R.L, sp = $("speaker"), last = R.sc === L.scenes.length - 1;
    if (sp) sp.className = "speaker";
    if (!last) {
      if (!CAN_SPEAK) { $("lnav").innerHTML = '<span></span><button class="btn go big" id="nxS">Next scene ➜</button>'; $("nxS").onclick = function () { R.sc++; R.line = 0; listen(); }; return; }
      sfx.chime(); R.sc++; R.line = 0; setTimeout(function () { if (R && view.querySelector(".radio")) listen(); }, 700); return;
    }
    sfx.chime();
    $("ppBtn").hidden = true;
    $("lnav").innerHTML = (R.again || !CAN_SPEAK ? "<span></span>" : '<button class="btn ghost" id="againBtn">🎧 Hear it all again (once)</button>') + '<button class="btn go big" id="qBtn">❓ I\'m ready for questions!</button>';
    talk("The end! Ready to show your super ears?", "happy");
    if ($("againBtn")) $("againBtn").onclick = function () { R.again = true; R.replays++; stat("replays"); R.sc = 0; R.line = 0; listen(); };
    $("qBtn").onclick = startQuiz;
  }

  /* ---------- 3 questions ---------- */
  function startQuiz() {
    stop();
    var L = R.L, qs = L.qs.map(function (q) { return { kind: "mc", q: q.q, a: q.a, opts: shuffle([q.a].concat(q.no)), s: q.s }; });
    var mission = qs.shift();                                    // the mission question comes first
    var picks = L.scenes.map(function (s, i) { return i; });
    while (picks.length > 4) picks.splice(1 + Math.floor(Math.random() * (picks.length - 2)), 1);   // keep the first and last scenes
    R.qs = [mission].concat(shuffle(qs)).concat([{ kind: "order", sel: picks, deck: shuffle(picks) }, { kind: "mc", main: true, q: "What was the story MOSTLY about?", a: L.main.a, opts: shuffle([L.main.a].concat(L.main.no)) }]);
    R.q = 0; R.first = 0; R.total = R.qs.length;
    ask();
  }
  function quizFrame(prompt, body) {
    view.innerHTML = stepper(2) + '<div class="q-top"><span>Question ' + (R.q + 1) + " of " + R.total + '</span><div class="bar"><i style="width:' + Math.round(100 * R.q / R.total) + '%"></i></div></div>' +
      echoRow(prompt) + '<div class="card q-card">' + body + "</div>" + '<div class="row nav" id="qNav"></div>';
  }
  function ask() {
    var q = R.qs[R.q]; q.tries = 0; q.over = false;
    if (q.kind === "order") return order(q);
    var body = (R.q === 0 ? '<p class="mission-tag">🎯 Your mission!</p>' : "") + '<p class="q">' + esc(q.q) + "</p>" +
      '<div class="opts wide">' + q.opts.map(function (o) { return '<button class="opt" data-a="' + esc(o) + '">' + esc(o) + "</button>"; }).join("") + "</div>" +
      (q.s != null ? '<div class="row"><button class="btn ghost" id="hearPart">🎧 Hear that part again</button></div><div id="partBox"></div>' : "");
    quizFrame(q.main ? "Think about the whole story." : "Think back to the story.", body);
    say(q.q).then(function (ok) { if (ok) say(q.opts.join(". Or, ")); });
    if ($("hearPart")) $("hearPart").onclick = function () { hearPart(q.s); };
    var btns = view.querySelectorAll(".opt[data-a]");
    btns.forEach(function (b) {
      b.onclick = function () {
        if (q.over) return;
        if (b.getAttribute("data-a") === q.a) { b.classList.add("right"); btns.forEach(function (x) { x.disabled = true; }); right(q.main ? "Yes! " + q.a + "." : q.a + "!"); }
        else {
          b.classList.add("wrong"); b.disabled = true;
          wrong(function () { btns.forEach(function (x) { if (x.getAttribute("data-a") === q.a) x.classList.add("right"); x.disabled = true; }); return q.a + "."; },
            q.s != null ? " Tap 🎧 to hear that part again!" : " Think about the beginning, middle and end.");
        }
      };
    });
  }
  // replay one scene inside a question (a listening strategy, not a penalty)
  function hearPart(si) {
    var L = R.L, box = $("partBox"); if (!box) return;
    R.replays++; stat("replays");
    box.innerHTML = sceneCard(L, si, { mini: true }) + (CAN_SPEAK ? "" : '<div class="fallback">' + L.scenes[si].say.map(function (x) { return "<p>" + esc(x[1]) + "</p>"; }).join("") + "</div>");
    var my = ++playing, k = 0, sc = L.scenes[si];
    (function next() {
      if (my !== playing || k >= sc.say.length) { var sp = $("speaker"); if (sp) sp.className = "speaker"; return; }
      var ln = sc.say[k], v = L.voices[ln[0]], sp2 = $("speaker");
      if (sp2) { sp2.innerHTML = '<span class="who">' + v.e + "</span><b>" + esc(v.name) + '</b><span class="wave"><i></i><i></i><i></i><i></i></span>'; sp2.className = "speaker on"; }
      say(ln[1], v).then(function (ok) { if (ok && my === playing) { k++; setTimeout(next, 250); } });
    })();
  }
  function right(msg) {
    var q = R.qs[R.q]; q.over = true; stop();
    var first = q.tries === 0;
    if (first) { R.first++; stat("first"); }
    stat("answered");
    addPoints(first ? 3 : 1); sfx.ding(); confetti(first ? 16 : 8);
    if (window.Tracker) Tracker.answer(first, "Listening: " + R.L.title, { kind: q.kind, q: q.q || "order" });
    var p = pick(D.praise);
    talk(p + " " + msg, "happy", false); say(p + " " + msg);
    nextBtn();
  }
  function wrong(reveal, hint) {
    var q = R.qs[R.q];
    q.tries++; sfx.boop();
    if (q.tries < 2) { talk(D.kind[Math.floor(Math.random() * 3)] + hint, "think"); return; }
    q.over = true; stat("answered"); stop();
    if (window.Tracker) Tracker.answer(false, "Listening: " + R.L.title, { kind: q.kind, q: q.q || "order" });
    var msg = reveal();
    talk(D.kind[3] + " " + msg, "think", false); say("Here's what happened. " + msg);
    nextBtn();
  }
  function nextBtn() {
    var last = R.q === R.total - 1;
    $("qNav").innerHTML = '<span></span><button class="btn go big" id="nextQ">' + (last ? "🎉 See my score" : "Next ➜") + "</button>";
    $("nextQ").onclick = function () { stop(); if (last) finish(); else { R.q++; ask(); } };
    $("nextQ").focus();
  }

  /* ---------- put the story in order ---------- */
  function order(q) {
    var L = R.L, picked = [];
    function card(si) { var s = L.scenes[si]; return '<span class="oc-pic">' + s.e + "</span>" + esc(s.cap); }
    quizFrame("Put the story in order! Tap what happened FIRST, then next…",
      '<div class="oslots" id="slots">' + q.sel.map(function (x, k) { return '<div class="oslot"><span class="on">' + (k + 1) + '</span><div class="oin"></div></div>'; }).join("") + "</div>" +
      '<div class="ocards" id="tray">' + q.deck.map(function (si) { return '<button class="opt ocard" data-s="' + si + '">' + card(si) + "</button>"; }).join("") + "</div>" +
      '<p class="small">Tap a card in a box to take it back.</p>');
    say("Put the story in order! Tap what happened first.");
    function draw() {
      view.querySelectorAll(".oslot .oin").forEach(function (s, k) { var si = picked[k]; s.innerHTML = si == null ? "" : '<button class="ochip" data-back="' + k + '">' + card(si) + "</button>"; });
      view.querySelectorAll("#tray [data-s]").forEach(function (b) { b.classList.toggle("gone", picked.indexOf(+b.getAttribute("data-s")) >= 0); });
      view.querySelectorAll("[data-back]").forEach(function (b) { b.onclick = function () { if (q.over) return; picked.splice(+b.getAttribute("data-back"), 1); draw(); }; });
    }
    view.querySelectorAll("#tray [data-s]").forEach(function (b) {
      b.onclick = function () {
        if (q.over || b.classList.contains("gone")) return;
        var si = +b.getAttribute("data-s"); picked.push(si); sfx.tap(); say(L.scenes[si].cap); draw();
        if (picked.length === q.sel.length) setTimeout(check, 400);
      };
    });
    function check() {
      if (picked.join() === q.sel.join()) { $("slots").classList.add("right"); right("Beginning, middle and end, all in order!"); }
      else {
        $("slots").classList.add("shake"); setTimeout(function () { var s = $("slots"); if (s) s.classList.remove("shake"); }, 500);
        wrong(function () { picked = q.sel.slice(); draw(); $("slots").classList.add("right"); return "First, " + q.sel.map(function (si) { return L.scenes[si].cap.toLowerCase(); }).join(", then "); },
          " What happened at the very beginning?");
        if (!q.over) setTimeout(function () { picked = []; draw(); }, 700);
      }
    }
    draw();
  }

  /* ---------- 4 Party ---------- */
  function finish() {
    stop();
    var L = R.L, ratio = R.first / R.total, pass = Math.ceil(R.total * 0.8);
    var stars = L.master ? (R.first >= R.total ? 3 : R.first >= pass ? 2 : 1) : ratio >= 0.83 ? 3 : ratio >= 0.5 ? 2 : 1;
    var passed = !L.master || R.first >= pass, ears = R.replays === 0;
    var prev = S.lessons[L.id] || {}, newSticker = passed && S.stickers.indexOf(L.id) < 0;
    S.lessons[L.id] = { done: passed || !!prev.done, stars: passed ? Math.max(stars, prev.stars || 0) : prev.stars || 0, best: Math.max(R.first, prev.best || 0), ears: !!prev.ears || (ears && passed), last: Date.now() };
    if (newSticker) S.stickers.push(L.id);
    if (ears && passed) stat("superEars");
    var trophies = [];
    if (L.master && passed && S.trophies.indexOf("champion") < 0) { S.trophies.push("champion"); trophies.push("🏆 Listening Champion trophy!"); }
    if (ST.every(function (x) { return (S.lessons[x.id] || {}).stars === 3; }) && S.trophies.indexOf("allstars") < 0) { S.trophies.push("allstars"); trophies.push("🌟 All-Stars trophy: 3 stars on every story!"); }
    if (passed) addPoints(10);
    save(); hud();
    if (window.Tracker) Tracker.complete(L.id, R.first, R.total, { item: L.title, stars: stars, passed: passed, replays: R.replays });
    var next = ST[R.i + 1];
    var head = passed ? (stars === 3 ? "WOW! Your ears are amazing!" : stars === 2 ? "Great listening!" : "You did it! Every story makes your ears stronger!")
      : "So close! You got " + R.first + " of " + R.total + ". Listen again to win the trophy!";
    view.innerHTML = stepper(3) + echoRow(head) +
      '<div class="card party"><div class="stars-big">' + "⭐".repeat(stars) + '<span class="off">' + "⭐".repeat(3 - stars) + "</span></div>" +
        "<p><b>" + R.first + " of " + R.total + "</b> right on the first try</p>" +
        (ears && passed ? '<div class="new-stk gold"><span>👂</span><b>Super Ears! You didn\'t need to replay anything!</b></div>' : '<p class="small">🎧 Replays used: ' + R.replays + ". Listening back is a smart strategy!</p>") +
        (newSticker ? '<div class="new-stk"><span>' + L.emoji + "</span><b>New sticker: " + esc(L.title) + "</b></div>" : "") +
        trophies.map(function (t) { return '<div class="new-stk gold"><b>' + esc(t) + "</b></div>"; }).join("") +
        '<details class="script"><summary>📜 Read the story</summary>' + L.scenes.map(function (sc) {
          return '<div class="sc-txt"><span class="s-pic sm">' + sc.e + "</span>" + sc.say.map(function (x) { var v = L.voices[x[0]]; return "<p>" + (x[0] === "n" ? "" : "<b>" + v.e + " " + esc(v.name) + ":</b> ") + esc(x[1]) + "</p>"; }).join("") + "</div>";
        }).join("") + "</details>" +
      "</div>" +
      '<div class="row nav"><button class="btn ghost" id="again">🔁 Listen again</button>' +
        (next && passed ? '<button class="btn go big" id="nextL">Next: ' + next.emoji + " " + esc(next.title) + " ➜</button>" : '<button class="btn go big" id="homeB">🏠 All stories</button>') + "</div>";
    sfx.fanfare(); confetti(stars * 25);
    say(head);
    $("again").onclick = function () { startStory(R.i); };
    if ($("nextL")) $("nextL").onclick = function () { startStory(R.i + 1); };
    if ($("homeB")) $("homeB").onclick = home;
  }

  var TROPHIES = { champion: ["🏆", "Listening Champion", "Win the Lighthouse Storm challenge"], allstars: ["🌟", "All-Stars", "3 stars on every story"] };
  function trophyBox() {
    popup("<h2>🏆 My Trophies</h2>" + Object.keys(TROPHIES).map(function (id) {
      var t = TROPHIES[id], has = S.trophies.indexOf(id) >= 0;
      return '<div class="trophy' + (has ? "" : " off") + '"><span>' + (has ? t[0] : "🔒") + "</span><div><b>" + esc(t[1]) + "</b><small>" + esc(t[2]) + "</small></div></div>";
    }).join("") + '<p class="small">👂 Super Ears badges: ' + (S.stats.superEars || 0) + "</p><h3>🎟️ My Stickers</h3><div class=\"stk-grid\">" + ST.map(function (L) {
      var has = S.stickers.indexOf(L.id) >= 0;
      return '<span class="stk' + (has ? "" : " off") + '" title="' + esc(L.title) + '">' + (has ? L.emoji : "❔") + "</span>";
    }).join("") + "</div>");
  }

  $("backBtn").onclick = function () { home(); };
  $("trophyBtn").onclick = trophyBox;
  $("stkPill").onclick = trophyBox;
  $("muteBtn").onclick = function () { S.mute = !S.mute; localStorage.setItem(K.mute, S.mute ? "1" : "0"); if (S.mute) stop(); hud(); };
  window.__ls = { q: function () { return R && R.qs && R.qs[R.q]; }, R: function () { return R; } };   // for tests
  hud();
  home();
})();
