/* ============================================================
   Gigglebeak Bar Model Quest: UI module
   ------------------------------------------------------------
   window.mountBarModelQuest(container, opts) → { unmount() }
     opts.profile  { id, displayName }      name default
     opts.storage  { load(key), save(key, value) } (Promises)
                   default: localStorage under "gigglebeak_v1"
     opts.onEvent  (e) problem_completed | badge_earned | session_completed
     opts.onExit   () the 🏠 exit button (always in the top bar)
     opts.exitHref optional: render the exit as a real <a href> link, so a
                   host overlay that looks for a Hub link (js/kidbar.js) sees it
   Everything lives inside container (.gb-app). Globals touched:
   speechSynthesis and one AudioContext. unmount() cancels speech,
   closes audio, clears timers and removes listeners.

   Needs js/logic.js (window.GBLogic) and js/data.js (window.GB_DATA).
   ============================================================ */
(function (root) {
  "use strict";
  var KEY = "gigglebeak_v1";

  function defaults() {
    return { v: 1, name: "", welcomed: false, points: 0, solved: 0, streak: 0, bestStreak: 0, jokes: 0,
      mastery: {}, badges: [], ws: {}, seen: {},
      settings: { voice: true, fx: true, silly: false, voiceName: "", rate: 1 } };
  }
  function localStore() {
    return {
      load: function (k) { try { return Promise.resolve(JSON.parse(localStorage.getItem(k))); } catch (e) { return Promise.resolve(null); } },
      save: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} return Promise.resolve(); }
    };
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  // spoken-text cleanup: symbols to words, no emoji or stars
  function speakable(t) {
    return String(t).replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}]/gu, "").replace(/★|☆|⭐/g, "")
      .replace(/÷/g, " divided by ").replace(/×/g, " times ").replace(/\s=\s\?/g, " equals what").replace(/\s=\s/g, " equals ")
      .replace(/\s\+\s/g, " plus ").replace(/\s[−-]\s/g, " minus ").replace(/…/g, ".").replace(/\s+/g, " ").trim();
  }
  var MOODS = { tutor: [1.15, 0.95], cheer: [1.45, 1.08], oops: [0.95, 0.88], joke: [1.35, 1.0], punch: [1.6, 1.05] };

  var MASCOT = '<svg viewBox="0 0 120 120" class="gb-bird" aria-hidden="true">' +
    '<path d="M52 20 Q50 6 60 12 Q64 2 70 14 Q78 8 74 22 Z" fill="#f76707"/>' +
    '<ellipse cx="60" cy="68" rx="42" ry="40" fill="#ffd43b"/>' +
    '<ellipse cx="60" cy="82" rx="26" ry="22" fill="#fff3bf"/>' +
    '<ellipse class="gb-wing" cx="22" cy="74" rx="11" ry="20" fill="#fab005" transform="rotate(20 22 74)"/>' +
    '<ellipse class="gb-wing gb-wing-r" cx="98" cy="74" rx="11" ry="20" fill="#fab005" transform="rotate(-20 98 74)"/>' +
    '<circle cx="45" cy="52" r="11" fill="#fff"/><circle cx="75" cy="52" r="11" fill="#fff"/>' +
    '<circle class="gb-eye" cx="47" cy="54" r="5.5" fill="#212529"/><circle class="gb-eye" cx="73" cy="54" r="5.5" fill="#212529"/>' +
    '<circle cx="49" cy="52" r="1.8" fill="#fff"/><circle cx="75" cy="52" r="1.8" fill="#fff"/>' +
    '<circle cx="34" cy="68" r="6" fill="#ffa8a8" opacity=".7"/><circle cx="86" cy="68" r="6" fill="#ffa8a8" opacity=".7"/>' +
    '<path class="gb-beak-bot" d="M50 70 L70 70 L60 84 Z" fill="#e8590c"/>' +
    '<path class="gb-beak-top" d="M46 64 Q60 56 74 64 L60 74 Z" fill="#ff922b"/>' +
    '<path d="M48 106 l-6 8 M52 106 l0 9 M68 106 l0 9 M72 106 l6 8" stroke="#f76707" stroke-width="4" stroke-linecap="round"/>' +
    '</svg>';

  function mountBarModelQuest(container, opts) {
    opts = opts || {};
    var L = root.GBLogic, D = root.GB_DATA;
    var store = opts.storage || localStore();
    var S = defaults(), dead = false, timers = [], offs = [], actx = null, sayId = 0;
    var synth = root.speechSynthesis && root.SpeechSynthesisUtterance ? root.speechSynthesis : null;
    var REDUCE = !!(root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches);
    var WS = (D.worksheets || []).map(function (w) { return w.id; });

    var app = document.createElement("div");
    app.className = "gb-app";
    app.innerHTML =
      '<header class="gb-top">' + (opts.exitHref ? '<a class="gb-iconbtn" data-act="exit" href="' + esc(opts.exitHref) + '" aria-label="Back to the Learning Hub">🏠</a>'
        : '<button class="gb-iconbtn" data-act="exit" aria-label="Exit">🏠</button>') +
      '<button class="gb-iconbtn" data-act="back" aria-label="Back to Gigglebeak\'s home" hidden>⬅</button>' +
      '<h1 class="gb-title">Gigglebeak <span>Bar Model Quest</span></h1>' +
      '<span class="gb-pill gb-streak" hidden title="Steps in a row on the first try">🔥 <b>0</b></span>' +
      '<span class="gb-pill" title="Points">⭐ <b class="gb-pts">0</b></span></header>' +
      '<main class="gb-main" aria-live="polite"></main><div class="gb-toast" role="status"></div>';
    container.appendChild(app);
    var main = app.querySelector(".gb-main"), backBtn = app.querySelector('[data-act="back"]'), exitBtn = app.querySelector('[data-act="exit"]'), toastEl = app.querySelector(".gb-toast");
    var screen = "home";

    function q(sel) { return app.querySelector(sel); }
    function later(ms, fn) { var t = setTimeout(function () { timers.splice(timers.indexOf(t), 1); if (!dead) fn(); }, ms); timers.push(t); return t; }
    function on(target, ev, fn) { target.addEventListener(ev, fn); offs.push(function () { target.removeEventListener(ev, fn); }); }
    function save() { try { var r = store.save(KEY, S); if (r && r.catch) r.catch(function () {}); } catch (e) {} }
    function nm(t) { return String(t).replace(/\{n\}/g, S.name || "Champ"); }
    function emit(e) { try { if (opts.onEvent) opts.onEvent(e); } catch (x) {} }

    /* ---------------- sound ---------------- */
    function fx(kind) {
      if (!S.settings.fx) return;
      try {
        actx = actx || new (root.AudioContext || root.webkitAudioContext)();
        if (actx.state === "suspended") actx.resume();
        var notes = { correct: [[660, 0], [880, .09]], wrong: [[330, 0], [247, .12]], win: [[523, 0], [659, .1], [784, .2], [1047, .3]], tap: [[520, 0]] }[kind] || [];
        notes.forEach(function (n) {
          var o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + n[1], d = kind === "tap" ? .06 : .18;
          o.type = kind === "wrong" ? "triangle" : "sine"; o.frequency.setValueAtTime(n[0], t);
          g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(kind === "tap" ? .05 : .14, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d);
          o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + d + .05);
        });
      } catch (e) {}
    }

    /* ---------------- voice ---------------- */
    function englishVoices() { try { return synth ? synth.getVoices().filter(function (v) { return /^en/i.test(v.lang); }) : []; } catch (e) { return []; } }
    function mouth(open) { var m = q(".gb-main .gb-mascot"); if (m) m.classList.toggle("gb-talk", !!open); }
    function hush() { sayId++; try { if (synth) synth.cancel(); } catch (e) {} mouth(false); }
    // Splits into sentences and queues them (long utterances get cut off in Chrome).
    // A newer say() bumps sayId, so stale callbacks never touch the mouth.
    function say(text, mood) {
      var id = ++sayId, md = MOODS[mood] || MOODS.tutor;
      try { if (synth) synth.cancel(); } catch (e) {}
      mouth(true);
      return new Promise(function (res) {
        var done = false;
        function fin() { if (done) return; done = true; if (id === sayId) mouth(false); res(id === sayId); }
        var clean = speakable(text);
        if (!S.settings.voice || !synth || !clean) { later(1200, fin); return; }
        var parts = clean.match(/[^.!?]+[.!?]*/g) || [clean], voice = null;
        englishVoices().forEach(function (v) { if (v.name === S.settings.voiceName) voice = v; });
        parts.forEach(function (s, i) {
          var u = new root.SpeechSynthesisUtterance(s.trim());
          var jitter = S.settings.silly && (mood === "joke" || mood === "punch") ? (Math.random() * .5 - .25) : 0;
          u.lang = voice ? voice.lang : "en-US"; if (voice) u.voice = voice;
          u.pitch = Math.max(0, Math.min(2, md[0] + (S.settings.silly ? .15 : 0) + jitter));
          u.rate = Math.max(.5, Math.min(1.6, md[1] * (+S.settings.rate || 1)));
          if (i === parts.length - 1) { u.onend = fin; u.onerror = fin; }
          try { synth.speak(u); } catch (e) { fin(); }
        });
        later(2500 + clean.length * 95, fin);   // safety net if onend never fires
      });
    }
    // put text in the bubble AND speak it
    function talk(text, mood) {
      var b = q(".gb-main .gb-say");
      if (b) { b.textContent = nm(text); b.setAttribute("data-say", nm(text)); }
      var m = q(".gb-main .gb-mascot");
      if (m) { m.classList.remove("gb-cheer", "gb-oops"); void m.offsetWidth; if (mood === "cheer" || mood === "punch") m.classList.add("gb-cheer"); if (mood === "oops") m.classList.add("gb-oops"); }
      return say(nm(text), mood);
    }
    function mascotRow(text) {
      return '<div class="gb-mrow"><div class="gb-mascot" role="img" aria-label="Gigglebeak the silly bird">' + MASCOT + '</div>' +
        '<div class="gb-bubble"><p class="gb-say">' + esc(nm(text || "")) + '</p>' +
        '<button class="gb-again" data-act="again" aria-label="Hear it again">🔊 Hear it again</button></div></div>';
    }

    /* ---------------- toast & HUD ---------------- */
    function toast(html) { toastEl.innerHTML = html; toastEl.classList.add("gb-show"); later(2600, function () { toastEl.classList.remove("gb-show"); }); }
    function hud() {
      q(".gb-pts").textContent = S.points;
      var st = q(".gb-streak"); st.hidden = S.streak < 2; st.querySelector("b").textContent = S.streak;
      st.classList.toggle("gb-hot", S.streak >= 5);
      backBtn.hidden = screen === "home" || screen === "welcome";
      exitBtn.hidden = !opts.onExit && !opts.exitHref;
    }
    function checkBadges() {
      var nb = L.newBadges(S, WS);
      nb.forEach(function (id, i) {
        S.badges.push(id);
        var b = L.BADGES.filter(function (x) { return x.id === id; })[0];
        emit({ type: "badge_earned", id: id });
        later(400 + i * 2800, function () { fx("win"); toast('<span class="gb-tb">' + b.e + '</span> New badge: <b>' + esc(b.name) + '</b>' + (b.dollar ? " 💰" : "")); });
      });
      if (nb.length) save();
    }

    /* ---------------- bar model ---------------- */
    // rows are box rows ({n, vals, hl?}) on one shared grid so boxes line up, or
    // segment rows ({segs:[{w, txt, cls}]}) whose widths follow w across the bar
    function barHTML(bar, label) {
      var cols = 1, segMax = 0, many = false;
      bar.rows.forEach(function (r) {
        if (r.segs) { var sum = r.segs.reduce(function (a, g) { return a + g.w; }, 0); segMax = Math.max(segMax, sum); if (r.segs.length > 6) many = true; }
        else cols = Math.max(cols, r.n);
      });
      var desc = bar.rows.map(function (r) {
        if (r.segs) return r.label + ": " + r.segs.map(function (g) { return g.txt; }).join(", ") + (r.tag ? " " + r.tag : "");
        var v = r.vals.filter(function (x) { return x !== "" && x !== "?"; });
        return r.label + ": " + (r.dashed ? "not drawn yet" : r.n + (r.n === 1 ? " box" : " boxes") + (v.length && !bar.count ? " of " + v[0] : "") +
          (r.hl ? ", " + r.hl + " marked" : "") + (r.tag ? " " + r.tag : ""));
      }).join("; ") + (bar.brace ? "; " + bar.brace : "") + (bar.cap ? "; " + bar.cap : "") + ".";
      var h = '<figure class="gb-barfig"><div class="gb-bar' + (cols > 6 || many ? " gb-many" : "") + (bar.brace ? "" : " gb-nobrace") + '" role="img" aria-label="' + esc((label || "Bar model") + ": " + desc) + '" style="--cols:' + cols + '"><div class="gb-rows">';
      var k = 0;
      function delay() { return 'animation-delay:' + (REDUCE ? 0 : (k++) * 70) + 'ms'; }
      bar.rows.forEach(function (r) {
        h += '<div class="gb-row"><span class="gb-lbl">' + esc(r.label) + '</span>';
        if (r.segs) {
          h += '<span class="gb-segs">';
          r.segs.forEach(function (g) { h += '<span class="gb-cell gb-seg gb-' + esc(g.cls) + '" style="flex:' + g.w + ' 1 0;' + delay() + '">' + esc(g.txt) + '</span>'; });
          var gap = segMax - r.segs.reduce(function (a, g) { return a + g.w; }, 0);
          if (gap > 0) h += '<span class="gb-segpad" style="flex:' + gap + ' 1 0"></span>';
          h += '</span>';
        } else {
          h += '<span class="gb-cells">';
          if (r.dashed) h += '<span class="gb-cell gb-dash" style="grid-column:1/-1">?</span>';
          else r.vals.forEach(function (v, i) {
            h += '<span class="gb-cell gb-' + r.cls + (bar.count ? " gb-countc" : "") + (r.hl && i >= r.n - r.hl ? " gb-hl" : "") + '" style="' + delay() + '">' + esc(v) + '</span>';
          });
          h += '</span>';
        }
        h += '<span class="gb-tag">' + esc(r.tag || "") + '</span></div>';
      });
      h += '</div>' + (bar.brace ? '<span class="gb-brace" aria-hidden="true"></span><span class="gb-btext">' + esc(bar.brace) + '</span>' : "") + '</div>';
      return h + (bar.cap ? '<figcaption class="gb-cap" aria-hidden="true">' + esc(bar.cap) + '</figcaption>' : "") + '</figure>';
    }

    /* ---------------- screens ---------------- */
    function show(name, html) {
      hush(); screen = name; main.innerHTML = html; main.className = "gb-main gb-s-" + name; hud();
      try { root.scrollTo && root.scrollTo(0, 0); } catch (e) {}
    }
    function focus(sel) { var el = q(sel); if (el) try { el.focus({ preventScroll: false }); } catch (e) { el.focus(); } }

    function welcome() {
      show("welcome", '<section class="gb-card gb-center">' + mascotRow("Hi! I'm Gigglebeak, the silliest bird in math. Let's build bar models together!") +
        '<label class="gb-field">What should I call you? <small>(optional)</small><input class="gb-input" id="gb-name" maxlength="20" autocomplete="off" value="' + esc(S.name) + '"></label>' +
        '<button class="gb-btn gb-big" data-act="go">Let\'s go! 🚀</button></section>');
      focus("#gb-name");
    }

    function home() {
      var lv = L.level(S.points), tip = pick(D.tips);
      var h = mascotRow((S.name ? "Hi {n}! " : "Hi! ") + "Pick a quest. " + tip);
      h += '<section class="gb-card gb-level"><div class="gb-lvtop"><b>🪶 ' + esc(lv.title) + '</b><span>' + (lv.next != null ? (lv.next - S.points) + " points to " + esc(lv.nextTitle) : "Top level!") + '</span></div>' +
        '<div class="gb-meter" role="progressbar" aria-label="Level progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + lv.pct + '"><i style="width:' + lv.pct + '%"></i></div>' +
        '<div class="gb-stats"><span>⭐ <b>' + S.points + '</b> points</span><span>✅ <b>' + S.solved + '</b> solved</span><span>🔥 best streak <b>' + S.bestStreak + '</b></span></div>' +
        '<button class="gb-btn gb-soft" data-act="joke">😂 Tell me a joke</button></section>';
      h += '<section class="gb-quests">';
      L.CATS.forEach(function (c) {
        var m = S.mastery[c.id] || 0, isHw = c.id === "hw";
        var done = WS.filter(function (id) { return S.ws[id] > 0; }).length;
        var meter = isHw ? done + " of " + WS.length + " done" : "Mastery " + m + " / " + L.MASTERY_MAX;
        var pct = isHw ? Math.round(100 * done / WS.length) : m * 10;
        h += '<div class="gb-quest gb-q-' + c.id + '"><button class="gb-qmain" data-act="quest" data-cat="' + c.id + '">' +
          '<span class="gb-glyph" aria-hidden="true">' + esc(c.glyph) + '</span><span class="gb-qtext"><b>' + esc(c.title) + '</b><small>' + esc(isHw ? WS.length + " problems from " + Object.keys(D.sheets).length + " printed pages." : c.blurb) + '</small>' +
          '<span class="gb-meter gb-thin" role="progressbar" aria-label="' + esc(c.title + " " + meter) + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><i style="width:' + pct + '%"></i></span>' +
          '<small class="gb-mtext">' + meter + '</small></span></button>' +
          (c.lesson ? '<button class="gb-lessonbtn" data-act="lesson" data-cat="' + c.id + '">📖 Lesson</button>' : "") + '</div>';
      });
      h += '</section><section class="gb-card"><h2>🏅 Badge shelf</h2><div class="gb-shelf">';
      L.BADGES.forEach(function (b) {
        var got = S.badges.indexOf(b.id) >= 0;
        h += '<div class="gb-badge' + (got ? " gb-got" : "") + '" title="' + esc(b.how) + '"><span aria-hidden="true">' + (got ? b.e : "🔒") + '</span><b>' + esc(b.name) + '</b><small>' + esc(got ? "Earned!" : b.how) + (b.dollar ? " 💰 $1" : "") + '</small></div>';
      });
      h += '</div></section><div class="gb-row2"><button class="gb-btn gb-soft" data-act="settings">⚙️ Settings</button><button class="gb-btn gb-soft" data-act="parent">👪 Parent corner</button></div>';
      show("home", h);
    }

    /* ----- lesson ----- */
    var LS = null;
    function lesson(cat, then) {
      var c = L.CATS.filter(function (x) { return x.id === cat; })[0];
      LS = { les: D.lessons[c.lesson], i: 0, revealed: false, cat: cat, then: then };
      S.seen[c.lesson] = true; save();
      slide();
    }
    function slide() {
      var sl = LS.les.slides[LS.i], last = LS.i === LS.les.slides.length - 1, hidden = sl.think && !LS.revealed;
      var h = '<section class="gb-card"><div class="gb-lhead"><h2>📖 ' + esc(LS.les.title) + '</h2><span class="gb-dots" aria-label="Slide ' + (LS.i + 1) + ' of ' + LS.les.slides.length + '">' +
        LS.les.slides.map(function (_, i) { return '<i class="' + (i <= LS.i ? "gb-on" : "") + '"></i>'; }).join("") + '</span></div>' +
        mascotRow(sl.say) + (hidden ? '<div class="gb-think">🤔 Think first…</div>' : "") +
        barHTML(hidden && LS.i > 0 ? LS.les.slides[LS.i - 1].bar : sl.bar, "Lesson bar model") +
        (sl.think ? (LS.revealed ? '<p class="gb-reveal">💡 ' + esc(sl.reveal) + '</p>' : '<button class="gb-btn" data-act="reveal">I thought about it! Show me 💡</button>') : "") +
        '<div class="gb-row2"><button class="gb-btn gb-soft" data-act="lprev"' + (LS.i ? "" : " disabled") + '>⬅ Back</button>' +
        (hidden ? "" : '<button class="gb-btn" data-act="lnext">' + (last ? "Start the quest! 🚀" : "Next ➜") + '</button>') + '</div>' +
        '<button class="gb-link" data-act="lskip">Skip to the problems</button></section>';
      show("lesson", h);
      talk(sl.say, "tutor");
      focus(hidden ? '[data-act="reveal"]' : '[data-act="lnext"]');
    }

    /* ----- problems ----- */
    var R = null;
    function startRound(cat) {
      R = { cat: cat, list: L.round(cat), i: 0, earned: 0, stars: [], single: false };
      problem();
    }
    function startSheet(id) {
      var d = D.worksheets.filter(function (w) { return w.id === id; })[0];
      var p = L.makeProblem(d); p.cat = "hw";
      R = { cat: "hw", list: [p], i: 0, earned: 0, stars: [], single: true };
      problem();
    }
    function problem() {
      var p = R.list[R.i];
      R.p = p; R.si = 0; R.stage = 0; R.pwrong = 0; R.revealed = false;
      newStep();
    }
    function newStep() { R.tries = 0; R.wrong = 0; R.clue = 0; R.solved = false; drawProblem(); }
    function drawProblem() {
      var p = R.p, st = p.steps[R.si], n = R.list.length;
      var head = R.single ? "Worksheet problem " + esc(p.id) : "Problem " + (R.i + 1) + " of " + n;
      var h = '<div class="gb-prob"><section class="gb-card gb-story"><div class="gb-lhead"><h2>' + head + '</h2>' +
        (R.single ? "" : '<span class="gb-dots">' + R.list.map(function (_, i) { return '<i class="' + (i < R.i ? "gb-on" : i === R.i ? "gb-cur" : "") + '"></i>'; }).join("") + '</span>') + '</div>' +
        '<p class="gb-text">' + esc(p.text) + '</p>' + (p.note ? '<p class="gb-pnote">📝 ' + esc(p.note) + '</p>' : "") + '<button class="gb-again" data-act="readp">🔊 Read the problem</button>' +
        '<div class="gb-barwrap">' + barHTML(L.barRows(p, R.stage), "Our bar model") + '</div></section>' +
        '<section class="gb-card gb-ask">' + mascotRow(st.q) +
        '<p class="gb-stepno">Step ' + (R.si + 1) + ' of ' + p.steps.length + '</p>' +
        (st.eq && st.kind !== "check" ? '<p class="gb-eq">' + esc(st.eq) + '</p>' : "") + '<div class="gb-answer">';
      if (st.kind === "choice") {
        h += '<div class="gb-choices">' + st.choices.map(function (c, i) { return '<button class="gb-choice" data-act="choose" data-i="' + i + '">' + esc(c.label) + '</button>'; }).join("") + '</div>';
      } else if (st.kind === "number") {
        h += '<form class="gb-numrow" data-act="numform"><label class="gb-sr" for="gb-num">Your answer</label><input class="gb-input gb-num" id="gb-num" inputmode="numeric" pattern="[0-9]*" autocomplete="off" maxlength="4">' +
          '<button class="gb-btn" type="submit">Check ✔</button></form>';
      } else {
        h += '<button class="gb-btn gb-big gb-checkbtn" data-act="check">✔ ' + esc(st.eq) + '</button>';
      }
      h += '</div><div class="gb-hint" hidden></div><div class="gb-feedback" hidden></div><div class="gb-next" hidden></div>' +
        (st.kind !== "check" ? '<button class="gb-link" data-act="clue">💡 Give me a clue</button>' : "") + '</section></div>';
      show("problem", h);
      talk(R.si === 0 ? p.text + " " + st.q : st.q, "tutor");
      focus(st.kind === "number" ? "#gb-num" : st.kind === "choice" ? ".gb-choice" : ".gb-checkbtn");
    }
    function redrawBar() { var w = q(".gb-barwrap"); if (w) w.innerHTML = barHTML(L.barRows(R.p, R.stage), "Our bar model"); }
    function setBox(sel, html) { var el = q(sel); if (!el) return; el.hidden = !html; el.innerHTML = html || ""; }

    function answer(value, btn) {
      if (R.solved) return;
      var st = R.p.steps[R.si];
      R.tries++;
      if (L.isRight(st, value)) return stepDone(false);
      R.wrong++; R.pwrong++;
      S.streak = 0; hud(); fx("wrong");
      if (btn) { btn.disabled = true; btn.classList.add("gb-struck"); btn.setAttribute("aria-label", btn.textContent + " (not this one)"); }
      var left = st.kind === "choice" ? q(".gb-choice:not(:disabled)") : null;
      if (R.tries >= 3) return stepDone(true);
      var hint = st.hints[R.tries - 1] || st.hints[0];
      setBox(".gb-hint", "💡 " + esc(hint));
      talk(R.tries === 1 ? pick(D.oops) + " " + hint : hint, "oops");
      if (st.kind === "number") { var inp = q("#gb-num"); inp.value = ""; inp.focus(); }
      else if (left) left.focus();
    }
    function stepDone(revealed) {
      var st = R.p.steps[R.si];
      R.solved = true;
      if (revealed) R.revealed = true;
      var r = L.scoreStep(S, { tries: revealed ? 0 : R.tries, clue: R.clue > 0, wrong: R.wrong });
      S.streak = r.streak; S.bestStreak = r.best;
      var got = r.points + r.bonus; S.points += got; R.earned += got;
      R.stage = st.stage; redrawBar();
      app.querySelectorAll(".gb-choice, .gb-numrow input, .gb-numrow button, .gb-checkbtn").forEach(function (b) {
        b.disabled = true;
        if (b.classList.contains("gb-choice") && st.choices[+b.getAttribute("data-i")].value === st.answer) b.classList.add("gb-right");
      });
      var cl = q('[data-act="clue"]'); if (cl) cl.hidden = true;
      setBox(".gb-hint", "");
      var lastStep = R.si === R.p.steps.length - 1, line;
      if (revealed) {
        line = "Let's look together. " + st.explain;
        setBox(".gb-feedback", '<p class="gb-ok gb-show-ans">🧠 ' + esc(st.explain) + '</p><small>That one was tricky. Your brain grew a little anyway!</small>');
        fx("tap"); talk(line, "tutor");
      } else {
        var praise = nm(pick(D.praise));
        line = st.kind === "check" ? pick(["It checks out! ", "Yes! The total matches! "]) + praise : praise + " " + st.explain;
        setBox(".gb-feedback", '<p class="gb-ok">🎉 ' + esc(praise) + '</p><small>' + esc(st.explain) + '</small>' +
          '<span class="gb-plus">+' + r.points + (r.bonus ? " · 🔥 streak bonus +" + r.bonus : "") + '</span>');
        fx("correct"); talk(line, "cheer");
      }
      hud(); save();
      if (lastStep) return problemDone();
      setBox(".gb-next", '<button class="gb-btn gb-big" data-act="nextstep">Next question ➜</button>');
      focus('[data-act="nextstep"]');
    }
    function problemDone() {
      var p = R.p, stars = L.problemStars(R.pwrong, R.revealed), bonus = L.completionBonus(stars);
      S.points += bonus; R.earned += bonus; R.stars.push(stars); S.solved++;
      S.mastery = L.addMastery(S.mastery, R.cat, stars);
      if (R.cat === "hw") S.ws[p.id] = Math.max(S.ws[p.id] || 0, stars);
      save(); hud();
      emit({ type: "problem_completed", category: R.cat, stars: stars, points: bonus });
      checkBadges();
      var more = R.i < R.list.length - 1;
      setBox(".gb-next", '<div class="gb-pdone"><span class="gb-stars" role="img" aria-label="' + stars + ' of 3 stars">' + starStr(stars) + '</span>' +
        '<span>Answer: <b>' + p.answer + '</b> · +' + bonus + ' bonus</span></div>' +
        '<button class="gb-btn gb-big" data-act="nextprob">' + (more ? "Next problem ➜" : "See my results 🎉") + '</button>');
      later(1800, function () { if (screen === "problem") fx("win"); });
      focus('[data-act="nextprob"]');
    }
    function starStr(n, of) { of = of || 3; var s = ""; for (var i = 0; i < of; i++) s += i < n ? "★" : "☆"; return s; }
    function results() {
      var got = R.stars.reduce(function (a, b) { return a + b; }, 0), max = R.stars.length * 3, j = pick(D.jokes);
      if (!R.single) emit({ type: "session_completed", category: R.cat, stars: got, maxStars: max });
      var line = got === max ? "Perfect round, {n}! Every single star!" : got >= max * .66 ? "Awesome round, {n}! Your bar models are getting strong." : "You finished, {n}! Every problem makes your brain stronger.";
      show("results", '<section class="gb-card gb-center">' + mascotRow(line) +
        '<p class="gb-bigstars" role="img" aria-label="' + got + ' of ' + max + ' stars">' + R.stars.map(function (s) { return starStr(s); }).join(" ") + '</p>' +
        '<p class="gb-sum">⭐ <b>' + got + '</b> of ' + max + ' stars · <b>+' + R.earned + '</b> points</p>' +
        jokeBox(j) +
        '<div class="gb-row2"><button class="gb-btn" data-act="again-round">' + (R.single ? "📝 Back to worksheets" : "🔁 Play again") + '</button><button class="gb-btn gb-soft" data-act="home">🏠 Quest home</button></div></section>');
      R.joke = j;
      fx("win"); confetti();
      talk(line, "cheer");
      focus('[data-act="why"]');
    }

    /* ----- jokes ----- */
    var curJoke = null;
    function jokeBox(j) {
      curJoke = j;
      return '<div class="gb-joke"><p class="gb-setup">😂 ' + esc(j.q) + '</p><button class="gb-btn gb-soft" data-act="why">Why? Tell me!</button><p class="gb-punch" hidden></p></div>';
    }
    function jokeScreen() {
      var j = pick(D.jokes);
      show("joke", '<section class="gb-card gb-center">' + mascotRow(j.q) + jokeBox(j) +
        '<div class="gb-row2"><button class="gb-btn gb-soft" data-act="joke">🔁 Another joke</button><button class="gb-btn gb-soft" data-act="home">🏠 Quest home</button></div></section>');
      talk(j.q, "joke");
      focus('[data-act="why"]');
    }
    function punchline() {
      var p = q(".gb-punch"), w = q('[data-act="why"]');
      if (!p || !curJoke || !p.hidden) return;
      p.hidden = false; p.textContent = "🤣 " + curJoke.a; if (w) w.hidden = true;
      S.jokes++; save(); checkBadges();
      fx("win"); talk(curJoke.a + " " + pick(["Ha ha ha!", "Hee hee!", "Squawk-ha-ha!"]), "punch");
    }

    /* ----- worksheets ----- */
    function sheets() {
      var h = mascotRow("Here are the problems from your printed worksheets. Pick one to solve!");
      Object.keys(D.sheets).forEach(function (sh) {
        h += '<section class="gb-card"><h2>📝 ' + esc(D.sheets[sh]) + '</h2><ul class="gb-wslist">';
        D.worksheets.filter(function (w) { return w.sheet === sh; }).forEach(function (w) {
          var s = S.ws[w.id] || 0;
          h += '<li><b class="gb-wsid">' + esc(w.id) + '</b><span class="gb-wstext">' + esc(w.text) + '</span>' +
            '<span class="gb-stars" role="img" aria-label="' + s + ' of 3 stars">' + starStr(s) + '</span>' +
            '<button class="gb-btn gb-small" data-act="sheet" data-id="' + esc(w.id) + '">' + (s ? "Again" : "Start") + '</button></li>';
        });
        h += '</ul></section>';
      });
      show("sheets", h);
      talk("Here are the problems from your printed worksheets. Pick one to solve!", "tutor");
    }

    /* ----- settings ----- */
    function settings() {
      var st = S.settings, vs = englishVoices();
      var tog = function (k, label) { return '<label class="gb-toggle"><input type="checkbox" data-set="' + k + '"' + (st[k] ? " checked" : "") + '><span>' + label + '</span></label>'; };
      show("settings", '<section class="gb-card"><h2>⚙️ Settings</h2>' +
        tog("voice", "🗣️ Gigglebeak talks") + tog("fx", "🔔 Sound effects") + tog("silly", "🤪 Extra silly voice") +
        '<label class="gb-field">Voice<select class="gb-input" data-set="voiceName"><option value="">Default voice</option>' +
        vs.map(function (v) { return '<option' + (v.name === st.voiceName ? " selected" : "") + ' value="' + esc(v.name) + '">' + esc(v.name + " (" + v.lang + ")") + '</option>'; }).join("") + '</select></label>' +
        '<label class="gb-field">Talking speed <output>' + (+st.rate).toFixed(2) + '</output><input type="range" min="0.7" max="1.2" step="0.05" value="' + st.rate + '" data-set="rate"></label>' +
        '<label class="gb-field">My name<input class="gb-input" data-set="name" maxlength="20" autocomplete="off" value="' + esc(S.name) + '"></label>' +
        '<div class="gb-row2"><button class="gb-btn gb-soft" data-act="testvoice">🔊 Test voice</button><button class="gb-btn" data-act="home">Done ✔</button></div></section>');
    }

    /* ----- parent corner ----- */
    var resetArm = 0;
    function parent() {
      resetArm = 0;
      var h = '<section class="gb-card"><h2>👪 Parent corner</h2><div class="gb-stats"><span>⭐ <b>' + S.points + '</b> points</span><span>✅ <b>' + S.solved + '</b> solved</span><span>🔥 best <b>' + S.bestStreak + '</b></span><span>😂 <b>' + S.jokes + '</b> jokes</span></div>' +
        '<table class="gb-table"><caption>Mastery by quest (a problem finished with 2+ stars adds 1, up to 10)</caption><tr><th>Quest</th><th>Mastery</th></tr>';
      L.PRACTICE.forEach(function (c) { var cc = L.CATS.filter(function (x) { return x.id === c; })[0]; h += '<tr><td>' + esc(cc.title) + '</td><td>' + (S.mastery[c] || 0) + ' / 10</td></tr>'; });
      h += '</table><table class="gb-table"><caption>Worksheet problems (best stars)</caption><tr><th>Problem</th><th>Stars</th><th>Answer</th></tr>';
      D.worksheets.forEach(function (w) { var p = L.makeProblem(w); h += '<tr><td>' + esc(w.id) + '</td><td>' + starStr(S.ws[w.id] || 0) + '</td><td>' + p.answer + '</td></tr>'; });
      h += '</table><p class="gb-note">🔒 Stored on this device only: the optional name, points, stars, mastery, badges and settings (key <code>gigglebeak_v1</code>). Nothing is sent anywhere.</p>' +
        '<p class="gb-note">The $1 Dollar Bank challenge is the 🦅 Sky-High Legend badge: Equal Parts, Twice as Many, Times as Many, Find the Bigger Part and Mystery Mix all mastered to 10. The three Chapter 6 quests add to mastery and the other badges, not to the $1.</p>' +
        '<button class="gb-btn gb-danger" data-act="reset">🗑️ Reset all progress</button><p class="gb-pinrow" hidden></p>' +
        '<button class="gb-btn gb-soft" data-act="home">⬅ Back</button></section>';
      show("parent", h);
    }
    function doReset() {
      var AP = root.AdminPin;
      if (resetArm === 0) { resetArm = 1; var b = q('[data-act="reset"]'); b.textContent = "⚠️ Tap again to really reset"; b.classList.add("gb-armed"); return; }
      if (AP && AP.isSet && AP.isSet()) {
        var row = q(".gb-pinrow");
        if (row.hidden) { row.hidden = false; row.innerHTML = '<label>Grown-up PIN <input class="gb-input gb-pin" type="password" inputmode="numeric" maxlength="4" autocomplete="off"></label> <button class="gb-btn gb-small" data-act="reset">Reset</button>'; q(".gb-pin").focus(); return; }
        if (!AP.verify(q(".gb-pin").value)) { toast("That PIN is not right."); return; }
      }
      var keep = S.settings, nameKeep = S.name;
      S = defaults(); S.settings = keep; S.name = nameKeep; S.welcomed = true; save(); toast("Progress reset."); home();
    }

    function confetti() {
      if (REDUCE) return;
      var box = document.createElement("div"); box.className = "gb-confetti"; box.setAttribute("aria-hidden", "true");
      for (var i = 0; i < 40; i++) {
        var c = document.createElement("i");
        c.style.left = Math.random() * 100 + "%"; c.style.background = pick(["#7950f2", "#12b886", "#228be6", "#fab005", "#ff6b6b"]);
        c.style.animationDelay = Math.random() * .5 + "s"; c.style.animationDuration = 1.6 + Math.random() + "s";
        box.appendChild(c);
      }
      app.appendChild(box); later(3200, function () { box.remove(); });
    }

    /* ---------------- events ---------------- */
    function quest(cat) {
      if (cat === "hw") return sheets();
      var c = L.CATS.filter(function (x) { return x.id === cat; })[0];
      if (c.lesson && !S.seen[c.lesson]) return lesson(cat, cat);
      startRound(cat);
    }
    on(app, "click", function (e) {
      var b = e.target.closest("[data-act]"); if (!b || !app.contains(b) || b.disabled) return;
      var a = b.getAttribute("data-act");
      if (a === "numform") return;
      if (a !== "choose" && a !== "check") fx("tap");
      switch (a) {
        case "exit":
          hush();
          if (opts.onExit) { e.preventDefault(); opts.onExit(); }   // with only exitHref the link just navigates
          break;
        case "back":
          if (screen === "problem" && R && R.single) sheets();
          else home();
          break;
        case "go":
          var inp = q("#gb-name"); S.name = (inp.value || "").trim().slice(0, 20); S.welcomed = true; save(); home();
          talk(q(".gb-say").textContent, "cheer");
          break;
        case "again": var t = q(".gb-say"); if (t) say(t.textContent, "tutor"); break;
        case "readp": say(R.p.text, "tutor"); break;
        case "home": home(); break;
        case "joke": jokeScreen(); break;
        case "why": punchline(); break;
        case "quest": quest(b.getAttribute("data-cat")); break;
        case "lesson": lesson(b.getAttribute("data-cat"), null); break;
        case "reveal": LS.revealed = true; slide(); talk(LS.les.slides[LS.i].reveal, "cheer"); break;
        case "lprev": LS.i--; LS.revealed = false; slide(); break;
        case "lnext":
          if (LS.i < LS.les.slides.length - 1) { LS.i++; LS.revealed = false; slide(); }
          else if (LS.then) startRound(LS.then); else home();
          break;
        case "lskip": if (LS.then) startRound(LS.then); else startRound(LS.cat); break;
        case "choose": answer(R.p.steps[R.si].choices[+b.getAttribute("data-i")].value, b); break;
        case "check": answer(true); break;
        case "clue":
          if (R.solved) break;
          R.clue = Math.min(2, R.clue + 1);
          var h = R.p.steps[R.si].hints[R.clue - 1];
          setBox(".gb-hint", "💡 " + esc(h) + '<small> (a clue makes this step worth up to 5 points)</small>');
          talk(h, "tutor");
          if (R.clue >= 2) b.hidden = true;
          break;
        case "nextstep": R.si++; newStep(); break;
        case "nextprob": if (R.i < R.list.length - 1) { R.i++; problem(); } else results(); break;
        case "again-round": if (R.single) sheets(); else startRound(R.cat); break;
        case "sheet": startSheet(b.getAttribute("data-id")); break;
        case "settings": settings(); break;
        case "parent": parent(); break;
        case "reset": doReset(); break;
        case "testvoice": say("Hi {n}! I'm Gigglebeak. Squawk! Let's build a bar model!".replace("{n}", S.name || "Champ"), "cheer"); break;
      }
    });
    on(app, "submit", function (e) {
      if (!e.target.matches('[data-act="numform"]')) return;
      e.preventDefault();
      var inp = q("#gb-num"); if (!inp || !inp.value.trim()) { if (inp) inp.focus(); return; }
      answer(inp.value);
    });
    on(app, "input", function (e) {
      var k = e.target.getAttribute("data-set"); if (!k) return;
      if (k === "name") S.name = e.target.value.trim().slice(0, 20);
      else if (k === "rate") { S.settings.rate = +e.target.value; var o = e.target.parentNode.querySelector("output"); if (o) o.textContent = (+e.target.value).toFixed(2); }
      else if (e.target.type === "checkbox") { S.settings[k] = e.target.checked; if (k === "voice" && !e.target.checked) hush(); }
      else S.settings[k] = e.target.value;
      save();
    });
    on(app, "change", function (e) { if (e.target.getAttribute("data-set") === "voiceName") { S.settings.voiceName = e.target.value; save(); } });
    if (synth && synth.addEventListener) on(synth, "voiceschanged", function () { if (screen === "settings") settings(); });

    /* ---------------- boot ---------------- */
    main.innerHTML = '<p class="gb-loading">Gigglebeak is flying in… 🐤</p>';
    Promise.resolve().then(function () { return store.load(KEY); }).catch(function () { return null; }).then(function (v) {
      if (dead) return;
      if (v && typeof v === "object") {
        var d = defaults();
        for (var k in d) if (v[k] != null) S[k] = v[k];
        for (var s in d.settings) if (S.settings[s] == null) S.settings[s] = d.settings[s];
        ["mastery", "ws", "seen"].forEach(function (x) { if (!S[x] || typeof S[x] !== "object") S[x] = {}; });
        if (!Array.isArray(S.badges)) S.badges = [];
      }
      if (!S.name && opts.profile && opts.profile.displayName) S.name = String(opts.profile.displayName).slice(0, 20);
      if (S.welcomed) home(); else welcome();
      checkBadges();
    });

    return {
      unmount: function () {
        if (dead) return; dead = true; hush();
        timers.forEach(clearTimeout); timers = [];
        offs.forEach(function (f) { f(); }); offs = [];
        try { if (actx) actx.close(); } catch (e) {} actx = null;
        app.remove();
      }
    };
  }

  root.mountBarModelQuest = mountBarModelQuest;
})(this);
