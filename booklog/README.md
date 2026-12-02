# 📚 Benny's Book Buddy

A reading log for **real books**, with Benny the bookworm. It builds the habit of reading on your own (CCSS RL.3.10 / RI.3.10). Plain HTML/CSS/JS, works offline, no build step. You'll find it:
- on the Hub's AdHoc page
- in Academy G3 English → "Characters and Point of View"
- in All My Apps

## What the kid does
- **➕ Add a book:**
  - title and author (optional)
  - kind of book: story, facts, funny, fantasy, mystery, comic, poems, real person or animals
  - a cover emoji and colour
- **⏱️ Start reading timer:** pick a book, then read while a cozy clock counts up. ⏸ pauses it for breaks. **✅ I'm done** opens the log with the minutes filled in.
- **✍️ Log my reading:** also works for reading done away from the tablet. It records:
  - minutes (quick buttons or ±)
  - pages, if you want
  - a mood
  - **one reflection question**: story questions ("What do you think will happen next? Why?") or facts questions ("What is one new fact you learned?"), and both for animal books. Answer by typing, or by speaking with 🎤 where the browser supports speech recognition.
- **🎉 I finished it!** opens a **book report**: stars, the whole book in ONE sentence (required), a favourite part or fact, a favourite character, and "tell a friend?". The report shows on the book's page.
- **Home** shows today's goal ring (15 minutes by default; ⚙️ can set 10/15/20/30), the 🔥 streak of days meeting the goal, and a worm rank from 🥚 to 🦅 by total minutes.
- **Other pages:**
  - **📚 Bookshelf:** "Reading now" and "Finished" shelves. Tap a book to see its notes and report.
  - **📅 Calendar:** ⭐ marks days the goal was met.
  - **🏅 Badges:** 13 in all.

## Rules that keep it honest
- No more than **240 minutes a day** can be logged.
- A book report needs its one-sentence summary.
- The **$1** challenge (`js/dollars.js`) is the `book-10` badge: 10 finished books, **each with a book report**.
- Admin's Book Buddy card shows books finished, reports, minutes, reflections and the last book. Grown-ups can open the reports on each book's page to check them.
- Book titles and notes are always shown escaped. Admin escapes progress labels because this app's labels contain text the kid typed.

## Files
- `js/data.js`: genres, covers, prompts, moods, badges (each with its own `test(stats)`) and worm ranks.
- `js/app.js`: all the screens.
- Test: `node test/booklog.js`. It checks that:
  - every badge can be won, and none is won with no reading
  - `book-10` needs reports
  - the $1 rule exists in `js/dollars.js`
- `?day=+N` moves "today", for tests only.

Storage (per learner): `bl_books`, `bl_log`, `bl_settings` (`goal`), `bl_trophies` (badge ids), `bl_points`, `bl_mute`.
