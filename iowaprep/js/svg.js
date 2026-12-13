/* ============================================================
   Scout's Test Trek: SVG picture kit
   ------------------------------------------------------------
   IP_SVG.draw(spec, alt) → an <svg role="img"> string.
   spec.k picks the picture:
     bar    { title, bars: [[label, value], …], max, step }
     clock  { h, m }
   Phase 3 adds ruler, number line, fraction strip, pictograph,
   array and grid shapes. Every picture needs alt text (the item's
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

  function draw(spec, alt) {
    var k = KIT[spec && spec.k];
    if (!k) return "";
    var p = k(spec);
    return '<svg class="ip-svg" viewBox="0 0 ' + p.w + " " + p.h + '" role="img" aria-label="' + esc(alt || "") + '" xmlns="http://www.w3.org/2000/svg">' + p.body + "</svg>";
  }
  var api = { draw: draw, kinds: Object.keys(KIT) };
  root.IP_SVG = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : this);
