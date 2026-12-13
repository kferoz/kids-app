/* ============================================================
   Scout's Test Trek: Test Tour items (one of every format)
   ------------------------------------------------------------
   fmt mistake   o = 3 parts + "No mistakes"   (spelling, caps, punctuation)
   fmt usage     q holds [[the underlined part]]; last o = "Correct as it is"
   fmt notgiven  o = 4 answers + "Not given"   (math computation)
   fmt listen    say = what Scout reads aloud; q = the short on-screen ask
   fmt pic       svg = an IP_SVG spec; alt = what the picture shows
   These keep their option order (the real test does too), so `a`
   must vary between items; the content test checks that.
   ============================================================ */
(function (root) {
  "use strict";
  var IP = root.IP || require("./data.js");
  function T(o) { o.sub = "tour"; return o; }

  IP.addItems([
    /* bubbles */
    T({ id: "tb1", skill: "t-bubble", d: "e", fmt: "mc4", q: "Warm-up! Which animal says \"moo\"? Tap it and watch its bubble fill in.", o: ["cow", "cat", "duck", "dog"], a: 0, hint: "Think of a farm.", why: "A cow says moo. See the bubble under the choices? It filled in!" }),
    T({ id: "tb2", skill: "t-bubble", d: "e", fmt: "mc4", q: "On a paper test, how should a filled-in bubble look?", o: ["● dark and full", "✓ a check mark", "◐ half filled", "✗ an X"], a: 0, hint: "The machine reading it needs to see a full, dark circle.", why: "Fill the whole bubble dark. Checks, X's and half bubbles might not count." }),
    T({ id: "tb3", skill: "t-bubble", d: "m", fmt: "mc4", q: "You want to change an answer on a paper test. What should you do?", o: ["Erase the old mark all the way, then fill the new bubble", "Fill in both bubbles", "Draw an arrow to the new answer", "Cross out the old bubble with an X"], a: 0, hint: "Only ONE bubble may be filled per question.", why: "Erase it cleanly so only one bubble is filled." }),

    /* the question types */
    T({ id: "tf1", skill: "t-formats", d: "e", fmt: "mistake", q: "Spelling: find the word that is spelled WRONG. If all are right, choose \"No mistakes\".", o: ["happy", "jumpt", "table", "No mistakes"], a: 1, hint: "Say each word slowly. Which one looks funny?", why: "\"Jumped\" is spelled j-u-m-p-e-d. The -ed ending sounds like /t/ but is spelled ed." }),
    T({ id: "tf2", skill: "t-formats", d: "m", fmt: "mistake", q: "Capital letters: find the part with a mistake. If there is none, choose \"No mistakes\".", o: ["On monday we", "went to the zoo", "with Aunt Rosa.", "No mistakes"], a: 0, hint: "Days of the week always start with a capital.", why: "Monday needs a capital M." }),
    T({ id: "tf3", skill: "t-formats", d: "m", fmt: "mistake", q: "Punctuation: find the part with a mistake. If there is none, choose \"No mistakes\".", o: ["Ben has a red ball.", "He throws it high.", "Can you catch it?", "No mistakes"], a: 3, hint: "Check the end of every sentence.", why: "Every sentence ends with the right mark, so \"No mistakes\" is right. That choice can be the answer!" }),
    T({ id: "tf4", skill: "t-formats", d: "m", fmt: "usage", q: "Which is the best way to write the underlined part? Yesterday, Sam [[runned]] to the bus stop.", o: ["ran", "runs", "running", "Correct as it is"], a: 0, hint: "Yesterday Sam…", why: "Yesterday means the past, and the past of run is ran: \"Yesterday, Sam ran to the bus stop.\"" }),
    T({ id: "tf5", skill: "t-formats", d: "m", fmt: "notgiven", q: "6 + 7 =", o: ["12", "14", "15", "11", "Not given"], a: 4, hint: "Work it out first, THEN look for your answer.", why: "6 + 7 = 13. 13 is not in the list, so the answer is E, Not given." }),
    T({ id: "tf6", skill: "t-formats", d: "e", fmt: "listen", q: "🎧 Listen to Scout, then choose the answer.", say: "Listen carefully. Kim put on her boots and her raincoat, and she took her umbrella. What was the weather like?", o: ["Rainy", "Sunny and hot", "Snowy", "Foggy"], a: 0, hint: "Boots, a raincoat, an umbrella…", why: "Boots, a raincoat and an umbrella are for rainy weather." }),
    T({ id: "tf7", skill: "t-formats", d: "e", fmt: "pic", q: "Which pet do the most kids in Room 12 have?", svg: { k: "bar", title: "Pets in Room 12", bars: [["Dogs", 6], ["Cats", 4], ["Fish", 2], ["Birds", 1]], max: 6 }, alt: "Bar graph, Pets in Room 12: dogs 6, cats 4, fish 2, birds 1.", o: ["Dogs", "Cats", "Fish", "Birds"], a: 0, hint: "Find the tallest bar.", why: "The tallest bar is Dogs, 6 kids." }),
    T({ id: "tf8", skill: "t-formats", d: "m", fmt: "pic", q: "What time does the clock show?", svg: { k: "clock", h: 3, m: 30 }, alt: "A clock. The short hand is between 3 and 4. The long hand points to 6.", o: ["6:15", "3:30", "4:30", "3:06"], a: 1, hint: "The short hand shows the hour. The long hand on 6 means 30 minutes.", why: "The short hand is past 3, the long hand is on 6 (30 minutes): 3:30." }),

    /* smart tricks */
    T({ id: "tt1", skill: "t-tips", d: "e", fmt: "mc4", q: "You are not sure of an answer. What is a smart thing to do?", o: ["Cross out answers you know are wrong, then choose", "Leave it blank and stop", "Pick the longest answer", "Always pick C"], a: 0, hint: "Fewer choices = a better chance.", why: "Crossing out wrong answers leaves fewer to choose from." }),
    T({ id: "tt2", skill: "t-tips", d: "e", fmt: "mc4", q: "Before you choose an answer, you should…", o: ["read ALL the choices", "pick the first one that looks okay", "read only the question", "count the words"], a: 0, hint: "A better answer might be hiding at the end.", why: "Read every choice. The best one might be the last." }),
    T({ id: "tt3", skill: "t-tips", d: "m", fmt: "mc4", q: "One question is very hard. What can you do?", o: ["Make your best guess, then keep going", "Stop the whole test", "Spend all your time on it", "Skip every question after it"], a: 0, hint: "Other questions might be easy points.", why: "Take your best guess and move on. Come back at the end if there is time." }),
    T({ id: "tt4", skill: "t-tips", d: "m", fmt: "mc4", q: "A reading question asks about a story. Where can you find the answer?", o: ["Look back in the story", "Guess without looking", "Ask a friend", "Use only what you remember"], a: 0, hint: "The story is right there for you!", why: "You may look back in the story as much as you want. Good readers do!" })
  ]);
})(typeof window !== "undefined" ? window : this);
