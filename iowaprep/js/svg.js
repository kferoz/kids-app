/* ============================================================
   Scout's Test Trek: SVG picture kit
   ------------------------------------------------------------
   IP_SVG.draw(spec, alt) → an <svg role="img"> string.
   spec.k picks the picture:
     bar    { title, bars: [[label, value], …], max, step }
     clock  { h, m }
     ruler  { len: inches, obj: length (halves ok), what }
     numline{ from, to, step, labels: [values], mark: value, box? }
     frac   { n: equal parts, shade, shape: "bar" | "circle" }
     picto  { title, rows: [[label, pictures]], icon, each }
     array  { r, c }                 rows × columns of dots
     grid   { w, h } or { cells: [[x, y], …] }   unit squares
     shape  { s: triangle|square|rectangle|pentagon|hexagon|octagon|trapezoid|rhombus }
     rect   { w, h, unit }           side lengths written on it
     coins  { c: "qqdnp" }           q 25¢ · d 10¢ · n 5¢ · p 1¢
     map    { cols, rows, places: [[col, row, emoji]], key: [[emoji, label]] }
            grid letters across (A, B…), numbers down; compass rose
     cycle  { stages: [[emoji, label], …] }   arrows go round, clockwise
     timeline { events: [[year, label], …] }  oldest on the left
     thermo { v, min, max, step, unit } Every picture needs alt text (the item's
   `alt`), so a screen reader or read-aloud can say what it shows.
   ============================================================ */
(function (root) {
  "use strict";
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var COLORS = ["#4dabf7", "#ff922b", "#69db7c", "#da77f2", "#ffd43b", "#ff8787"];

  var KIT = {
    bar: function (s) {
      var bars = s.bars, max = s.max || Math.max.apply(null, bars.map(function (b) { return b[1]; })), step = s.step || 1;
      var W = 340, H = 230, L = 40, B = 190, T = 34, bw = Math.min(60, (W - L - 20) / bars.length - 16);
      var out = '<text x="' + (W / 2) + '" y="20" text-anchor="middle" class="sv-title">' + esc(s.title || "") + "</text>";
      for (var v = 0; v <= max; v += step) {
        var y = B - (B - T) * v / max;
        out += '<line x1="' + L + '" x2="' + (W - 10) + '" y1="' + y + '" y2="' + y + '" class="sv-grid"/><text x="' + (L - 8) + '" y="' + (y + 5) + '" text-anchor="end" class="sv-num">' + v + "</text>";
      }
      bars.forEach(function (b, i) {
        var x = L + 14 + i * ((W - L - 20) / bars.length), h = (B - T) * b[1] / max;
        out += '<rect x="' + x + '" y="' + (B - h) + '" width="' + bw + '" height="' + h + '" rx="4" fill="' + COLORS[i % COLORS.length] + '" stroke="#343a40" stroke-width="1.5"/>' +
          '<text x="' + (x + bw / 2) + '" y="' + (B + 20) + '" text-anchor="middle" class="sv-lab">' + esc(b[0]) + "</text>";
      });
      out += '<line x1="' + L + '" x2="' + L + '" y1="' + T + '" y2="' + B + '" class="sv-axis"/><line x1="' + L + '" x2="' + (W - 10) + '" y1="' + B + '" y2="' + B + '" class="sv-axis"/>';
      return { w: W, h: H, body: out };
    },
    clock: function (s) {
      var c = 100, r = 86, out = '<circle cx="100" cy="100" r="' + r + '" fill="#fff" stroke="#343a40" stroke-width="5"/>';
      for (var i = 1; i <= 12; i++) {
        var a = i * Math.PI / 6;
        out += '<text x="' + (c + 66 * Math.sin(a)).toFixed(1) + '" y="' + (c - 66 * Math.cos(a) + 7).toFixed(1) + '" text-anchor="middle" class="sv-clock">' + i + "</text>";
      }
      for (var t = 0; t < 60; t++) {
        var b = t * Math.PI / 30, r1 = t % 5 ? 80 : 75;
        out += '<line x1="' + (c + r1 * Math.sin(b)).toFixed(1) + '" y1="' + (c - r1 * Math.cos(b)).toFixed(1) + '" x2="' + (c + 84 * Math.sin(b)).toFixed(1) + '" y2="' + (c - 84 * Math.cos(b)).toFixed(1) + '" stroke="#495057" stroke-width="' + (t % 5 ? 1 : 2.5) + '"/>';
      }
      var ha = ((s.h % 12) + s.m / 60) * Math.PI / 6, ma = s.m * Math.PI / 30;
      out += '<line x1="100" y1="100" x2="' + (c + 42 * Math.sin(ha)).toFixed(1) + '" y2="' + (c - 42 * Math.cos(ha)).toFixed(1) + '" stroke="#1c7ed6" stroke-width="8" stroke-linecap="round"/>' +
        '<line x1="100" y1="100" x2="' + (c + 64 * Math.sin(ma)).toFixed(1) + '" y2="' + (c - 64 * Math.cos(ma)).toFixed(1) + '" stroke="#e8590c" stroke-width="5" stroke-linecap="round"/>' +
        '<circle cx="100" cy="100" r="6" fill="#343a40"/>';
      return { w: 200, h: 200, body: out };
    }
  };

  function fmtNum(v) {
    // a fraction-friendly label: 0.25 → 1/4 when the step is a fraction
    return String(+v.toFixed(2));
  }
  function tick(x, y1, y2, w) { return '<line x1="' + x + '" x2="' + x + '" y1="' + y1 + '" y2="' + y2 + '" stroke="#343a40" stroke-width="' + (w || 2) + '"/>'; }
  function txt(x, y, t, cls, anchor) { return '<text x="' + x + '" y="' + y + '" text-anchor="' + (anchor || "middle") + '" class="' + (cls || "sv-num") + '">' + esc(t) + "</text>"; }

  KIT.ruler = function (s) {
    var len = s.len || 6, U = 50, L = 20, W = L * 2 + len * U, out = "";
    var objW = s.obj * U;
    // the object (a crayon): body from 0, pointed tip ending exactly at obj
    out += '<rect x="' + L + '" y="18" width="' + (objW - 14) + '" height="26" rx="4" fill="' + (s.color || "#ff8787") + '" stroke="#343a40" stroke-width="2"/>' +
      '<polygon points="' + (L + objW - 14) + ',18 ' + (L + objW) + ',31 ' + (L + objW - 14) + ',44" fill="#343a40"/>' +
      '<line x1="' + (L + objW) + '" x2="' + (L + objW) + '" y1="31" y2="56" stroke="#868e96" stroke-dasharray="3 3"/>';
    out += '<rect x="' + (L - 10) + '" y="56" width="' + (len * U + 20) + '" height="64" rx="6" fill="#fff3bf" stroke="#343a40" stroke-width="2"/>';
    for (var i = 0; i <= len * 4; i++) {
      var x = L + i * U / 4, h = i % 4 === 0 ? 26 : i % 2 === 0 ? 18 : 10;
      out += tick(x, 56, 56 + h, i % 4 === 0 ? 2 : 1.4);
      if (i % 4 === 0) out += txt(x, 106, String(i / 4));
    }
    out += txt(L + len * U / 2, 136, "inches", "sv-lab");
    return { w: W, h: 146, body: out };
  };

  KIT.numline = function (s) {
    var n = Math.round((s.to - s.from) / s.step), L = 30, W = 360, R = W - 30, Y = 60, out = "";
    var X = function (v) { return L + (R - L) * (v - s.from) / (s.to - s.from); };
    out += '<line x1="' + (L - 14) + '" x2="' + (R + 14) + '" y1="' + Y + '" y2="' + Y + '" stroke="#343a40" stroke-width="3"/>' +
      '<polygon points="' + (L - 20) + "," + Y + " " + (L - 10) + "," + (Y - 6) + " " + (L - 10) + "," + (Y + 6) + '" fill="#343a40"/>' +
      '<polygon points="' + (R + 20) + "," + Y + " " + (R + 10) + "," + (Y - 6) + " " + (R + 10) + "," + (Y + 6) + '" fill="#343a40"/>';
    for (var i = 0; i <= n; i++) out += tick(X(s.from + i * s.step).toFixed(1), Y - 10, Y + 10);
    (s.labels || [s.from, s.to]).forEach(function (l) { var v = Array.isArray(l) ? l[0] : l, t = Array.isArray(l) ? l[1] : fmtNum(l); out += txt(X(v).toFixed(1), Y + 34, t); });
    if (s.mark != null) {
      var mx = X(s.mark).toFixed(1);
      out += s.box ? '<rect x="' + (mx - 16) + '" y="6" width="32" height="28" rx="5" fill="#fff" stroke="#e8590c" stroke-width="3"/>' + txt(mx, 27, "?", "sv-title") + '<line x1="' + mx + '" x2="' + mx + '" y1="34" y2="' + (Y - 4) + '" stroke="#e8590c" stroke-width="3"/>'
        : '<circle cx="' + mx + '" cy="' + Y + '" r="8" fill="#e8590c" stroke="#343a40" stroke-width="2"/>';
    }
    return { w: W, h: 104, body: out };
  };

  KIT.frac = function (s) {
    var out = "", n = s.n, sh = s.shade;
    if (s.shape === "circle") {
      var c = 80, r = 70;
      for (var i = 0; i < n; i++) {
        var a1 = 2 * Math.PI * i / n - Math.PI / 2, a2 = 2 * Math.PI * (i + 1) / n - Math.PI / 2;
        var x1 = (c + r * Math.cos(a1)).toFixed(1), y1 = (c + r * Math.sin(a1)).toFixed(1), x2 = (c + r * Math.cos(a2)).toFixed(1), y2 = (c + r * Math.sin(a2)).toFixed(1);
        out += '<path d="M' + c + "," + c + " L" + x1 + "," + y1 + " A" + r + "," + r + " 0 " + (n === 1 ? 1 : 0) + ",1 " + x2 + "," + y2 + ' Z" fill="' + (i < sh ? "#4dabf7" : "#fff") + '" stroke="#343a40" stroke-width="3"/>';
      }
      return { w: 160, h: 160, body: out };
    }
    var W = 320, pw = W / n;
    for (var j = 0; j < n; j++) out += '<rect x="' + (10 + j * pw).toFixed(1) + '" y="10" width="' + pw.toFixed(1) + '" height="60" fill="' + (j < sh ? "#4dabf7" : "#fff") + '" stroke="#343a40" stroke-width="3"/>';
    return { w: W + 20, h: 80, body: out };
  };

  KIT.picto = function (s) {
    var rows = s.rows, LW = 70, IW = 34, W = LW + 10 + IW * Math.max.apply(null, rows.map(function (r) { return r[1]; })) + 10, out = txt(W / 2, 20, s.title || "", "sv-title");
    rows.forEach(function (r, i) {
      var y = 40 + i * 40;
      out += '<line x1="0" x2="' + W + '" y1="' + (y + 34) + '" y2="' + (y + 34) + '" class="sv-grid"/>' + txt(LW - 6, y + 24, r[0], "sv-lab", "end");
      for (var k = 0; k < r[1]; k++) out += '<text x="' + (LW + 10 + k * IW) + '" y="' + (y + 26) + '" class="sv-icon">' + s.icon + "</text>";
    });
    var ky = 40 + rows.length * 40 + 24;
    out += txt(W / 2, ky, "Key: " + s.icon + " = " + (s.each || 1) + " " + (s.unit || ""), "sv-lab");
    return { w: Math.max(W, 240), h: ky + 10, body: out };
  };

  KIT.array = function (s) {
    var G = 34, out = "";
    for (var r = 0; r < s.r; r++) for (var c = 0; c < s.c; c++) out += '<circle cx="' + (24 + c * G) + '" cy="' + (24 + r * G) + '" r="11" fill="#ff922b" stroke="#343a40" stroke-width="2"/>';
    return { w: 14 + s.c * G + 14, h: 14 + s.r * G + 14, body: out };
  };

  KIT.grid = function (s) {
    var cells = s.cells || [], G = 36, out = "";
    if (!s.cells) for (var y = 0; y < s.h; y++) for (var x = 0; x < s.w; x++) cells.push([x, y]);
    var mx = 0, my = 0;
    cells.forEach(function (p) { mx = Math.max(mx, p[0] + 1); my = Math.max(my, p[1] + 1); out += '<rect x="' + (10 + p[0] * G) + '" y="' + (10 + p[1] * G) + '" width="' + G + '" height="' + G + '" fill="#b2f2bb" stroke="#2b8a3e" stroke-width="2"/>'; });
    out += txt(10 + mx * G / 2, 10 + my * G + 24, "■ = 1 square unit", "sv-lab");
    return { w: 20 + mx * G, h: 10 + my * G + 34, body: out };
  };

  var SHAPES = {
    triangle: "100,15 185,165 15,165", square: "30,15 180,15 180,165 30,165", rectangle: "10,40 190,40 190,140 10,140",
    trapezoid: "55,30 145,30 190,150 10,150", rhombus: "100,10 175,90 100,170 25,90"
  };
  function regular(n) { var pts = []; for (var i = 0; i < n; i++) { var a = 2 * Math.PI * i / n - Math.PI / 2 + (n % 2 ? 0 : Math.PI / n); pts.push((100 + 82 * Math.cos(a)).toFixed(1) + "," + (90 + 82 * Math.sin(a)).toFixed(1)); } return pts.join(" "); }
  KIT.shape = function (s) {
    var pts = SHAPES[s.s] || regular({ pentagon: 5, hexagon: 6, octagon: 8 }[s.s] || 5);
    return { w: 200, h: 180, body: '<polygon points="' + pts + '" fill="#d0bfff" stroke="#343a40" stroke-width="4" stroke-linejoin="round"/>' };
  };

  KIT.rect = function (s) {
    var k = Math.min(200 / s.w, 110 / s.h), w = s.w * k, h = s.h * k, x = 40, y = 30, u = " " + (s.unit || "");
    return { w: w + 80, h: h + 60, body: '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#ffe8cc" stroke="#343a40" stroke-width="3"/>' +
      txt(x + w / 2, y - 8, s.w + u, "sv-lab") + txt(x + w / 2, y + h + 22, s.w + u, "sv-lab") + txt(x - 6, y + h / 2 + 5, s.h + u, "sv-lab", "end") + txt(x + w + 6, y + h / 2 + 5, s.h + u, "sv-lab", "start") };
  };

  var COIN = { q: [25, 30, "#ced4da"], d: [10, 21, "#dee2e6"], n: [5, 25, "#adb5bd"], p: [1, 22, "#e8a36b"] };
  KIT.coins = function (s) {
    var x = 10, out = "";
    s.c.split("").forEach(function (k) { var c = COIN[k]; out += '<circle cx="' + (x + c[1]) + '" cy="40" r="' + c[1] + '" fill="' + c[2] + '" stroke="#343a40" stroke-width="2.5"/>' + txt(x + c[1], 46, c[0] + "¢", "sv-coin"); x += c[1] * 2 + 10; });
    return { w: x, h: 80, body: out };
  };

  var ARROW = '<defs><marker id="ipArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#343a40"/></marker></defs>';

  KIT.map = function (s) {
    var G = 58, L = 28, T = 28, out = "", W = L + s.cols * G, H = T + s.rows * G;
    out += '<rect x="' + L + '" y="' + T + '" width="' + (s.cols * G) + '" height="' + (s.rows * G) + '" fill="#e6fcf5"/>';
    for (var c = 0; c <= s.cols; c++) out += '<line x1="' + (L + c * G) + '" x2="' + (L + c * G) + '" y1="' + T + '" y2="' + H + '" stroke="#96f2d7" stroke-width="2"/>';
    for (var r = 0; r <= s.rows; r++) out += '<line x1="' + L + '" x2="' + W + '" y1="' + (T + r * G) + '" y2="' + (T + r * G) + '" stroke="#96f2d7" stroke-width="2"/>';
    for (c = 0; c < s.cols; c++) out += txt(L + c * G + G / 2, T - 8, "ABCDEFGH"[c], "sv-title");
    for (r = 0; r < s.rows; r++) out += txt(L - 10, T + r * G + G / 2 + 6, String(r + 1), "sv-title");
    (s.places || []).forEach(function (p) { out += '<text x="' + (L + p[0] * G + G / 2) + '" y="' + (T + p[1] * G + G / 2 + 11) + '" text-anchor="middle" class="sv-icon">' + p[2] + "</text>"; });
    // compass rose to the right
    var cx = W + 52, cy = T + 50;
    out += '<circle cx="' + cx + '" cy="' + cy + '" r="30" fill="#fff" stroke="#343a40" stroke-width="2"/>' +
      '<polygon points="' + cx + "," + (cy - 26) + " " + (cx - 7) + "," + cy + " " + (cx + 7) + "," + cy + '" fill="#e03131"/>' +
      '<polygon points="' + cx + "," + (cy + 26) + " " + (cx - 7) + "," + cy + " " + (cx + 7) + "," + cy + '" fill="#495057"/>' +
      txt(cx, cy - 34, "N", "sv-title") + txt(cx, cy + 48, "S", "sv-title") + txt(cx - 42, cy + 6, "W", "sv-title") + txt(cx + 42, cy + 6, "E", "sv-title");
    // key under the compass
    var ky = cy + 76;
    out += txt(cx, ky, "Key", "sv-title");
    (s.key || []).forEach(function (k, i) { out += '<text x="' + (cx - 46) + '" y="' + (ky + 26 + i * 28) + '" class="sv-icon" style="font-size:20px">' + k[0] + "</text>" + txt(cx - 18, ky + 22 + i * 28, k[1], "sv-lab", "start"); });
    return { w: W + 120, h: Math.max(H + 10, ky + 20 + (s.key || []).length * 28), body: out };
  };

  KIT.cycle = function (s) {
    var n = s.stages.length, C = 170, CY = 160, R = 100, r = 54, out = ARROW;
    function pt(i, rr) { var a = 2 * Math.PI * i / n - Math.PI / 2; return [C + rr * Math.cos(a), CY + rr * Math.sin(a)]; }
    // arrows run on an inner ring, so they never cross the stage labels
    for (var i = 0; i < n; i++) {
      var a1 = 2 * Math.PI * (i + 0.2) / n - Math.PI / 2, a2 = 2 * Math.PI * (i + 0.8) / n - Math.PI / 2;
      out += '<path d="M' + (C + r * Math.cos(a1)).toFixed(1) + "," + (CY + r * Math.sin(a1)).toFixed(1) + " A" + r + "," + r + " 0 0,1 " + (C + r * Math.cos(a2)).toFixed(1) + "," + (CY + r * Math.sin(a2)).toFixed(1) + '" fill="none" stroke="#343a40" stroke-width="3" marker-end="url(#ipArr)"/>';
    }
    s.stages.forEach(function (st, i) {
      var p = pt(i, R);
      out += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="30" fill="#fff9db" stroke="#f59f00" stroke-width="3"/>' +
        '<text x="' + p[0].toFixed(1) + '" y="' + (p[1] + 10).toFixed(1) + '" text-anchor="middle" class="sv-icon">' + st[0] + "</text>" + txt(p[0].toFixed(1), (p[1] < CY - 40 ? p[1] - 38 : p[1] + 48).toFixed(1), st[1], "sv-lab");   // top stage: label above
    });
    return { w: 340, h: 320, body: out };
  };

  KIT.timeline = function (s) {
    var ev = s.events, L = 70, R = 410, Y = 90, out = "";
    var lo = ev[0][0], hi = ev[ev.length - 1][0], X = function (y) { return L + (R - L) * (y - lo) / ((hi - lo) || 1); };
    out += '<line x1="' + (L - 10) + '" x2="' + (R + 10) + '" y1="' + Y + '" y2="' + Y + '" stroke="#343a40" stroke-width="4"/>';
    ev.forEach(function (e, i) {
      var x = X(e[0]).toFixed(1), up = i % 2 === 0;
      out += '<circle cx="' + x + '" cy="' + Y + '" r="7" fill="#f76707" stroke="#343a40" stroke-width="2"/>' + txt(x, up ? Y - 42 : Y + 30, String(e[0]), "sv-title") + txt(x, up ? Y - 20 : Y + 52, e[1], "sv-lab");
    });
    return { w: 480, h: 160, body: out };
  };

  KIT.thermo = function (s) {
    var min = s.min || 0, max = s.max || 100, step = s.step || 10, T = 20, B = 240, X = 60, out = "";
    var Y = function (v) { return B - (B - T) * (v - min) / (max - min); };
    out += '<rect x="' + (X - 12) + '" y="' + (T - 8) + '" width="24" height="' + (B - T + 16) + '" rx="12" fill="#fff" stroke="#343a40" stroke-width="3"/>' +
      '<rect x="' + (X - 6) + '" y="' + Y(s.v).toFixed(1) + '" width="12" height="' + (B + 14 - Y(s.v)).toFixed(1) + '" fill="#e03131"/>' +
      '<circle cx="' + X + '" cy="' + (B + 22) + '" r="20" fill="#e03131" stroke="#343a40" stroke-width="3"/>';
    for (var v = min; v <= max; v += step) out += '<line x1="' + (X + 12) + '" x2="' + (X + 24) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="#343a40" stroke-width="2"/>' + txt(X + 30, Y(v) + 5, v + (s.unit || ""), "sv-num", "start");
    return { w: 150, h: 280, body: out };
  };

  function draw(spec, alt) {
    var k = KIT[spec && spec.k];
    if (!k) return "";
    var p = k(spec);
    return '<svg class="ip-svg" style="max-width:' + Math.round(p.w * 1.4) + 'px" viewBox="0 0 ' + p.w + " " + p.h + '" role="img" aria-label="' + esc(alt || "") + '" xmlns="http://www.w3.org/2000/svg">' + p.body + "</svg>";
  }
  var api = { draw: draw, kinds: Object.keys(KIT) };
  root.IP_SVG = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : this);
