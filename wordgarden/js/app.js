/* ============================================================
   Hazel's Word Garden: app (Grade 3 vocabulary)
   ------------------------------------------------------------
   Every new word is a seed. The kid plants a packet of 5 words
   (Meet → Practice → Say it → Party), then waters the garden on
   later days. Watering is spaced repetition (Leitner boxes 1–5):
     a right answer on the first try moves the word up one box,
     a miss moves it down one box and brings it back tomorrow.
     The days until the next watering per box are IV below.
   Boxes are growth stages:
     1 🌰 Seed, 2 🌱 Sprout, 3 🌿 Leafy, 4 🌸 Flower, 5 🌳 Tree.
   Limits: at most 2 new packets a day, and when 10+ words are
   thirsty, Hazel asks the kid to water before planting.
   "Blooming Garden" (50 words at Flower or Tree) is a $1 trophy
   in js/dollars.js.

   Storage (per learner via profile-store):
     wg_points  number
     wg_words   {word: {b: box, due: day, at: day planted, r: right, x: missed}}
     wg_stickers [bed id]        wg_jokes [bed id]
     wg_trophies [flowers-10|flowers-50|planted-all]
     wg_stats   {answered, first, said, planted, watered}
     wg_days    {last, streak, best, day, packets}
     wg_mute    "1"|"0"
     A "day" is a local-calendar day number (dayNum()).
   ============================================================ */
(function () {
  "use strict";

  var D = window.WG_DATA, BEDS = D.beds, APP = "wordgarden";
  var K = { pts: "wg_points", words: "wg_words", stk: "wg_stickers", tro: "wg_trophies", jokes: "wg_jokes", stats: "wg_stats", days: "wg_days", mute: "wg_mute" };
  var IV = [0, 1, 2, 4, 7, 14];                      // days until the next watering, by box
  var STAGE = [null, ["🌰", "Seed"], ["🌱", "Sprout"], ["🌿", "Leafy"], ["🌸", "Flower"], ["🌳", "Tree"]];
  var PACKET = 5, PACKETS_A_DAY = 2, THIRSTY_LIMIT = 10, WATER_MAX = 10;
  var $ = function (id) { return document.getElementById(id); };
  var view = $("view");

  function get(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function obj(v) { return v && typeof v === "object" && !Array.isArray(v) ? v : {}; }
  function arr(v) { return Array.isArray(v) ? v : []; }

  /* local-calendar day number. ?day=+N (tests only) moves "today" forward */
  var SHIFT = +((/[?&]day=\+?(-?\d+)/.exec(location.search) || [])[1] || 0);
  function dayNum() { var d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5) + SHIFT; }

  /* ---------------- learner ---------------- */
  function kid() {
    try {
      var id = localStorage.getItem("hub_activeKid"), kids = JSON.parse(localStorage.getItem("hub_kids") || "[]");
      for (var i = 0; i < kids.length; i++) if (String(kids[i].id) === String(id)) return kids[i];
    } catch (e) {}
    return null;
  }
  var ME = kid();

  /* ---------------- words ---------------- */
  var ALLW = [], BED_OF = {};
  BEDS.forEach(function (B) { B.words.forEach(function (w) { ALLW.push(w); BED_OF[w.w] = B; }); });
  function find(word) { for (var i = 0; i < ALLW.length; i++) if (ALLW[i].w === word) return ALLW[i]; return null; }

  // Additive load: unknown words in storage are kept, missing fields are filled.
  var S = {
    points: +get(K.pts, 0) || 0, words: obj(get(K.words, {})), stickers: arr(get(K.stk, [])), trophies: arr(get(K.tro, [])),
    jokes: arr(get(K.jokes, [])), stats: obj(get(K.stats, {})), days: obj(get(K.days, {})), mute: localStorage.getItem(K.mute) === "1"
  };
  function save() {
    put(K.pts, S.points); put(K.words, S.words); put(K.stk, S.stickers); put(K.tro, S.trophies);
    put(K.jokes, S.jokes); put(K.stats, S.stats); put(K.days, S.days);
  }
  function addPoints(n) { S.points += n; put(K.pts, S.points); hud(); }
  function stat(k, n) { S.stats[k] = (S.stats[k] || 0) + (n || 1); put(K.stats, S.stats); }

  function rec(word) { return S.words[word] || null; }
  function box(word) { var r = rec(word); return r ? Math.max(1, Math.min(5, +r.b || 1)) : 0; }
  function planted() { return ALLW.filter(function (w) { return !!rec(w.w); }); }
  function thirsty() {
    var t = dayNum();
    return planted().filter(function (w) { return (+rec(w.w).due || 0) <= t; })
      .sort(function (a, b) { var ra = rec(a.w), rb = rec(b.w); return (ra.due - rb.due) || (box(a.w) - box(b.w)); });
  }
  function flowers() { return planted().filter(function (w) { return box(w.w) >= 4; }).length; }
  function stageOf(word) { var b = box(word); return b ? STAGE[b] : ["▫️", "Not planted"]; }

  // the next packet: the first 5-word slice of a bed that still has unplanted words
  function nextPacket() {
    for (var i = 0; i < BEDS.length; i++)
      for (var p = 0; p * PACKET < BEDS[i].words.length; p++) {
        var ws = BEDS[i].words.slice(p * PACKET, p * PACKET + PACKET);
        if (ws.some(function (w) { return !rec(w.w); })) return { bed: BEDS[i], bi: i, p: p, words: ws };
      }
    return null;
  }
  function packetsToday() { return S.days.day === dayNum() ? +S.days.packets || 0 : 0; }

  /* ---------------- voice & sound ---------------- */
  var speakToken = 0;
  function say(text, rate) {
    if (S.mute || !window.speechSynthesis || !text) return Promise.resolve(true);
    var my = ++speakToken;
    speechSynthesis.cancel();
    return new Promise(function (res) {
      var t = String(text).replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, "").replace(/_+/g, "blank");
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
    ding: function () { tone([880, 1320], 0.22, "triangle", 0.09); },
    tap: function () { tone([660], 0.05); },
    boop: function () { tone([320, 250], 0.18, "sine", 0.12); },
    drip: function () { tone([1200, 900, 1400], 0.08, "sine", 0.07, 0.1); },
    grow: function () { tone([392, 523, 659, 784], 0.16, "triangle", 0.08); },
    fanfare: function () { tone([523, 659, 784, 1047], 0.3, "triangle", 0.13); }
  };

  /* ---------------- Hazel ---------------- */
  function hazelRow(msg) {
    return '<div class="hazel-row"><div class="hazel" id="hazel" aria-hidden="true"><span>🦔</span><i>🌱</i></div>' +
      '<div class="bubble" id="hazelSay" role="status" aria-live="polite">' + esc(msg || "") + "</div></div>";
  }
  function hazel(mood) { var b = $("hazel"); if (!b) return; b.className = "hazel " + (mood || ""); void b.offsetWidth; b.classList.add("bop"); }
  function talk(msg, mood, speak) {
    var b = $("hazelSay"); if (b) b.textContent = msg;
    hazel(mood);
    return speak === false ? Promise.resolve(true) : say(msg);
  }

  /* ---------------- top bar, toast, confetti, popup ---------------- */
  function hud() {
    $("ptsPill").textContent = "⭐ " + S.points;
    $("stkPill").textContent = "🎟️ " + S.stickers.length;
    $("muteBtn").textContent = S.mute ? "🔇" : "🔊";
  }
  var toastT = 0;
  function toast(msg) { var t = $("toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove("show"); }, 2400); }
  function confetti(n, bits) {
    var box = $("confetti"); bits = bits || ["🌸", "🌼", "🌷", "✨", "🍃", "⭐", "💧"];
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
    d.addEventListener("click", function (e) {
      if (e.target === d || e.target.hasAttribute("data-close")) { hush(); d.remove(); if (onClose) onClose(); }
    });
    return d;
  }
  function setTop(title, back) { $("topTitle").textContent = title; $("backBtn").hidden = !back; }

  /* ---------------- word helpers ---------------- */
  var POS = { noun: "naming word (noun)", verb: "action word (verb)", adj: "describing word (adjective)", adv: "how or when word (adverb)" };
  function wordRe(w) { return new RegExp("\\b" + w.w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i"); }
  function hiSentence(w) { return esc(w.sent).replace(wordRe(w), function (m) { return "<mark>" + m + "</mark>"; }); }
  function blankSentence(w) { return w.sent.replace(wordRe(w), "_____"); }
  function others(w, n, test) {
    return shuffle(ALLW.filter(function (x) { return x !== w && BED_OF[x.w] !== BED_OF[w.w] && (!test || test(x)); })).slice(0, n);
  }
  function stageTag(word) { var s = stageOf(word); return '<span class="stage" title="' + esc(s[1]) + '">' + s[0] + " " + esc(s[1]) + "</span>"; }

  /* ============================================================
     HOME
     ============================================================ */
  var R = null;     // the running session
  function stopAll() { hush(); if (window.Listener && Listener.stop) Listener.stop(); }
  function home() {
    stopAll(); R = null;
    setTop("Hazel's Word Garden", false);
    var pl = planted().length, th = thirsty(), fl = flowers(), next = nextPacket(), today = packetsToday();
    var name = ME ? ME.name : "";
    var hello = (name ? "Hi " + name + "! " : "Hi! ") +
      (!pl ? "I'm Hazel! Every new word is a seed. Let's plant your first five!" :
        th.length ? "Your garden is thirsty! " + th.length + (th.length === 1 ? " word needs" : " words need") + " water." :
        next && today < PACKETS_A_DAY ? "Your garden looks happy! Ready for new seeds?" : "Great gardening today! Your words are growing. Come back tomorrow!");
    var mustWater = th.length >= THIRSTY_LIMIT, canPlant = next && today < PACKETS_A_DAY && !mustWater;
    var plantNote = !next ? "You planted every word! 🎉" : today >= PACKETS_A_DAY ? "Seeds need time to grow. New seeds tomorrow!" :
      mustWater ? "Water your thirsty words first!" : next.bed.emoji + " " + next.bed.title + " · 5 new words";
    var streak = S.days.last === dayNum() || S.days.last === dayNum() - 1 ? +S.days.streak || 0 : 0;

    view.innerHTML = hazelRow(hello) +
      '<div class="stats">' +
        '<span><b>' + pl + "</b> of " + ALLW.length + " words planted</span>" +
        '<span>🌸 <b>' + fl + "</b> flowers</span>" +
        '<span>🔥 <b>' + streak + "</b> day" + (streak === 1 ? "" : "s") + " in a row</span></div>" +
      '<div class="actions">' +
        '<button class="action plant" id="plantBtn"' + (canPlant ? "" : " disabled") + '><span class="a-ico">🌱</span><b>' + (today ? "Plant more seeds" : "Plant today's seeds") + "</b><small>" + esc(plantNote) + "</small></button>" +
        '<button class="action water' + (th.length ? " thirsty" : "") + '" id="waterBtn"' + (th.length ? "" : " disabled") + '><span class="a-ico">💧</span><b>Water my garden</b><small>' +
          (th.length ? th.length + (th.length === 1 ? " thirsty word" : " thirsty words") + (th.length > WATER_MAX ? " · " + WATER_MAX + " at a time" : "") : pl ? "All watered! Come back tomorrow." : "Plant some seeds first") + "</small></button>" +
      "</div>" +
      '<div class="row"><button class="btn" id="wallBtn">🧱 My Word Wall</button><button class="btn" id="jokeBox">😂 Joke Box <span class="badge">' + S.jokes.length + "</span></button>" +
        '<button class="btn ghost" id="howBtn">❓ How it grows</button></div>' +
      '<h2 class="sec">🏡 My Garden Beds</h2><div class="beds">' + BEDS.map(function (B, i) {
        var n = B.words.filter(function (w) { return rec(w.w); }).length, open = n > 0 || (next && next.bi === i);
        return '<button class="bed' + (n === B.words.length ? " full" : "") + '" data-b="' + i + '"' + (open ? "" : " disabled") + ">" +
          '<span class="b-head"><span class="b-emoji">' + (open ? B.emoji : "🔒") + "</span><b>" + esc(B.title) + '</b><small>' + n + "/" + B.words.length + "</small></span>" +
          '<span class="b-plants">' + B.words.map(function (w) { return rec(w.w) ? "<i>" + stageOf(w.w)[0] + "</i>" : '<i class="soil"></i>'; }).join("") + "</span></button>";
      }).join("") + "</div>";
    talk(hello);
    $("plantBtn").onclick = function () { sfx.tap(); startPlant(); };
    $("waterBtn").onclick = function () { sfx.drip(); startWater(); };
    $("wallBtn").onclick = function () { wall(null); };
    $("jokeBox").onclick = jokeBox;
    $("howBtn").onclick = howItGrows;
    view.querySelectorAll("[data-b]").forEach(function (b) { b.onclick = function () { sfx.tap(); wall(+b.getAttribute("data-b")); }; });
  }
  function howItGrows() {
    popup("<h2>🌱 How words grow</h2><p>Every new word is a <b>seed</b>. Water it on the days Hazel asks, and it grows!</p>" +
      '<div class="grow-steps">' + STAGE.slice(1).map(function (s, i) {
        return '<div><span>' + s[0] + "</span><b>" + s[1] + "</b><small>" + (i < 4 ? "next water in " + IV[i + 1] + (IV[i + 1] === 1 ? " day" : " days") : "water every 2 weeks") + "</small></div>";
      }).join("") + "</div>" +
      "<p>Right on the first try? The word grows one step. A miss? It shrinks one step and comes back tomorrow. That's how your brain keeps words forever! 🧠</p>" +
      "<p class=\"small\">Grow 50 words to 🌸 Flower to win the Blooming Garden trophy!</p>");
  }

  /* ---------------- Joke Box ---------------- */
  function jokeBox() {
    var list = BEDS.filter(function (B) { return S.jokes.indexOf(B.id) >= 0; });
    var d = popup("<h2>😂 Hazel's Joke Box</h2>" + (list.length ? "<p>Tap a joke to see the funny part!</p>" + list.map(function (B) {
      return '<button class="joke" data-j="' + B.id + '"><span class="j-q">' + B.emoji + " " + esc(B.joke.q) + '</span><span class="j-a" hidden>' + esc(B.joke.a) + "</span></button>";
    }).join("") : "<p>Plant a whole garden bed to put its joke in the box! 🎁</p>") +
      '<p class="small">' + list.length + " of " + BEDS.length + " jokes collected</p>");
    d.querySelectorAll("[data-j]").forEach(function (b) {
      b.onclick = function () {
        var a = b.querySelector(".j-a"), q = b.querySelector(".j-q").textContent;
        if (a.hidden) { a.hidden = false; say(q).then(function (ok) { if (ok) { tone([500, 700, 600, 900], 0.12, "square", 0.09, 0.05); say(a.textContent); } }); }
        else say(a.textContent);
      };
    });
  }

  /* ---------------- Word Wall ---------------- */
  function wall(bi) {
    stopAll();
    var list = bi == null ? BEDS : [BEDS[bi]];
    setTop(bi == null ? "🧱 My Word Wall" : BEDS[bi].emoji + " " + BEDS[bi].title, true);
    var pl = planted().length;
    view.innerHTML = hazelRow(bi == null ? (pl ? "Here are all your words! Tap one to hear it." : "Your wall is empty. Plant some seeds first!") : BEDS[bi].intro) +
      (bi == null ? '<div class="legend">' + STAGE.slice(1).map(function (s) { return "<span>" + s[0] + " " + s[1] + "</span>"; }).join("") + "</div>" : "") +
      list.map(function (B) {
        var mine = B.words.filter(function (w) { return rec(w.w); });
        if (bi == null && !mine.length) return "";
        return '<h2 class="sec">' + B.emoji + " " + esc(B.title) + ' <small>' + mine.length + "/" + B.words.length + "</small></h2>" +
          '<div class="wall">' + B.words.map(function (w) {
            var has = !!rec(w.w);
            return has ? '<button class="brick b' + box(w.w) + '" data-w="' + esc(w.w) + '"><span>' + stageOf(w.w)[0] + "</span><b>" + esc(w.w) + "</b></button>"
              : (bi == null ? "" : '<span class="brick off"><span>▫️</span><b>?</b></span>');
          }).join("") + "</div>";
      }).join("") +
      '<div class="row nav"><button class="btn go big" id="homeB">🏠 My garden</button></div>';
    talk($("hazelSay").textContent);
    $("homeB").onclick = home;
    view.querySelectorAll("[data-w]").forEach(function (b) { b.onclick = function () { wordPop(find(b.getAttribute("data-w"))); }; });
  }
  function wordPop(w) {
    var r = rec(w.w), left = r ? Math.max(0, r.due - dayNum()) : 0;
    var d = popup('<div class="w-pic">' + w.e + '</div><h2 class="w-title">' + esc(w.w) + "</h2>" + stageTag(w.w) +
      '<p class="pos">' + esc(POS[w.pos]) + '</p><p class="mean">' + esc(w.mean) + '</p><p class="sent">' + hiSentence(w) + "</p>" + synAnt(w) +
      (r ? '<p class="small">' + (left ? "💧 Water again in " + left + (left === 1 ? " day" : " days") : "💧 Thirsty now!") + " · ✅ " + (r.r || 0) + " right</p>" : "") +
      '<button class="btn" id="popHear">🔊 Hear it</button>');
    var line = w.w + ". " + w.mean + ". " + w.sent;
    say(line);
    d.querySelector("#popHear").onclick = function () { say(line); };
  }
  function synAnt(w) {
    return '<div class="syn-ant"><span class="syn">🤝 Same as: <b>' + esc(w.syn) + "</b></span>" + (w.ant ? '<span class="ant">🔄 Opposite: <b>' + esc(w.ant) + "</b></span>" : "") + "</div>";
  }

  /* ============================================================
     PLANT: Meet → Practice → Say it → Party
     ============================================================ */
  var STEPS = ["👀 Meet", "🎯 Practice", "🎤 Say it", "🎉 Plant"];
  function stepper(n) {
    return '<div class="steps">' + STEPS.map(function (s, i) { return '<span class="' + (i < n ? "done" : i === n ? "now" : "") + '">' + s + "</span>"; }).join("") + "</div>";
  }
  function startPlant() {
    var P = nextPacket(); if (!P) { home(); return; }
    R = { mode: "plant", P: P, k: 0, q: 0, first: 0, total: 0, qs: [], said: 0 };
    setTop(P.bed.emoji + " " + P.bed.title, true);
    if (window.Tracker && Tracker.log) Tracker.log("lesson", "start", { item: "Plant: " + P.bed.title + " " + (P.p + 1) });
    meet();
  }

  /* ---------- 1 Meet ---------- */
  function meet() {
    var ws = R.P.words, w = ws[R.k], last = R.k === ws.length - 1;
    var intro = R.k === 0 ? R.P.bed.intro + " First word: " + w.w + "." : "Next word: " + w.w + ".";
    view.innerHTML = stepper(0) + hazelRow(intro) +
      '<div class="card word-card">' +
        '<div class="w-count">Seed ' + (R.k + 1) + " of " + ws.length + "</div>" +
        '<div class="w-pic" aria-hidden="true">' + w.e + "</div>" +
        '<div class="w-word">' + esc(w.w) + '</div><p class="pos">' + esc(POS[w.pos]) + "</p>" +
        '<p class="mean">💡 ' + esc(w.mean) + "</p>" +
        '<p class="sent">' + hiSentence(w) + "</p>" + synAnt(w) +
        '<div class="row"><button class="btn" id="hearW">🔊 Hear it again</button></div>' +
      "</div>" +
      '<div class="row nav"><button class="btn ghost" id="prevW"' + (R.k ? "" : " disabled") + '>⬅ Back</button>' +
        '<button class="btn go big" id="nextW">' + (last ? "🎯 Practice time ➜" : "Next seed ➜") + "</button></div>";
    var line = w.w + ". " + w.w + " means " + w.mean + ". " + w.sent;
    talk(intro, "", false);
    (R.k === 0 ? say(R.P.bed.intro) : Promise.resolve(true)).then(function (ok) { if (ok && R && R.mode === "plant") say(line); });
    $("hearW").onclick = function () { say(line); };
    $("prevW").onclick = function () { R.k--; meet(); };
    $("nextW").onclick = function () { hush(); if (last) startPractice(); else { R.k++; meet(); } };
  }

  /* ---------- 2 Practice (and the questions Water uses) ---------- */
  var PLANT_KINDS = ["meaning", "blank", "use", "syn", "listen", "word", "blank", "use"];
  function makeQ(kind, w) {
    if ((kind === "ant") && !w.ant) kind = "syn";
    var q = { kind: kind, w: w };
    if (kind === "meaning") q.opts = shuffle([w].concat(others(w, 2))).map(function (x) { return { a: x.w, t: x.mean }; });
    else if (kind === "word") q.opts = shuffle([w].concat(others(w, 2))).map(function (x) { return { a: x.w, t: x.w }; });
    else if (kind === "listen") q.opts = shuffle([w].concat(others(w, 3))).map(function (x) { return { a: x.w, t: x.w }; });
    else if (kind === "blank") q.opts = shuffle([w].concat(others(w, 2, function (x) { return x.pos === w.pos; }))).map(function (x) { return { a: x.w, t: x.w }; });
    else if (kind === "use") q.opts = shuffle([{ a: "right", t: w.sent }, { a: "silly", t: w.silly }]);
    else if (kind === "syn" || kind === "ant") {
      var key = kind, good = w[key], bad = [];
      if (kind === "ant") bad.push(w.syn);                                 // the look-alike trap
      others(w, 8).forEach(function (x) { var c = x.syn; if (bad.length < 2 && c && c !== good && bad.indexOf(c) < 0 && c !== w.w && c !== w.ant) bad.push(c); });
      q.good = good; q.opts = shuffle([good].concat(bad)).map(function (t) { return { a: t, t: t }; });
    }
    return q;
  }
  function startPractice() {
    var ws = shuffle(R.P.words), order = [];
    PLANT_KINDS.forEach(function (k, i) { order.push(makeQ(k, ws[i % ws.length])); });
    R.qs = order; R.q = 0; R.first = 0; R.total = R.qs.length;
    ask();
  }
  function qPrompt(q) {
    var w = q.w;
    return { meaning: "What does " + w.w + " mean?", word: "Which word means: " + w.mean + "?", listen: "Listen! Tap the word you hear.",
      blank: "Which word fits in the blank?", use: "Which sentence uses " + w.w + " the right way?",
      syn: "Which word means about the SAME as " + w.w + "?", ant: "Which word is the OPPOSITE of " + w.w + "?" }[q.kind];
  }
  function ask() {
    var q = R.qs[R.q], w = q.w; q.tries = 0; q.over = false;
    var head = R.mode === "plant" ? stepper(1) : '<div class="steps"><span class="now">💧 Watering</span></div>';
    var prompt = qPrompt(q), body = "";
    if (q.kind === "listen") body = '<div class="w-pic sm">👂</div><button class="btn hear" id="hearW">🔊 Hear the word</button>';
    else if (q.kind === "blank") body = '<p class="sent big">' + esc(blankSentence(w)).replace("_____", '<span class="blank" id="blank">_____</span>') + "</p>";
    else if (q.kind === "word") body = '<p class="mean big">💡 ' + esc(w.mean) + "</p>";
    else if (q.kind === "use") body = '<div class="q-word">' + esc(w.w) + "</div>";
    else body = '<div class="w-pic sm" aria-hidden="true">' + w.e + '</div><div class="q-word">' + esc(w.w) + "</div>";
    var wide = q.kind === "meaning" || q.kind === "use";
    view.innerHTML = head + '<div class="q-top"><span>' + (R.mode === "plant" ? "Question " : "Word ") + (R.q + 1) + " of " + R.total + '</span><div class="bar"><i style="width:' + Math.round(100 * R.q / R.total) + '%"></i></div>' +
        (R.mode === "water" ? stageTag(w.w) : "") + "</div>" +
      hazelRow(prompt) + '<div class="card q-card">' + body +
        '<div class="opts' + (wide ? " wide" : "") + '">' + q.opts.map(function (o) {
          return '<button class="opt" data-a="' + esc(o.a) + '">' + esc(o.t) + "</button>";
        }).join("") + "</div></div>" +
      '<div class="row nav" id="qNav"></div>';
    if (q.kind === "listen") say(prompt).then(function (ok) { if (ok) say(w.w, 0.8); });
    else say(q.kind === "blank" ? prompt + " " + blankSentence(w) : prompt);
    if ($("hearW")) $("hearW").onclick = function () { say(w.w, 0.75); };
    var isRight = function (a) { return q.kind === "use" ? a === "right" : q.kind === "syn" || q.kind === "ant" ? a === q.good : a === w.w; };
    var btns = view.querySelectorAll(".opt[data-a]");
    btns.forEach(function (b) {
      b.onclick = function () {
        if (q.over) return;
        var a = b.getAttribute("data-a");
        if (q.kind === "use" || q.kind === "meaning") say(b.textContent);
        if (isRight(a)) { b.classList.add("right"); btns.forEach(function (x) { x.disabled = true; }); right(); }
        else {
          b.classList.add("wrong"); b.disabled = true; q.tries++; sfx.boop();
          if (q.kind === "use") q.tries = 2;          // only two sentences: show the right one now
          if (q.tries < 2) {
            var hint = q.kind === "blank" || q.kind === "word" ? " Think about what the word means: " + w.mean + "." :
              q.kind === "listen" ? " Listen again." : " Remember: " + w.w + " means " + w.mean + ".";
            talk(pick(D.kind.slice(0, 3)) + hint, "think");
            if (q.kind === "listen") setTimeout(function () { say(w.w, 0.7); }, 2200);
            return;
          }
          btns.forEach(function (x) { if (isRight(x.getAttribute("data-a"))) x.classList.add("right"); x.disabled = true; });
          wrongDone();
        }
      };
    });
  }
  function explain(q) {
    var w = q.w;
    if (q.kind === "syn") return w.w + " means about the same as " + w.syn + ".";
    if (q.kind === "ant") return "The opposite of " + w.w + " is " + w.ant + ".";
    return w.w + " means " + w.mean + ".";
  }
  function fillBlank(q) { var b = $("blank"); if (b && q.kind === "blank") { b.textContent = q.w.w; b.classList.add("filled"); } }
  function right() {
    var q = R.qs[R.q]; q.over = true;
    var first = q.tries === 0;
    if (first) { R.first++; stat("first"); }
    stat("answered");
    fillBlank(q);
    addPoints(first ? 3 : 1); sfx.ding(); confetti(first ? 14 : 6);
    if (window.Tracker) Tracker.answer(first, "Vocabulary: " + BED_OF[q.w.w].title, { word: q.w.w, kind: q.kind, mode: R.mode });
    var p = pick(D.praise), msg = explain(q);
    if (R.mode === "water") msg = grow(q.w, first ? 1 : 0) + " " + msg;
    talk(p + " " + msg, "happy", false); say(p + " " + msg);
    nextBtn();
  }
  function wrongDone() {
    var q = R.qs[R.q]; q.over = true; stat("answered");
    fillBlank(q);
    if (window.Tracker) Tracker.answer(false, "Vocabulary: " + BED_OF[q.w.w].title, { word: q.w.w, kind: q.kind, mode: R.mode });
    var msg = explain(q);
    if (q.kind === "use") msg = "That one was the silly sentence! Here's the right way: " + q.w.sent;
    if (R.mode === "water") msg = grow(q.w, -1) + " " + msg;
    talk(D.kind[3] + " " + msg, "think", false); say(D.kind[3] + " " + msg);
    nextBtn();
  }
  function nextBtn() {
    var last = R.q === R.total - 1;
    $("qNav").innerHTML = '<button class="btn go big" id="nextQ">' + (last ? (R.mode === "plant" ? "🎤 Say it ➜" : "🌼 See my garden grow") : "Next ➜") + "</button>";
    $("nextQ").onclick = function () { hush(); if (last) { if (R.mode === "plant") startSay(); else waterDone(); } else { R.q++; ask(); } };
    $("nextQ").focus();
  }

  /* ---------- 3 Say it: make your own sentence ---------- */
  var helper = !(window.Listener && Listener.supported());
  function startSay() {
    R.says = shuffle(R.P.words).slice(0, 2); R.si = 0; R.said = 0;
    sayOne();
  }
  function stem(word) { return word.replace(/(e|y)$/, ""); }
  function saidIt(word, res) {
    if (res.hits && res.hits[0]) return true;
    var s = stem(word);
    return String(res.transcript || "").toLowerCase().split(/[^a-z']+/).some(function (t) { return t && t.indexOf(s) === 0 && t.length <= word.length + 3; });
  }
  function sayOne() {
    var w = R.says[R.si];
    if (!w) { finishPlant(); return; }
    var msg = "Your turn! Make up your OWN sentence with " + w.w + ". Say it out loud!";
    view.innerHTML = stepper(2) + '<div class="q-top"><span>Sentence ' + (R.si + 1) + " of " + R.says.length + "</span></div>" + hazelRow(msg) +
      '<div class="card word-card"><div class="w-pic sm" aria-hidden="true">' + w.e + '</div><div class="w-word">' + esc(w.w) + '</div><p class="mean">💡 ' + esc(w.mean) + "</p>" +
        '<p class="heard" id="heard"></p>' +
        '<details class="idea"><summary>🌟 Need an idea?</summary><p>' + esc(starter(w)) + "</p></details></div>" +
      '<div class="row">' + (helper
        ? '<button class="btn go big" id="iSaid">✅ I said my sentence!</button>'
        : '<button class="mic" id="mic" title="Tap and say your sentence"><span>🎤</span></button>') +
        '<button class="btn" id="hearW">🔊 Hear the word</button></div>' +
      '<div class="row nav"><button class="btn ghost" id="skipS">Skip ➜</button></div>' +
      (helper ? '<p class="small">No microphone here, so say it to a grown-up, then tap ✅.</p>' : "");
    talk(msg);
    $("hearW").onclick = function () { say(w.w + ". " + w.mean, 0.85); };
    $("skipS").onclick = function () { stopAll(); R.si++; sayOne(); };
    view.querySelector(".idea").addEventListener("toggle", function (e) { if (e.target.open) say(starter(w)); });
    if (helper) { $("iSaid").onclick = function () { this.disabled = true; sayWin(w); }; return; }
    var tries = 0;
    $("mic").onclick = function () {
      var btn = $("mic"); if (btn.classList.contains("live")) return;
      hush(); btn.classList.add("live"); tone([600, 900], 0.08, "sine", 0.06);
      $("heard").textContent = "👂 Listening...";
      setTimeout(function () {
        Listener.start({ target: Listener.tokens(w.w), level: 2,
          onUpdate: function (h, txt) { var e = $("heard"); if (e && txt) e.textContent = "👂 " + txt; },
          onError: function () { btn.classList.remove("live"); var e = $("heard"); if (e) e.textContent = "I couldn't hear. Tap the mic and try again!"; },
          onDone: function (res) {
            btn.classList.remove("live");
            if (!document.body.contains(btn)) return;
            var heard = String(res.transcript || "").trim(), n = heard ? heard.split(/\s+/).length : 0;
            $("heard").textContent = heard ? "👂 " + heard : "";
            if (saidIt(w.w, res) && n >= 3) { sayWin(w); return; }
            tries++;
            if (saidIt(w.w, res)) talk("I heard " + w.w + "! Now make it a whole sentence, like: " + starter(w), "think");
            else if (res.heardAny) talk(tries > 1 ? "Brave try! Remember to say the word " + w.w + " in your sentence. Tap the mic again, or tap Skip." : "Nice! But I didn't hear " + w.w + ". Put the word in your sentence and try again!", "think");
            else talk("I couldn't hear you. Tap the mic and speak nice and clear!", "think");
          } });
      }, 250);
    };
  }
  function starter(w) {
    var s = { adj: "Try: \"Something " + w.w + " is...\" or \"I felt " + w.w + " when...\"", verb: "Try: \"I like to " + w.w + " when...\" or \"Yesterday I saw a dog " + w.w + "...\"",
      noun: "Try: \"A " + w.w + " is...\" or \"I saw a " + w.w + " when...\"", adv: "Try: \"" + w.w.charAt(0).toUpperCase() + w.w.slice(1) + ", I...\"" }[w.pos];
    return s + " Hazel's example: " + w.sent;
  }
  function sayWin(w) {
    sfx.fanfare(); confetti(24); addPoints(3); stat("said"); R.said++;
    if (window.Tracker) Tracker.answer(true, "Vocabulary: using words", { word: w.w, said: !helper });
    talk(pick(D.praise) + " You used " + w.w + " in your own sentence!", "happy").then(function () {
      setTimeout(function () { if (R && R.mode === "plant") { R.si++; sayOne(); } }, 400);
    });
  }

  /* ---------- 4 Party: plant the seeds ---------- */
  function finishPlant() {
    stopAll();
    var P = R.P, t = dayNum(), fresh = 0;
    P.words.forEach(function (w) { if (!rec(w.w)) { S.words[w.w] = { b: 1, due: t + IV[1], at: t, r: 0, x: 0 }; fresh++; } });
    stat("planted", fresh);
    S.days.packets = packetsToday() + 1; S.days.day = t;
    var full = P.bed.words.every(function (w) { return rec(w.w); });
    var newSticker = full && S.stickers.indexOf(P.bed.id) < 0, newJoke = full && S.jokes.indexOf(P.bed.id) < 0;
    if (newSticker) S.stickers.push(P.bed.id);
    if (newJoke) S.jokes.push(P.bed.id);
    var ratio = R.first / R.total, stars = ratio >= 0.85 ? 3 : ratio >= 0.5 ? 2 : 1;
    var trophies = dayDone();
    addPoints(10); save(); hud();
    if (window.Tracker) Tracker.complete("plant-" + P.bed.id + "-" + (P.p + 1), R.first, R.total, { item: "Plant: " + P.bed.title, stars: stars, said: R.said });
    var head = stars === 3 ? "WOW! Perfect planting!" : stars === 2 ? "Great job, gardener!" : "You did it! Every try helps your words grow!";
    view.innerHTML = stepper(3) + hazelRow(head + " I planted your 5 new seeds. Water them tomorrow!") +
      '<div class="card party">' +
        '<div class="stars-big">' + "⭐".repeat(stars) + '<span class="off">' + "⭐".repeat(3 - stars) + "</span></div>" +
        "<p><b>" + R.first + " of " + R.total + "</b> right on the first try" + (R.said ? " · <b>" + R.said + "</b> sentences said 🎤" : "") + "</p>" +
        '<div class="seeds">' + P.words.map(function (w) { return '<span class="seed"><i>🌰</i>' + esc(w.w) + "</span>"; }).join("") + "</div>" +
        (newSticker ? '<div class="new-stk"><span>' + P.bed.sticker.emoji + "</span><b>Bed complete! New sticker: " + esc(P.bed.sticker.name) + "</b></div>" : "") +
        trophies.map(function (x) { return '<div class="new-stk gold"><b>' + esc(x) + "</b></div>"; }).join("") +
        (newJoke ? '<div class="joke-card inline"><h3>😂 New joke for your Joke Box!</h3><p class="j-q">' + esc(P.bed.joke.q) + '</p><p class="j-a">' + esc(P.bed.joke.a) + "</p></div>" : "") +
      "</div>" +
      '<div class="row nav"><button class="btn go big" id="homeB">🏡 My garden</button></div>';
    sfx.fanfare(); confetti(stars * 20);
    say(head + " Water your seeds tomorrow!").then(function (ok) { if (ok && newJoke) say(P.bed.joke.q).then(function (k) { if (k) say(P.bed.joke.a); }); });
    $("homeB").onclick = home;
  }

  /* ============================================================
     WATER: spaced-repetition review
     ============================================================ */
  function kindFor(w) {
    var b = box(w.w);
    return pick(b <= 1 ? ["meaning", "word", "listen"] : b === 2 ? ["blank", "syn", "meaning"] : b === 3 ? ["use", "blank", "ant", "word"] : ["blank", "use", "ant", "syn"]);
  }
  function startWater() {
    var list = thirsty().slice(0, WATER_MAX);
    if (!list.length) { home(); return; }
    R = { mode: "water", q: 0, first: 0, total: list.length, qs: shuffle(list).map(function (w) { return makeQ(kindFor(w), w); }), grew: [], shrank: [] };
    setTop("💧 Watering time", true);
    if (window.Tracker && Tracker.log) Tracker.log("lesson", "start", { item: "Water the garden", words: list.length });
    ask();
  }
  // dir 1 = right on the first try (one box up), 0 = right on the second try
  // (same box, back tomorrow), -1 = missed (one box down, back tomorrow)
  function grow(w, dir) {
    var r = rec(w.w), t = dayNum(), before = box(w.w);
    var b = Math.max(1, Math.min(5, before + dir));
    r.b = b; r.due = t + (dir > 0 ? IV[b] : 1);
    if (dir > 0) r.r = (r.r || 0) + 1; else r.x = (r.x || 0) + 1;
    put(K.words, S.words);
    stat("watered");
    if (dir > 0 && b > before) { R.grew.push(w); sfx.grow(); return w.w + " grew to " + STAGE[b][0] + " " + STAGE[b][1] + "!"; }
    if (dir > 0) return w.w + " is a big strong " + STAGE[b][1] + "!";
    if (dir < 0 && b < before) R.shrank.push(w);
    return w.w + " needs a little more water. We'll practice it again tomorrow.";
  }
  function waterDone() {
    stopAll();
    var trophies = dayDone();
    addPoints(5); save(); hud();
    if (window.Tracker) Tracker.complete("water", R.first, R.total, { item: "Water the garden", grew: R.grew.length });
    var head = R.grew.length ? R.grew.length + (R.grew.length === 1 ? " word grew!" : " words grew!") + " Your garden is blooming!" : "Thanks for watering! Your words will grow next time.";
    view.innerHTML = hazelRow(head) +
      '<div class="card party"><div class="stars-big">💧🌼💧</div>' +
        "<p><b>" + R.first + " of " + R.total + "</b> remembered on the first try</p>" +
        (R.grew.length ? '<h3>🌼 Grew today</h3><div class="seeds">' + R.grew.map(function (w) { return '<span class="seed"><i>' + stageOf(w.w)[0] + "</i>" + esc(w.w) + "</span>"; }).join("") + "</div>" : "") +
        (R.shrank.length ? '<h3>💧 Needs more water</h3><div class="seeds">' + R.shrank.map(function (w) { return '<span class="seed thirsty"><i>' + stageOf(w.w)[0] + "</i>" + esc(w.w) + "</span>"; }).join("") + "</div>" : "") +
        trophies.map(function (x) { return '<div class="new-stk gold"><b>' + esc(x) + "</b></div>"; }).join("") +
      "</div>" +
      '<div class="row nav"><button class="btn go big" id="homeB">🏡 My garden</button></div>';
    sfx.fanfare(); confetti(20 + R.grew.length * 6);
    say(head);
    $("homeB").onclick = home;
  }

  /* ---------------- streak & trophies (after any session) ---------------- */
  var TROPHIES = {
    "flowers-10": ["🌸", "Flower Patch", "Grow 10 words to 🌸 Flower"],
    "flowers-50": ["💐", "Blooming Garden", "Grow 50 words to 🌸 Flower or 🌳 Tree"],
    "planted-all": ["🌳", "Master Gardener", "Plant all " + ALLW.length + " words"]
  };
  function dayDone() {
    var t = dayNum(), d = S.days;
    if (d.last !== t) { d.streak = d.last === t - 1 ? (+d.streak || 0) + 1 : 1; d.last = t; d.best = Math.max(+d.best || 0, d.streak); }
    var got = [], fl = flowers();
    function award(id, ok) { if (ok && S.trophies.indexOf(id) < 0) { S.trophies.push(id); got.push(TROPHIES[id][0] + " " + TROPHIES[id][1] + " trophy!"); } }
    award("flowers-10", fl >= 10); award("flowers-50", fl >= 50); award("planted-all", planted().length === ALLW.length);
    save();
    return got;
  }
  function trophyBox() {
    popup("<h2>🏆 My Trophies</h2>" + Object.keys(TROPHIES).map(function (id) {
      var t = TROPHIES[id], has = S.trophies.indexOf(id) >= 0;
      return '<div class="trophy' + (has ? "" : " off") + '"><span>' + (has ? t[0] : "🔒") + "</span><div><b>" + esc(t[1]) + "</b><small>" + esc(t[2]) + "</small></div></div>";
    }).join("") + '<p class="small">🌸 ' + flowers() + " flowers · 🔥 best streak " + (+S.days.best || 0) + " days</p>" +
      "<h3>🎟️ My Stickers</h3><div class=\"stk-grid\">" + BEDS.map(function (B) {
        var has = S.stickers.indexOf(B.id) >= 0;
        return '<span class="stk' + (has ? "" : " off") + '" title="' + esc(B.sticker.name) + '">' + (has ? B.sticker.emoji : "❔") + "</span>";
      }).join("") + "</div><p class=\"small\">Plant a whole bed to win its sticker.</p>");
  }

  $("backBtn").onclick = function () { home(); };
  $("trophyBtn").onclick = trophyBox;
  $("stkPill").onclick = trophyBox;
  $("muteBtn").onclick = function () { S.mute = !S.mute; localStorage.setItem(K.mute, S.mute ? "1" : "0"); if (S.mute) hush(); hud(); };
  document.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") {
      var n = $("nextQ") || $("nextW");
      if (n && document.activeElement === document.body) { e.preventDefault(); n.click(); }
    }
  });
  // for tests: the question on screen and today's day number
  window.__wg = { q: function () { return R && R.qs && R.qs[R.q]; }, day: dayNum };
  hud();
  home();
})();
