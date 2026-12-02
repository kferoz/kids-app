/* ============================================================
   Benny's Book Buddy: app (independent reading log)
   ------------------------------------------------------------
   Screens:
     home      today's goal ring, streak, worm rank, the big buttons
     timer     pick a book → a cozy count-up clock → log it
     log       book, minutes, pages, mood, a reflection prompt
               (typed, or 🎤 spoken when speech recognition exists),
               "I finished this book!"
     report    book report: stars, favorite part, character, one-
               sentence summary, recommend?
     shelf     every book; tap one for its sessions, notes and report
     calendar  month grid: ⭐ goal met, • some reading
     badges    BL_DATA.badges. "book-10" (10 books with reports) is
               the $1 challenge in js/dollars.js
   A day counts for the streak when its minutes reach the goal (set
   in ⚙️, 15 by default). Minutes are capped per day
   (maxMinutesPerDay) so the log stays believable. ?day=+N moves
   "today" (tests only).

   Storage (per learner via profile-store):
     bl_books   [{id, title, author, e, color, genre, status: reading|done, added, done, report}]
     bl_log     [{id, d: day, book, min, pages, mood, q: prompt, note}]
     bl_settings {goal}    bl_trophies [badge id]    bl_points    bl_mute
   ============================================================ */
(function () {
  "use strict";

  var D = window.BL_DATA;
  var K = { books: "bl_books", log: "bl_log", set: "bl_settings", tro: "bl_trophies", pts: "bl_points", mute: "bl_mute" };
  var $ = function (id) { return document.getElementById(id); };
  var view = $("view");

  function get(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function obj(v) { return v && typeof v === "object" && !Array.isArray(v) ? v : {}; }
  function arr(v) { return Array.isArray(v) ? v : []; }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function clean(s, n) { return String(s || "").replace(/\s+/g, " ").trim().slice(0, n || 200); }

  var SHIFT = +((/[?&]day=\+?(-?\d+)/.exec(location.search) || [])[1] || 0);
  function dayNum() { var d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5) + SHIFT; }
  function dayLabel(n) { var t = dayNum(); if (n === t) return "Today"; if (n === t - 1) return "Yesterday"; return new Date(n * 864e5).toLocaleDateString(undefined, { timeZone: "UTC", month: "short", day: "numeric" }); }

  function kid() {
    try {
      var id = localStorage.getItem("hub_activeKid"), kids = JSON.parse(localStorage.getItem("hub_kids") || "[]");
      for (var i = 0; i < kids.length; i++) if (String(kids[i].id) === String(id)) return kids[i];
    } catch (e) {}
    return null;
  }
  var ME = kid();

  // Additive load: keep everything already stored, fill in missing fields
  var S = {
    books: arr(get(K.books, [])).filter(function (b) { return b && b.id && b.title; }),
    log: arr(get(K.log, [])).filter(function (x) { return x && x.id && x.d; }),
    set: obj(get(K.set, {})), trophies: arr(get(K.tro, [])), points: +get(K.pts, 0) || 0, mute: localStorage.getItem(K.mute) === "1"
  };
  if (!(S.set.goal >= 5)) S.set.goal = D.goalDefault;
  function save() { put(K.books, S.books); put(K.log, S.log); put(K.set, S.set); put(K.tro, S.trophies); put(K.pts, S.points); }
  function addPoints(n) { S.points += n; put(K.pts, S.points); hud(); }
  function book(id) { for (var i = 0; i < S.books.length; i++) if (S.books[i].id === id) return S.books[i]; return null; }

  /* ---------------- numbers ---------------- */
  function minutesOn(d) { return S.log.filter(function (x) { return x.d === d; }).reduce(function (a, x) { return a + (+x.min || 0); }, 0); }
  function bookMinutes(id) { return S.log.filter(function (x) { return x.book === id; }).reduce(function (a, x) { return a + (+x.min || 0); }, 0); }
  // days in a row meeting the goal, ending today (or yesterday, so the streak survives until bedtime)
  function streak() {
    var t = dayNum(), n = 0, d = minutesOn(t) >= S.set.goal ? t : t - 1;
    while (minutesOn(d) >= S.set.goal) { n++; d--; }
    return n;
  }
  function bestStreak() {
    var days = {}; S.log.forEach(function (x) { days[x.d] = (days[x.d] || 0) + (+x.min || 0); });
    var best = 0, run = 0, ks = Object.keys(days).map(Number).sort(function (a, b) { return a - b; }), prev = null;
    ks.forEach(function (d) { if (days[d] >= S.set.goal) { run = prev === d - 1 ? run + 1 : 1; prev = d; best = Math.max(best, run); } });
    return Math.max(best, streak());
  }
  function stats() {
    var done = S.books.filter(function (b) { return b.status === "done"; }), g = {};
    S.books.forEach(function (b) { if (bookMinutes(b.id) > 0 || b.status === "done") g[b.genre] = 1; });
    return { minutes: S.log.reduce(function (a, x) { return a + (+x.min || 0); }, 0), finished: done.length,
      reports: done.filter(function (b) { return b.report && b.report.sum; }).length, streak: streak(), best: bestStreak(),
      genres: Object.keys(g).length, sessions: S.log.length, notes: S.log.filter(function (x) { return x.note; }).length };
  }
  function rank(min) { var r = D.ranks[0]; D.ranks.forEach(function (x) { if (min >= x[0]) r = x; }); return r; }
  function nextRank(min) { for (var i = 0; i < D.ranks.length; i++) if (D.ranks[i][0] > min) return D.ranks[i]; return null; }

  /* ---------------- voice & sound ---------------- */
  var speakToken = 0;
  function say(text, rate) {
    if (S.mute || !window.speechSynthesis || !text) return Promise.resolve(true);
    var my = ++speakToken; speechSynthesis.cancel();
    return new Promise(function (res) {
      var t = String(text).replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, "");
      var u = new SpeechSynthesisUtterance(t), done = false;
      u.lang = "en-US"; u.rate = rate || 0.95; u.pitch = 1.15;
      function fin() { if (!done) { done = true; res(my === speakToken); } }
      u.onend = fin; u.onerror = fin; setTimeout(fin, 1500 + t.length * 90);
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
  var sfx = { ding: function () { tone([880, 1320], 0.22, "triangle", 0.09); }, tap: function () { tone([660], 0.05); },
    fanfare: function () { tone([523, 659, 784, 1047], 0.3, "triangle", 0.13); }, chime: function () { tone([1047, 1319, 1568], 0.25, "sine", 0.12, 0.08); } };

  /* ---------------- Benny ---------------- */
  function bennyRow(msg) {
    return '<div class="benny-row"><div class="benny" id="benny" aria-hidden="true"><span>🐛</span><i>📚</i></div>' +
      '<div class="bubble" id="bennySay" role="status" aria-live="polite">' + esc(msg || "") + "</div></div>";
  }
  function benny(mood) { var b = $("benny"); if (!b) return; b.className = "benny " + (mood || ""); void b.offsetWidth; b.classList.add("bop"); }
  function talk(msg, mood, speak) { var b = $("bennySay"); if (b) b.textContent = msg; benny(mood); return speak === false ? Promise.resolve(true) : say(msg); }
  function hud() { $("ptsPill").textContent = "⭐ " + S.points; $("stkPill").textContent = "🏅 " + S.trophies.length; $("muteBtn").textContent = S.mute ? "🔇" : "🔊"; }
  var toastT = 0;
  function toast(msg) { var t = $("toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove("show"); }, 2600); }
  function confetti(n) {
    var box = $("confetti"), bits = ["📚", "🐛", "⭐", "✨", "📖", "🦋", "💛"];
    for (var i = 0; i < n; i++) {
      var s = document.createElement("span"); s.textContent = pick(bits);
      s.style.left = Math.random() * 100 + "vw"; s.style.animationDelay = Math.random() * 0.6 + "s"; s.style.fontSize = 14 + Math.random() * 20 + "px";
      box.appendChild(s); setTimeout(function (x) { x.remove(); }.bind(null, s), 2900);
    }
  }
  function popup(html, okText) {
    var d = document.createElement("div");
    d.className = "veil"; d.innerHTML = '<div class="pop">' + html + '<button class="btn go big" data-close>' + (okText || "OK!") + "</button></div>";
    document.body.appendChild(d);
    d.addEventListener("click", function (e) { if (e.target === d || e.target.hasAttribute("data-close")) { hush(); d.remove(); } });
    return d;
  }
  function setTop(title, back) { $("topTitle").textContent = title; $("backBtn").hidden = !back; }
  function cover(b, big) { return '<span class="cover' + (big ? " big" : "") + '" style="--bc:' + esc(b.color) + '">' + esc(b.e) + "</span>"; }
  function genreOf(id) { for (var i = 0; i < D.genres.length; i++) if (D.genres[i].id === id) return D.genres[i]; return D.genres[0]; }

  /* ---------------- badges ---------------- */
  function checkBadges() {
    var s = stats(), got = [];
    D.badges.forEach(function (b) { if (S.trophies.indexOf(b.id) < 0 && b.test(s)) { S.trophies.push(b.id); got.push(b); } });
    if (got.length) { save(); hud(); }
    return got;
  }
  function showBadges(got) {
    if (!got.length) return;
    sfx.fanfare(); confetti(40);
    popup("<h2>🏅 New badge" + (got.length > 1 ? "s" : "") + "!</h2>" + got.map(function (b) {
      return '<div class="trophy"><span>' + b.e + "</span><div><b>" + esc(b.name) + "</b><small>" + esc(b.how) + "</small></div></div>";
    }).join(""), "Yay! 🎉");
    say("New badge! " + got.map(function (b) { return b.name; }).join(", "));
  }

  /* ============================================================
     HOME
     ============================================================ */
  var timerT = 0;
  function home() {
    clearInterval(timerT); hush(); stopMic();
    setTop("Benny's Book Buddy", false);
    var s = stats(), today = minutesOn(dayNum()), goal = S.set.goal, pct = Math.min(1, today / goal), rk = rank(s.minutes), nx = nextRank(s.minutes);
    var reading = S.books.filter(function (b) { return b.status === "reading"; });
    var name = ME ? ME.name : "";
    var hello = (name ? "Hi " + name + "! " : "Hi! ") + (!S.books.length ? "I'm Benny the bookworm! Add a book you're reading, real paper books count, and let's start your reading adventure!" :
      today >= goal ? "You met today's reading goal! You're a reading star!" : today ? "Great start! Just " + (goal - today) + " more minutes to reach today's goal." :
      "Ready to read? Grab your book and start the timer!");
    var R2 = 54, C = 2 * Math.PI * R2;
    view.innerHTML = bennyRow(hello) +
      '<div class="today card"><svg class="ring" viewBox="0 0 130 130" aria-label="' + today + " of " + goal + ' minutes today"><circle cx="65" cy="65" r="' + R2 + '" class="r-bg"/>' +
        '<circle cx="65" cy="65" r="' + R2 + '" class="r-fg' + (pct >= 1 ? " full" : "") + '" stroke-dasharray="' + (C * pct).toFixed(1) + " " + C.toFixed(1) + '" transform="rotate(-90 65 65)"/>' +
        '<text x="65" y="62" class="r-num">' + today + '</text><text x="65" y="84" class="r-lbl">of ' + goal + " min</text></svg>" +
        '<div class="today-info"><div class="streak">🔥 <b>' + s.streak + "</b> day" + (s.streak === 1 ? "" : "s") + " in a row</div>" +
          '<div class="rank">' + rk[1] + " " + esc(rk[2]) + "</div>" + (nx ? '<div class="small">' + (nx[0] - s.minutes) + " minutes to " + nx[1] + " " + esc(nx[2]) + "</div>" : "") +
          '<div class="small">📚 ' + s.finished + " finished · ⏱️ " + s.minutes + " minutes in all</div></div></div>" +
      '<div class="actions"><button class="action read" id="timerBtn"><span class="a-ico">⏱️</span><b>Start reading timer</b><small>Read, then tap stop</small></button>' +
        '<button class="action log" id="logBtn"><span class="a-ico">✍️</span><b>Log my reading</b><small>Already read? Add your minutes</small></button></div>' +
      (reading.length ? '<h2 class="sec">📖 Reading now</h2><div class="now">' + reading.map(function (b) {
        return '<button class="now-book" data-b="' + b.id + '">' + cover(b) + "<span><b>" + esc(b.title) + "</b><small>" + bookMinutes(b.id) + " min so far</small></span></button>";
      }).join("") + "</div>" : "") +
      '<div class="row"><button class="btn" id="addBtn">➕ Add a book</button><button class="btn" id="shelfBtn">📚 My Bookshelf <span class="badge">' + S.books.length + '</span></button>' +
        '<button class="btn" id="calBtn">📅 Calendar</button><button class="btn" id="badgeBtn">🏅 Badges</button><button class="btn ghost" id="setBtn" title="Daily goal">⚙️</button></div>';
    talk(hello);
    $("timerBtn").onclick = function () { sfx.tap(); chooseBook(timer); };
    $("logBtn").onclick = function () { sfx.tap(); chooseBook(function (b) { logForm(b, 0); }); };
    $("addBtn").onclick = function () { addBook(null); };
    $("shelfBtn").onclick = shelf; $("calBtn").onclick = function () { calendar(0); }; $("badgeBtn").onclick = badges; $("setBtn").onclick = settings;
    view.querySelectorAll("[data-b]").forEach(function (b) { b.onclick = function () { bookPage(book(b.getAttribute("data-b"))); }; });
  }
  function settings() {
    var d = popup('<h2>⚙️ Daily reading goal</h2><p>How many minutes a day? (Grade 3 classes often ask for 20.)</p><div class="opts">' +
      [10, 15, 20, 30].map(function (m) { return '<button class="opt' + (S.set.goal === m ? " right" : "") + '" data-g="' + m + '">' + m + " min</button>"; }).join("") + "</div>");
    d.querySelectorAll("[data-g]").forEach(function (b) { b.onclick = function () { S.set.goal = +b.getAttribute("data-g"); save(); d.remove(); toast("Goal: " + S.set.goal + " minutes a day"); home(); }; });
  }

  /* ---------------- choose / add a book ---------------- */
  function chooseBook(then) {
    var reading = S.books.filter(function (b) { return b.status === "reading"; });
    if (!reading.length) { addBook(then); return; }
    setTop("📖 Which book?", true);
    view.innerHTML = bennyRow("Which book are you reading?") + '<div class="pick-books">' + reading.map(function (b) {
      return '<button class="pbook" data-b="' + b.id + '">' + cover(b, true) + "<b>" + esc(b.title) + "</b></button>";
    }).join("") + '<button class="pbook new" id="newB"><span class="cover big" style="--bc:#adb5bd">➕</span><b>A new book</b></button></div>';
    say("Which book are you reading?");
    view.querySelectorAll("[data-b]").forEach(function (b) { b.onclick = function () { sfx.tap(); then(book(b.getAttribute("data-b"))); }; });
    $("newB").onclick = function () { addBook(then); };
  }
  function addBook(then, edit) {
    var b = edit || { e: pick(D.covers), color: pick(D.colors), genre: "story" };
    setTop(edit ? "✏️ Edit book" : "➕ Add a book", true);
    view.innerHTML = bennyRow(edit ? "Fix anything you like!" : "Tell me about your book! Copy the title from the cover.") +
      '<div class="card form">' +
        '<label>📕 Title<input id="fTitle" maxlength="80" value="' + esc(b.title || "") + '" placeholder="The book\'s name" autocomplete="off"></label>' +
        '<label>✍️ Author <small>(optional)</small><input id="fAuthor" maxlength="60" value="' + esc(b.author || "") + '" placeholder="Who wrote it?" autocomplete="off"></label>' +
        '<div class="lbl">🏷️ What kind of book?</div><div class="chips" id="fGenre">' + D.genres.map(function (g) { return '<button class="chip' + (g.id === b.genre ? " on" : "") + '" data-g="' + g.id + '">' + g.e + " " + g.name + "</button>"; }).join("") + "</div>" +
        '<div class="lbl">🎨 Pick a cover</div><div class="chips covers" id="fCover">' + D.covers.map(function (e) { return '<button class="chip' + (e === b.e ? " on" : "") + '" data-e="' + e + '">' + e + "</button>"; }).join("") + "</div>" +
        '<div class="chips colors" id="fColor">' + D.colors.map(function (c) { return '<button class="sw' + (c === b.color ? " on" : "") + '" data-c="' + c + '" style="background:' + c + '" aria-label="Color"></button>'; }).join("") + "</div>" +
        '<div class="preview" id="fPrev"></div>' +
      '</div><div class="row nav"><span></span><button class="btn go big" id="fSave">' + (edit ? "💾 Save" : "📚 Add to my shelf") + "</button></div>";
    say(edit ? "Fix anything you like!" : "Tell me about your book!");
    function prev() { $("fPrev").innerHTML = cover(b, true) + "<b>" + esc(clean($("fTitle").value, 80) || "My book") + "</b>"; }
    function sel(box, attr, key) { view.querySelectorAll("#" + box + " [" + attr + "]").forEach(function (x) { x.onclick = function () { b[key] = x.getAttribute(attr); view.querySelectorAll("#" + box + " [" + attr + "]").forEach(function (y) { y.classList.toggle("on", y === x); }); sfx.tap(); prev(); }; }); }
    sel("fGenre", "data-g", "genre"); sel("fCover", "data-e", "e"); sel("fColor", "data-c", "color");
    $("fTitle").oninput = prev; prev();
    $("fSave").onclick = function () {
      var t = clean($("fTitle").value, 80);
      if (!t) { talk("Please type the book's title first!", "think"); $("fTitle").focus(); return; }
      b.title = t; b.author = clean($("fAuthor").value, 60);
      if (!edit) { b.id = uid(); b.status = "reading"; b.added = dayNum(); S.books.push(b); addPoints(5); }
      save(); sfx.ding();
      if (window.Tracker && Tracker.log) Tracker.log("reading", edit ? "edit-book" : "add-book", { item: t });
      if (edit) bookPage(b); else if (then) then(b); else { toast("📚 Added " + t + "!"); home(); }
    };
    setTimeout(function () { var f = $("fTitle"); if (f && !edit) f.focus(); }, 50);
  }

  /* ---------------- reading timer ---------------- */
  function timer(b) {
    setTop("⏱️ Reading time", true);
    var t0 = Date.now(), paused = 0, pauseAt = 0;
    view.innerHTML = '<div class="cozy">' + cover(b, true) + "<h2>" + esc(b.title) + '</h2><div class="clock" id="clock">0:00</div>' +
      '<div class="reader">🐛📖</div><p class="small">Read your book! I\'ll keep time. Tap ⏸ if you take a break.</p>' +
      '<div class="row"><button class="btn big" id="pBtn">⏸ Break</button><button class="btn go big" id="dBtn">✅ I\'m done reading</button></div></div>';
    say("Happy reading! I'll keep time.");
    function el() { return (pauseAt ? pauseAt : Date.now()) - t0 - paused; }
    clearInterval(timerT);
    timerT = setInterval(function () { var c = $("clock"); if (!c) { clearInterval(timerT); return; } var s = Math.floor(el() / 1000); c.textContent = Math.floor(s / 60) + ":" + ("0" + s % 60).slice(-2); }, 500);
    $("pBtn").onclick = function () {
      if (pauseAt) { paused += Date.now() - pauseAt; pauseAt = 0; this.textContent = "⏸ Break"; view.querySelector(".cozy").classList.remove("paused"); }
      else { pauseAt = Date.now(); this.textContent = "▶ Keep reading"; view.querySelector(".cozy").classList.add("paused"); }
    };
    $("dBtn").onclick = function () { clearInterval(timerT); sfx.chime(); logForm(b, Math.max(1, Math.round(el() / 60000)), true); };
  }

  /* ---------------- log a session ---------------- */
  var rec = null;
  function stopMic() { if (rec) { try { rec.stop(); } catch (e) {} rec = null; } }
  function logForm(b, min, fromTimer) {
    setTop("✍️ " + b.title, true);
    // animal books can be stories (Charlotte's Web) or facts, so they get both kinds of question
    var pool = b.genre === "facts" || b.genre === "real" ? D.prompts.facts : b.genre === "animals" ? D.prompts.story.concat(D.prompts.facts) : D.prompts.story;
    var prompt = pick(pool), mood = "";
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    view.innerHTML = bennyRow(fromTimer ? "Great reading! You read for " + min + (min === 1 ? " minute" : " minutes") + ". Tell me about it!" : "How long did you read?") +
      '<div class="card form">' +
        '<div class="lbl">⏱️ Minutes</div><div class="min-row"><button class="btn" id="mMinus">−</button><input id="fMin" type="number" inputmode="numeric" min="1" max="' + D.maxMinutesPerDay + '" value="' + (min || "") + '" placeholder="0"><button class="btn" id="mPlus">+</button></div>' +
        '<div class="chips">' + [5, 10, 15, 20, 30, 45].map(function (m) { return '<button class="chip" data-m="' + m + '">' + m + " min</button>"; }).join("") + "</div>" +
        '<label>📄 Pages read <small>(optional)</small><input id="fPages" type="number" inputmode="numeric" min="0" max="999" placeholder="0"></label>' +
        '<div class="lbl">😊 How was it?</div><div class="chips moods">' + D.moods.map(function (m) { return '<button class="chip" data-mood="' + m[0] + '" title="' + m[1] + '">' + m[0] + "<small>" + m[1] + "</small></button>"; }).join("") + "</div>" +
        '<div class="lbl">💭 Think about it <button class="mini" id="newQ" title="Another question">🔄</button></div><p class="prompt" id="prompt">' + esc(prompt) + "</p>" +
        '<textarea id="fNote" maxlength="400" rows="3" placeholder="Type your answer (or tap 🎤 and say it)"></textarea>' +
        (SR ? '<button class="btn" id="micBtn">🎤 Say it</button>' : "") +
        '<label class="fin"><input type="checkbox" id="fDone"> 🎉 I finished this book!</label>' +
      '</div><div class="row nav"><span></span><button class="btn go big" id="fSave">✅ Save my reading</button></div>';
    talk($("bennySay").textContent);
    function setMin(v) { $("fMin").value = Math.max(1, Math.min(D.maxMinutesPerDay, v | 0)); }
    $("mMinus").onclick = function () { setMin((+$("fMin").value || 1) - 1); };
    $("mPlus").onclick = function () { setMin((+$("fMin").value || 0) + 1); };
    view.querySelectorAll("[data-m]").forEach(function (x) { x.onclick = function () { setMin(+x.getAttribute("data-m")); sfx.tap(); }; });
    view.querySelectorAll("[data-mood]").forEach(function (x) { x.onclick = function () { mood = x.getAttribute("data-mood"); view.querySelectorAll("[data-mood]").forEach(function (y) { y.classList.toggle("on", y === x); }); sfx.tap(); }; });
    $("newQ").onclick = function () { var p2; do { p2 = pick(pool); } while (p2 === prompt && pool.length > 1); prompt = p2; $("prompt").textContent = prompt; say(prompt); };
    $("prompt").onclick = function () { say(prompt); };
    if ($("micBtn")) $("micBtn").onclick = function () {
      if (rec) { stopMic(); this.textContent = "🎤 Say it"; return; }
      var btn = this; hush();
      try {
        rec = new SR(); rec.lang = "en-US"; rec.interimResults = false; rec.continuous = false;
        rec.onresult = function (e) { var t = e.results[0][0].transcript; var f = $("fNote"); if (f) f.value = clean((f.value ? f.value + " " : "") + t.charAt(0).toUpperCase() + t.slice(1), 400); };
        rec.onend = function () { rec = null; btn.textContent = "🎤 Say it"; };
        rec.onerror = function () { rec = null; btn.textContent = "🎤 Say it"; toast("I couldn't hear. Try again, or type it!"); };
        rec.start(); btn.textContent = "⏹ Stop";
      } catch (e) { rec = null; toast("The microphone isn't available. Type your answer!"); }
    };
    $("fSave").onclick = function () {
      stopMic();
      var m = +$("fMin").value | 0, d = dayNum();
      if (m < 1) { talk("How many minutes did you read? Tap a number!", "think"); return; }
      var room = D.maxMinutesPerDay - minutesOn(d);
      if (room <= 0) { talk("Wow, that's a LOT of reading for one day! Today is already full. Rest your eyes and log more tomorrow.", "think"); return; }
      m = Math.min(m, room);
      var note = clean($("fNote").value, 400), wasStreak = streak();
      var entry = { id: uid(), d: d, book: b.id, min: m, pages: Math.max(0, Math.min(999, +$("fPages").value | 0)) || 0, mood: mood, q: note ? prompt : "", note: note };
      S.log.push(entry); save();
      addPoints(5 + ((Math.min(m, 60) / 5) | 0) + (note ? 3 : 0));
      if (window.Tracker) { Tracker.log("reading", "log", { item: b.title, min: m, note: !!note }); Tracker.answer(true, "Independent reading", { book: b.title, min: m }); }
      var finished = $("fDone").checked, got = checkBadges(), s = stats();
      sfx.ding(); confetti(18);
      var msg = pick(D.cheers) + " " + m + " minutes logged." + (s.streak > wasStreak ? " 🔥 " + s.streak + "-day streak!" : minutesOn(d) >= S.set.goal ? " Goal met today!" : "");
      if (finished) { toast(msg); report(b, got); return; }
      home(); toast(msg); talk(msg, "happy"); showBadges(got);
    };
  }

  /* ---------------- book report ---------------- */
  function report(b, pending) {
    var stars = 0, rec2 = "";
    var fiction = !(b.genre === "facts" || b.genre === "real" || b.genre === "animals");
    setTop("🎉 Book report", true);
    view.innerHTML = bennyRow("You finished " + b.title + "! Let's make a book report card.") +
      '<div class="card form report">' + cover(b, true) + "<h3>" + esc(b.title) + "</h3>" +
        '<div class="lbl">⭐ How many stars?</div><div class="stars" id="fStars">' + [1, 2, 3, 4, 5].map(function (n) { return '<button class="star" data-s="' + n + '">☆</button>'; }).join("") + "</div>" +
        '<label>📝 Tell the whole book in ONE sentence<textarea id="fSum" maxlength="200" rows="2" placeholder="This book is about…"></textarea></label>' +
        '<label>' + (fiction ? "❤️ Favorite part" : "💡 Coolest fact") + '<textarea id="fFav" maxlength="200" rows="2"></textarea></label>' +
        (fiction ? '<label>🧑 Favorite character, and why<textarea id="fChar" maxlength="200" rows="2"></textarea></label>' : "") +
        '<div class="lbl">👍 Would you tell a friend to read it?</div><div class="chips"><button class="chip" data-r="yes">👍 Yes!</button><button class="chip" data-r="maybe">🤔 Maybe</button><button class="chip" data-r="no">👎 No</button></div>' +
      '</div><div class="row nav"><button class="btn ghost" id="later">Later</button><button class="btn go big" id="rSave">🏅 Finish my book report</button></div>';
    say("You finished " + b.title + "! Let's make a book report card.");
    view.querySelectorAll("[data-s]").forEach(function (x) { x.onclick = function () { stars = +x.getAttribute("data-s"); view.querySelectorAll("[data-s]").forEach(function (y) { y.textContent = +y.getAttribute("data-s") <= stars ? "⭐" : "☆"; }); sfx.tap(); }; });
    view.querySelectorAll("[data-r]").forEach(function (x) { x.onclick = function () { rec2 = x.getAttribute("data-r"); view.querySelectorAll("[data-r]").forEach(function (y) { y.classList.toggle("on", y === x); }); sfx.tap(); }; });
    function done(withReport) {
      b.status = "done"; b.done = dayNum();
      if (withReport) b.report = { stars: stars, sum: clean($("fSum").value, 200), fav: clean($("fFav").value, 200), char: $("fChar") ? clean($("fChar").value, 200) : "", rec: rec2 };
      save(); addPoints(withReport ? 25 : 10);
      if (window.Tracker) Tracker.complete("book", withReport ? 1 : 0, 1, { item: b.title, report: withReport });
      var got = (pending || []).concat(checkBadges());
      sfx.fanfare(); confetti(50);
      bookPage(b); talk("Hooray! " + b.title + " is on your finished shelf!", "happy"); showBadges(got);
    }
    $("rSave").onclick = function () {
      if (!clean($("fSum").value, 200)) { talk("Write one sentence about the whole book first. You can do it!", "think"); $("fSum").focus(); return; }
      done(true);
    };
    $("later").onclick = function () { done(false); };
  }

  /* ---------------- shelf & book page ---------------- */
  function shelf() {
    hush(); setTop("📚 My Bookshelf", true);
    var reading = S.books.filter(function (b) { return b.status === "reading"; }), done = S.books.filter(function (b) { return b.status === "done"; });
    function row(list) {
      return '<div class="shelf">' + (list.length ? list.map(function (b) {
        return '<button class="spine" data-b="' + b.id + '" style="--bc:' + esc(b.color) + '"><span class="sp-e">' + esc(b.e) + '</span><span class="sp-t">' + esc(b.title) + "</span>" +
          (b.status === "done" ? '<span class="ribbon">' + (b.report ? "⭐".repeat(b.report.stars || 0) || "✅" : "✅") + "</span>" : "") + "</button>";
      }).join("") : '<p class="small">Nothing here yet.</p>') + '</div><div class="plank"></div>';
    }
    view.innerHTML = bennyRow(S.books.length ? "Here's your bookshelf! Tap a book to see your notes." : "Your shelf is empty. Add your first book!") +
      '<h2 class="sec">📖 Reading now</h2>' + row(reading) + '<h2 class="sec">✅ Finished</h2>' + row(done) +
      '<div class="row"><button class="btn go big" id="addBtn">➕ Add a book</button></div>';
    talk($("bennySay").textContent);
    view.querySelectorAll("[data-b]").forEach(function (b) { b.onclick = function () { bookPage(book(b.getAttribute("data-b"))); }; });
    $("addBtn").onclick = function () { addBook(null); };
  }
  function bookPage(b) {
    hush(); setTop(b.e + " " + b.title, true);
    var logs = S.log.filter(function (x) { return x.book === b.id; }).sort(function (a, c) { return c.d - a.d; }), g = genreOf(b.genre), r = b.report;
    view.innerHTML = '<div class="card book-head">' + cover(b, true) + "<div><h2>" + esc(b.title) + "</h2>" + (b.author ? "<p>by " + esc(b.author) + "</p>" : "") +
        '<p class="small">' + g.e + " " + g.name + " · ⏱️ " + bookMinutes(b.id) + " minutes · " + logs.length + " sessions" + (b.status === "done" ? " · ✅ finished " + dayLabel(b.done) : "") + "</p></div></div>" +
      (r ? '<div class="card report-card"><h3>🏅 My Book Report</h3><div class="big-stars">' + "⭐".repeat(r.stars || 0) + "</div>" +
        (r.sum ? "<p><b>In one sentence:</b> " + esc(r.sum) + "</p>" : "") + (r.fav ? "<p><b>Favorite:</b> " + esc(r.fav) + "</p>" : "") + (r.char ? "<p><b>Character:</b> " + esc(r.char) + "</p>" : "") +
        (r.rec ? "<p><b>Tell a friend?</b> " + { yes: "👍 Yes!", maybe: "🤔 Maybe", no: "👎 No" }[r.rec] + "</p>" : "") + "</div>" : "") +
      '<h2 class="sec">📓 My reading notes</h2>' + (logs.length ? '<div class="notes">' + logs.map(function (x) {
        return '<div class="note"><div class="n-top"><b>' + dayLabel(x.d) + "</b> · " + x.min + " min" + (x.pages ? " · " + x.pages + " pages" : "") + " " + esc(x.mood || "") + "</div>" +
          (x.note ? '<p class="n-q">💭 ' + esc(x.q) + '</p><p class="n-a">' + esc(x.note) + "</p>" : "") + "</div>";
      }).join("") + "</div>" : '<p class="small">No reading logged yet.</p>') +
      '<div class="row">' + (b.status === "reading" ? '<button class="btn go big" id="tB">⏱️ Read now</button><button class="btn" id="lB">✍️ Log reading</button><button class="btn" id="fB">🎉 I finished it!</button>' :
        (!r ? '<button class="btn go" id="rB">🏅 Write my book report</button>' : "") + '<button class="btn" id="reB">📖 Read it again</button>') +
        '<button class="btn ghost" id="eB">✏️ Edit</button><button class="btn ghost" id="xB">🗑️ Remove</button></div>';
    if ($("tB")) $("tB").onclick = function () { timer(b); };
    if ($("lB")) $("lB").onclick = function () { logForm(b, 0); };
    if ($("fB")) $("fB").onclick = function () { report(b, []); };
    if ($("rB")) $("rB").onclick = function () { b.status = "reading"; report(b, []); };
    if ($("reB")) $("reB").onclick = function () { b.status = "reading"; save(); toast("📖 Back on your Reading Now shelf!"); bookPage(b); };
    $("eB").onclick = function () { addBook(null, b); };
    $("xB").onclick = function () {
      var d = popup("<h2>🗑️ Remove this book?</h2><p>" + esc(b.title) + " and its " + logs.length + " reading notes will be removed. Your minutes from it will go too.</p>" +
        '<button class="btn" id="yesX">Yes, remove it</button>', "No, keep it");
      d.querySelector("#yesX").onclick = function () {
        S.books = S.books.filter(function (x) { return x !== b; }); S.log = S.log.filter(function (x) { return x.book !== b.id; }); save(); d.remove(); toast("Removed " + b.title); shelf();
      };
    };
  }

  /* ---------------- calendar ---------------- */
  function calendar(off) {
    hush(); setTop("📅 My Reading Calendar", true);
    var now = new Date(), m = new Date(now.getFullYear(), now.getMonth() + off, 1), y = m.getFullYear(), mo = m.getMonth();
    var first = new Date(Date.UTC(y, mo, 1)) / 864e5 | 0, days = new Date(y, mo + 1, 0).getDate(), lead = m.getDay(), t = dayNum(), goal = S.set.goal, total = 0, met = 0;
    var cells = "";
    for (var i = 0; i < lead; i++) cells += '<span class="cd empty"></span>';
    for (var dd = 1; dd <= days; dd++) {
      var dn = first + dd - 1, mins = minutesOn(dn); total += mins; if (mins >= goal) met++;
      cells += '<span class="cd' + (dn === t ? " today" : "") + (mins >= goal ? " met" : mins ? " some" : "") + (dn > t ? " future" : "") + '" title="' + mins + ' min"><b>' + dd + "</b><i>" + (mins >= goal ? "⭐" : mins ? "•" : "") + "</i></span>";
    }
    view.innerHTML = bennyRow(met ? "You met your goal on " + met + " day" + (met === 1 ? "" : "s") + " this month!" : "Every star is a day you met your reading goal!") +
      '<div class="card"><div class="cal-head"><button class="btn" id="cPrev">◀</button><h3>' + m.toLocaleDateString(undefined, { month: "long", year: "numeric" }) + '</h3><button class="btn" id="cNext"' + (off >= 0 ? " disabled" : "") + ">▶</button></div>" +
        '<div class="cal">' + ["S", "M", "T", "W", "T", "F", "S"].map(function (x) { return '<span class="cw">' + x + "</span>"; }).join("") + cells + "</div>" +
        '<p class="small">⭐ = ' + goal + "+ minutes · • = some reading · This month: <b>" + total + " minutes</b></p></div>";
    talk($("bennySay").textContent);
    $("cPrev").onclick = function () { calendar(off - 1); };
    $("cNext").onclick = function () { calendar(off + 1); };
  }

  /* ---------------- badges ---------------- */
  function badges() {
    hush(); setTop("🏅 My Badges", true);
    var s = stats();
    view.innerHTML = bennyRow("You have " + S.trophies.length + " of " + D.badges.length + " badges! Keep reading to earn more.") +
      '<div class="badges">' + D.badges.map(function (b) {
        var has = S.trophies.indexOf(b.id) >= 0;
        return '<div class="trophy' + (has ? "" : " off") + '"><span>' + (has ? b.e : "🔒") + "</span><div><b>" + esc(b.name) + "</b><small>" + esc(b.how) + (b.id === "book-10" ? " · 💵 a $1 challenge!" : "") + "</small></div></div>";
      }).join("") + '</div><p class="small">⏱️ ' + s.minutes + " minutes · 📚 " + s.finished + " finished (" + s.reports + " with reports) · 🔥 best streak " + s.best + " · 🧭 " + s.genres + " kinds of books</p>";
    talk($("bennySay").textContent);
  }

  $("backBtn").onclick = function () { home(); };
  $("trophyBtn").onclick = badges;
  $("stkPill").onclick = badges;
  $("muteBtn").onclick = function () { S.mute = !S.mute; localStorage.setItem(K.mute, S.mute ? "1" : "0"); if (S.mute) hush(); hud(); };
  window.__bl = { stats: stats, day: dayNum, S: S };   // for tests
  checkBadges();
  hud();
  home();
})();
