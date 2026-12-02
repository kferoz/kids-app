/* ============================================================
   Benny's Book Buddy: settings, prompts and badges
   ------------------------------------------------------------
   A reading log for REAL books (CCSS RL.3.10 / RI.3.10: read
   widely, on your own). The kid adds books, logs reading sessions
   (timer or minutes), answers a short reflection prompt, writes a
   book report when a book is done, and builds a reading streak.
   Badge: id, emoji, name, how (shown when locked), test(stat)
     stat = {minutes, finished, reports, streak, best, genres, sessions, notes}
   Checked by test/booklog.js.
   ============================================================ */
(function (root) {
  "use strict";
  var GENRES = [
    { id: "story", e: "📖", name: "Story" }, { id: "facts", e: "🔬", name: "Facts" }, { id: "funny", e: "😂", name: "Funny" },
    { id: "fantasy", e: "🐉", name: "Fantasy" }, { id: "mystery", e: "🕵️", name: "Mystery" }, { id: "comic", e: "💬", name: "Comic" },
    { id: "poems", e: "📜", name: "Poems" }, { id: "real", e: "🧑", name: "Real person" }, { id: "animals", e: "🐾", name: "Animals" }
  ];
  var COVERS = ["📕", "📗", "📘", "📙", "🐉", "🦄", "🚀", "🦖", "🐱", "🐶", "🏰", "🧙", "🕵️", "⚽", "🌋", "🐳", "🤖", "🦸", "🌈", "🍕"];
  var COLORS = ["#e03131", "#1c7ed6", "#2f9e44", "#f08c00", "#7048e8", "#c2255c", "#0c8599", "#5c940d"];

  // reflection prompts: a fresh one each session, by kind of book
  var PROMPTS = {
    story: ["Who is your favorite character so far? Why?", "What is the problem in the story right now?", "What do you think will happen next? Why?",
      "How did a character feel today? How do you know?", "Where does the story happen? Describe it.", "Did a character make a good or bad choice? Why?",
      "What was the funniest or most exciting part today?", "If you were in the story, what would you do?"],
    facts: ["What is one new fact you learned today?", "What was the most surprising thing you read?", "What question do you still have about this topic?",
      "Tell a grown-up one thing you learned, in your own words.", "What do you want to learn more about?", "Was there a picture or chart that helped you? What did it show?"]
  };
  var MOODS = [["😍", "Loved it"], ["😀", "Fun"], ["🙂", "Okay"], ["😐", "Hmm"], ["😴", "Sleepy"]];

  function B(id, e, name, how, test) { return { id: id, e: e, name: name, how: how, test: test }; }
  var BADGES = [
    B("first-log", "🐛", "First Page", "Log your first reading time", function (s) { return s.sessions >= 1; }),
    B("min-100", "⏱️", "100 Minutes", "Read for 100 minutes in all", function (s) { return s.minutes >= 100; }),
    B("min-300", "⌛", "300 Minutes", "Read for 300 minutes in all", function (s) { return s.minutes >= 300; }),
    B("min-1000", "🏆", "1,000 Minutes", "Read for 1,000 minutes in all", function (s) { return s.minutes >= 1000; }),
    B("book-1", "📗", "Book Finisher", "Finish your first book", function (s) { return s.finished >= 1; }),
    B("book-5", "📚", "Bookworm", "Finish 5 books", function (s) { return s.finished >= 5; }),
    B("book-10", "🦋", "Book Butterfly", "Finish 10 books, each with a book report", function (s) { return s.reports >= 10; }),
    B("streak-3", "🔥", "3-Day Streak", "Meet your reading goal 3 days in a row", function (s) { return s.best >= 3; }),
    B("streak-7", "🌟", "Week of Reading", "Meet your reading goal 7 days in a row", function (s) { return s.best >= 7; }),
    B("streak-30", "👑", "Reading Royalty", "Meet your reading goal 30 days in a row", function (s) { return s.best >= 30; }),
    B("genres-3", "🧭", "Explorer", "Read 3 different kinds of books", function (s) { return s.genres >= 3; }),
    B("genres-6", "🗺️", "World Traveler", "Read 6 different kinds of books", function (s) { return s.genres >= 6; }),
    B("notes-10", "✍️", "Deep Thinker", "Answer 10 reading questions", function (s) { return s.notes >= 10; })
  ];
  // worm ranks by total minutes
  var RANKS = [[0, "🥚", "Book Egg"], [30, "🐛", "Little Bookworm"], [150, "🐛📚", "Busy Bookworm"], [400, "🪺", "Story Cocoon"], [800, "🦋", "Reading Butterfly"], [1500, "🦅", "Book Eagle"]];

  var CHEERS = ["Wiggle wiggle, great reading! 🐛", "Your brain grew today! 🧠", "Benny is so proud! 📚💛", "Page-turner power! ⚡", "Books are your superpower! 🦸"];

  var data = { genres: GENRES, covers: COVERS, colors: COLORS, prompts: PROMPTS, moods: MOODS, badges: BADGES, ranks: RANKS, cheers: CHEERS,
    goalDefault: 15, maxMinutesPerDay: 240 };
  root.BL_DATA = data;
  root.BL_BADGES = BADGES;              // kidbar.js shows earned badges as stickers
  if (typeof module !== "undefined" && module.exports) module.exports = data;
})(typeof window !== "undefined" ? window : globalThis);
