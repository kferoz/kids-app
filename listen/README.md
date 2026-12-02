# 🎧 Echo's Story Listener

Grade 3 listening comprehension with Echo the bat (CCSS SL.3.2: main ideas and details of a text read aloud). Plain HTML/CSS/JS, works offline, no build step. You'll find it on the Hub's AdHoc page, in Academy G3 English → "Main Idea and Details", and in All My Apps.

## An episode
1. **🎯 Mission.** Before listening, the kid gets one thing to listen for, plus super-ear tips (make a movie in your mind; listen for who, where, the problem and the solution).
2. **🎧 Listen.** A radio-style player. Each scene shows a **picture card and who is talking, never the words**. Every character has its own voice, set by speech pitch and rate (Bolt the robot is deep and slow; kids are high). The kid can ⏸ pause, 🔁 replay a scene, and hear it all again **once**.
3. **❓ Questions.** Two tries per question.
   - The mission question comes first, then detail questions (who, what, where, why, how they felt).
   - **Put the story in order**: tap 4 scene cards into order.
   - Then **what was it mostly about?**
   - **🎧 Hear that part again** replays the scene that holds the answer. This is a listening strategy, so using it doesn't cost the first-try point.
4. **🎉 Party.** Stars and the story's sticker. Finishing with no replays at all earns 👂 **Super Ears**. **📜 Read the story** finally shows the words.

## Stories

| Level | Stories |
|---|---|
| 1 | The Missing Sock, A Kite Named Sky, Peanut the Class Hamster |
| 2 | The Lemonade Plan, Rosa and Bolt the Robot, The Desert at Night |
| 3 | The Big Save, The Seed Library |
| 🏆 | **Listening Champion: The Lighthouse Storm** |

The Champion story has 10 questions. Getting 8 right on the first try earns the `champion` trophy, which is the **$1** challenge. 3 stars on every story earns `allstars`.

If the device can't speak, the stories show their words instead.

## Files
- `js/data.js`: stories. Each has `voices`, a `mission` (always `qs[0]`), `scenes` (picture, caption for the order game, and spoken lines tagged with a voice), `qs` (each with the scene that holds its answer) and `main`.
- `js/app.js`: the player, questions and party.
- Test: `node test/listen.js`. It checks:
  - every voice speaks and is defined
  - the mission comes first
  - each question points to a real scene
  - numbers are spelled out, so the voice reads them right
  - the Champion story has exactly 10 questions
  - the Admin count is right

Storage (per learner): `ls_points`, `ls_lessons` (with `ears`), `ls_stickers`, `ls_trophies`, `ls_stats` (`replays`, `superEars`), `ls_mute`.
