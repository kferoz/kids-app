# ✈️ Fern's Fluency Flyer

Grade 3 reading fluency (CCSS RF.3.4) with Captain Fern the fox. It uses **repeated reading**: the same passage is read three times, with a model reading in between. Plain HTML/CSS/JS, works offline, no build step.

It shows up on the Hub's AdHoc page, in Academy G3 English → "Reading Fluency" (next to Read-Aloud Rocket), and in All My Apps.

## How it differs from Read-Aloud Rocket
Rocket times one read of each paragraph inside its story units. Fluency Flyer is about **growth on one passage**:
1. a cold read
2. Fern reads it in phrases
3. two more reads
4. a chart of the three reads

## A flight
1. **🛫 Read 1 (cold read).** The mic marks each word as it is heard, while a timer runs. Two scores come out:
   - **WCPM** = words read right ÷ minutes. The clock runs until the last new word is heard, so a quiet pause at the end doesn't count against the reader.
   - **accuracy** = words right ÷ words reached.

   The plane flies up the sky meter toward the 🎯 goal line.
2. **🎧 Listen.** Fern reads phrase by phrase, and each "scoop" lights up as she reads it. The words missed in Read 1 become tap-to-hear chips.
3. **🛫 Read 2 and 🛫 Read 3.** The scoops are drawn under the phrases, and Fern shows "+N faster!".
4. **🏁 Land.** A bar chart of the three reads against the goal line, then a one-question comprehension check. Stars:

   | Star | How to earn it |
   |---|---|
   | ⭐ | Landing |
   | ⭐ | 95%+ of words right on any read |
   | ⭐ | Reaching the season goal, or reading 20%+ faster than Read 1 |

**Fixing marks:** after any read, tap a word to switch it between right and missed. The numbers update straight away, so a grown-up can correct the mic.

**No mic:** a grown-up taps ▶️ / ⏹️ for timing and taps the missed words.

**Goals:** Grade 3, 50th percentile (Hasbrouck & Tindal, 2017):

| Season | Words a minute |
|---|---|
| Fall (Sep–Nov) | 83 |
| Winter (Dec–Feb) | 97 |
| Spring (Mar–Aug) | 112 |

**Trophies:**
- **Jet Pilot**: 112+ WCPM with 95%+ accuracy on a Long Haul flight. This is the **$1** challenge.
- **Ace Pilot**: 3 stars on all 12 flights.

## Flights
12 original passages, alternating story and facts:

| Level | Flights | Words |
|---|---|---|
| Short Hops | f1–f4 | 65–69 |
| Cross-Country | f5–f8 | 82–83 |
| Long Haul | f9–f12 | 88–103 |

` / ` marks the phrases. Numbers are spelled out, because the recogniser hears them as digits.

## Files
- `js/data.js`: flights, levels, norms.
- `js/app.js`: screens, scoring, chart.
- `js/listener.js`: a copy of `readrocket/js/listener.js`, with these changes:
  - `opt.quiet`, the pause before a long read stops (5 s here)
  - flight names added to the sound-alike list
  - an all-heard stop that only stops its own session
- Test: `node test/fluency.js`.

Storage (per learner): `fl_points`, `fl_flights`, `fl_stickers`, `fl_trophies`, `fl_stats`, `fl_log` (every read: day, flight, read number, WCPM, accuracy; last 300), `fl_mute`.
