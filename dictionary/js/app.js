/* ============================================================
   Dash's Dictionary Dash: app (Grade 3 dictionary skills)
   ------------------------------------------------------------
   Race = 1 📋 How-to card → 2 🏁 Race (questions, a race clock,
   2 tries per question) → 3 🎉 Party (stars, best time, sticker,
   joke).
   The pretend dictionary (D.dict) has pages of 6 entries, each with
   guide words. "find" questions open the book on a far-away page:
   the kid uses letter tabs, guide words and ◀ ▶ to flip to the word
   and taps it. A wrong tap or 🆘 help loses the first-try point.
   📖 My Dictionary (home) is free browsing. Words the kid has
   planted in Hazel's Word Garden get a 🌱 badge.
   The championship (8 of 10 right on the first try) gives a trophy,
   a $1 challenge in js/dollars.js.

   Storage (per learner via profile-store):
     dd_points, dd_lessons {id: {done, stars, best, bestMs}}, dd_stickers,
     dd_trophies [master|allstars], dd_jokes,
     dd_stats {answered, first, found, fastMs}, dd_mute
   ============================================================ */
(function () {
  "use strict";

  var D = window.DD_DATA, RACES = D.races, DICT = D.dict, E = DICT.entries, PAGES = DICT.pages;
  var K = { pts: "dd_points", les: "dd_lessons", stk: "dd_stickers", tro: "dd_trophies", jokes: "dd_jokes", stats: "dd_stats", mute: "dd_mute" };
  var $ = function (id) { return document.getElementById(id); };
  var view = $("view");

  function get(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function obj(v) { return v && typeof v === "object" && !Array.isArray(v) ? v : {}; }
  function arr(v) { return Array.isArray(v) ? v : []; }
  function mmss(ms) { var s = Math.round(ms / 1000); return Math.floor(s / 60) + ":" + ("0" + s % 60).slice(-2); }

  function kid() {
    try {
      var id = localStorage.getItem("hub_activeKid"), kids = JSON.parse(localStorage.getItem("hub_kids") || "[]");
      for (var i = 0; i < kids.length; i++) if (String(kids[i].id) === String(id)) return kids[i];
    } catch (e) {}
    return null;
  }
  var ME = kid();
  var PLANTED = obj(get("wg_words", {}));          // Word Garden words this learner has planted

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
      var t = String(text).replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, "").replace(/_+/g, "blank");
      var u = new SpeechSynthesisUtterance(t), done = false;
      u.lang = "en-US"; u.rate = rate || 0.98; u.pitch = 1.1;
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
    page: function () { tone([1800, 1200], 0.04, "sawtooth", 0.03, 0.03); },
    go: function () { tone([440, 440, 880], 0.15, "square", 0.35, 0.06); },
    fanfare: function () { tone([523, 659, 784, 1047], 0.3, "triangle", 0.13); }
  };

  /* ---------------- Dash ---------------- */
  function dashRow(msg) {
    return '<div class="dash-row"><div class="dash" id="dash" aria-hidden="true"><span>🐆</span><i>📖</i></div>' +
      '<div class="bubble" id="dashSay" role="status" aria-live="polite">' + esc(msg || "") + "</div></div>";
  }
  function dash(mood) { var b = $("dash"); if (!b) return; b.className = "dash " + (mood || ""); void b.offsetWidth; b.classList.add("bop"); }
  function talk(msg, mood, speak) { var b = $("dashSay"); if (b) b.textContent = msg; dash(mood); return speak === false ? Promise.resolve(true) : say(msg); }

  function hud() { $("ptsPill").textContent = "⭐ " + S.points; $("stkPill").textContent = "🎟️ " + S.stickers.length; $("muteBtn").textContent = S.mute ? "🔇" : "🔊"; }
  function confetti(n) {
    var box = $("confetti"), bits = ["📖", "🔤", "⭐", "✨", "🐆", "🏁", "💛"];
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

  /* ---------------- dictionary helpers ---------------- */
  var POS_SHORT = { noun: "n.", verb: "v.", adj: "adj.", adv: "adv." };
  function entryHtml(en, opt) {
    opt = opt || {};
    var multi = en.defs.length > 1;
    return '<div class="entry' + (opt.big ? " big" : "") + '"><div class="e-head"><b class="e-word">' + esc(en.w) + "</b>" + (PLANTED[en.w] ? ' <span class="planted" title="In your Word Garden">🌱</span>' : "") +
      (multi ? "" : ' <i class="e-pos">' + esc(D.pos[en.defs[0].pos]) + "</i>") + "</div>" +
      en.defs.map(function (d, i) {
        return '<div class="e-def">' + (multi ? '<span class="e-num">' + (i + 1) + '</span> <i class="e-pos">' + esc(D.pos[d.pos]) + "</i> " : "") + esc(d.mean) + "." +
          (opt.noEx ? "" : ' <span class="e-ex">"' + esc(d.ex) + '"</span>') + "</div>";
      }).join("") + "</div>";
  }
  function letters() { var out = []; E.forEach(function (en) { var c = en.w[0]; if (out.indexOf(c) < 0) out.push(c); }); return out; }
  // where a word belongs relative to a page: -1 before, 0 on, 1 after
  function rel(w, p) { var P = PAGES[p]; return w < P.first ? -1 : w > P.last ? 1 : 0; }

  /* ============================================================
     HOME
     ============================================================ */
  function unlocked(i) { return i === 0 || !!(S.lessons[RACES[i - 1].id] || {}).done || !!(S.lessons[RACES[i].id] || {}).done; }
  function home() {
    stopClock(); hush(); R = null;
    setTop("Dash's Dictionary Dash", false);
    var name = ME ? ME.name : "", done = RACES.filter(function (L) { return (S.lessons[L.id] || {}).done; }).length;
    var hello = (name ? "Hi " + name + "! " : "Hi! ") + "I'm Dash, the fastest cheetah in the library! A dictionary is a word map. Let's race to learn how to use it!";
    view.innerHTML = dashRow(hello) +
      '<div class="home-top"><div class="meter"><b>' + done + " of " + RACES.length + ' races</b><div class="bar"><i style="width:' + Math.round(100 * done / RACES.length) + '%"></i></div></div>' +
        '<div class="home-btns"><button class="btn" id="bookBtn">📖 My Dictionary</button><button class="btn" id="jokeBox">😂 Jokes <span class="badge">' + S.jokes.length + "</span></button></div></div>" +
      (S.stats.fastMs ? '<p class="small">⚡ Fastest word found: <b>' + (S.stats.fastMs / 1000).toFixed(1) + " seconds</b> · 🔎 " + (S.stats.found || 0) + " words found</p>" : "") +
      '<ol class="path track">' + RACES.map(function (L, i) {
        var r = S.lessons[L.id] || {}, open = unlocked(i);
        return '<li><button class="lesson' + (r.done ? " done" : "") + (L.master ? " master" : "") + '" data-l="' + i + '"' + (open ? "" : " disabled") + ">" +
          '<span class="l-num">' + (open ? (i + 1) : "🔒") + '</span><span class="l-emoji">' + L.emoji + "</span>" +
          '<span class="l-text"><b>' + esc(L.title) + "</b><small>" + (L.master ? "The big championship!" : L.quiz.length + " questions") + (r.bestMs ? " · ⏱️ best " + mmss(r.bestMs) : "") + "</small></span>" +
          '<span class="l-stars">' + (r.done ? "⭐".repeat(r.stars || 1) + "☆".repeat(3 - (r.stars || 1)) : open ? "🏁" : "") + "</span></button></li>";
      }).join("") + "</ol>";
    talk(hello);
    $("jokeBox").onclick = jokeBox;
    $("bookBtn").onclick = function () { browse(0); };
    view.querySelectorAll("[data-l]").forEach(function (b) { b.onclick = function () { sfx.tap(); startRace(+b.getAttribute("data-l")); }; });
  }
  function jokeBox() {
    var list = RACES.filter(function (L) { return S.jokes.indexOf(L.id) >= 0; });
    var d = popup("<h2>😂 Dash's Joke Page</h2>" + (list.length ? "<p>Tap a joke to see the funny part!</p>" + list.map(function (L) {
      return '<button class="joke" data-j="' + L.id + '"><span class="j-q">' + L.emoji + " " + esc(L.joke.q) + '</span><span class="j-a" hidden>' + esc(L.joke.a) + "</span></button>";
    }).join("") : "<p>Finish a race to collect its joke! 🎁</p>") + '<p class="small">' + list.length + " of " + RACES.length + " jokes collected</p>");
    d.querySelectorAll("[data-j]").forEach(function (b) {
      b.onclick = function () {
        var a = b.querySelector(".j-a"), q = b.querySelector(".j-q").textContent;
        if (a.hidden) { a.hidden = false; say(q).then(function (ok) { if (ok) { tone([500, 700, 600, 900], 0.12, "square", 0.09, 0.05); say(a.textContent); } }); }
        else say(a.textContent);
      };
    });
  }

  /* ---------------- the book (browse + find) ---------------- */
  // host: element to draw into; p: page; onTap(entry, button)
  function bookHtml(p) {
    var P = PAGES[p];
    return '<div class="book" id="book"><div class="b-guides"><b>' + esc(P.first) + '</b><span class="b-num">page ' + P.n + " of " + PAGES.length + "</span><b>" + esc(P.last) + "</b></div>" +
      '<div class="b-page">' + P.entries.map(function (en) {
        var d = en.defs[0];
        return '<button class="b-entry" data-w="' + esc(en.w) + '"><b>' + esc(en.w) + "</b>" + (PLANTED[en.w] ? " 🌱" : "") +
          ' <i>' + (en.defs.length > 1 ? "1. " : "") + POS_SHORT[d.pos] + "</i> " + esc(d.mean) + (en.defs.length > 1 ? " · 2. …" : "") + "</button>";
      }).join("") + "</div>" +
      '<div class="b-nav"><button class="btn" id="pgPrev"' + (p ? "" : " disabled") + '>◀</button><button class="btn" id="pgNext"' + (p < PAGES.length - 1 ? "" : " disabled") + ">▶</button></div>" +
      '<div class="tabs">' + letters().map(function (c) { return '<button class="tab" data-c="' + c + '">' + c.toUpperCase() + "</button>"; }).join("") + "</div></div>";
  }
  function bindBook(host, p, go, onTap) {
    host.querySelector("#pgPrev").onclick = function () { sfx.page(); go(p - 1); };
    host.querySelector("#pgNext").onclick = function () { sfx.page(); go(p + 1); };
    host.querySelectorAll("[data-c]").forEach(function (b) {
      b.onclick = function () { var c = b.getAttribute("data-c"); for (var i = 0; i < PAGES.length; i++) if (PAGES[i].entries.some(function (en) { return en.w[0] === c; })) { sfx.page(); go(i); return; } };
    });
    host.querySelectorAll("[data-w]").forEach(function (b) { b.onclick = function () { onTap(DICT.byWord[b.getAttribute("data-w")], b); }; });
  }
  function browse(p) {
    stopClock(); hush(); R = null;
    setTop("📖 My Dictionary", true);
    view.innerHTML = dashRow("This is your dictionary! Use the letter tabs and arrows to flip. Tap any word to read its entry.") + '<div id="bookHost">' + bookHtml(p) + "</div>";
    bindBook(view, p, function (n) { browse(n); }, function (en) {
      var d = popup(entryHtml(en, { big: true }) + '<button class="btn" id="hearE">🔊 Hear it</button>');
      var line = en.w + ". " + en.defs.map(function (x, i) { return (en.defs.length > 1 ? "Meaning " + (i + 1) + ", " : "") + D.pos[x.pos] + ": " + x.mean + ". " + x.ex; }).join(" ");
      say(line); d.querySelector("#hearE").onclick = function () { say(line); };
    });
  }

  /* ============================================================
     RACE
     ============================================================ */
  var R = null, clockT = 0;
  function stopClock() { clearInterval(clockT); }
  var STEPS = ["📋 How to", "🏁 Race", "🎉 Party"];
  function stepper(n) { return '<div class="steps">' + STEPS.map(function (s, i) { return '<span class="' + (i < n ? "done" : i === n ? "now" : "") + '">' + s + "</span>"; }).join("") + "</div>"; }
  function startRace(i) {
    var L = RACES[i];
    R = { i: i, L: L, q: 0, first: 0, total: 0, qs: [] };
    setTop(L.emoji + " " + L.title, true);
    if (window.Tracker && Tracker.log) Tracker.log("lesson", "start", { item: L.title });
    view.innerHTML = stepper(0) + dashRow(L.intro) +
      '<div class="card trick-card"><h3>📋 How to do it</h3><ol class="how">' + L.how.map(function (h) { return "<li>" + esc(h) + "</li>"; }).join("") + "</ol></div>" +
      '<div class="card joke-card"><h3>😂 Dash\'s Joke</h3><p class="j-q">' + esc(L.joke.q) + '</p><button class="btn" id="punch">📖 Flip for the answer!</button><p class="j-a" id="jA" hidden>' + esc(L.joke.a) + "</p></div>" +
      '<div class="row nav"><span></span><button class="btn go big" id="goBtn">🏁 Ready, set, GO!</button></div>';
    say(L.intro).then(function (ok) { if (ok) say(L.how.join(" ")); });
    $("punch").onclick = function () { $("jA").hidden = false; $("punch").hidden = true; dash("laugh"); say(L.joke.q).then(function (ok) { if (ok) say(L.joke.a); }); };
    $("goBtn").onclick = startQuiz;
  }
  function passMark(L) { return Math.ceil(L.quiz.length * 0.8); }

  /* ---------- question makers ---------- */
  // n = 1, 2 or 3: the letter that decides the order
  function orderWords(n) {
    var groups = {};
    E.forEach(function (en) { var k = en.w.slice(0, n - 1), c = en.w[n - 1]; if (!c) return; (groups[k] = groups[k] || {}); (groups[k][c] = groups[k][c] || []).push(en.w); });
    var keys = Object.keys(groups).filter(function (k) { return Object.keys(groups[k]).length >= (n === 3 ? 3 : 4); });
    var g = groups[pick(keys)];
    return shuffle(Object.keys(g)).slice(0, 4).map(function (c) { return pick(g[c]); });
  }
  function makeQuestion(kind, used) {
    if (/^order/.test(kind)) {
      var n = +kind.slice(5), ws = orderWords(n);
      return { kind: "order", n: n, words: ws, key: ws.join(), sorted: ws.slice().sort() };
    }
    if (kind === "guide") {
      var p = 1 + Math.floor(Math.random() * (PAGES.length - 2)), roll = Math.random(), w;
      if (roll < 0.4) w = pick(PAGES[p].entries).w;
      else { var other = roll < 0.7 ? Math.floor(Math.random() * p) : p + 1 + Math.floor(Math.random() * (PAGES.length - p - 1)); w = pick(PAGES[other].entries).w; }
      return { kind: kind, p: p, w: w, key: w, good: String(rel(w, p)) };
    }
    if (kind === "find") {
      var en = pick(E.filter(function (x) { return used.indexOf(x.w) < 0; })), start;
      do { start = Math.floor(Math.random() * PAGES.length); } while (Math.abs(start - en.page) < 5);
      return { kind: kind, en: en, key: en.w, page: start };
    }
    if (kind === "entry") {
      var e2 = pick(E.filter(function (x) { return x.defs.length === 1 && used.indexOf(x.w) < 0; })), d = e2.defs[0], ask = pick(["pos", "mean", "guidepair"]), q = { kind: kind, en: e2, ask: ask, key: e2.w };
      if (ask === "pos") { q.opts = ["noun", "verb", "adj", "adv"]; q.good = d.pos; }
      else if (ask === "mean") { var om = shuffle(E.filter(function (x) { return x !== e2; })).slice(0, 2).map(function (x) { return x.defs[0].mean; }); q.good = d.mean; q.opts = shuffle([d.mean].concat(om)); }
      else {
        var pg = PAGES[e2.page], others = shuffle(PAGES.filter(function (P) { return P !== pg; })).slice(0, 2);
        q.good = pg.first + " – " + pg.last; q.opts = shuffle([q.good].concat(others.map(function (P) { return P.first + " – " + P.last; })));
      }
      return q;
    }
    if (kind === "multi") {
      var me = pick(E.filter(function (x) { return x.defs.length > 1 && used.indexOf(x.w) < 0; })), di = Math.floor(Math.random() * 2);
      return { kind: kind, en: me, di: di, key: me.w, s: me.defs[di].ex2 || me.defs[di].ex, good: String(di) };
    }
    // spell
    var se = pick(E.filter(function (x) { return x.w.length >= 4 && used.indexOf(x.w) < 0; })), bad = misspell(se.w);
    return { kind: "spell", en: se, key: se.w, good: se.w, opts: shuffle([se.w].concat(bad)) };
  }
  // two believable wrong spellings, never another real dictionary word
  function misspell(w) {
    var c = [], V = "aeiou";
    var m = /([b-df-hj-np-tv-z])\1/.exec(w); if (m) c.push(w.replace(m[0], m[1]));                       // drop a double letter
    for (var i = 1; i < w.length - 1; i++) if (V.indexOf(w[i - 1]) >= 0 && "bcdfglmnprst".indexOf(w[i]) >= 0 && w[i + 1] !== w[i] && V.indexOf(w[i + 1]) >= 0) { c.push(w.slice(0, i) + w[i] + w.slice(i)); break; } // double one
    if (/e$/.test(w)) c.push(w.slice(0, -1)); else if (/[^aeiouy]$/.test(w)) c.push(w + "e");               // silent e
    if (/ie/.test(w)) c.push(w.replace("ie", "ei")); if (/ei/.test(w)) c.push(w.replace("ei", "ie"));
    if (/ou/.test(w)) c.push(w.replace("ou", "o")); if (/c/.test(w)) c.push(w.replace("c", "k"));
    if (/y$/.test(w)) c.push(w.slice(0, -1) + "ey"); if (/ph/.test(w)) c.push(w.replace("ph", "f"));
    if (/ous$/.test(w)) c.push(w.replace(/ous$/, "us")); if (/tion$/.test(w)) c.push(w.replace(/tion$/, "shun"));
    for (var j = 1; j < w.length; j++) if (V.indexOf(w[j]) >= 0) { var sw = { a: "e", e: "i", i: "e", o: "u", u: "o" }[w[j]]; c.push(w.slice(0, j) + sw + w.slice(j + 1)); }
    var out = [];
    shuffle(c).forEach(function (x) { if (out.length < 2 && x !== w && out.indexOf(x) < 0 && !DICT.byWord[x]) out.push(x); });
    return out;
  }

  function startQuiz() {
    hush();
    var used = [];
    R.qs = R.L.quiz.map(function (k) { var q = makeQuestion(k, used); used.push(q.key); return q; });
    R.q = 0; R.first = 0; R.total = R.qs.length; R.t0 = Date.now();
    sfx.go();
    ask();
  }
  function quizFrame(prompt, body) {
    view.innerHTML = stepper(1) + '<div class="q-top"><span>Question ' + (R.q + 1) + " of " + R.total + '</span><div class="bar"><i style="width:' + Math.round(100 * R.q / R.total) + '%"></i></div><span class="clock" id="clock">⏱️ ' + mmss(Date.now() - R.t0) + "</span></div>" +
      dashRow(prompt) + '<div class="card q-card">' + body + "</div>" + '<div class="row nav" id="qNav"></div>';
    stopClock(); clockT = setInterval(function () { var c = $("clock"); if (c) c.textContent = "⏱️ " + mmss(Date.now() - R.t0); }, 500);
  }
  function ask() {
    var q = R.qs[R.q]; q.tries = 0; q.over = false;
    if (q.kind === "order") return order(q);
    if (q.kind === "find") return find(q);
    var prompt, body, opts, wide = false;
    if (q.kind === "guide") {
      var P = PAGES[q.p];
      prompt = "Is " + q.w + " on this page?";
      body = '<div class="guides"><span>📄 Page ' + P.n + '</span><div class="g-pair"><b>' + esc(P.first) + '</b><span class="g-dots">· · ·</span><b>' + esc(P.last) + "</b></div></div>" +
        '<div class="q-word">' + esc(q.w) + "</div>";
      opts = [{ a: "-1", t: "⬅ An earlier page" }, { a: "0", t: "✅ On this page" }, { a: "1", t: "A later page ➡" }];
    } else if (q.kind === "entry") {
      prompt = q.ask === "pos" ? "What part of speech is " + q.en.w + "?" : q.ask === "mean" ? "What does the entry say " + q.en.w + " means?" : "Which guide words are on the page with " + q.en.w + "?";
      body = (q.ask === "guidepair" ? '<div class="q-word">' + esc(q.en.w) + "</div>" : entryHtml(q.en, { big: true }));
      opts = q.opts.map(function (o) { return { a: o, t: q.ask === "pos" ? D.pos[o] + " · " + D.posHint[o] : o }; }); wide = true;
    } else if (q.kind === "multi") {
      prompt = "Which meaning of " + q.en.w + " is in this sentence?";
      body = '<p class="sent big">' + esc(q.s).replace(new RegExp("\\b" + q.en.w + "\\b", "i"), function (m) { return "<mark>" + m + "</mark>"; }) + "</p>" + entryHtml(q.en, { noEx: true });
      opts = q.en.defs.map(function (d, i) { return { a: String(i), t: "Meaning " + (i + 1) + ": " + d.mean }; }); wide = true;
    } else {
      var d0 = q.en.defs[0];
      prompt = "Which spelling would you find in the dictionary?";
      body = '<div class="w-pic sm">' + (d0.e || "📖") + '</div><p class="small">💡 ' + esc(d0.mean) + '</p><button class="btn hear" id="hearW">🔊 Hear the word</button>';
      opts = q.opts.map(function (o) { return { a: o, t: o }; });
    }
    quizFrame(prompt, body + '<div class="opts' + (wide ? " wide" : "") + '">' + opts.map(function (o) { return '<button class="opt" data-a="' + esc(o.a) + '">' + esc(o.t) + "</button>"; }).join("") + "</div>");
    say(q.kind === "spell" ? prompt + " " + q.en.w : q.kind === "multi" ? prompt + " " + q.s : prompt);
    if ($("hearW")) $("hearW").onclick = function () { say(q.en.w, 0.8); };
    var btns = view.querySelectorAll(".opt[data-a]");
    function explain() {
      if (q.kind === "guide") { var P = PAGES[q.p]; return q.good === "0" ? q.w + " comes between " + P.first + " and " + P.last + ", so it's on this page!" : q.good === "-1" ? q.w + " comes before " + P.first + " in ABC order, so it's on an earlier page." : q.w + " comes after " + P.last + " in ABC order, so it's on a later page."; }
      if (q.kind === "entry") return q.ask === "pos" ? q.en.w + " is " + (q.good === "adj" || q.good === "adv" ? "an " : "a ") + D.pos[q.good] + ", " + D.posHint[q.good] + "." : q.ask === "mean" ? q.en.w + " means " + q.good + "." : q.en.w + " is on the page with guide words " + q.good + ".";
      if (q.kind === "multi") return "It's meaning " + (q.di + 1) + ": " + q.en.defs[q.di].mean + ".";
      return "It's spelled " + q.en.w.split("").join(" ") + ".";
    }
    btns.forEach(function (b) {
      b.onclick = function () {
        if (q.over) return;
        if (b.getAttribute("data-a") === q.good) { b.classList.add("right"); btns.forEach(function (x) { x.disabled = true; }); right(explain()); }
        else {
          b.classList.add("wrong"); b.disabled = true;
          wrong(function () { btns.forEach(function (x) { if (x.getAttribute("data-a") === q.good) x.classList.add("right"); x.disabled = true; }); return explain(); },
            q.kind === "guide" ? " Compare the first letters, then the next letters, with the guide words." : q.kind === "spell" ? " Look letter by letter." : "");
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
    if (window.Tracker) Tracker.answer(first, "Dictionary: " + R.L.title, { kind: q.kind, item: q.key });
    var p = pick(D.praise);
    talk(p + (msg ? " " + msg : ""), "happy", false); say(p + " " + (msg || ""));
    nextBtn();
  }
  function wrong(reveal, hint) {
    var q = R.qs[R.q];
    q.tries++; sfx.boop();
    if (q.tries < 2) { talk(D.kind[Math.floor(Math.random() * 3)] + (hint || " Try one more time!"), "think"); return; }
    q.over = true; stat("answered");
    if (window.Tracker) Tracker.answer(false, "Dictionary: " + R.L.title, { kind: q.kind, item: q.key });
    var msg = reveal();
    talk(D.kind[3] + " " + msg, "think", false); say("Here's the answer. " + msg);
    nextBtn();
  }
  function nextBtn() {
    var last = R.q === R.total - 1;
    $("qNav").innerHTML = '<span></span><button class="btn go big" id="nextQ">' + (last ? "🏁 Finish line!" : "Next ➜") + "</button>";
    $("nextQ").onclick = function () { hush(); if (last) finish(); else { R.q++; ask(); } };
    $("nextQ").focus();
  }

  /* ---------- ABC order ---------- */
  function order(q) {
    var picked = [], n = q.n, show = shuffle(q.words);
    function marked(w) { return esc(w.slice(0, n - 1)) + '<u class="key">' + esc(w[n - 1]) + "</u>" + esc(w.slice(n)); }
    var which = n === 1 ? "FIRST" : n === 2 ? "SECOND" : "THIRD";
    quizFrame("Tap the words in ABC order! Look at the " + which + " letter.",
      '<div class="slots" id="slots">' + q.words.map(function () { return '<span class="slot"></span>'; }).join("") + "</div>" +
      '<div class="tray" id="tray">' + show.map(function (w) { return '<button class="opt wcard" data-w="' + esc(w) + '">' + marked(w) + "</button>"; }).join("") + "</div>" +
      '<p class="small">The <u class="key">underlined</u> letter decides the order. Tap a word in a box to take it back.</p>');
    say("Tap the words in A B C order! Look at the " + which.toLowerCase() + " letter.");
    function draw() {
      view.querySelectorAll(".slot").forEach(function (s, k) { var w = picked[k]; s.innerHTML = w == null ? "" : '<button class="chip-w" data-back="' + k + '">' + marked(w) + "</button>"; });
      view.querySelectorAll("#tray [data-w]").forEach(function (b) { b.classList.toggle("gone", picked.indexOf(b.getAttribute("data-w")) >= 0); });
      view.querySelectorAll("[data-back]").forEach(function (b) { b.onclick = function () { if (q.over) return; picked.splice(+b.getAttribute("data-back"), 1); draw(); }; });
    }
    view.querySelectorAll("#tray [data-w]").forEach(function (b) {
      b.onclick = function () {
        if (q.over || b.classList.contains("gone")) return;
        var w = b.getAttribute("data-w"); picked.push(w); sfx.tap(); say(w, 0.9); draw();
        if (picked.length === q.words.length) setTimeout(check, 350);
      };
    });
    function check() {
      var ok = picked.join() === q.sorted.join();
      if (ok) { $("slots").classList.add("right"); right(q.sorted.join(", ") + "!"); }
      else {
        $("slots").classList.add("shake"); setTimeout(function () { var s = $("slots"); if (s) s.classList.remove("shake"); }, 500);
        wrong(function () { picked = q.sorted.slice(); draw(); $("slots").classList.add("right"); return "In ABC order: " + q.sorted.join(", ") + "."; },
          " Compare the underlined letters: which one is closest to A?");
        if (!q.over) setTimeout(function () { picked = []; draw(); }, 700);
      }
    }
    draw();
  }

  /* ---------- page-flip race ---------- */
  function find(q) {
    var t0 = Date.now(), wrongTaps = 0, helped = false;
    function draw(p) {
      q.page = p;
      var host = $("findHost"); host.innerHTML = bookHtml(p);
      var P = PAGES[p], r = rel(q.en.w, p);
      $("findTip").textContent = r === 0 ? "👀 It's on this page! Find it and tap it." : r < 0 ? "⬅ " + q.en.w + " comes BEFORE " + P.first + ". Flip back!" : "➡ " + q.en.w + " comes AFTER " + P.last + ". Flip forward!";
      if (!helped && wrongTaps === 0) $("findTip").textContent = "";
      bindBook(host, p, draw, function (en, b) {
        if (q.over) return;
        if (en.w === q.en.w) {
          var ms = Date.now() - t0; b.classList.add("hit"); stat("found");
          if (!S.stats.fastMs || ms < S.stats.fastMs) { S.stats.fastMs = ms; put(K.stats, S.stats); }
          q.tries = wrongTaps || helped ? 1 : 0;
          right("Found " + q.en.w + " in " + (ms / 1000).toFixed(1) + " seconds!" + (S.stats.fastMs === ms ? " New record! ⚡" : ""));
          host.querySelectorAll("button").forEach(function (x) { x.disabled = true; });
        } else {
          wrongTaps++; sfx.boop(); b.classList.add("miss"); setTimeout(function () { b.classList.remove("miss"); }, 500);
          talk("That's " + en.w + ". Keep looking! Use the guide words.", "think");
          draw(q.page);
        }
      });
    }
    quizFrame("Race! Find " + q.en.w + " in the dictionary!",
      '<div class="target">🎯 Find: <b>' + esc(q.en.w) + '</b> <button class="mini" id="hearT">🔊</button><button class="mini" id="helpT" title="Help">🆘</button></div><p class="find-tip" id="findTip"></p><div id="findHost"></div>');
    say("Race! Find " + q.en.w + " in the dictionary!");
    $("hearT").onclick = function () { say(q.en.w, 0.85); };
    $("helpT").onclick = function () { helped = true; talk(q.en.w + " is on page " + PAGES[q.en.page].n + ", between " + PAGES[q.en.page].first + " and " + PAGES[q.en.page].last + ".", "think"); draw(q.page); };
    draw(q.page);
  }

  /* ---------- Party ---------- */
  function finish() {
    stopClock(); hush();
    var L = R.L, ms = Date.now() - R.t0, ratio = R.first / R.total;
    var stars = L.master ? (R.first >= R.total ? 3 : R.first >= passMark(L) ? 2 : 1) : ratio >= 0.83 ? 3 : ratio >= 0.5 ? 2 : 1;
    var passed = !L.master || R.first >= passMark(L);
    var prev = S.lessons[L.id] || {}, newSticker = passed && S.stickers.indexOf(L.id) < 0, newJoke = passed && S.jokes.indexOf(L.id) < 0;
    var record = passed && (!prev.bestMs || ms < prev.bestMs);
    S.lessons[L.id] = { done: passed || !!prev.done, stars: passed ? Math.max(stars, prev.stars || 0) : prev.stars || 0, best: Math.max(R.first, prev.best || 0),
      bestMs: record ? ms : prev.bestMs || 0, last: Date.now() };
    if (newSticker) S.stickers.push(L.id);
    if (newJoke) S.jokes.push(L.id);
    var trophies = [];
    if (L.master && passed && S.trophies.indexOf("master") < 0) { S.trophies.push("master"); trophies.push("🥇 Dictionary Dash Champion trophy!"); }
    if (RACES.every(function (x) { return (S.lessons[x.id] || {}).stars === 3; }) && S.trophies.indexOf("allstars") < 0) { S.trophies.push("allstars"); trophies.push("🌟 All-Stars trophy: 3 stars on every race!"); }
    if (passed) addPoints(10);
    save(); hud();
    if (window.Tracker) Tracker.complete(L.id, R.first, R.total, { item: L.title, stars: stars, passed: passed, ms: ms });
    var next = RACES[R.i + 1];
    var head = passed ? (stars === 3 ? "WOW! A perfect race!" : stars === 2 ? "Great racing, word dasher!" : "You crossed the finish line! Every race makes you faster!")
      : "So close! You got " + R.first + " of " + R.total + ". Race again to win the trophy!";
    view.innerHTML = stepper(2) + dashRow(head) +
      '<div class="card party"><div class="stars-big">' + "⭐".repeat(stars) + '<span class="off">' + "⭐".repeat(3 - stars) + "</span></div>" +
        "<p><b>" + R.first + " of " + R.total + "</b> right on the first try · ⏱️ <b>" + mmss(ms) + "</b>" + (record && prev.bestMs ? " · 🏅 New best time!" : "") + "</p>" +
        (newSticker ? '<div class="new-stk"><span>' + L.sticker.emoji + "</span><b>New sticker: " + esc(L.sticker.name) + "</b></div>" : "") +
        trophies.map(function (t) { return '<div class="new-stk gold"><b>' + esc(t) + "</b></div>"; }).join("") +
      "</div>" +
      '<div class="row nav"><button class="btn ghost" id="again">🔁 Race again</button>' +
        (next && passed ? '<button class="btn go big" id="nextL">Next: ' + next.emoji + " " + esc(next.title) + " ➜</button>" : '<button class="btn go big" id="homeB">🏠 All races</button>') + "</div>";
    sfx.fanfare(); confetti(stars * 25);
    say(head);
    $("again").onclick = function () { startRace(R.i); };
    if ($("nextL")) $("nextL").onclick = function () { startRace(R.i + 1); };
    if ($("homeB")) $("homeB").onclick = home;
  }

  var TROPHIES = { master: ["🥇", "Dictionary Dash Champion", "Win the Dictionary Dash Championship"], allstars: ["🌟", "All-Stars", "3 stars on every race"] };
  function trophyBox() {
    popup("<h2>🏆 My Trophies</h2>" + Object.keys(TROPHIES).map(function (id) {
      var t = TROPHIES[id], has = S.trophies.indexOf(id) >= 0;
      return '<div class="trophy' + (has ? "" : " off") + '"><span>' + (has ? t[0] : "🔒") + "</span><div><b>" + esc(t[1]) + "</b><small>" + esc(t[2]) + "</small></div></div>";
    }).join("") + "<h3>🎟️ My Stickers</h3><div class=\"stk-grid\">" + RACES.map(function (L) {
      var has = S.stickers.indexOf(L.id) >= 0;
      return '<span class="stk' + (has ? "" : " off") + '" title="' + esc(L.sticker.name) + '">' + (has ? L.sticker.emoji : "❔") + "</span>";
    }).join("") + "</div>");
  }

  $("backBtn").onclick = function () { home(); };
  $("trophyBtn").onclick = trophyBox;
  $("stkPill").onclick = trophyBox;
  $("muteBtn").onclick = function () { S.mute = !S.mute; localStorage.setItem(K.mute, S.mute ? "1" : "0"); if (S.mute) hush(); hud(); };
  document.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") { var n = $("nextQ") || $("goBtn"); if (n && !n.disabled && document.activeElement === document.body) { e.preventDefault(); n.click(); } }
  });
  window.__dd = { q: function () { return R && R.qs && R.qs[R.q]; }, misspell: misspell, rel: rel };   // for tests
  hud();
  home();
})();
