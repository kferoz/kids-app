/* admin/iowa-report.html#<kid id>: a printable Scout's Test Trek report for one learner.
   Everything comes from IPReport.build (iowaprep/js/report.js), the same numbers as the Admin 🧭 Iowa Prep tab. */
(function () {
  "use strict";
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const read = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  function render() {
    const id = decodeURIComponent(location.hash.slice(1)), kid = read("hub_kids", []).find(k => String(k.id) === id);
    if (!kid) { $("#out").innerHTML = `<p class="err">That learner was not found. <a href="index.html">Back to Admin</a></p>`; return; }
    const kg = ["pk", "kg", "g1"].includes(kid.grade);      // the Kindergarten trek (Scout's Test Trek Jr.)
    const cfg = read(kg ? "hub_iowa_kg" : "hub_iowa", {}) || {}, v = read("k" + id + (kg ? "::ipk_v1" : "::ip_v1"), {}) || {};
    const R = window.IPReport.build(v, { off: cfg.off || [], date: cfg.date, track: kg ? "kg" : "g3" });
    const today = new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
    document.title = kid.name + " · Iowa-style practice report · " + today;
    $("#bar").hidden = false;
    const camp = c => R.camps.find(x => x.id === c) || { emoji: "", name: c };
    const BAND = d => d.right / Math.max(1, d.n) >= 0.99 ? "🌳 Strong" : d.right / Math.max(1, d.n) >= 0.6 ? "🌿 Growing" : "🌱 Just starting";
    $("#out").innerHTML = `<article class="sheet">
      <h1>🧭 Scout's Test Trek: practice report</h1>
      <p class="meta"><b>${esc(kid.name)}</b> · ${kg ? "Kindergarten (Jr. trek, Levels 5–6 style)" : "Grade 3"} · ${esc(today)}${cfg.date ? " · test date " + esc(cfg.date) : ""}</p>
      <p class="note">Iowa-style practice made for this app. These are learning results only: they are not Iowa Assessments scores and do not predict them.</p>
      <div class="stats"><span><b>${R.quests}</b> quests</span><span><b>${R.answers}</b> answers</span><span><b>${R.firstTryPct}%</b> right on the first try</span><span><b>${R.hintPct}%</b> with a hint</span><span><b>${R.stickers}</b> stickers</span></div>
      ${R.plan.focus.length ? `<p>This week's focus: <b>${R.plan.focus.map(c => camp(c).emoji + " " + esc(camp(c).name)).join(" and ")}</b></p>` : ""}
      <h2>🏡 Next 3 things to do at home</h2>
      ${R.next.length ? "<ol>" + R.next.map(n => `<li><b>${n.emoji} ${esc(n.name)}</b> (${esc(n.camp)}, ${esc(n.why)})<br>${esc(n.tip)}${n.example ? `<br><span class="note">Example: ${esc(n.example)}</span>` : ""}${n.link ? `<br><span class="note">Practice: ${n.link.emoji} ${esc(n.link.name)}</span>` : ""}</li>`).join("") + "</ol>" : "<p>Start a quest first.</p>"}
      <h2>🌳 Skill map</h2>
      <table><thead><tr><th>Camp</th><th>Skill</th><th>Level</th><th>Answers</th><th>First try</th><th>Hints</th></tr></thead><tbody>
      ${R.camps.map(c => c.skills.map((s, i) => `<tr>${i ? "" : `<td rowspan="${c.skills.length}">${c.emoji} ${esc(c.name)}</td>`}<td>${esc(s.name)}</td><td class="lv" style="background:${s.color}">${s.leaf} ${esc(s.level)}</td><td>${s.n}</td><td>${s.n ? s.acc + "%" : "–"}</td><td>${s.n ? s.hint + "%" : "–"}</td></tr>`).join("")).join("")}
      </tbody></table>
      <h2>🙂 Confidence vs. results</h2>
      <table><thead><tr><th>Quest felt…</th><th>Quests</th><th>First-try right</th></tr></thead><tbody>
      ${[["easy", "😀 Easy"], ["ok", "🙂 Getting it"], ["tricky", "😬 Tricky"]].map(f => `<tr><td>${f[1]}</td><td>${R.conf[f[0]].n}</td><td>${R.conf[f[0]].n ? R.conf[f[0]].acc + "%" : "–"}</td></tr>`).join("")}
      </tbody></table>
      ${R.flags.length ? "<ul>" + R.flags.map(f => `<li>${esc(f.text)}</li>`).join("") + "</ul>" : ""}
      <h2>🔎 Starting Check & 📝 practice tests</h2>
      ${Object.keys(R.diag).length ? "<p>Starting Check: " + Object.keys(R.diag).map(c => `${camp(c).emoji} ${esc(camp(c).name)} ${BAND(R.diag[c])}`).join(" · ") + "</p>" : "<p>Starting Check not taken yet.</p>"}
      <p>Big Practice Test: ${R.tests.sections} of ${R.camps.length} sections done${R.tests.best != null ? ", best whole test " + R.tests.best + "%" : ""}.
      ${Object.keys(R.tests.mini).length ? "Mini tests: " + Object.keys(R.tests.mini).map(c => `${camp(c).emoji} ${esc(camp(c).name)} best ${R.tests.mini[c].best}%`).join(" · ") : ""}</p>
    </article>`;
  }
  function start() {
    render();
    window.addEventListener("hashchange", render);
    $("#printBtn").addEventListener("click", () => {
      if (window.AndroidBridge && AndroidBridge.printPage) AndroidBridge.printPage(document.title);   // the APK prints natively
      else window.print();
    });
  }
  document.addEventListener("DOMContentLoaded", () => AdminPin.gate({ title: "Iowa practice report", back: "index.html", onOpen: start }));
})();
