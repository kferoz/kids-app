/* ============================================================
   Scout's Test Trek: Math Computation generator (Phase 3)
   ------------------------------------------------------------
   IP.gen[skill](rnd, d) → one "notgiven" item:
     q "47 + 38 =", vert [47, "+", 38] (multi-digit + and −),
     o = 4 numbers (smallest first) + "Not given", a = index.
   About 1 in 4 items leave the right answer out, so E "Not
   given" is right; the distractors are the classic slips
   (no carry, smaller-from-larger, ± a group, off by one).
   The app gets a fixed pool built from a seeded random, so
   item ids (mca-e1 …) always mean the same problem and the
   mastery "seen" list stays true. test/iowaprep.js re-computes
   thousands of fresh problems from every generator.
   ============================================================ */
(function (root) {
  "use strict";
  var IP = root.IP || require("./data.js");

  function seeded(seed) {           // mulberry32
    return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function R(rnd, a, b) { return a + Math.floor(rnd() * (b - a + 1)); }
  function digits(n) { return String(n).split("").reverse().map(Number); }      // ones first

  // column add without carrying, and "smaller digit from larger" subtraction
  function noCarry(a, b) { var x = digits(a), y = digits(b), out = 0; for (var i = Math.max(x.length, y.length) - 1; i >= 0; i--) out = out * 10 + (((x[i] || 0) + (y[i] || 0)) % 10); return out; }
  function smallFromBig(a, b) { var x = digits(a), y = digits(b), out = 0; for (var i = x.length - 1; i >= 0; i--) out = out * 10 + Math.abs((x[i] || 0) - (y[i] || 0)); return out; }
  function carries(a, b) { var x = digits(a), y = digits(b), c = 0, n = 0; for (var i = 0; i < Math.max(x.length, y.length); i++) { var s = (x[i] || 0) + (y[i] || 0) + c; c = s >= 10 ? 1 : 0; n += c; } return n; }
  function borrows(a, b) { var x = digits(a), y = digits(b), br = 0, n = 0; for (var i = 0; i < x.length; i++) { var t = (x[i] || 0) - br - (y[i] || 0); br = t < 0 ? 1 : 0; n += br; } return n; }

  // ans, wrong-answer candidates → 4 sorted numbers (+ "Not given"), a
  function build(rnd, ans, cands, notGiven) {
    var seen = {}, pool = [];
    seen[ans] = 1;
    cands.forEach(function (c) { if (c > 0 && c === Math.floor(c) && !seen[c]) { seen[c] = 1; pool.push(c); } });
    // top up with near misses if the slips collapsed onto each other
    for (var k = 1; pool.length < 5; k++) [ans + k, ans - k, ans + 10 * k].forEach(function (c) { if (c > 0 && !seen[c] && pool.length < 5) { seen[c] = 1; pool.push(c); } });
    for (var i = pool.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = pool[i]; pool[i] = pool[j]; pool[j] = t; }
    var four = notGiven ? pool.slice(0, 4) : pool.slice(0, 3).concat(ans);
    four.sort(function (x, y) { return x - y; });
    return { o: four.map(String).concat("Not given"), a: notGiven ? 4 : four.indexOf(ans) };
  }
  var NG = " It is not one of the choices, so the answer is E, Not given.";

  var GEN = {
    "mc-add": function (rnd, d) {
      var a, b;
      if (d === "e") { var t1 = R(rnd, 1, 7), t2 = R(rnd, 1, 8 - t1), o1 = R(rnd, 0, 8), o2 = R(rnd, 0, 9 - o1); a = 10 * t1 + o1; b = 10 * t2 + o2; }
      else if (d === "m") { do { a = R(rnd, 15, 79); b = R(rnd, 12, 89 - a + 10); } while (a % 10 + b % 10 < 10 || a + b > 99 || b < 10); }
      else { do { a = R(rnd, 105, 589); b = R(rnd, 106, 399); } while (carries(a, b) < 1 || a + b > 999); }
      var s = a + b;
      return { q: a + " + " + b + " =", vert: [a, "+", b], ans: s, cands: [noCarry(a, b), s + 10, s - 10, s + 1, s - 1, s + 100, s - 100],
        hint: d === "e" ? "Add the ones, then the tens." : "Add the ones first. 10 or more? Carry 1 to the tens.",
        why: a + " + " + b + " = " + s + ". Check it backwards: " + s + " − " + b + " = " + a + "." };
    },
    "mc-sub": function (rnd, d) {
      var a, b;
      if (d === "e") { var t1 = R(rnd, 3, 9), t2 = R(rnd, 1, t1 - 1), o1 = R(rnd, 1, 9), o2 = R(rnd, 0, o1); a = 10 * t1 + o1; b = 10 * t2 + o2; }
      else if (d === "m") { do { a = R(rnd, 31, 98); b = R(rnd, 12, a - 10); } while (a % 10 >= b % 10); }
      else { do { a = R(rnd, 302, 905); if (rnd() < 0.3) a = Math.floor(a / 100) * 100 + R(rnd, 1, 9); b = R(rnd, 103, a - 100); } while (borrows(a, b) < 1); }
      var r = a - b;
      return { q: a + " − " + b + " =", vert: [a, "−", b], ans: r, cands: [smallFromBig(a, b), r + 10, r - 10, r + 1, r - 1, r + 100, a + b],
        hint: d === "e" ? "Take away the ones, then the tens." : "Is the top ones digit too small? Borrow 1 ten first.",
        why: a + " − " + b + " = " + r + ". Check it: " + r + " + " + b + " = " + a + "." };
    },
    "mc-mul": function (rnd, d) {
      var a, b;
      if (d === "e") { a = R(rnd, 2, 5); b = R(rnd, 1, 9); }
      else if (d === "m") { a = R(rnd, 3, 9); b = R(rnd, 6, 9); }
      else { a = R(rnd, 2, 9); b = 10 * R(rnd, 2, 9); }
      if (rnd() < 0.5) { var t = a; a = b; b = t; }
      var p = a * b, small = Math.min(a, b) < 10 ? Math.min(a, b) : a;
      return { q: a + " × " + b + " =", ans: p, cands: [p + a, p - a, p + b, p - b, a + b, p + 10, p - 10],
        hint: b % 10 === 0 && b > 9 ? "Think " + a + " × " + (b / 10) + ", then make it tens." : a % 10 === 0 && a > 9 ? "Think " + (a / 10) + " × " + b + ", then make it tens." : "Skip count by " + Math.max(a, b) + ", " + small + " times.",
        why: a + " × " + b + " = " + p + ": " + a + " groups of " + b + "." };
    },
    "mc-div": function (rnd, d) {
      var dv, qt;
      if (d === "e") { dv = [2, 5, 10][R(rnd, 0, 2)]; qt = R(rnd, 1, 10); }
      else if (d === "m") { dv = R(rnd, 3, 4); qt = R(rnd, 2, 10); }
      else { dv = R(rnd, 6, 9); qt = R(rnd, 2, 9); }
      var n = dv * qt;
      return { q: n + " ÷ " + dv + " =", ans: qt, cands: [qt + 1, qt - 1, qt + 2, qt - 2, dv, n - dv],
        hint: "Think: what number × " + dv + " = " + n + "?",
        why: n + " ÷ " + dv + " = " + qt + ", because " + qt + " × " + dv + " = " + n + "." };
    }
  };
  var CODE = { "mc-add": "mca", "mc-sub": "mcs", "mc-mul": "mcm", "mc-div": "mcd" };

  // one finished item; notGiven decides whether the right answer is left out
  function make(skill, rnd, d, notGiven) {
    var g = GEN[skill](rnd, d), b = build(rnd, g.ans, g.cands, notGiven);
    var it = { sub: "mathcomp", skill: skill, d: d, fmt: "notgiven", q: g.q, o: b.o, a: b.a, ans: g.ans, hint: g.hint, why: g.why + (notGiven ? NG : "") };
    if (g.vert) it.vert = g.vert;
    return it;
  }

  // the fixed pool: 8 per difficulty per skill; items 2 and 6 are "Not given"
  var pool = [];
  Object.keys(GEN).forEach(function (skill, si) {
    ["e", "m", "h"].forEach(function (d, di) {
      for (var i = 1; i <= 8; i++) {
        var it = make(skill, seeded(1000 * (si + 1) + 100 * (di + 1) + i), d, i % 4 === 2);
        it.id = CODE[skill] + "-" + d + i;
        pool.push(it);
      }
    });
  });
  IP.addItems(pool);
  IP.gen = { make: make, kinds: Object.keys(GEN), seeded: seeded, noCarry: noCarry, smallFromBig: smallFromBig };
})(typeof window !== "undefined" ? window : this);
