/* ============================================================
   Fern's Fluency Flyer: app (Grade 3 repeated reading)
   ------------------------------------------------------------
   A flight is the classroom "repeated reading" routine on one
   passage:
     1 🛫 Read 1, a cold read: the mic marks the words heard, and the
       app works out words correct per minute (WCPM) and accuracy
     2 🎧 Listen: Fern reads it phrase by phrase ("scoops"), and the
       words missed in Read 1 are shown as tap-to-hear chips
     3 🛫 Read 2 and 4 🛫 Read 3, with the scoops drawn under phrases
     5 🏁 Land: a chart of the 3 reads against the Grade 3 goal for
       this season, a quick comprehension check, and stars
   Stars: 1 for landing, +1 for 95%+ accuracy on a read, +1 for
   reaching the season goal OR reading 20%+ faster than Read 1.
   Trophy "jet" (a $1 challenge in js/dollars.js): 112+ WCPM (the
   spring goal) with 95%+ accuracy on a Long Haul flight.
   Without a mic, a grown-up uses Start/Stop and taps the missed
   words. With a mic, the marks can be fixed by tapping a word.

   Storage (per learner via profile-store):
     fl_points  number
     fl_flights {id: {done, stars, best, acc, reads: [{w, a}], q, at}}
     fl_stickers [flight id]      fl_trophies [jet|ace]
     fl_stats   {reads, words, checks}
     fl_log     [{d: day, f: id, n: read 1–3, w: WCPM, a: accuracy}] (last 300)
     fl_mute    "1"|"0"
   ============================================================ */
(function () {
  "use strict";

  var D = window.FL_DATA, FLIGHTS = D.flights, APP = "fluency";
  var K = { pts: "fl_points", fl: "fl_flights", stk: "fl_stickers", tro: "fl_trophies", stats: "fl_stats", log: "fl_log", mute: "fl_mute" };
  var JET = D.norms.spring, LONG_FROM = 8;
  var $ = function (id) { return document.getElementById(id); };
  var view = $("view");

  function get(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function obj(v) { return v && typeof v === "object" && !Array.isArray(v) ? v : {}; }
  function arr(v) { return Array.isArray(v) ? v : []; }
  function dayNum() { var d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5); }

  function kid() {
    try {
      var id = localStorage.getItem("hub_activeKid"), kids = JSON.parse(localStorage.getItem("hub_kids") || "[]");
      for (var i = 0; i < kids.length; i++) if (String(kids[i].id) === String(id)) return kids[i];
    } catch (e) {}
    return null;
  }
  var ME = kid();

  // the Grade 3 goal for this time of the school year
  function season() { var m = new Date().getMonth(); return m >= 8 && m <= 10 ? "fall" : m === 11 || m <= 1 ? "winter" : "spring"; }
  var SEASON = season(), GOAL = D.norms[SEASON];

  var S = {
    points: +get(K.pts, 0) || 0, flights: obj(get(K.fl, {})), stickers: arr(get(K.stk, [])), trophies: arr(get(K.tro, [])),
    stats: obj(get(K.stats, {})), log: arr(get(K.log, [])), mute: localStorage.getItem(K.mute) === "1"
  };
  function save() { put(K.pts, S.points); put(K.fl, S.flights); put(K.stk, S.stickers); put(K.tro, S.trophies); put(K.stats, S.stats); put(K.log, S.log.slice(-300)); }
  function addPoints(n) { S.points += n; put(K.pts, S.points); hud(); }
  function stat(k, n) { S.stats[k] = (S.stats[k] || 0) + (n || 1); put(K.stats, S.stats); }
  function rec(id) { return S.flights[id] || null; }

  /* ---------------- passage words ---------------- */
  // words: [{t: shown text, n: normalised token, ph: phrase index}]
  function wordsOf(f) {
    var out = [];
    f.text.split(" / ").forEach(function (phrase, pi) {
      phrase.split(/\s+/).forEach(function (t) { if (t) out.push({ t: t, ph: pi }); });
    });
    return out;
  }
  function phrasesOf(f) { return f.text.split(" / "); }

  /* ---------------- voice & sound ---------------- */
  var speakToken = 0;
  function say(text, rate) {
    if (S.mute || !window.speechSynthesis || !text) return Promise.resolve(true);
    var my = ++speakToken;
    speechSynthesis.cancel();
    return new Promise(function (res) {
      var t = String(text).replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, "");
      var u = new SpeechSynthesisUtterance(t), done = false;
      u.lang = "en-US"; u.rate = rate || 0.95; u.pitch = 1.1;
      function fin() { if (!done) { done = true; res(my === speakToken); } }
      u.onend = fin; u.onerror = fin;
      setTimeout(fin, 1200 + t.length * 85);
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
    whoosh: function () { tone([300, 500, 800, 1200], 0.12, "sine", 0.06, 0.08); },
    fanfare: function () { tone([523, 659, 784, 1047], 0.3, "triangle", 0.13); }
  };

  /* ---------------- Fern ---------------- */
  function fernRow(msg) {
    return '<div class="fern-row"><div class="fern" id="fern" aria-hidden="true"><span>🦊</span><i>✈️</i></div>' +
      '<div class="bubble" id="fernSay" role="status" aria-live="polite">' + esc(msg || "") + "</div></div>";
  }
  function fern(mood) { var b = $("fern"); if (!b) return; b.className = "fern " + (mood || ""); void b.offsetWidth; b.classList.add("bop"); }
  function talk(msg, mood, speak) { var b = $("fernSay"); if (b) b.textContent = msg; fern(mood); return speak === false ? Promise.resolve(true) : say(msg); }

  function hud() { $("ptsPill").textContent = "⭐ " + S.points; $("stkPill").textContent = "🎟️ " + S.stickers.length; $("muteBtn").textContent = S.mute ? "🔇" : "🔊"; }
  function confetti(n) {
    var box = $("confetti"), bits = ["✈️", "☁️", "⭐", "✨", "🌤️", "🛩️", "💙"];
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

  /* ---------------- bar chart (inline SVG) ---------------- */
  // bars: [{label, v, sub}], with a dashed goal line
  function chart(bars, goal, opt) {
    opt = opt || {};
    var W = 320, H = 170, padL = 30, padB = 34, top = 16, max = Math.max(goal * 1.25, 40), n = bars.length || 1;
    bars.forEach(function (b) { max = Math.max(max, b.v * 1.08); });
    var bw = Math.min(56, (W - padL - 10) / n * 0.62), gy = top + (H - padB - top) * (1 - goal / max);
    var y = function (v) { return top + (H - padB - top) * (1 - v / max); };
    var s = '<svg class="chart" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(opt.label || "Reading speed chart") + '">';
    s += '<line x1="' + padL + '" x2="' + (W - 4) + '" y1="' + (H - padB) + '" y2="' + (H - padB) + '" class="axis"/>';
    bars.forEach(function (b, i) {
      var cx = padL + (i + 0.5) * (W - padL - 10) / n, by = y(b.v);
      s += '<rect x="' + (cx - bw / 2) + '" y="' + by + '" width="' + bw + '" height="' + Math.max(0, H - padB - by) + '" rx="6" class="cbar' + (b.v >= goal ? " hit" : "") + (b.now ? " now" : "") + '"/>';
      s += '<text x="' + cx + '" y="' + (by - 5) + '" class="v">' + (b.v || "–") + "</text>";
      s += '<text x="' + cx + '" y="' + (H - padB + 15) + '" class="l">' + esc(b.label) + "</text>";
      if (b.sub) s += '<text x="' + cx + '" y="' + (H - padB + 28) + '" class="s">' + esc(b.sub) + "</text>";
    });
    s += '<line x1="' + padL + '" x2="' + (W - 4) + '" y1="' + gy + '" y2="' + gy + '" class="goal"/>';
    s += '<text x="' + (W - 6) + '" y="' + (gy - 4) + '" class="g">🎯 ' + goal + "</text></svg>";
    return s;
  }

  /* ============================================================
     HOME
     ============================================================ */
  var R = null;
  function unlocked(i) { return i === 0 || !!(rec(FLIGHTS[i - 1].id) || {}).done || !!(rec(FLIGHTS[i].id) || {}).done; }
  function stopAll() { hush(); if (window.Listener && Listener.stop) Listener.stop(); clearInterval(clockT); }
  function home() {
    stopAll(); R = null;
    setTop("Fern's Fluency Flyer", false);
    var done = FLIGHTS.filter(function (f) { return (rec(f.id) || {}).done; });
    var best = done.reduce(function (m, f) { return Math.max(m, rec(f.id).best || 0); }, 0);
    var name = ME ? ME.name : "";
    var hello = (name ? "Hi " + name + "! " : "Hi! ") + (done.length ? "Ready for another flight? Each time you read a story again, you fly higher!" :
      "I'm Captain Fern! We read each story three times. Watch how much smoother and faster you get!");
    var recent = done.slice(-8);
    view.innerHTML = fernRow(hello) +
      '<div class="stats"><span>🛬 <b>' + done.length + "</b> of " + FLIGHTS.length + " flights</span><span>⚡ Best <b>" + (best || "–") + "</b> words a minute</span>" +
        '<span>🎯 ' + SEASON.charAt(0).toUpperCase() + SEASON.slice(1) + " goal <b>" + GOAL + "</b></span></div>" +
      (recent.length ? '<div class="card chart-card"><h3>📈 My best speed on each flight</h3>' +
        chart(recent.map(function (f) { return { label: f.emoji, v: rec(f.id).best || 0, sub: (rec(f.id).acc || 0) + "%" }; }), GOAL, { label: "Best words a minute on each flight" }) +
        '<p class="small">Bars that reach the 🎯 line hit the Grade 3 ' + SEASON + " goal. % = how many words were right.</p></div>" : "") +
      '<div class="row"><button class="btn ghost" id="howBtn">❓ What is fluency?</button></div>' +
      D.levels.map(function (Lv) {
        return '<h2 class="sec">' + Lv.emoji + " " + Lv.name + '</h2><ol class="path">' + FLIGHTS.slice(Lv.from, Lv.to).map(function (f, k) {
          var i = Lv.from + k, r = rec(f.id) || {}, open = unlocked(i), n = wordsOf(f).length;
          return '<li><button class="lesson' + (r.done ? " done" : "") + '" data-f="' + i + '"' + (open ? "" : " disabled") + ">" +
            '<span class="l-num">' + (open ? i + 1 : "🔒") + '</span><span class="l-emoji">' + f.emoji + "</span>" +
            '<span class="l-text"><b>' + esc(f.title) + "</b><small>" + n + " words · " + (f.kind === "facts" ? "📘 facts" : "📖 story") + (r.best ? " · ⚡ best " + r.best : "") + "</small></span>" +
            '<span class="l-stars">' + (r.done ? "⭐".repeat(r.stars || 1) + "☆".repeat(3 - (r.stars || 1)) : open ? "▶️" : "") + "</span></button></li>";
        }).join("") + "</ol>";
      }).join("");
    talk(hello);
    $("howBtn").onclick = howTo;
    view.querySelectorAll("[data-f]").forEach(function (b) { b.onclick = function () { sfx.tap(); startFlight(+b.getAttribute("data-f")); }; });
  }
  function howTo() {
    popup("<h2>✈️ What is fluency?</h2><p>Fluent readers read <b>smoothly</b>, at a good <b>speed</b>, with <b>expression</b>, like talking. Then their brain has time to understand the story!</p>" +
      "<p><b>Words a minute</b> = how many words you read right in one minute.</p>" +
      '<p class="small">Grade 3 goals (the middle of the class): fall ' + D.norms.fall + ", winter " + D.norms.winter + ", spring " + D.norms.spring +
      " words a minute. Reading the same story 3 times is how pilots practice: every flight gets smoother!</p>" +
      "<p>🧑‍🤝‍🧑 <b>Grown-ups:</b> after a read, tap any word to fix a mark if the mic got it wrong.</p>");
  }

  /* ============================================================
     FLIGHT
     ============================================================ */
  var STEPS = ["🛫 Read 1", "🎧 Listen", "🛫 Read 2", "🛫 Read 3", "🏁 Land"];
  function stepper(n) { return '<div class="steps">' + STEPS.map(function (s, i) { return '<span class="' + (i < n ? "done" : i === n ? "now" : "") + '">' + s + "</span>"; }).join("") + "</div>"; }
  function startFlight(i) {
    var f = FLIGHTS[i];
    R = { i: i, f: f, W: wordsOf(f), reads: [], missed: [] };
    setTop(f.emoji + " " + f.title, true);
    if (window.Tracker && Tracker.log) Tracker.log("lesson", "start", { item: f.title });
    readStep(0);
  }

  /* ---------- a read ---------- */
  var helper = !(window.Listener && Listener.supported());
  var clockT = 0;
  function passageHtml(scoops) {
    var ph = -1, html = "";
    R.W.forEach(function (w, i) {
      if (w.ph !== ph) { if (ph >= 0) html += "</span> "; ph = w.ph; html += '<span class="ph' + (scoops ? " scoop" : "") + '" data-ph="' + ph + '">'; }
      else html += " ";
      html += '<span class="w" data-i="' + i + '">' + esc(w.t) + "</span>";
    });
    return '<p class="passage" id="passage">' + html + "</span></p>";
  }
  function readStep(n) {
    stopAll();
    var stepIdx = n === 0 ? 0 : n + 1;
    var msg = n === 0 ? "First read! Read it your best, out loud. Don't worry about mistakes. Tap the mic and start!" :
      n === 1 ? "Read 2! Read in scoops, like I did. Smooth like a plane gliding!" : "Last read! Show me your smoothest, fastest reading, with expression!";
    view.innerHTML = stepper(stepIdx) + fernRow(msg) +
      '<div class="card read-card"><div class="read-top"><span class="clock" id="clock">⏱️ 0:00</span><span class="live" id="live"></span></div>' +
        passageHtml(n > 0) + "</div>" +
      '<div class="row" id="ctrl">' + (helper
        ? '<button class="btn go big" id="startB">▶️ Start the timer</button>'
        : '<button class="mic" id="startB" title="Tap and read"><span>🎤</span></button>') + "</div>" +
      (helper ? '<p class="small">No microphone here: a grown-up taps ▶️ when reading starts and ⏹️ at the end, then taps any missed words.</p>' :
        '<p class="small">Tap the mic and read. I\'ll stop when you reach the end, or tap 🛑 when you\'re done.</p>') +
      '<div class="row nav"><button class="btn ghost" id="skipB">' + (n === 0 ? "🎧 Hear it first" : "Skip this read ➜") + "</button></div>";
    talk(msg);
    $("startB").onclick = function () { go(n); };
    $("skipB").onclick = function () { stopAll(); if (n === 0) { R.skippedFirst = true; listenStep(); } else afterRead(n, null); };
  }
  function go(n) {
    hush(); sfx.whoosh();
    var spans = view.querySelectorAll("#passage .w"), t0 = Date.now(), lastT = t0, lastN = 0;
    // the Listener drops 's from what it hears (teacher's → teacher), so the target must too
    var target = R.W.map(function (w) { return Listener.norm(w.t).replace(/'s$/, ""); });
    var clock = $("clock");
    clearInterval(clockT);
    clockT = setInterval(function () { var s = Math.floor((Date.now() - t0) / 1000); if (clock && document.body.contains(clock)) clock.textContent = "⏱️ " + Math.floor(s / 60) + ":" + ("0" + s % 60).slice(-2); }, 250);
    if (helper) {
      $("ctrl").innerHTML = '<button class="btn go big" id="stopB">⏹️ Stop: reading is done</button>';
      $("stopB").onclick = function () {
        clearInterval(clockT);
        var hits = R.W.map(function () { return true; });
        score(n, hits, Date.now() - t0, R.W.length - 1);
      };
      return;
    }
    $("ctrl").innerHTML = '<span class="mic live"><span>🎤</span></span><button class="btn" id="stopB">🛑 I\'m done</button>';
    $("live").textContent = "👂 Listening...";
    var finished = false;
    function done(hits) {
      if (finished) return; finished = true;
      clearInterval(clockT);
      var last = -1; hits.forEach(function (h, i) { if (h) last = i; });
      if (hits.filter(Boolean).length < 5) {
        talk("I couldn't hear enough of your reading. Let's try that again! Get close to the microphone.", "think");
        $("ctrl").innerHTML = '<button class="mic" id="startB"><span>🎤</span></button>';
        $("live").textContent = "";
        $("startB").onclick = function () { readStep(n); setTimeout(function () { go(n); }, 50); };
        spans.forEach(function (s) { s.className = "w"; });
        return;
      }
      score(n, hits, Math.max(1000, lastT - t0), last);
    }
    var latest = R.W.map(function () { return false; });
    $("stopB").onclick = function () { Listener.stop(); setTimeout(function () { done(latest); }, 900); };
    Listener.start({ target: target, level: 3, quiet: 5000,
      onUpdate: function (hits) {
        latest = hits;
        var c = hits.filter(Boolean).length;
        if (c > lastN) { lastN = c; lastT = Date.now(); }
        var last = -1; hits.forEach(function (h, i) { if (h) last = i; });
        spans.forEach(function (s, i) { s.className = "w" + (hits[i] ? " ok" : i < last ? " skip" : ""); });
        var lv = $("live"); if (lv) lv.textContent = "✈️ " + c + " words";
      },
      onError: function () { if (!finished) { clearInterval(clockT); finished = true; talk("I couldn't hear you. Check the microphone and tap the mic to try again!", "think");
        $("ctrl").innerHTML = '<button class="mic" id="startB"><span>🎤</span></button>'; $("startB").onclick = function () { readStep(n); setTimeout(function () { go(n); }, 50); }; } },
      onDone: function (res) { latest = res.hits; done(res.hits); }
    });
  }
  // hits[] = word read right; ms = reading time; last = the last word reached
  function calc(hits, ms, last) {
    var attempted = last + 1, correct = 0;
    for (var i = 0; i <= last; i++) if (hits[i]) correct++;
    return { w: Math.min(250, Math.round(correct / (ms / 60000))), a: attempted ? Math.round(100 * correct / attempted) : 0, c: correct, n: attempted, ms: ms };
  }
  function score(n, hits, ms, last) {
    hits = hits.slice();
    var spans = view.querySelectorAll("#passage .w"), res = calc(hits, ms, last);
    function paint() { spans.forEach(function (s, i) { s.className = "w" + (i > last ? " later" : hits[i] ? " ok" : " miss"); }); }
    paint();
    $("live").textContent = ""; $("clock").textContent = "⏱️ " + Math.floor(ms / 60000) + ":" + ("0" + Math.round(ms / 1000) % 60).slice(-2);
    var prev = R.reads.filter(Boolean).slice(-1)[0];
    function resultHtml() {
      var up = prev && res.w > prev.w ? " · 🚀 +" + (res.w - prev.w) + " faster!" : "";
      return '<div class="result"><div class="sky"><span class="plane" style="bottom:' + Math.min(88, Math.round(80 * res.w / (GOAL * 1.25))) + '%">✈️</span><span class="goal-line" style="bottom:' + Math.round(80 / 1.25) + '%">🎯 ' + GOAL + "</span></div>" +
        '<div class="nums"><b class="big">' + res.w + "</b> words a minute<br><b>" + res.a + "%</b> of words right (" + res.c + " of " + res.n + ")" + up + "</div></div>" +
        '<p class="small">✏️ Fix a mark: tap a word to switch it between ✅ right and ❌ missed.</p>';
    }
    $("ctrl").outerHTML = '<div id="resBox">' + resultHtml() + '</div><div class="row"><button class="btn go big" id="nextB">' + (n === 0 ? "🎧 Listen to Fern ➜" : n === 1 ? "🛫 Read 3 ➜" : "🏁 Land the plane ➜") + "</button></div>";
    view.querySelectorAll(".small").forEach(function (p) { if (/microphone|Tap the mic/.test(p.textContent)) p.remove(); });
    var sk = $("skipB"); if (sk) sk.parentNode.remove();
    spans.forEach(function (s, i) {
      s.onclick = function () { if (i > last) return; hits[i] = !hits[i]; res = calc(hits, ms, last); paint(); $("resBox").innerHTML = resultHtml(); sfx.tap(); };
    });
    stat("reads"); stat("words", res.c); addPoints(5);
    sfx.ding(); confetti(10 + Math.min(20, Math.round(res.w / 6)));
    var p = pick(D.praise);
    talk(p + " " + res.w + " words a minute" + (prev && res.w > prev.w ? ", " + (res.w - prev.w) + " faster than last time!" : "!"), "happy");
    $("nextB").onclick = function () {
      R.reads[n] = { w: res.w, a: res.a };
      S.log.push({ d: dayNum(), f: R.f.id, n: n + 1, w: res.w, a: res.a }); put(K.log, S.log.slice(-300));
      if (window.Tracker) Tracker.answer(res.a >= 95, "Fluency: " + R.f.title, { read: n + 1, wcpm: res.w, acc: res.a });
      if (n === 0) R.missed = R.W.filter(function (w, i) { return i <= last && !hits[i]; }).map(function (w) { return w.t.replace(/[^A-Za-z'’-]/g, ""); });
      afterRead(n);
    };
  }
  function afterRead(n) { if (n === 0) listenStep(); else if (n === 1) readStep(2); else land(); }

  /* ---------- Listen: Fern reads in scoops ---------- */
  function listenStep() {
    stopAll();
    var tricky = [], seen = {};
    R.missed.forEach(function (w) { var k = w.toLowerCase(); if (w && !seen[k] && tricky.length < 8) { seen[k] = 1; tricky.push(w); } });
    view.innerHTML = stepper(1) + fernRow("Listen to me read it in scoops. A scoop is a group of words we say together, smooth like one breath!") +
      '<div class="card read-card">' + passageHtml(true) + "</div>" +
      (tricky.length ? '<div class="card"><h3>🧩 Tricky words from Read 1</h3><div class="chips">' + tricky.map(function (w) { return '<button class="chip" data-w="' + esc(w) + '">🔊 ' + esc(w) + "</button>"; }).join("") + "</div></div>" : "") +
      '<div class="row"><button class="btn go big" id="playB">▶️ Listen to Fern</button></div>' +
      '<div class="row nav"><span></span><button class="btn go big" id="nextB">🛫 Read 2 ➜</button></div>';
    var playing = 0;
    function play() {
      var my = ++playing, phs = phrasesOf(R.f), spans = view.querySelectorAll(".ph"), k = 0;
      $("playB").textContent = "⏹️ Stop";
      (function nextPh() {
        spans.forEach(function (s) { s.classList.remove("lit"); });
        if (my !== playing || k >= phs.length) { var b = $("playB"); if (b) b.textContent = "🔁 Listen again"; return; }
        spans[k].classList.add("lit");
        say(phs[k], 0.92).then(function (ok) { if (!ok || my !== playing) { spans.forEach(function (s) { s.classList.remove("lit"); }); return; } k++; setTimeout(nextPh, 120); });
      })();
    }
    talk($("fernSay").textContent).then(function (ok) { if (ok && document.body.contains($("playB"))) play(); });
    $("playB").onclick = function () { if (/Stop/.test(this.textContent)) { playing++; hush(); this.textContent = "▶️ Listen to Fern"; } else play(); };
    view.querySelectorAll("[data-w]").forEach(function (b) { b.onclick = function () { playing++; say(b.getAttribute("data-w"), 0.7); }; });
    $("nextB").onclick = function () { playing++; readStep(1); };
  }

  /* ---------- Land ---------- */
  function land() {
    stopAll();
    var f = R.f, reads = R.reads, got = reads.filter(Boolean);
    if (!got.length) { talk("Let's do at least one read so we can land!", "think"); readStep(1); return; }
    var best = got.reduce(function (m, r) { return r.w > m.w ? r : m; }, got[0]), bestAcc = Math.max.apply(null, got.map(function (r) { return r.a; }));
    var first = reads[0], growth = first && best.w > first.w ? Math.round(100 * (best.w - first.w) / Math.max(1, first.w)) : 0;
    var stars = 1 + (bestAcc >= 95 ? 1 : 0) + (best.w >= GOAL || growth >= 20 ? 1 : 0);
    var head = growth > 0 ? "You read " + (best.w - first.w) + " more words a minute than your first read! That's " + growth + "% faster!" : "Great flight! Every read makes your brain smoother.";
    view.innerHTML = stepper(4) + fernRow(head) +
      '<div class="card chart-card"><h3>📈 Your three reads</h3>' +
        chart([0, 1, 2].map(function (k) { return { label: "Read " + (k + 1), v: reads[k] ? reads[k].w : 0, sub: reads[k] ? reads[k].a + "%" : "skipped", now: true }; }), GOAL, { label: "Words a minute on each read" }) +
        '<p class="small">🎯 = the Grade 3 ' + SEASON + " goal. % = words right.</p></div>" +
      '<div class="card" id="checkCard"><h3>🧠 Quick check: did the story stay in your brain?</h3><p class="q">' + esc(f.check.q) + '</p><div class="opts wide">' +
        shuffle([f.check.a].concat(f.check.no)).map(function (o) { return '<button class="opt" data-a="' + esc(o) + '">' + esc(o) + "</button>"; }).join("") + "</div></div>" +
      '<div id="landOut"></div>';
    say(head).then(function (ok) { if (ok) say("Quick check! " + f.check.q); });
    var tries = 0, btns = view.querySelectorAll(".opt");
    btns.forEach(function (b) {
      b.onclick = function () {
        say(b.textContent);
        if (b.getAttribute("data-a") === f.check.a) { b.classList.add("right"); btns.forEach(function (x) { x.disabled = true; }); finishFlight(stars, best, bestAcc, tries === 0); }
        else {
          b.classList.add("wrong"); b.disabled = true; tries++; sfx.boop();
          if (tries < 2) talk("Nice try! Think back to the story.", "think");
          else { btns.forEach(function (x) { if (x.getAttribute("data-a") === f.check.a) x.classList.add("right"); x.disabled = true; }); finishFlight(stars, best, bestAcc, false); }
        }
      };
    });
  }
  function finishFlight(stars, best, bestAcc, checkOK) {
    var f = R.f, r = rec(f.id) || {}, newSticker = S.stickers.indexOf(f.id) < 0, got = [];
    if (checkOK) { stat("checks"); addPoints(3); }
    S.flights[f.id] = { done: true, stars: Math.max(stars, r.stars || 0), best: Math.max(best.w, r.best || 0), acc: best.w >= (r.best || 0) ? bestAcc : r.acc || bestAcc,
      reads: R.reads.map(function (x) { return x || null; }), q: checkOK || !!r.q, at: Date.now() };
    if (newSticker) S.stickers.push(f.id);
    if (R.i >= LONG_FROM && R.reads.some(function (x) { return x && x.w >= JET && x.a >= 95; }) && S.trophies.indexOf("jet") < 0) { S.trophies.push("jet"); got.push("🛩️ Jet Pilot trophy: " + JET + "+ words a minute on a Long Haul flight!"); }
    if (FLIGHTS.every(function (x) { return (rec(x.id) || {}).stars === 3; }) && S.trophies.indexOf("ace") < 0) { S.trophies.push("ace"); got.push("🌟 Ace Pilot trophy: 3 stars on every flight!"); }
    addPoints(10); save(); hud();
    if (window.Tracker) Tracker.complete(f.id, stars, 3, { item: f.title, wcpm: best.w, acc: bestAcc });
    var next = FLIGHTS[R.i + 1];
    $("landOut").innerHTML = '<div class="card party"><div class="stars-big">' + "⭐".repeat(stars) + '<span class="off">' + "⭐".repeat(3 - stars) + "</span></div>" +
      '<p class="small">⭐ landed' + (bestAcc >= 95 ? " · ⭐ 95%+ words right" : " · ☆ get 95% of words right") + (stars === 3 ? " · ⭐ goal speed or 20% faster" : " · ☆ reach " + GOAL + " or read 20% faster than Read 1") + "</p>" +
      (newSticker ? '<div class="new-stk"><span>' + f.emoji + "</span><b>New sticker: " + esc(f.title) + "</b></div>" : "") +
      got.map(function (t) { return '<div class="new-stk gold"><b>' + esc(t) + "</b></div>"; }).join("") + "</div>" +
      '<div class="row nav"><button class="btn ghost" id="again">🔁 Fly again</button>' +
      (next ? '<button class="btn go big" id="nextL">Next: ' + next.emoji + " " + esc(next.title) + " ➜</button>" : '<button class="btn go big" id="homeB">🏠 All flights</button>') + "</div>";
    sfx.fanfare(); confetti(stars * 22);
    talk((checkOK ? pick(D.praise) + " " : "") + (stars === 3 ? "Three stars! What a pilot!" : "You landed with " + stars + (stars === 1 ? " star!" : " stars!")), "happy");
    $("again").onclick = function () { startFlight(R.i); };
    if ($("nextL")) $("nextL").onclick = function () { startFlight(R.i + 1); };
    if ($("homeB")) $("homeB").onclick = home;
    $("landOut").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* ---------------- trophies & wiring ---------------- */
  var TROPHIES = {
    jet: ["🛩️", "Jet Pilot", "Read " + JET + "+ words a minute with 95% right on a Long Haul flight"],
    ace: ["🌟", "Ace Pilot", "3 stars on all " + FLIGHTS.length + " flights"]
  };
  function trophyBox() {
    popup("<h2>🏆 My Trophies</h2>" + Object.keys(TROPHIES).map(function (id) {
      var t = TROPHIES[id], has = S.trophies.indexOf(id) >= 0;
      return '<div class="trophy' + (has ? "" : " off") + '"><span>' + (has ? t[0] : "🔒") + "</span><div><b>" + esc(t[1]) + "</b><small>" + esc(t[2]) + "</small></div></div>";
    }).join("") + "<h3>🎟️ My Stickers</h3><div class=\"stk-grid\">" + FLIGHTS.map(function (f) {
      var has = S.stickers.indexOf(f.id) >= 0;
      return '<span class="stk' + (has ? "" : " off") + '" title="' + esc(f.title) + '">' + (has ? f.emoji : "❔") + "</span>";
    }).join("") + "</div>");
  }

  $("backBtn").onclick = function () { home(); };
  $("trophyBtn").onclick = trophyBox;
  $("stkPill").onclick = trophyBox;
  $("muteBtn").onclick = function () { S.mute = !S.mute; localStorage.setItem(K.mute, S.mute ? "1" : "0"); if (S.mute) hush(); hud(); };
  // for tests: the running flight and the score maths
  window.__fl = { R: function () { return R; }, calc: calc, goal: GOAL };
  hud();
  home();
})();
