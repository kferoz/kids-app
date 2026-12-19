/* ============================================================
   Dr. Dandy's Life Cycle Lab: screens
   ------------------------------------------------------------
   window.mountLifeLab(container, ctx) → { unmount() }
     ctx.unitId    "unit3"
     ctx.content   window.LIFELAB_UNITS[unitId]
     ctx.name      learner's first name, or ""
     ctx.load() / ctx.save(state)
     ctx.onEvent   ({type: "answer"|"complete"|"badge", …})
     ctx.parentGate(fn)   runs fn once a grown-up is confirmed
     ctx.exitHref  link back to the Hub
   Needs js/logic.js. No network calls.
   ============================================================ */
(function (root) {
  "use strict";

  var DANDY = '<svg viewBox="0 0 120 132" class="lcl-dandy" aria-hidden="true">' + (function () {
    var s = '<path d="M60 92 Q56 112 60 130" stroke="#5c940d" stroke-width="7" fill="none" stroke-linecap="round"/>' +
      '<path d="M58 118 Q36 116 30 102 Q50 100 58 114 Z" fill="#74b816"/><path class="lcl-wave" d="M60 116 Q84 112 90 96 Q68 96 60 112 Z" fill="#82c91e"/><g class="lcl-fluff">';
    for (var i = 0; i < 28; i++) {
      var a = i / 28 * Math.PI * 2, r = i % 2 ? 50 : 44, x = 60 + Math.cos(a) * r, y = 52 + Math.sin(a) * r;
      s += '<path d="M60 52 L' + x.toFixed(1) + " " + y.toFixed(1) + '" stroke="#ffe066" stroke-width="2.4"/><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="5.5" fill="' + (i % 2 ? "#ffd43b" : "#ffec99") + '" stroke="#f0b429" stroke-width="1"/>';
    }
    return s + '</g><circle cx="60" cy="52" r="35" fill="#fff3bf" stroke="#f0b429" stroke-width="2"/>' +
      '<circle cx="46" cy="48" r="10.5" fill="#fff" stroke="#343a40" stroke-width="3"/><circle cx="74" cy="48" r="10.5" fill="#fff" stroke="#343a40" stroke-width="3"/><path d="M56.5 47 Q60 44 63.5 47" stroke="#343a40" stroke-width="3" fill="none"/>' +
      '<circle cx="48" cy="49" r="4.5" fill="#212529"/><circle cx="72" cy="49" r="4.5" fill="#212529"/><circle cx="49.5" cy="47.5" r="1.5" fill="#fff"/><circle cx="73.5" cy="47.5" r="1.5" fill="#fff"/>' +
      '<circle cx="36" cy="62" r="5" fill="#ffa8a8" opacity=".8"/><circle cx="84" cy="62" r="5" fill="#ffa8a8" opacity=".8"/>' +
      '<path class="lcl-mouth" d="M50 65 Q60 77 70 65 Z" fill="#a61e4d"/></svg>';
  })();

  var PRAISE = ["Dandy-tastic! 🌼", "You nailed it! Science high five! ✋", "Blooming brilliant! 🌸", "Your brain is growing like a weed! 🌱", "Seed-sational! 🌰", "That was un-be-leaf-able! 🍃",
    "Wow, future scientist! 🔬", "You rock! And rocks aren't even organisms! 🪨", "Ding ding ding! 🔔", "You make my fluff puff with pride! 💨"];
  var OOPS = ["Good try! Let's think again.", "Ooh, so close. Here's a clue.", "Even scientists try twice!", "Hmm, not that one. You can do it!", "Oopsie-daisy! Try another."];
  var HELLO = ["I'm Dr. Dandy, the fluffiest scientist in the field!", "Dr. Dandy here! Careful, I'm a bit seedy today.", "Welcome to my lab! Please don't sneeze on me.", "Ready to bloom? Let's grow that brain!"];

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function plural(n, w) { return n + " " + w + (n === 1 ? "" : "s"); }

  function mountLifeLab(container, ctx) {
    var L = root.LifeLogic, C = ctx.content, ACTS = L.activities(C), ALL = L.allQuestions(C);
    var S = defaults(), U, R = null, streak = 0, dead = false, timers = [], jokeBag = [], screen = "";
    var gotIt = {}, talkPaid = {};                       // "once per session" points
    var synth = root.speechSynthesis && root.SpeechSynthesisUtterance ? root.speechSynthesis : null;

    function defaults() { return { v: 1, points: 0, badges: [], units: {}, settings: { auto: true, slow: false, penalty: L.RULES.PENALTY, floor: L.RULES.FLOOR } }; }
    function adopt(saved) {
      var d = defaults(), k;
      if (saved && typeof saved === "object") {
        for (k in saved) if (k !== "settings") d[k] = saved[k];
        for (k in saved.settings || {}) d.settings[k] = saved.settings[k];
      }
      S = d; U = L.newUnitState();
      var u = S.units[ctx.unitId] || {};
      for (k in u) U[k] = u[k];
      S.units[ctx.unitId] = U;
    }
    adopt(ctx.load());

    var app = document.createElement("div");
    app.className = "lcl-app";
    app.innerHTML = '<header class="lcl-top"><a class="lcl-icon" href="' + esc(ctx.exitHref) + '" aria-label="Back to the Learning Hub">🏠</a>' +
      '<button class="lcl-icon" data-act="home" aria-label="Back to the lab">⬅</button><h1>Life Cycle Lab</h1>' +
      '<span class="lcl-pill lcl-streak" hidden>🔥 <b></b><span class="lcl-sr"> in a row</span></span><span class="lcl-pill">⭐ <b class="lcl-pts"></b><span class="lcl-sr"> points</span></span></header>' +
      '<main class="lcl-main"></main><div class="lcl-toast" role="status" aria-live="polite"></div>';
    container.appendChild(app);
    var main = app.querySelector("main"), toastEl = app.querySelector(".lcl-toast");
    function q(s) { return app.querySelector(s); }
    function qa(s) { return Array.prototype.slice.call(app.querySelectorAll(s)); }
    function later(ms, fn) { var t = setTimeout(function () { if (!dead) fn(); }, ms); timers.push(t); return t; }
    function emit(e) { try { ctx.onEvent && ctx.onEvent(e); } catch (x) {} }
    function save() { ctx.save(S); }

    /* ---------------- read-aloud ----------------
       speak([{text, el}]) reads the parts in order and highlights el while it
       is read. One utterance at a time: a newer speak() or hush() bumps run,
       so old callbacks stop by themselves. */
    var run = 0, guard = 0;
    function unmark() { qa(".lcl-reading").forEach(function (e) { e.classList.remove("lcl-reading"); }); app.classList.remove("lcl-talking"); }
    function hush() { run++; clearTimeout(guard); try { if (synth) synth.cancel(); } catch (e) {} unmark(); }
    function speak(parts, asked) {
      hush();
      if (!synth) { if (asked) toast("🔇 This device can't read aloud. Ask a grown-up to read it with you!"); return; }
      var my = run, i = 0;
      (function next() {
        clearTimeout(guard);
        if (my !== run || dead) return;
        unmark();
        var p = parts[i++];
        if (!p) return;
        var text = L.speakable(p.text);
        if (!text) return next();
        var u = new root.SpeechSynthesisUtterance(text), moved = false;
        function go() { if (moved) return; moved = true; next(); }
        u.lang = "en-US"; u.pitch = 1.1; u.rate = S.settings.slow ? .7 : .95;
        u.onend = u.onerror = go;
        if (p.el) p.el.classList.add("lcl-reading");
        app.classList.add("lcl-talking");
        try { synth.speak(u); } catch (e) { return go(); }
        guard = setTimeout(go, 4000 + text.length * (S.settings.slow ? 170 : 120));   // some voices never fire onend
      })();
    }
    function auto(parts) { if (S.settings.auto) speak(parts); }

    /* ---------------- points, badges, saving ---------------- */
    function toast(h) { toastEl.innerHTML = h; toastEl.classList.add("lcl-show"); clearTimeout(toast.t); toast.t = later(2800, function () { toastEl.classList.remove("lcl-show"); }); }
    function hud() {
      q(".lcl-pts").textContent = S.points;
      var st = q(".lcl-streak"); st.hidden = streak < 2; st.querySelector("b").textContent = streak;
      q('[data-act="home"]').hidden = screen === "home";
    }
    function gain(n) { S.points = L.add(S.points, n, { FLOOR: S.settings.floor }); save(); hud(); }
    // a wrong tap: costs points and ends the streak. Returns what to show.
    function miss() {
      var before = S.points;
      streak = 0; gain(-S.settings.penalty);
      var lost = before - S.points;
      return lost ? "−" + plural(lost, "point") : "";
    }
    function badges() {
      L.newBadges(S.badges, U, C).forEach(function (id, i) {
        S.badges.push(id);
        var b = L.BADGES.filter(function (x) { return x.id === id; })[0];
        emit({ type: "badge", id: id });
        later(300 + i * 2900, function () { toast(b.e + " New badge: <b>" + esc(b.name) + "</b>"); });
      });
      save();
    }
    function finished(act, score, total) {
      L.finish(U, act, score, total);
      emit({ type: "complete", act: act, name: actOf(act).name, score: score, total: total });
      badges();
    }
    function actOf(id) { return ACTS.filter(function (a) { return a.id === id; })[0]; }

    /* ---------------- shared bits ---------------- */
    function show(name, html) {
      hush(); screen = name; main.className = "lcl-main lcl-s-" + name; main.innerHTML = html; hud();
      root.scrollTo(0, 0);
      var h = q(".lcl-main h2"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
    }
    function bubble(html, mood) {
      return '<div class="lcl-mrow' + (mood ? " lcl-" + mood : "") + '">' + DANDY + '<div class="lcl-bubble"><p class="lcl-say">' + html + "</p></div></div>";
    }
    function btn(act, label, cls, extra) { return '<button class="lcl-btn ' + (cls || "") + '" data-act="' + act + '"' + (extra || "") + ">" + label + "</button>"; }
    function hear(act, label, extra) { return '<button class="lcl-hear" data-act="' + act + '"' + (extra || "") + ">🔊 " + label + "</button>"; }
    function speakerBtn(i, what) { return '<button class="lcl-spk" data-act="hearopt" data-i="' + i + '" aria-label="Hear ' + esc(what) + '">🔊</button>'; }
    function feedback(cls, html) {
      var f = q(".lcl-fb"); if (!f) return;
      f.className = "lcl-fb lcl-" + cls; f.innerHTML = html;
      later(60, function () { if (f.isConnected) f.scrollIntoView({ block: "nearest" }); });
    }
    var FB = '<div class="lcl-fb" aria-live="polite"></div>';
    function nextBtn(act, label) {
      var n = q(".lcl-next"); if (!n) return;
      n.innerHTML = btn(act, label, "lcl-big");
      n.firstChild.focus({ preventScroll: true });
      later(60, function () { if (n.isConnected) n.scrollIntoView({ block: "nearest" }); });
    }
    function voiceBar(withAll) {
      return '<div class="lcl-voice' + (withAll ? " lcl-v3" : "") + '" role="group" aria-label="Read aloud">' + (withAll ? hear("hearq", "Question") + hear("heara", "Answers") + hear("hearall", "All") : "") +
        '<button class="lcl-hear" data-act="stop">⏹ Stop</button>' +
        '<button class="lcl-hear" data-act="auto" aria-pressed="' + S.settings.auto + '">' + autoLabel() + "</button>" +
        '<button class="lcl-hear" data-act="slow" aria-pressed="' + S.settings.slow + '">' + slowLabel() + "</button></div>";
    }
    function autoLabel() { return "📖 Auto: " + (S.settings.auto ? "On" : "Off"); }
    function slowLabel() { return S.settings.slow ? "🐢 Slow" : "🐇 Normal"; }

    /* ---------------- home ---------------- */
    function home() {
      R = null;
      var hi = (ctx.name ? "Hi, " + ctx.name + "! " : "Hi! ") + pick(HELLO);
      var h = '<section class="lcl-card lcl-hero">' + bubble(esc(hi)) + '<p class="lcl-unit">' + esc(C.unit) + "</p>" + btn("joke", "😂 Tell me a joke", "lcl-soft") + "</section>";
      ["Study", "Quiz", "Play", "Explain"].forEach(function (g) {
        h += '<section class="lcl-group"><h2>' + g + '</h2><div class="lcl-tiles">';
        ACTS.filter(function (a) { return a.group === g; }).forEach(function (a) {
          var d = U.acts[a.id];
          h += '<button class="lcl-tile lcl-g-' + g.toLowerCase() + '" data-act="open" data-id="' + a.id + '"><span class="lcl-te" aria-hidden="true">' + a.e + "</span><b>" + esc(a.name) + "</b><small>" +
            (d ? "✅ " + (g === "Quiz" ? "Best: " + d.best + " of " + d.total : "Done!") : esc(a.tip)) + "</small></button>";
        });
        h += "</div></section>";
      });
      h += '<section class="lcl-card"><h2>🏅 Badges</h2><div class="lcl-badges">' + L.BADGES.map(function (b) {
        var got = S.badges.indexOf(b.id) >= 0;
        return '<div class="lcl-badge' + (got ? " lcl-got" : "") + '"><span aria-hidden="true">' + (got ? b.e : "🔒") + "</span><b>" + esc(b.name) + "</b><small>" + (got ? "Earned!" : esc(b.how)) + (b.dollar ? " 💵" : "") + "</small></div>";
      }).join("") + "</div></section>" + btn("parent", "👪 Parent corner", "lcl-soft lcl-mid");
      show("home", h);
    }
    function open(id) {
      if (id === "learn") { R = { act: id, i: 0 }; card(); }
      else if (id === "match") match();
      else if (id === "cycles") { R = { act: id, li: 0, miss: 0 }; cycle(); }
      else if (id.indexOf("sort-") === 0) sorter(id);
      else if (id === "argue") { R = { act: id, ai: 0, si: 0, picks: [], first: 0, total: 0 }; argue(); }
      else if (id === "talk") { R = { act: id, i: 0 }; while (U.talk.indexOf(R.i) >= 0) R.i++; if (R.i >= C.talk.length) R.i = 0; talk(); }
      else startQuiz(id, L.round(C, id));
    }

    /* ---------------- study cards ---------------- */
    function card() {
      var c = C.cards[R.i], n = C.cards.length, got = U.cards.indexOf(R.i) >= 0;
      show("learn", '<section class="lcl-card lcl-study"><p class="lcl-count">Card ' + (R.i + 1) + " of " + n + '</p><div class="lcl-bige" aria-hidden="true">' + c[0] + "</div><h2>" + esc(c[1]) +
        '</h2><p class="lcl-body">' + esc(c[2]) + '</p><p class="lcl-tip">🌼 ' + esc(c[3]) + '</p><div class="lcl-voice">' + hear("hearcard", "Read it to me") + '<button class="lcl-hear" data-act="stop">⏹ Stop</button></div>' +
        '<button class="lcl-btn lcl-gotbtn" data-act="got">' + (got ? "✅ Got it!" : "👍 Got it") + '</button><div class="lcl-nav">' + btn("cprev", "⬅ Back", "lcl-soft", R.i ? "" : " disabled") +
        btn(R.i === n - 1 ? "cdone" : "cnext", R.i === n - 1 ? "Finish 🎉" : "Next ➜") + "</div></section>");
      auto(cardParts());
    }
    function cardParts() { var c = C.cards[R.i]; return [{ text: c[1] + ".", el: q(".lcl-study h2") }, { text: c[2], el: q(".lcl-body") }, { text: c[3], el: q(".lcl-tip") }]; }
    function gotCard() {
      if (U.cards.indexOf(R.i) < 0) U.cards.push(R.i);
      if (!gotIt[R.i]) { gotIt[R.i] = 1; gain(L.RULES.CARD); toast("+" + L.RULES.CARD + " ⭐ " + pick(PRAISE)); }
      q(".lcl-gotbtn").textContent = "✅ Got it!";
      badges();
    }

    /* ---------------- quiz engine ---------------- */
    function startQuiz(act, items, retry) { R = { act: act, items: items, i: 0, first: 0, earned: 0, missed: [], retry: !!retry }; question(); }
    function question() {
      R.a = L.ask(R.items[R.i]);
      var a = R.a, n = R.items.length;
      show("quiz", '<section class="lcl-card lcl-q"><p class="lcl-count">' + esc((R.retry ? "Try again: " : "") + actOf(R.act).name) + " · " + (R.i + 1) + " of " + n + "</p>" + progress(R.i, n) +
        '<h2 class="lcl-qt">' + esc(a.text).replace(/____/g, '<span class="lcl-blank">____</span>') + "</h2>" + (a.need > 1 ? '<p class="lcl-two">✌️ Pick TWO answers</p>' : "") + visual(a) + voiceBar(true) +
        options(a) + FB + '<div class="lcl-next"></div></section>');
      auto([{ text: a.text, el: q(".lcl-qt") }]);
    }
    function progress(i, n) { return '<div class="lcl-prog" aria-hidden="true"><i style="width:' + Math.round(100 * i / n) + '%"></i></div>'; }
    function options(a) {
      return '<div class="lcl-opts">' + a.opts.map(function (o, i) {
        var l = String.fromCharCode(65 + i);
        return '<div class="lcl-optrow"><button class="lcl-opt" data-act="opt" data-i="' + i + '"><b class="lcl-let">' + l + "</b><span>" + esc(o.t) + '</span><i class="lcl-mark"></i></button>' + speakerBtn(i, "answer " + l) + "</div>";
      }).join("") + "</div>";
    }
    function visual(a) {
      var v = L.VISUALS[a.vis]; if (!v) return "";
      var max = Math.max.apply(null, v.rows.map(function (r) { return r[3]; }));
      return '<table class="lcl-table"><caption>' + esc(v.title) + "</caption><thead><tr>" + v.head.map(function (h) { return '<th scope="col">' + esc(h) + "</th>"; }).join("") + "</tr></thead><tbody>" +
        v.rows.map(function (r) { return '<tr><th scope="row"><span aria-hidden="true">' + r[0] + "</span> " + esc(r[1]) + "</th><td><b>" + esc(r[2]) + '</b><i class="lcl-tbar" aria-hidden="true" style="width:' + Math.max(2, Math.round(100 * r[3] / max)) + '%"></i></td></tr>'; }).join("") + "</tbody></table>";
    }
    function optParts(a) {
      var b = qa(".lcl-opt");
      return a.opts.map(function (o, i) { return { text: String.fromCharCode(65 + i) + ". " + o.t, el: b[i] }; });
    }
    function qParts(a) { return [{ text: a.text, el: q(".lcl-qt") }].concat(a.say ? [{ text: a.say, el: q(".lcl-table") }] : []); }
    // one tap on an answer, in a quiz or the argument builder. Returns the result word.
    function tapOpt(i) {
      var a = R.a, r = L.tap(a, i), b = qa(".lcl-opt")[i];
      if (!r) return r;
      b.disabled = true;
      if (r === "wrong") {
        b.classList.add("lcl-bad"); b.querySelector(".lcl-mark").textContent = "✗ Not this";
        var lost = miss(), line = pick(OOPS);
        feedback("no", "<b>" + esc(line) + "</b> 💡 " + esc(a.hint) + (lost ? ' <span class="lcl-lost">' + lost + "</span>" : ""));
        auto([{ text: line + " " + a.hint, el: q(".lcl-fb") }]);
      } else {
        b.classList.add("lcl-good"); b.querySelector(".lcl-mark").textContent = "✓ Yes!";
        if (r === "more") { feedback("yes", "<b>Yes! That's one.</b> Find one more."); auto([{ text: "Yes! That's one. Find one more." }]); }
        else {
          qa(".lcl-opt").forEach(function (x) { x.disabled = true; });
          var s = L.right(a.wrong, streak, L.RULES), cheer = pick(PRAISE);
          streak = s.streak; if (streak > U.best) U.best = streak;
          gain(s.points + s.bonus); a.earned = s.points + s.bonus;
          feedback("yes", "<b>" + esc(cheer) + "</b> +" + s.points + " ⭐" + (s.bonus ? ' <span class="lcl-bonus">🔥 +' + s.bonus + " streak bonus!</span>" : ""));
          auto([{ text: cheer }]);
        }
      }
      return r;
    }
    function answerQuiz(i) {
      var item = R.items[R.i], r = tapOpt(i);
      if (r === "wrong") { U.missed[item.id] = (U.missed[item.id] || 0) + (R.a.wrong === 1 ? 1 : 0); save(); }
      if (r !== "done") return;
      var first = !R.a.wrong;
      R.earned += R.a.earned;
      if (first) { R.first++; delete U.missed[item.id]; } else R.missed.push(item);
      emit({ type: "answer", ok: first, skill: actOf({ main: "quiz" }[item.set] || item.set).name });
      badges();
      nextBtn("qnext", R.i + 1 < R.items.length ? "Next ➜" : "See how I did 🎉");
    }
    function quizNext() {
      R.i++;
      if (R.i >= R.items.length) return quizEnd();
      if (R.i % L.RULES.JOKE_EVERY === 0) return joke("qgo");
      question();
    }
    function quizEnd() {
      var n = R.items.length, title = L.roundTitle(R.first, n), word = title === "Life Cycle CHAMPION" ? "You really know your science!" : title === "Super Scientist" ? "Your roots are strong!" : "Every try helps your brain grow!";
      show("end", '<section class="lcl-card lcl-center">' + bubble("<b>" + esc(title) + "!</b> " + esc(word), "cheer") + '<h2>🎉 ' + R.first + " of " + n + ' on the first try</h2><p class="lcl-body">You earned <b>' + R.earned + " ⭐</b> this round. You have <b>" + S.points + "</b> in all.</p>" +
        (R.missed.length ? '<p>Want another go at the tricky ' + (R.missed.length === 1 ? "one" : "ones") + "?</p>" + btn("retry", "🔁 Try " + plural(R.missed.length, "question") + " again", "lcl-big") : "") +
        '<div class="lcl-nav">' + btn("again", "Play again", "lcl-soft") + btn("home", "Back to the lab", R.missed.length ? "lcl-soft" : "") + "</div></section>");
      if (!R.retry) finished(R.act, R.first, n);      // retry rounds never change the best score
      auto([{ text: title + "! " + word }]);
    }

    /* ---------------- jokes ---------------- */
    function joke(then) {
      if (!jokeBag.length) jokeBag = L.shuffle(C.jokes);
      var j = jokeBag.pop();
      if (R) R.joke = j; else R = { joke: j };
      R.then = then;
      show("joke", '<section class="lcl-card lcl-center"><h2>' + (then === "qgo" ? "😂 Joke break!" : "😂 Joke time!") + "</h2>" + bubble('<span class="lcl-setup">' + esc(j[0]) + "</span>") +
        hear("hearsetup", "Hear the joke") + '<div class="lcl-punch" aria-live="polite">' + btn("punch", "Tell me! 🥁", "lcl-big") + '</div><div class="lcl-next"></div></section>');
      auto([{ text: j[0], el: q(".lcl-setup") }]);
    }
    function punch() {
      q(".lcl-punch").innerHTML = '<p class="lcl-punchline">' + esc(R.joke[1]) + "</p>" + hear("hearpunch", "Hear it again");
      q(".lcl-mrow").classList.add("lcl-cheer");
      U.jokes++; badges();
      auto([{ text: R.joke[1], el: q(".lcl-punchline") }]);
      if (R.then === "qgo") nextBtn("qgo", "Back to the questions ➜");
      else { nextBtn("joke", "Another one! 😂"); q(".lcl-next").insertAdjacentHTML("beforeend", " " + btn("home", "Back to the lab", "lcl-soft")); }
    }

    /* ---------------- word match ---------------- */
    function match() {
      var pairs = L.shuffle(C.vocab).slice(0, L.RULES.MATCH_PAIRS);
      R = { act: "match", pairs: pairs, left: pairs.length, miss: 0, w: null, m: null };
      function col(kind, order) {
        return '<div class="lcl-col" role="group" aria-label="' + (kind === "w" ? "Words" : "Meanings") + '">' + order.map(function (i) {
          var t = pairs[i][kind === "w" ? 0 : 1];
          return '<button class="lcl-mt" data-act="pair" data-k="' + kind + '" data-i="' + i + '" aria-pressed="false">' + esc(t) + "</button>";
        }).join("") + "</div>";
      }
      var idx = pairs.map(function (_, i) { return i; });
      show("match", '<section class="lcl-card"><h2>🧩 Word Match</h2><p>Tap a word. Then tap what it means.</p><div class="lcl-voice">' + hear("hearsel", "Hear my pick") + '</div><div class="lcl-match">' + col("w", L.shuffle(idx)) + col("m", L.shuffle(idx)) + "</div>" + FB + '<div class="lcl-next"></div></section>');
    }
    function pairTap(b) {
      var k = b.dataset.k;
      if (b.classList.contains("lcl-matched")) return;
      if (R[k]) { R[k].classList.remove("lcl-sel"); R[k].setAttribute("aria-pressed", "false"); }
      R[k] = b; b.classList.add("lcl-sel"); b.setAttribute("aria-pressed", "true"); R.last = b;
      if (!R.w || !R.m) { auto([{ text: b.textContent }]); return; }
      var w = R.w, m = R.m, ok = w.dataset.i === m.dataset.i;
      R.w = R.m = null;
      [w, m].forEach(function (x) { x.classList.remove("lcl-sel"); x.setAttribute("aria-pressed", "false"); });
      if (ok) {
        [w, m].forEach(function (x) { x.classList.add("lcl-matched"); x.disabled = true; x.insertAdjacentHTML("beforeend", ' <span class="lcl-tick">✓</span>'); });
        gain(L.RULES.MATCH); R.left--;
        var cheer = pick(PRAISE);
        feedback("yes", "<b>" + esc(cheer) + "</b> +" + L.RULES.MATCH + " ⭐");
        auto([{ text: cheer }]);
        if (!R.left) { feedback("yes", "<b>All matched! You speak fluent science! 🎉</b>"); finished("match", R.pairs.length, R.pairs.length); nextBtn("again", "New words 🔁"); }
      } else {
        R.miss++;
        var lost = miss();
        feedback("no", "<b>Those two don't go together.</b> Try another pair!" + (lost ? ' <span class="lcl-lost">' + lost + "</span>" : ""));
        auto([{ text: "Those two don't go together. Try another pair!" }]);
      }
    }

    /* ---------------- life cycle builder ---------------- */
    function cycle() {
      var lc = C.lifecycles[R.li];
      R.at = 0; R.order = L.scramble(lc.stages.map(function (_, i) { return i; }));
      show("cycle", '<section class="lcl-card"><p class="lcl-count">Life cycle ' + (R.li + 1) + " of " + C.lifecycles.length + "</p><h2>" + lc.emoji + " " + esc(lc.name) + ' life cycle</h2><p>Tap the stages in order. What comes first?</p><ol class="lcl-slots">' +
        lc.stages.map(function (_, i) { return '<li class="lcl-slot"><b>' + (i + 1) + "</b><span>?</span></li>"; }).join("") + '</ol><div class="lcl-stages">' +
        R.order.map(function (i) { return '<button class="lcl-stage" data-act="stage" data-i="' + i + '"><span aria-hidden="true">' + lc.stages[i][0] + "</span> " + esc(lc.stages[i][1]) + "</button>"; }).join("") +
        "</div>" + FB + '<div class="lcl-next"></div></section>');
      auto([{ text: "Build the life cycle of a " + lc.name + ". What comes first?" }]);
    }
    function stageTap(b) {
      var lc = C.lifecycles[R.li], i = +b.dataset.i, s = lc.stages[i];
      if (i !== R.at) {
        R.miss++;
        var lost = miss(), line = R.at ? "What comes right after " + lc.stages[R.at - 1][1].replace(/ \(.*/, "").toLowerCase() + "?" : "How does life begin?";
        feedback("no", "<b>Not yet!</b> " + esc(line) + (lost ? ' <span class="lcl-lost">' + lost + "</span>" : ""));
        auto([{ text: "Not yet! " + line }]);
        return;
      }
      b.disabled = true; b.classList.add("lcl-used");
      var slot = qa(".lcl-slot")[R.at]; slot.classList.add("lcl-full"); slot.querySelector("span").innerHTML = '<i aria-hidden="true">' + s[0] + "</i> " + esc(s[1]);
      R.at++; gain(L.RULES.STAGE);
      if (R.at < lc.stages.length) { feedback("yes", "<b>" + esc(s[1]) + "!</b> +" + L.RULES.STAGE + " ⭐ What's next?"); auto([{ text: s[1] }]); return; }
      gain(L.RULES.CYCLE);
      feedback("yes", "<b>You built it!</b> +" + (L.RULES.STAGE + L.RULES.CYCLE) + ' ⭐<br>🔁 Reproduction makes new life, so the cycle starts again. That is why it is a <b>pattern</b>!');
      auto([{ text: "You built it! Reproduction makes new life, so the cycle starts again. That is why it is a pattern!" }]);
      if (R.li + 1 < C.lifecycles.length) nextBtn("cyclenext", C.lifecycles[R.li + 1].emoji + " Next: " + esc(C.lifecycles[R.li + 1].name) + " ➜");
      else { finished("cycles", C.lifecycles.length, C.lifecycles.length); nextBtn("home", "Back to the lab 🎉"); }
    }

    /* ---------------- sorters ---------------- */
    function sorter(id) {
      var s = C.sorters[id.slice(5)];
      R = { act: id, s: s, items: L.shuffle(s.items), i: 0, wrong: 0, first: 0 };
      sortItem();
    }
    function sortItem() {
      var it = R.items[R.i]; R.wrong = 0;
      show("sort", '<section class="lcl-card lcl-center"><p class="lcl-count">' + (R.i + 1) + " of " + R.items.length + "</p>" + progress(R.i, R.items.length) + "<h2>" + esc(R.s.title) + '</h2><p class="lcl-item">' + esc(it[0]) + "</p>" + hear("hearitem", "Hear it") +
        '<div class="lcl-bins">' + R.s.bins.map(function (b, i) { return '<button class="lcl-bin" data-act="bin" data-i="' + i + '">' + esc(b) + "</button>"; }).join("") + "</div>" + FB + '<div class="lcl-next"></div></section>');
      auto([{ text: it[0], el: q(".lcl-item") }]);
    }
    function binTap(b) {
      var it = R.items[R.i];
      if (+b.dataset.i !== it[1]) {
        R.wrong++; b.disabled = true; b.classList.add("lcl-bad"); b.insertAdjacentHTML("beforeend", " <span>✗</span>");
        var lost = miss(), line = pick(OOPS).replace(/ Here's a clue\./, " Think again.");
        feedback("no", "<b>" + esc(line) + "</b>" + (lost ? ' <span class="lcl-lost">' + lost + "</span>" : "")); auto([{ text: line }]);
        return;
      }
      var pts = R.wrong ? L.RULES.SORT_RETRY : L.RULES.SORT_FIRST, cheer = pick(PRAISE);
      if (!R.wrong) R.first++;
      gain(pts); qa(".lcl-bin").forEach(function (x) { x.disabled = true; });
      b.classList.add("lcl-good"); b.insertAdjacentHTML("beforeend", " <span>✓</span>");
      emit({ type: "answer", ok: !R.wrong, skill: R.s.title });
      feedback("yes", "<b>" + esc(cheer) + "</b> +" + pts + " ⭐"); auto([{ text: cheer }]);
      if (R.i + 1 < R.items.length) nextBtn("sortnext", "Next ➜");
      else {
        feedback("yes", "<b>All sorted! " + R.first + " of " + R.items.length + " first try. 🎉</b>");
        finished(R.act, R.first, R.items.length); nextBtn("home", "Back to the lab 🎉");
      }
    }

    /* ---------------- argument builder ---------------- */
    function argue() {
      var ar = C.arguments[R.ai], st = ar.steps[R.si];
      R.a = L.ask({ id: "", set: "argue", src: st });
      show("argue", '<section class="lcl-card lcl-q"><p class="lcl-count">Argument ' + (R.ai + 1) + " of " + C.arguments.length + ": " + esc(ar.title) + '</p><ol class="lcl-steps">' +
        ar.steps.map(function (s, i) {
          return '<li class="' + (i < R.si ? "lcl-full" : i === R.si ? "lcl-cur" : "") + '"><b>' + esc(s.label) + "</b>" + (i < R.si ? "<span>" + esc(R.picks[i]) + "</span>" : "") + "</li>";
        }).join("") + '</ol><h2 class="lcl-qt">' + esc(R.a.text) + "</h2>" + voiceBar(true) + options(R.a) + FB + '<div class="lcl-next"></div></section>');
      auto([{ text: R.a.text, el: q(".lcl-qt") }]);
    }
    function answerArgue(i) {
      if (tapOpt(i) !== "done") return;
      var ar = C.arguments[R.ai];
      R.picks[R.si] = ar.steps[R.si].good[0];
      R.total++; if (!R.a.wrong) R.first++;
      emit({ type: "answer", ok: !R.a.wrong, skill: "Claim, evidence, reasoning" });
      badges();
      if (R.si + 1 < ar.steps.length) return nextBtn("argnext", "Next: " + esc(ar.steps[R.si + 1].label) + " ➜");
      if (R.ai + 1 < C.arguments.length) return nextBtn("argnext", "Next argument ➜");
      finished("argue", R.first, R.total); nextBtn("home", "Back to the lab 🎉");
    }
    function argueNext() {
      if (++R.si >= C.arguments[R.ai].steps.length) { R.si = 0; R.ai++; R.picks = []; }
      argue();
    }

    /* ---------------- explain out loud ---------------- */
    function talk() {
      var t = C.talk[R.i];
      show("talk", '<section class="lcl-card"><p class="lcl-count">Question ' + (R.i + 1) + " of " + C.talk.length + '</p><h2 class="lcl-qt">' + esc(t.q) + '</h2><p>🗣️ Say your answer out loud to a grown-up. Use science words!</p><div class="lcl-voice">' + hear("heartalk", "Hear question") +
        '<button class="lcl-hear" data-act="stop">⏹ Stop</button></div><div class="lcl-reveal">' + btn("said", "I said my answer! 🎤", "lcl-big") + "</div>" + FB + '<div class="lcl-next"></div></section>');
      auto([{ text: t.q, el: q(".lcl-qt") }]);
    }
    function said() {
      var t = C.talk[R.i];
      hush();
      q(".lcl-reveal").innerHTML = '<fieldset class="lcl-ideas"><legend>👪 Grown-up: tick each idea you heard</legend>' + t.ideas.map(function (x, i) {
        return '<label><input type="checkbox" data-i="' + i + '"> <span>' + esc(x) + "</span></label>";
      }).join("") + '</fieldset><div class="lcl-sample"><b>One good answer:</b> <span class="lcl-samplet">' + esc(t.sample) + "</span><br>" + hear("hearsample", "Hear it") + "</div>" + btn("talkdone", "Done ✔", "lcl-big");
      q(".lcl-ideas input").focus();
    }
    function talkDone() {
      var n = qa(".lcl-ideas input:checked").length, pts = L.RULES.TRY + n * L.RULES.IDEA, paid = talkPaid[R.i];
      qa(".lcl-ideas input").forEach(function (x) { x.disabled = true; });
      q('[data-act="talkdone"]').remove();
      if (!paid) { talkPaid[R.i] = 1; gain(pts); }          // once per question per visit, like the study cards
      if (U.talk.indexOf(R.i) < 0) U.talk.push(R.i);
      feedback("yes", "<b>" + (n ? "You explained " + plural(n, "big idea") + "!" : "Great try! Talking about science makes it stick.") + "</b>" + (paid ? "" : " +" + pts + " ⭐"));
      if (U.talk.length >= C.talk.length && R.i === C.talk.length - 1) finished("talk", C.talk.length, C.talk.length); else badges();
      nextBtn(R.i + 1 < C.talk.length ? "talknext" : "home", R.i + 1 < C.talk.length ? "Next question ➜" : "Back to the lab 🎉");
    }

    /* ---------------- parent corner ---------------- */
    var armed = false;
    function parent() {
      armed = false;
      var miss = ALL.filter(function (x) { return U.missed[x.id]; }).sort(function (a, b) { return U.missed[b.id] - U.missed[a.id]; });
      show("parent", '<section class="lcl-card"><h2>👪 Parent corner</h2><h3>Trouble spots</h3>' + (miss.length ? "<p>Missed and not yet answered right on the first try:</p><ul class=\"lcl-trouble\">" + miss.map(function (x) {
        return "<li><b>" + esc(x.src.q) + "</b><br>Answer: " + esc(x.src.good.join(" + ")) + " <small>(missed " + plural(U.missed[x.id], "time") + ")</small></li>";
      }).join("") + "</ul>" : "<p>Nothing here right now.</p>") +
        '<h3>Points for a wrong answer</h3><div class="lcl-seg" role="group" aria-label="Points lost for a wrong answer">' + [0, 1, 2, 3].map(function (n) {
          return '<button data-act="pen" data-n="' + n + '" aria-pressed="' + (S.settings.penalty === n) + '">' + (n ? "−" + n : "None") + "</button>"; }).join("") + "</div>" +
        '<label class="lcl-check"><input type="checkbox" data-set="floor"' + (S.settings.floor ? " checked" : "") + '> <span>Never let the score go below zero</span></label><h3>Start over</h3><p>Clears points, badges and trouble spots in this lab for this child.</p>' +
        btn("reset", "Reset this lab", "lcl-soft") + "</section>");
    }

    /* ---------------- events ---------------- */
    var DO = {
      home: home, open: function (b) { open(b.dataset.id); }, joke: function () { R = null; joke("home"); }, punch: punch,
      stop: hush,
      auto: function (b) { S.settings.auto = !S.settings.auto; b.textContent = autoLabel(); b.setAttribute("aria-pressed", S.settings.auto); save(); if (!S.settings.auto) hush(); },
      slow: function (b) { S.settings.slow = !S.settings.slow; b.textContent = slowLabel(); b.setAttribute("aria-pressed", S.settings.slow); save(); },
      hearq: function () { speak(qParts(R.a), true); }, heara: function () { speak(optParts(R.a), true); }, hearall: function () { speak(qParts(R.a).concat(optParts(R.a)), true); },
      hearopt: function (b) { speak([optParts(R.a)[+b.dataset.i]], true); },
      hearcard: function () { speak(cardParts(), true); }, hearitem: function () { speak([{ text: R.items[R.i][0], el: q(".lcl-item") }], true); },
      hearsel: function () { if (R.last) speak([{ text: R.last.textContent.replace("✓", ""), el: R.last }], true); else toast("Tap a word first!"); },
      hearsetup: function () { speak([{ text: R.joke[0], el: q(".lcl-setup") }], true); }, hearpunch: function () { speak([{ text: R.joke[1], el: q(".lcl-punchline") }], true); },
      heartalk: function () { speak([{ text: C.talk[R.i].q, el: q(".lcl-qt") }], true); }, hearsample: function () { speak([{ text: C.talk[R.i].sample, el: q(".lcl-samplet") }], true); },
      got: gotCard, cprev: function () { R.i--; card(); }, cnext: function () { R.i++; card(); }, cdone: function () { finished("learn", C.cards.length, C.cards.length); home(); },
      opt: function (b) { (R.act === "argue" ? answerArgue : answerQuiz)(+b.dataset.i); },
      qnext: quizNext, qgo: question, retry: function () { startQuiz(R.act, L.shuffle(R.missed), true); }, again: function () { open(R.act); },
      pair: pairTap, stage: stageTap, cyclenext: function () { R.li++; cycle(); }, bin: binTap, sortnext: function () { R.i++; sortItem(); },
      argnext: argueNext, said: said, talkdone: talkDone, talknext: function () { R.i++; talk(); },
      parent: function () { ctx.parentGate(parent); },
      pen: function (b) { S.settings.penalty = +b.dataset.n; save(); qa('[data-act="pen"]').forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); },
      reset: function (b) {
        if (!armed) { armed = true; b.textContent = "⚠️ Tap again to really reset"; return; }
        var keep = S.settings; adopt(null); S.settings = keep; streak = 0; gotIt = {}; talkPaid = {}; save(); home(); toast("The lab is fresh and clean! 🧹");
      }
    };
    function onClick(e) { var b = e.target.closest("[data-act]"); if (b && app.contains(b) && !b.disabled) DO[b.dataset.act](b); }
    function onChange(e) { if (e.target.dataset.set) { S.settings[e.target.dataset.set] = e.target.checked; save(); } }
    app.addEventListener("click", onClick);
    app.addEventListener("change", onChange);
    root.addEventListener("pagehide", hush);

    home();
    return { unmount: function () { hush(); dead = true; timers.forEach(clearTimeout); root.removeEventListener("pagehide", hush); app.remove(); } };
  }
  root.mountLifeLab = mountLifeLab;
})(window);
