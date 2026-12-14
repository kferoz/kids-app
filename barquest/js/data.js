/* ============================================================
   Gigglebeak Bar Model Quest: content (data only, no logic)
   ------------------------------------------------------------
   worksheets  the printed problems. To add a new day's page, add
               rows with a new `sheet` letter:
                 equal: { id, sheet, type:"equal", text, total, n, u, item, unit, units }
                 ratio: { id, sheet, type:"ratio", text, total, k, u, ask:"small"|"large",
                          small:{label}, large:{label} }
                 chain: { id, sheet, type:"chain", gen, args:{...}, text, note? }
                        gen = a generator name in logic.js GEN; args = its fixed
                        numbers and words (see that generator). note = a small
                        line shown on the problem (e.g. a typo on the page).
               test/barquest.js checks every row's numbers add up.
   jokes / praise / oops / tips: {n} = the child's name.
   lessons     slides; bar = rows for the bar model (see logic.js
               barRows shape), think = pause with a reveal button.
   ============================================================ */
(function (root) {
  "use strict";
  var D = {};

  D.worksheets = [
    { id: "A1", sheet: "A", type: "ratio", total: 32, k: 3, u: 8, ask: "small", small: { label: "Blue marbles" }, large: { label: "Red marbles" },
      text: "Maya has 32 red and blue marbles in all. She has 3 times as many red marbles as blue marbles. How many blue marbles does Maya have?" },
    { id: "A2", sheet: "A", type: "ratio", total: 45, k: 4, u: 9, ask: "small", small: { label: "Oranges" }, large: { label: "Apples" },
      text: "Leo picked 45 apples and oranges altogether. He picked 4 times as many apples as oranges. How many oranges did Leo pick?" },
    { id: "A3", sheet: "A", type: "ratio", total: 30, k: 5, u: 5, ask: "small", small: { label: "Cats" }, large: { label: "Dogs" },
      text: "There are 30 dogs and cats at the pet shelter in all. There are 5 times as many dogs as cats. How many cats are at the shelter?" },
    { id: "A4", sheet: "A", type: "ratio", total: 28, k: 6, u: 4, ask: "small", small: { label: "Stamps" }, large: { label: "Stickers" },
      text: "Sam collected 28 stickers and stamps in all. He has 6 times as many stickers as stamps. How many stamps does Sam have?" },
    { id: "B1", sheet: "B", type: "equal", total: 28, n: 4, u: 7, item: "pages", unit: "day", units: "days",
      text: "Mr. Davis read a total of 28 pages in 4 days. He read an equal number of pages each day. How many pages did he read each day?" },
    { id: "B2", sheet: "B", type: "ratio", total: 36, k: 2, u: 12, ask: "small", small: { label: "Nora" }, large: { label: "Leo" },
      text: "Mrs. Gomez gave 36 stickers to Nora and Leo. Leo received twice as many stickers as Nora. How many stickers did Nora receive?" },
    { id: "B3", sheet: "B", type: "equal", total: 35, n: 7, u: 5, item: "miles", unit: "day", units: "days",
      text: "Elena walked a total of 35 miles in 7 days. She walked an equal number of miles each day. How many miles did Elena walk each day?" },
    { id: "B4", sheet: "B", type: "ratio", total: 32, k: 3, u: 8, ask: "small", small: { label: "Sam" }, large: { label: "Zoe" },
      text: "Sam and Zoe picked 32 apples altogether. Zoe picked 3 times as many apples as Sam. How many apples did Sam pick?" },
    { id: "B5", sheet: "B", type: "equal", total: 48, n: 6, u: 8, item: "eggs", unit: "day", units: "days",
      text: "A baker used a total of 48 eggs in 6 days. He used an equal number of eggs each day. How many eggs did he use each day?" },
    { id: "B6", sheet: "B", type: "ratio", total: 27, k: 2, u: 9, ask: "small", small: { label: "Jay" }, large: { label: "Mia" },
      text: "Coach Kim gave 27 tennis balls to Jay and Mia. Mia received twice as many tennis balls as Jay. How many tennis balls did Jay receive?" },
    { id: "B7", sheet: "B", type: "equal", total: 45, n: 5, u: 9, item: "dollars", unit: "week", units: "weeks",
      text: "Toby saved a total of 45 dollars in 5 weeks. He saved an equal amount of money each week. How much money did Toby save each week?" },
    { id: "B8", sheet: "B", type: "ratio", total: 40, k: 4, u: 8, ask: "small", small: { label: "Ben" }, large: { label: "Lily" },
      text: "Ben and Lily folded 40 paper cranes in all. Lily folded 4 times as many cranes as Ben. How many paper cranes did Ben fold?" },
    { id: "B9", sheet: "B", type: "equal", total: 63, n: 9, u: 7, item: "tests", unit: "day", units: "days",
      text: "Ms. Park graded a total of 63 tests in 9 days. She graded an equal number of tests each day. How many tests did she grade each day?" },
    { id: "B10", sheet: "B", type: "ratio", total: 28, k: 3, u: 7, ask: "small", small: { label: "Ava" }, large: { label: "Max" },
      text: "Uncle Ray shared 28 grapes between Ava and Max. Max got 3 times as many grapes as Ava. How many grapes did Ava get?" },
    // Chapter 6 review. Answers are computed from the numbers (the child's handwritten answers were not used as the key).
    { id: "C1", sheet: "C", type: "chain", gen: "groups_total", args: { per: 12, n: 5, item: "comic books", grp: "box", grps: "boxes", who: "Edward", pr: "he" },
      text: "There are 12 comic books in a box. Edward bought 5 boxes of comic books. How many comic books did he buy in all?" },
    { id: "C2", sheet: "C", type: "chain", gen: "groups_count", args: { per: 8, n: 5, item: "wheels", grp: "bus", grps: "buses", who: "John", pr: "he" },
      text: "A bus has 8 wheels. John washed 40 bus wheels in a morning. How many buses did he wash?" },
    { id: "C3", sheet: "C", type: "chain", gen: "times_total", args: { k: 3, u: 12, s: "Tiana", l: "Judy", item: "cookies" },
      text: "Judy has 3 times as many cookies as Tiana. Tiana has 12 cookies. How many cookies do they have in all?" },
    { id: "C4", sheet: "C", type: "chain", gen: "difference", args: { k: 2, u: 4, s: "Cody", l: "Henry", item: "shirts" },
      text: "Henry has twice as many shirts as Cody. Cody has 4 fewer shirts than Henry. How many shirts do they have in all?" },
    { id: "C5", sheet: "C", type: "chain", gen: "short", args: { a: 4, b: 3, s: 3, item: "squishies", grp: "friends", who: "Hannah", pr: "she" },
      text: "Hannah wants to give 4 squishies to each of her 3 friends, but she is short of 3 squishies. How many squishies does she have?" },
    { id: "C6", sheet: "D", type: "chain", gen: "times_total", args: { k: 3, u: 27, s: "Erin", l: "Erin's brother", item: "pokemon cards" },
      text: "Erin has 27 pokemon cards. Her brother has 3 times as many pokemon cards. How many pokemon cards do they have in all?" },
    { id: "C7", sheet: "D", type: "chain", gen: "divmult", args: { n: 4, u: 7, m: 2, item: "dollars", grp: "jar", grps: "jars", act: "spent", who: "Musa", pr: "he" },
      text: "Musa had 28 dollars. He divided the money equally among 4 jars. He spent the money from 2 of the jars. How much money did Musa spend?",
      note: "The page says \"Liam\" in the last line. It means Musa." },
    { id: "C8", sheet: "D", type: "chain", gen: "subdiv", args: { total: 150, g: 108, n: 7, u: 6, item: "buttons", grp: "pack", grps: "packs", did: "gave away", short: "gave", who: "Tessa", pr: "she" },
      text: "Tessa had 150 buttons. She gave 108 buttons to her friend. She put the remaining buttons equally into 7 packs. How many buttons did Tessa put in each pack?",
      note: "The page mixes up buttons and beads, and Tessa and Kristy. It is one story: Tessa and her buttons." },
    { id: "C9", sheet: "D", type: "chain", gen: "muldiv", args: { a: 12, b: 2, n: 6, item: "Capri-Suns", grp: "box", grps: "boxes", who: "Sam", pr: "he" },
      text: "Sam buys 2 boxes of Capri-Suns. Each box contains 12 Capri-Suns. The Capri-Suns are shared equally among 6 children. How many Capri-Suns does each child get?" }
  ];
  D.sheets = { A: "Page A · Twice and times as many", B: "Page B · Mixed problems", C: "Chapter 6 review · Problems 1–5", D: "Chapter 6 review · Problems 6–9" };

  D.jokes = [
    { q: "Why did the bird join the math club?", a: "Because it was great at counting its tweets!" },
    { q: "Why was the math book sad?", a: "It had too many problems!" },
    { q: "What do you call a bird that loves bar models?", a: "A tape-pecker!" },
    { q: "Why did the two 4s skip lunch?", a: "They already 8!" },
    { q: "What is a bird's favorite kind of math?", a: "Owl-gebra!" },
    { q: "Why did the student bring a ladder to math class?", a: "To get to the high-er numbers!" },
    { q: "What do you call a parrot that gets every problem right?", a: "A smarty-parrot!" },
    { q: "Why was 6 afraid of 7?", a: "Because 7, 8, 9!" },
    { q: "How do birds do division?", a: "They split the worms into equal beaks!" },
    { q: "What did the zero say to the eight?", a: "Nice belt!" },
    { q: "Why did the chicken cross the bar model?", a: "To get to the other unit!" },
    { q: "What flies and is great at sharing?", a: "A di-vulture!" },
    { q: "Why do plants hate math?", a: "Because it gives them square roots!" },
    { q: "What do you call a bird that's always on time?", a: "A clock-a-doodle-doo!" },
    { q: "Why was the equal sign so humble?", a: "Because it knew it wasn't greater than or less than anyone!" },
    { q: "What did the bar model say to the problem?", a: "Don't worry, I've got you covered, box by box!" }
  ];

  D.praise = [
    "Wing-credible, {n}!",
    "Beak-tacular thinking, {n}!",
    "You nailed it, {n}! Feathers up!",
    "Tweet tweet! That's right!",
    "Your brain is flapping super fast, {n}!",
    "Egg-cellent work!",
    "That bar model is beautiful, {n}!",
    "You're soaring now!",
    "Bird-brain? No way. Big brain, {n}!",
    "Perfect peck! Right on target!"
  ];
  D.oops = [
    "Hmm, not quite, {n}. Mistakes are how brains grow!",
    "Good try! Let's look at the bar again.",
    "Oopsie feathers! Let's think one more time.",
    "Almost! Every try makes your brain stronger."
  ];
  D.tips = [
    "Tip: the smaller amount always gets just 1 unit.",
    "Tip: count ALL the units, in both bars, before you divide.",
    "Tip: when it says twice as many, the bigger bar gets 2 units.",
    "Tip: always check! Put your units back together to make the total.",
    "Tip: equal parts means every box holds the same number.",
    "Tip: equal groups joined together? Multiply. Splitting a total into equal groups? Divide.",
    "Tip: in a two-step story, ask: what do I need to know FIRST?",
    "Tip: short of 3 means 3 fewer than you need."
  ];

  D.lessons = {
    equal: { title: "Equal Parts", slides: [
      { say: "A bar model is a picture of a story. Mr. Davis read 28 pages in 4 days. He read the same number of pages each day.",
        bar: { rows: [{ label: "Pages", n: 1, cls: "equal", vals: [""], dashed: true }], brace: "28 in all" } },
      { say: "4 days means 4 equal units. Each day gets one box. All the boxes together make 28.",
        bar: { rows: [{ label: "Pages", n: 4, cls: "equal", vals: ["?", "?", "?", "?"] }], brace: "28 in all" } },
      { say: "Think first. How many pages go in one box?", think: true,
        reveal: "28 ÷ 4 = 7. Each box is 7 pages!",
        bar: { rows: [{ label: "Pages", n: 4, cls: "equal", vals: [7, 7, 7, 7] }], brace: "28 in all" } },
      { say: "Always check! 7 × 4 = 28. It checks out, so he read 7 pages each day.",
        bar: { rows: [{ label: "Pages", n: 4, cls: "equal", vals: [7, 7, 7, 7], tag: "= 28" }], brace: "28 in all" } }
    ] },
    twice: { title: "Twice as Many", slides: [
      { say: "Leo and Nora picked 36 apples altogether. Nora picked twice as many apples as Leo.",
        bar: { rows: [{ label: "Leo", n: 1, cls: "plain", vals: [""], dashed: true }, { label: "Nora", n: 1, cls: "plain", vals: [""], dashed: true }], brace: "36 in all" } },
      { say: "Leo has less, so Leo gets 1 unit. Twice as many means Nora gets 2 units.",
        bar: { rows: [{ label: "Leo", n: 1, cls: "small", vals: ["?"] }, { label: "Nora", n: 2, cls: "large", vals: ["?", "?"] }], brace: "36 in all" } },
      { say: "Think first. How many units are there in all?", think: true,
        reveal: "1 + 2 = 3 units. Don't forget Leo's unit!",
        bar: { rows: [{ label: "Leo", n: 1, cls: "small", vals: ["1"] }, { label: "Nora", n: 2, cls: "large", vals: ["2", "3"] }], brace: "36 in all" } },
      { say: "Think first. 36 shared into 3 units. How much is one unit?", think: true,
        reveal: "36 ÷ 3 = 12. Leo picked 12 apples, and Nora picked 24!",
        bar: { rows: [{ label: "Leo", n: 1, cls: "small", vals: [12], tag: "= 12" }, { label: "Nora", n: 2, cls: "large", vals: [12, 12], tag: "= 24" }], brace: "36 in all" } }
    ] },
    times: { title: "Times as Many", slides: [
      { say: "Maya has 32 red and blue marbles in all. She has 3 times as many red marbles as blue marbles.",
        bar: { rows: [{ label: "Red", n: 1, cls: "plain", vals: [""], dashed: true }, { label: "Blue", n: 1, cls: "plain", vals: [""], dashed: true }], brace: "32 in all" } },
      { say: "Blue is the smaller amount, so blue gets 1 unit. 3 times as many means red gets 3 units.",
        bar: { rows: [{ label: "Blue", n: 1, cls: "small", vals: ["?"] }, { label: "Red", n: 3, cls: "large", vals: ["?", "?", "?"] }], brace: "32 in all" } },
      { say: "Think first. How many units in both bars?", think: true,
        reveal: "1 + 3 = 4 units in all. 32 ÷ 4 = 8, so one unit is 8.",
        bar: { rows: [{ label: "Blue", n: 1, cls: "small", vals: [8] }, { label: "Red", n: 3, cls: "large", vals: [8, 8, 8] }], brace: "32 in all" } },
      { say: "Need the bigger part? Multiply! Red has 3 units of 8, and 3 × 8 = 24. Check: 8 + 24 = 32.",
        bar: { rows: [{ label: "Blue", n: 1, cls: "small", vals: [8], tag: "= 8" }, { label: "Red", n: 3, cls: "large", vals: [8, 8, 8], tag: "= 24" }], brace: "32 in all" } }
    ] },
    groups: { title: "Groups and Totals", slides: [
      { say: "There are 12 comic books in each box. Edward bought 5 boxes. Each box is one equal group.",
        bar: { rows: [{ label: "Boxes", n: 5, cls: "equal", vals: [12, 12, 12, 12, 12] }], brace: "? in all" } },
      { say: "Think first. To find how many in all, do we add, subtract, multiply or divide?", think: true,
        reveal: "Equal groups put together: multiply! 5 × 12 = 60 comic books.",
        bar: { rows: [{ label: "Boxes", n: 5, cls: "equal", vals: [12, 12, 12, 12, 12] }], brace: "60 in all" } },
      { say: "Now flip it around. A bus has 8 wheels. John washed 40 wheels. We know the total and the size of each group.",
        bar: { rows: [{ label: "Wheels", segs: [{ w: 8, txt: "8", cls: "equal" }, { w: 32, txt: "? more groups of 8", cls: "dash" }] }], brace: "40 in all" } },
      { say: "Think first. Which operation finds how many buses?", think: true,
        reveal: "Divide! 40 ÷ 8 = 5 buses. Check: 5 × 8 = 40.",
        bar: { rows: [{ label: "Buses", n: 5, cls: "equal", vals: [8, 8, 8, 8, 8], tag: "5 buses" }], brace: "40 in all" } }
    ] },
    total: { title: "Find Them All", slides: [
      { say: "Judy has 3 times as many cookies as Tiana. Tiana has 12 cookies. This time we know the small one!",
        bar: { rows: [{ label: "Tiana", n: 1, cls: "small", vals: [12] }, { label: "Judy", n: 3, cls: "large", vals: [12, 12, 12] }], brace: "? in all" } },
      { say: "Think first. How many cookies does Judy have?", think: true,
        reveal: "3 × 12 = 36. Judy has 36 cookies.",
        bar: { rows: [{ label: "Tiana", n: 1, cls: "small", vals: [12], tag: "= 12" }, { label: "Judy", n: 3, cls: "large", vals: [12, 12, 12], tag: "= 36" }], brace: "? in all" } },
      { say: "Think first. How many cookies do they have in all?", think: true,
        reveal: "12 + 36 = 48. Or count the units: 4 units × 12 = 48!",
        bar: { rows: [{ label: "Tiana", n: 1, cls: "small", vals: [12], tag: "= 12" }, { label: "Judy", n: 3, cls: "large", vals: [12, 12, 12], tag: "= 36" }], brace: "48 in all" } },
      { say: "A tricky one: Henry has twice as many shirts as Cody, and Cody has 4 fewer. The extra unit is the difference, so one unit is 4. 3 units × 4 = 12 shirts in all.",
        bar: { rows: [{ label: "Cody", n: 1, cls: "small", vals: [4] }, { label: "Henry", n: 2, cls: "large", vals: [4, 4], hl: 1 }], brace: "12 in all", cap: "Difference: 1 unit = 4" } }
    ] },
    twostep: { title: "Two-Step Stories", slides: [
      { say: "Some stories need two steps. Always ask: what do I need to know FIRST? Musa had 28 dollars in 4 equal jars. He spent the money from 2 jars.",
        bar: { rows: [{ label: "Jars", n: 4, cls: "equal", vals: ["?", "?", "?", "?"] }], brace: "28 in all" } },
      { say: "Think first. Step 1: how much is in one jar?", think: true,
        reveal: "28 ÷ 4 = 7 dollars in each jar.",
        bar: { rows: [{ label: "Jars", n: 4, cls: "equal", vals: [7, 7, 7, 7] }], brace: "28 in all" } },
      { say: "Think first. Step 2: he spent the money from 2 jars. How much did he spend?", think: true,
        reveal: "2 × 7 = 14 dollars spent.",
        bar: { rows: [{ label: "Jars", n: 4, cls: "equal", vals: [7, 7, 7, 7], hl: 2 }], brace: "28 in all", cap: "2 jars = 14" } },
      { say: "Short of means fewer than you need. Hannah needs 3 × 4 = 12 squishies, but she is short of 3. So she has 12 − 3 = 9.",
        bar: { rows: [{ label: "Needs", n: 3, cls: "equal", vals: [4, 4, 4], tag: "= 12" }, { label: "Has", segs: [{ w: 9, txt: "9", cls: "small" }, { w: 3, txt: "short 3", cls: "dash" }], tag: "= 9" }] } }
    ] }
  };

  if (typeof module !== "undefined" && module.exports) module.exports = D;
  else root.GB_DATA = D;
})(this);
