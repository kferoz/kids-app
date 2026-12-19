## FEATURE — Dr. Dandy's Life Cycle Lab (lifelab/, G3 science Unit 3 review) on the AdHoc page · 2026-12-18
- Storage prefix is `lcl_` because `ll_` belongs to Little Learners; main state is `lifelab_v1`, kept per unit.
- Content is JSON in a `.js` wrapper: `fetch` cannot read `.json` on file:// pages.
- Question ids hash the base wording: rewording `q` drops its trouble-spot record; changing `alts` does not.
- Validator needs 2+ wrong answers, except true/false and argument steps (source REASONING steps have only 1).
- Retry rounds never change the best score, so the $1 (18 of 20 in Mega Mix) must come from one full round.
- Admin card hardcodes 14 activities and reads only `units.unit3`; a new unit must update both.

## FINDING — Driven UI tests for AdHoc apps · 2026-12-18
- playwright-core already sits in `%LOCALAPPDATA%/npm-cache/_npx/<hash>/node_modules`; point `PLAYWRIGHT_CORE` there instead of installing.
- Never run `find /` in Git Bash to locate it: the scan exceeds the 2-minute tool timeout.
- Overflow checks miss mid-word breaks ("Reproductio/n") and strike-through over labels; look at contact sheets of screenshots.
- `overflow-wrap: anywhere` shrinks a grid column's min-content, so words split; size the column with `minmax(max-content, …)`.
- Grep a new storage prefix across every app first: two-letter prefixes are mostly taken.

## FEATURE — Wobble's Silly Books (sillybooks/, KG sight-word picture books) · 2026-12-15
- Must run as one lone `index.html`; `../js/*` hub scripts are optional extras, so guard every use.
- Storage prefix is `wsb_` because `sb_` belongs to Spelling Bee. Contract: sillybooks/PROMPTS.md.
- Pages may use only that book's targets + decodable words; "the" or "penguin" fails test/sillybooks.js in book 1.
- `due` in `wsb_words` clears only on a first-try hit in the 5-round game, never the page quiz.
- On-screen prompts must not contain a target word: "the" and later "find" both collided, so it is "Tap:".
- Each shelf of 5 has its own $1 trophy; add new books as a new shelf so a goal never moves.

## FINDING — Silly Books art and test gotchas · 2026-12-15
- test/sillybooks.js proves pictures exist and differ, not that they read well; render contact sheets and look.
- A page or cover with no art silently falls back to an emoji placeholder; only the test reports it.
- Never erase with background-colored shapes on `room()` walls: the stripes expose them. Use `chomp()` over the floor.
- `beast()` draws arms behind the head unless `over: 1`; set it when hands touch the face.
- A Playwright "choice x kb-ok" overlap is the random gift popup, not a layout bug.

## FEATURE — Gigglebeak Bar Model Quest (barquest/, G3 bar models) on the AdHoc page · 2026-12-14
- Module is no-build `mountBarModelQuest()`; state key `gigglebeak_v1`; host mirrors `gb_points` / `gb_trophies` for Rewards, kidbar, dollars.js.
- Chapter 6 kinds use one `chain` engine: `GEN[name](rng, args?)` → steps + `bars[stage]`; new kind = new generator only.
- Worksheet chain rows store generator `args` (numbers AND words), so steps read right against the printed text.
- $1 Legend stays on the original five quests (`LEGEND`), so the child's money goal didn't move; new quests excluded.
- Bar rows: box rows share one grid (`--cols`) to align; segment rows scale by `w` across the whole bar.
- New worksheet day: data row + `ANS` in test/barquest.js + "23" and mastery total (80) in admin/js/admin.js.

## FEATURE — Scout's Test Trek Jr. (iowaprep KG track, Iowa Levels 5–6 style) · 2026-12-13
- One app, two tracks. app.js swaps `D = IP.kg` and storage keys `K` before loading state; the engine is otherwise shared.
- Track: `#g=kg|g3`, else grade pk/kg/g1 → KG. App, Admin, iowa-report and worksheets must keep this rule identical (the test checks).
- KG keeps its own ipk_v1, ipk_stickers and hub_iowa_kg. ip_points and ip_trophies are shared (KG ids use the prefix `kg-`/`k`).
- KG ids all start with k, so the G3 "reading" passage code never fires. report.js needs `{track:"kg"}` with kg-data.js loaded first.
- The kpic emoji regex must not use \p{Emoji_Component}: it matches digits and #, so "3" would become a picture.
- kg-gen-math.js is seeded, and progress is keyed by item id. Changing the seed or the loop order re-deals every question; the test pins them.

## FINDING — iowaprep testing gotchas · 2026-12-13
- Playwright: page.goto to the same URL that differs only by hash doesn't reload. Add `?Date.now()` for a fresh app.
- LG.weekPlan skips camps without `.ready` (app.js/report.js set it). Node tests must set ready first, or focus comes back empty.
- diagNextDiff follows the last two answers, so per-camp check lengths (KG Math 6) work without changing the bands.
- Trick examples may hold HTML (`<u>`). report.js strips tags because Admin escapes the text.
- test/phase0-foundations.js hash-map values can be arrays: `#g=kg` belongs to both readgym and iowaprep.

## FEATURE — Scout's Test Trek (iowaprep/, G3 Iowa-style test prep) Phases 1–7 · 2026-12-13
- Planned from six AI answers in docs/iowa/. It is only the Iowa layer: formats, mastery map, planner, mock tests. Each camp links out to existing apps instead of copying their content. Phases and the contract are in iowaprep/PROMPTS.md.
- Reading is practised one passage at a time; each answer updates its own skill. Five per-skill questions would mean reading five stories.
- Option order: mc4/passage/listen/pic are shuffled (author `a: 0`). mistake/usage/notgiven keep their order like the real test, and the test checks their answers sit in 3+ positions.
- A hint or a second try scores 0.5, so a hint-only learner stays 🌿. ⭐ Mastered needs Leitner box ≥4, i.e. good results on different days.
- Camp on/off switches and the test date live in the global `hub_iowa`; that is a family-wide school choice, not a per-kid one.
- Driven tests: the profile-store prefix is "k"+id+"::", so kid id `k1` stores `kk1::ip_points`. Inside the page, getItem goes through the shim: read the bare key, or list localStorage.key(i).
- Usage items need a time clue ("Yesterday, Sam [[runned]]…"), or a present-tense choice is also correct.
- Phase 2 (Language block, 195 items): fixed-order `mistake` items with single-word parts (spelling lists) are shuffled at runtime, keeping "No mistakes" last. Sentence-part items (capitals, punctuation) cannot be shuffled, and pickItems sorts e→m→h, so author `a` so the easy items are not always A, B, C.
- `keep: true` stops shuffling for numbered choices ("Sentence 1…4", "Before 1"), so `a` is not 0 there. `ctx` is a ≤60-word paragraph box above the question, and "___" shows as a blank line.
- Listening items carry the question at the end of `say`. After it, Scout reads "The choices are: A. …", because the camp promises no reading is needed.
- Phase 3 (Math): Computation is a SEEDED pool from gen-math.js (mulberry32, seed per skill/level/index), not live random. Item ids like `mca-e3` must keep meaning the same problem, because mastery `seen` is keyed by id. The test reloads the file and checks the pool is identical.
- "Not given" answers are fixed at 2 of every 8 items (index % 4 === 2), not left to chance. That keeps E right about 25% of the time. Number choices are sorted smallest first, like the real test, so the answer's position varies naturally.
- Speech: say() turns −, ×, ÷ and a trailing = into words, and "3/4" into "3 fourths". Otherwise voices read "1/4" as a date.
- IP_SVG.draw caps each picture at 1.4× its viewBox width. Without that, small drawings (a 160px circle) fill a 380px box and look huge.
- Phase 4 (Science + Social Studies, 74 items): map questions are checked against the picture. The test works out each symbol's grid square (A1…) from `places` and requires the alt text to say "<thing> in <square>". A moved symbol fails the test instead of silently giving a wrong answer.
- SVG cycle: the arrows sit on an inner ring (r 54) and the top stage's label goes above its circle. On the same ring as the stages, the arrows crossed the side labels.
- Phase 5 (Starting Check + plan): campNeed must rank a camp with no data (1.5) between a weak check (0) and a strong one (3). The first version added the check to the leaf rank, so a camp that failed the check (now 🌱 = 1) ranked below untouched camps (0.75) and never got focus.
- The plan is recomputed from live mastery on every view, not stored. Only the current week's focus is "real"; later weeks are a forecast that rotates the need order 2 camps at a time. Weeks are Monday-based: weekOf(day) = floor((day + 3) / 7), because day 0 (1970-01-01) was a Thursday.
- todaysQuest focus: focus camps win over priority, except due reviews (pri 0), which always come first. The lastSub rotation must compare `foc` too, or it jumps out of the focus camps.
- The Starting Check reuses ask(), and Q.items grows one item at a time (diagNext after each answer). nextBtn's "last" test still works because the next item is pushed before nextBtn runs.
- Phase 6 (practice tests): sections are built greedily (unseen +3, needed difficulty +2, −1 per earlier pick of the same skill). The first round-robin-by-skill version picked only 5 of 13 unseen questions when they were bunched in 2 skills.
- The test engine (T) is separate from the quest engine (Q): one answer per question that can be changed, skip and return, a full answer sheet, and no right/wrong until Finish. Leaving mid-test asks with the in-app popup, never window.confirm, because browser dialogs block the driven tests and the Android WebView.
- $1: dollars.js `trophy("iowaprep","ip_trophies","full-test"|"all-camps")`. The test checks both ids appear in dollars.js AND in a giveTrophy() call, so they cannot drift apart.
- Phase 7: `iowaprep/js/report.js` is the single source for Admin's 🧭 tab and admin/iowa-report.html, so the two cannot disagree. It runs in Node (tests) and the browser, and needs only data.js + logic.js, not the item files, so Admin stays light. Heatmap squares = skills of switched-on camps (hub_iowa.off), not always 56.
- Headless drives open Admin on a chosen tab without the PIN: set sessionStorage `adm_ok`="1" and `adm_view`={tab:"iowa"} first.
- profile-store WRAPS localStorage in app pages: getItem('ip_v1') reads k<id>::ip_v1 for the active learner, so asking for 'k<id>::ip_v1' there double-prefixes and returns null. Seed test data from the Hub page (raw storage) as `k<id>::key`. Admin reads other learners through reader(id).
- worksheets `#ip=` loads the iowaprep item files on demand with the same order as iowaprep/index.html. The test asserts both lists match. Item `o` can have 5 choices (notgiven), so letters are ABCDE. Reading sections ask testItems for 12, because each story has 6 questions and testItems stops at n−2.
- Python `open(p,"w")` on Windows writes CRLF and turns the whole file into a diff. Pass `newline="\n"` or run `sed -i 's/\r$//'` afterwards.

## FINDING — Building an app with parallel agents (/workflows) · 2026-12-03
- Write the data contract first (fields, globals, storage keys, scene kinds); each parallel agent builds only its own files against it.
- Split that works: data.js ∥ index/css/app.js ∥ Hub wiring + test, then one integrator agent with all three summaries.
- The engine agent must test with a scratchpad stub of data.js, never a stub in the repo (the data agent is writing it).
- Content agents add fields beyond the contract; the integrator must reconcile them (wordprob: altOps, scene.hide/mode).
- Integration-only bugs agents miss alone: compliments naming the wrong skill, an idle #toast showing over the number pad, cramped phone layouts.
- Review the screenshots yourself after integration: bar labels like "3 vase" (should be "3 per vase") passed every automated check.

## FEATURE — Ozzy's Story Problem Theater (wordprob/, G3 math word problems) on the AdHoc page · 2026-12-03
- First math app on the AdHoc page: 15 lessons from Starter (join ≤10) to G3 two-step with all four operations (CCSS 3.OA.3/4/8); w15 Master Challenge (8 of 10 first try) = $1 trophy `master`.
- wordprob/PROMPTS.md is both the user-facing prompt sequence AND the build contract; three agents built data.js, the engine, and the wiring in parallel against it, so keep the contract in sync if fields change.
- data.js adds fields beyond the contract that app.js relies on: `altOps` (also-correct tool, e.g. + for a missing addend), `scene.hide` (which number shows as ?), `scene.mode`, `scene.item2`, `from` (w15).
- "How many groups" answers (w12, missing factor) can't be a part of a one-row bar, so the bar gets a second row `[{v: groups}]` with `unknown: [1,0]`.
- Skill-specific compliments ("you knew 'more' meant subtract") are filtered by the problem's skill; picking from all of them praised the wrong thinking.
- The Grown-up "unlock every stone" uses ../js/adminpin.js (the Hub parent PIN) and the key `wp_unlock`. test/wordprob.js re-computes 500 problems per lesson (eval(expr) === answer, bounds, bar unknown === answer).

## FINDING — Wiring a new ready-made app into the Hub (checklist) · 2026-12-01
- Touch 8 places: js/catalog.js A(), js/syllabus.js adhoc `apps` + an Academy unit list, index.html tile, kidbar.js APPS + LOCAL, rewards/js/data.js, js/dollars.js trophy(), admin/js/admin.js APPS progress.
- Catalog ids with a hash (`#kg`) need a handler entry in test/phase0-foundations.js; plain paths need nothing.
- kidbar LOCAL reads stickers from a window global the app's data.js sets (e.g. `WT_LESSONS`); name it uniquely per app.
- Each app test asserts the Admin card's hardcoded lesson count (`n = 12, l = r.obj("wt_lessons")`), so data and Admin cannot drift.
- Theme CSS is cloned from syllables/css with Python regex: rename mascot class, drop chips/chop/jumble sections the app doesn't use.
- APK must be rebuilt (`node android/build-apk.mjs`) before commit so the committed APK matches the code.

## BUG-FIX — Shared Listener copies: stale stop + possessives · 2026-12-01
- Six listener.js copies (phonics, readrocket, syllables, writestudio, wordgarden, fluency) are separate files; a fix must be applied to each.
- All-heard `setTimeout(stop, 500)` stopped whatever recogniser was current, killing a read started within 0.5 s. Now `r.stop()` on its own session.
- expand() strips `'s` from HEARD words only, so targets like "teacher's" never match. Only fluency strips it from targets; others still have the gap.
- fluency's copy adds `opt.quiet` (silence before a long read stops, 5 s there; default 4 s).

## FINDING — Browser test harness quirks · 2026-12-10
- Fake speech needs `Object.defineProperty(window, 'speechSynthesis', {value})`; plain assignment silently keeps the real one (chromium-1223).
- Screenshots right after render show empty animated boxes (`animation-delay` + backwards fill); wait ~1 s first.
- RewardKit level-up parties (`.kb-veil`) block clicks in long runs; inject `.kb-veil{display:none!important}` via init script.
- Drive scripts live in the scratchpad; serve the repo on port 0 and launch the cached chromium-1223 via PLAYWRIGHT_CORE.
- Three `favicon.ico` 404 console errors come from the ad-hoc test server, not the app; filter "Failed to load resource".
- test/adhoc-ui.js "met an area model" is flaky (depends on a random question appearing); reruns pass.
- test/admin-ui.js "date range (from)" and "table newest first" still fail as of 2026-12-01, unrelated to recent apps.
- Speech in headless tests: replace `window.speechSynthesis` / `SpeechRecognition` with fakes; speed WCPM timing by scaling `Date.now`.

## FEATURE — Benny's Book Buddy (booklog/, real-book reading log) on the AdHoc page · 2026-12-01
- 8th and last app from the G3 English menu (2026-12-01 set: wordgarden, wordlab, fluency, wordtwins, idioms, dictionary, listen, booklog).
- Self-reported data earns real money, so the $1 rule (badge `book-10`) needs 10 finished books EACH with a book report (one-sentence summary required), and minutes are capped at 240/day.
- Streak counts days whose minutes reach the goal; it ends at today OR yesterday so it doesn't read 0 every morning before the kid has read.
- Security: Admin's ideas panel (admin.js ~1019/1057) inserted `p.label` as raw HTML. Fine while labels were app-made, but Book Buddy's label holds a kid-typed book title, so both spots now use `esc(p.label)`. Any future progress label with user text is covered.
- "Animals" books can be fiction (Charlotte's Web), so they draw from both story and facts reflection prompts.

## FEATURE — Echo's Story Listener (listen/, G3 listening comprehension) on the AdHoc page · 2026-12-01
- 7th app from the G3 English menu. Stories are audio-only: scenes show a picture + who is speaking, never the text (the drive test asserts no story line is on screen while listening). Character voices = per-voice SpeechSynthesis pitch/rate.
- "Hear that part again" replays the question's scene (qs[].s) and does NOT cost the first-try point (it's the strategy we want); any replay only removes the Super Ears badge.
- Muted + Play would race through every scene instantly (say() resolves at once when muted), so play() refuses while muted and Start auto-unmutes.
- Headless test: replace window.speechSynthesis with a fake whose speak() fires onend after 25 ms and records pitch; that both speeds the story up and proves voices differ.
- Order-game cards are a vertical list: hide used ones with display:none, not visibility:hidden, or big gaps remain.

## FEATURE — Dash's Dictionary Dash (dictionary/, G3 dictionary skills) on the AdHoc page · 2026-12-01
- 6th app from the G3 English menu. Its dictionary is BUILT at load from Word Garden (150 words) + Word Twins look words (18, 2 meanings each, POS from LOOK_POS): index.html must load ../wordgarden/js/data.js and ../wordtwins/js/data.js first; under Node data.js require()s them. Editing either word list changes Dictionary Dash (test/dictionary.js guards ≥160 entries).
- Letter tabs jump to the first page CONTAINING that letter, whose left guide word may still be the previous letter. That is correct; don't "fix" it.
- misspell() candidates are filtered against the dictionary itself, so a generated fake can never be a real entry; the drive test checks every 4+ letter word yields 2 fakes.
- ABC-order questions group words by prefix: order3 groups only reach 3 distinct third letters (ba-n/r/t), so those questions have 3 cards, not 4.

## FEATURE — Captain Coral's Idiom Island (idioms/, G3 figurative language) on the AdHoc page · 2026-12-01
- 5th app from the G3 English menu. Learn is a CSS 3D flip card (front = silly literal picture, back = real meaning); Next stays disabled until the first flip so kids can't skip the "aha".
- Phrases mark their ending with " | " so one string drives both `finish` (hide the ending) and `match` (split start/ending). Sentences may inflect the verb (sleeps → slept), so the test only requires the ENDING in the sentence.
- `use` questions go ambiguous if two phrases share a meaning (piece of cake / a breeze), so test/idioms.js rejects duplicate meanings across all islands. `kind` only offers types met so far (upTo(i)).
- syllables CSS reuse: drop the chip and chop sections but keep "match halves" (`.match .m-col .mcard .made-w`) when the app has a match game.

## FEATURE — Bo & Jo's Word Twins (wordtwins/, G3 homophones, multiple meanings, shades) on the AdHoc page · 2026-12-01
- 4th app from the G3 English menu. Three lesson types share one app: sound (homophone sets), look (two-meaning words), shade (word ladders with a range slider).
- Shades `best` questions only offer words 2+ rungs from the answer: adjacent rungs (guess/think, shout/scream) both fit and made the question a coin toss. test/wordtwins.js enforces that a far word exists.
- Homophone sentences use `___`; a blank at the start capitalises the filled word (`fill()`), and `pick` options are capitalised too, or "they're" vs "They're" never matched.
- Python heredoc patches choke on JS `\u{...}` regex escapes (unicodeescape error); edit those lines with the Edit tool.

## FEATURE — Fern's Fluency Flyer (fluency/, G3 repeated reading, WCPM) on the AdHoc page · 2026-12-01
- 3rd app from the G3 English menu. Differs from Read-Aloud Rocket: same passage read 3× (cold → Fern's phrase-by-phrase model → 2 reads) with a growth chart; Rocket times single paragraph reads.
- WCPM clock ends at the last NEW word heard, not when the Listener stops (it waits up to `opt.quiet` 5 s of silence), so the tail pause doesn't lower the score.
- Bug fixed in ALL listener copies (readrocket, syllables, phonics, writestudio, wordgarden, fluency): the all-words-heard `setTimeout(stop, 500)` stopped the module's CURRENT recogniser, so a new read started within 0.5 s was killed ("couldn't hear enough"). Now it stops only its own session `r`.
- Listener `expand()` strips 's from HEARD words only; targets with possessives (teacher's) never matched. Fluency builds targets with `'s` removed. Other apps' targets still have the gap.
- SVG `<rect class="bar">` picked up the shared `.bar { height: 14px }` progress-bar rule (CSS height applies to SVG rects). Use another class (`cbar`).
- Headless fluency test: fake SpeechRecognition emits the page's words 3 at a time as finals, with `Date.now` sped up 10× so WCPM is realistic. The fake must ignore the Listener's auto-restart start() and still fire onend on stop.

## FEATURE — Pip's Word Builder Lab (wordlab/, G3 prefixes/suffixes/roots) on the AdHoc page · 2026-12-01
- 2nd app from the G3 English menu (after Word Garden). Next suggested: Fluency Flyer (WPM read-aloud).
- Parts notation `"un-|help|-ful"`: trailing `-` = prefix, leading `-` = suffix. test/wordlab.js requires the parts to join into the word unless a `tip` names the spelling change (sunny, happiness); `split` questions skip such words.
- TTS spells short affixes ("re" → R-E), so `SAYP` maps each block to a speakable sound (re- → "ree", -ly → "lee").
- Word-family fakes must be checked against real words: display, misplay, misread, nonuse, kinder are all real, so those affixes are left out of fakes.
- Snapped blocks only touch once the meaning labels under them are hidden (`.bench.snapped .bcol small`); the labels' width kept them apart.
- Driven tests: the kid bar's level-up/gift party (`.kb-veil`) can open mid-lesson and blocks clicks. Auto-click `.kb-ok` in an init script.

## FEATURE — Hazel's Word Garden (wordgarden/, G3 vocabulary, spaced repetition) on the AdHoc page · 2026-12-01
- Chosen from an 8-app menu of G3 English gaps (no app taught vocabulary as its main job). Still to build, one per request: Word Builder Lab (morphemes), Fluency Flyer (WPM), Word Twins, Idiom Island, Dictionary Dash, Story Listener, Book Buddy Log.
- Review is Leitner boxes 1–5 in `wg_words` (intervals 1/2/4/7/14 days). Second-try right keeps the box; miss drops one box; both return tomorrow. Max 2 packets/day; planting blocked at 10+ thirsty words.
- Days are local-calendar day numbers (timezone-offset adjusted), not ms timestamps, so "due tomorrow" flips at local midnight. `?day=+N` shifts today for driven tests.
- Fill-the-blank distractors come from OTHER beds with the same part of speech: same-bed words are near-synonyms (glance/peek/stare) and would make two answers fit.
- "Use it right?" pairs the example with a hand-written silly sentence; test/wordgarden.js requires both to contain the exact word, and the meaning must not contain it.
- Own-sentence check: Listener target is just the word (continuous mode); accepted if the word or its stem (drop final e/y) is heard and the transcript has 3+ words.
- Admin hardcodes `total: 150`; test/wordgarden.js fails if the bank size drifts from it.
- Garden bed plant rows must be a 10-column grid: a plain emoji string overflowed the 250px cards on tablet and widened the page.

## FEATURE — Bongo's Syllable Beats (syllables/, KG #kg + G3 #g3) on the AdHoc page · 2026-11-24
- `EXTRAS adhoc.apps` (catalog ids) show via hub.js `builtIn()` even with AdHoc off; topics still need `adhoc.enabled`.
- Catalog deep links `#kg`/`#g3` are new hash keys in test/phase0-foundations.js (one handler file per hash).
- syllables/js/listener.js joins a one-word target's heard chunks ("cup cake" → cupcake); phonics copy does not.
- Syllable splits follow phonics rules (di-no-saur, ba-na-na); test/syllables.js rejects one word split two ways.
- Driven Hub tests must create learners with `KidsDB.addKid`; hand-written `hub_kids` JSON just shows the login picker.
- Browser tests: set `PLAYWRIGHT_CORE` to the npx-cache playwright-core (`npm-cache/_npx/*/node_modules/playwright-core`). admin-ui "date range"/"newest first" fail before this change too.

## FEATURE — Admin → Ad-hoc Tests (builder, worksheets, sight words) + parent PIN · 2026-11-11
- Saved tests hold engine SPECS only (`{type, difficulty, params}`). The kids' page rebuilds them with `MathQuestions.build`, so answers are always recomputed and an imported file can't inject markup. The test checks `build(q.spec)` equals every generated question.
- `choose_correct_ways` picks its options from `params.seed`, so rebuilding gives the same choices. Hand-made ones derive the seed from x and y.
- Store: `hub_adhocDB` `{schema:1, tests}` (js/adhocstore.js). Photos go to a SEPARATE IndexedDB `KidsHubAdhocFiles`, not a version bump of `KidsLearningHub` (only additive DB changes). Export/import bundles both.
- The first Admin visit seeds the sample tests as published. Until then the kids' page shows `ADHOC_TESTS` directly. `window.ADHOC_TESTS` is undefined (top-level const), so use `typeof`.
- js/adminpin.js has its own SHA-256 (salt + 2000 rounds), not crypto.subtle, so it behaves the same on file://, localhost and the WebView. Lock state lives in `hub_adminLock` (survives reload).
- Admin, Class Corner and the tests and print pages share `sessionStorage.adm_ok`. It is per tab, so a new tab asks for the PIN again.
- An old djb2 `hub_adminPin` opens the gate once and is re-saved salted. If the old PIN was longer than 4 digits, the parent is made to pick a 4-digit one.
- The Hub home has no ⚙️ Admin link any more: hold the 🎒 logo for 3 s. "Reset everything" keeps `hub_adminPin2`, `hub_adminLock` and `hub_adhocDB`.
- Each test has its own kids' page at `stickerquest/index.html#tests/<id>` (hash routes: no server on file:// or in the APK).
- Bash tool: a very long `python - <<'EOF'` heredoc failed to parse ("unexpected EOF"). Write the patch script to a file instead.
- Tests: `node test/admin-ui.js` (PIN, lockout, publish, kids' pages, import tampering, print, no external requests).
- playwright-core is NOT a repo dependency: the browser tests need `PLAYWRIGHT_CORE=<its folder>` (or a local install).
- Worksheet photos are re-encoded through a canvas (≤1400px JPEG). Formats the browser can't decode (iPhone HEIC in Chrome) are refused with a "try JPG/PNG" message.
- No OCR on purpose (would need a network service or a heavy library); no PIN recovery: a forgotten PIN means clearing site data.

## FEATURE — Sticker Quest tab 5: Ad-hoc Math Tests page · 2026-11-11
- `src/adhoc.js` draws the tab (`#adhoc`). Tests come from `src/data/adhocTests.js` (samples) plus `hub_adhocTests`. Saved as `save.adhoc` in `stickerQuest_v1`.
- `U2_OWL` is a top-level `const`, so `window.U2_OWL` is undefined. Check it with `typeof`.
- After Next or Check the page stays scrolled down on phones, so every new screen calls `toTop()`. The 🔥 streak also shows beside Next, because the top bar scrolls out of view.
- Enter on a focused blank or number key must Check. Otherwise the browser's own button-Enter just re-selects the blank.
- `DollarBank.earnedNow(g)` needs a getter. Without one, `items()` throws (caught) and returns nothing.
- Headless runs: the rewardkit "A surprise!" gift (`.kb-veil`) can pop up mid-test and block clicks. Auto-click `.kb-ok` with a MutationObserver from the init script.
- `test/phase0-foundations.js` keeps its own map of catalog `#hash` → handler file. Add new deep links there.
- $1 challenge `stickerquest:adhoc-hard`: 3 stars on a test with `difficulty:"hard"` (Practice Mix doesn't count).

## FEATURE — Sticker Quest Ad-hoc Math Tests: Chapter 5 question engine · 2026-11-11
- `adventurepack/stickerquest/src/engine/mathQuestions.js` (global `MathQuestions`) generates 6 multiplication types; no UI yet.
- Ids and `mathKey` come from the numbers, so a test is replayable from its seed. `mathKey` (sorted factors) also stops the same multiplication showing up twice as different types (e.g. word 6×12 and single 12×6).
- Mixed tests split only over levels the chosen types have (`word_multiply` is easy-only), or a word-only mixed test throws.
- False equations change exactly ONE digit by 1–3, keeping the same length, so they look close but are always false.
- Choose-two wrong ways use ×100 / ×10 "too many zeros", never ×1000: 9×9×1000 would go over the 9,999 cap.
- The test checks answers by re-parsing the option and template text, not the engine's values. Strip commas only between digits (`(\d),(\d)`), or "= 18, then" breaks.
- Test: `node test/math-questions.js` (~37k questions, 120 seeds × levels × types).

## FEATURE — Koa's Reading Gym: Kindergarten track · 2026-11-10
- Track = `#g=kg|g3` hash, else learner grade (pk/kg → kg); hash is `g=<track>&l=<id>` so reloads keep the track.
- KG data in data-kg.js (`RGK_*`); ids prefixed `k-` so both tracks share `rg_*` keys without clashing; admin splits progress by prefix.
- `trophy(id)` must add the `k-` prefix BEFORE the duplicate check, or KG trophies re-award and pop-ups pile up, blocking clicks.
- KG: `tap:"none"` skips the key-word phase; every choice list must go through `sp()` for a 🔊 button.
- Test gotcha: Hub `#s=<subject>` Academy links render late; use waitForSelector, not a fixed wait + `$()`.
- Catalog has a separate item `readgym-kg` (link `#g=kg`) used by KG syllabus acts; one Hub tile serves both.

## FEATURE — Koa's Reading Gym: G3 comprehension coaching (readgym/) · 2026-11-09
- Differs from detectives/clueisland by teaching the PROCESS: I do (Koa think-aloud) → We do (key word → tap proof → answer) → You do (answer, then "Prove it!").
- Proof stored as sentence snippets (`ev`), not indices; test/readgym.js asserts each matches exactly one sentence, key words appear in the question.
- think-aloud lines map to actions by position (first = key words, middle = proof, last = answer); `[x:choice]` prefix crosses a choice out.
- Linked from My Academy via `readgym` in G3 English unit `acts` (units 3–5) + catalog item; needs a Hub tile (phase1 test checks data-app tiles).
- Test gotchas: kidbar/RewardKit `.kb-veil` surprise pop-ups appear after lessons and block clicks; per-learner keys are `k<id>::` so kid id "k1" gives `kk1::rg_*`.
- profile-store wraps localStorage.getItem, so `getItem("kk1::x")` double-prefixes and returns null; inspect `Object.keys(localStorage)` instead.

## FEATURE — Printable Worksheets, PK–G5, every subject (worksheets/) · 2026-11-07
- Asked for "most rated" downloadable worksheets: third-party sheets are copyrighted, so every sheet is generated from the hub's own content (Academy lessons, Spelling Bee lists) plus seeded math drill generators. 278 unit sheets, 42 workbooks, 48 drills, 25 spelling, 7 handwriting.
- Download = print to PDF. Android WebView has no window.print(): added `AndroidBridge.printPage(title)` (PrintManager + `web.createPrintDocumentAdapter`) in MainActivity; the worksheet page calls it when present.
- `&v=` seeds a mulberry32 RNG (drills.js `rng`), so a sheet and its key always match and a version reprints identically. `test/worksheets.js` re-computes 14k drill answers incl. fraction simplification and remainders.
- Drill titles must match the maths: the first G2 "regrouping" generator produced non-regrouping sums; generators now loop until the ones carry/trade.
- `Syllabus.EXTRAS` now ends `languages,spellingbee,worksheets,adhoc` (test/academy-syllabus.js). Unit cards get a 📄 Worksheet link in hub.js fillLessons.
- Print CSS hides kidbar via `[class^="kb-"]`; an empty `.toast` needs visibility:hidden or it shows as a black pill in full-page screenshots/prints.

## FEATURE — Read-aloud reading levels (Easy → Expert) for Phonics Pals + Rocket · 2026-11-07
- Kids gave up because the listener wanted near-perfect pronunciation. `js/readlevel.js` (shared) + `Listener.start({level})`: 1 Easy, 2 Medium, 3 Hard, 4 Expert = the old strict rules, so callers without `level` behave exactly as before (Sentence Studio dictation).
- The listener scores ALL 4 levels on every result (`res.levels[0..3]`, memoised `same()` per session): stars use the chosen level, yellow `.w.close` = hit at level but not Expert, level-up uses the NEXT level's hits so a child can't level up on lenient matching.
- Lenient rules live in `same(t,h,vocab,lv)` (soundKey, ending slips, lev ≤2 for long words, same start + half the word) and `fillGaps` (little words the recogniser dropped). The vocab "real swap" block only relaxes on lv 1–2.
- Word games: `ReadLevel.judge(app,res,tries)` → yes/close/retry/miss; "close" = an accepted 2nd brave try (Easy any speech, Medium if Easy-close, Hard if Medium-close). Tracker logs close tries as not-correct with `{close:true}` so Admin accuracy stays honest.
- Three listener copies (readrocket, phonics, writestudio) got the same patch; keep them in sync. Admin has no profile-store, so its 🎤 Reading Levels tab reads/writes `k<id>::rl_<app>` directly.
- Fake-mic GOTCHA: a test SpeechRecognition that re-emits its text on every `start()` keeps an imperfect read alive until maxMs (~55 s), because the listener restarts on `onend`. Emit once per utterance.

## FEATURE — Buzzy's Spelling Bee (G3) + Admin word sets · 2026-11-07
- `spellingbee/` app from `docs/Spelling Bee Word Lists 2026-27.pdf`: grades 1–5 (250 words, meaning + sentence written by hand), 5 honeycombs of 10 per list. G6–8 left out on purpose.
- PDF GOTCHA: `pdftotext -layout` dropped "interruption" from the G5 page (3-column layout). Plain `pdftotext` (no -layout) got all 50; always count each list.
- Academy card: `Syllabus.EXTRAS` entries may now carry `href` (opens an app) and `grades` (shown only to those grades). `test/academy-syllabus.js` expects extras `languages,spellingbee,adhoc`.
- Grown-up sets: `js/spellbee-store.js` → `hub_spellbee` (global like `hub_adhoc`), lines `word | meaning | sentence`, `(or alt)`. Admin tab 🐝 Spelling Bee = editor + per-learner results read via `reader(kid)`.
- Mastery only moves in real spelling modes (Hear & Spell, Contest, Daily, Jar, Test) on a first try with no hint; Missing Letters/Unscramble give points only. Compare = NFD-stripped lowercase, so "pinata" matches "piñata".
- The app ignores keystrokes while a `.pop-veil` or kidbar `.kb-veil` celebration is open, or typing goes into a hidden answer.
- Test-script GOTCHA: a Bash heredoc holding JS `.remove()` calls was blocked by the rm safety check; write test scripts with the Write tool.
- Dollar Bank: `spellingbee:bee-champion` (G3 Grand Bee) and `spellingbee:hive-hero` (all 50 G3 words).

## FEATURE — Rocket Phase 6 "Robot Academy" + AI/robot roadmap (Phases 7–9) · 2026-11-07
- Phase 6 retitled from "4th-Grade Star" to Robot Academy (badge 🤖); "4th-Grade Star" moved to Phase 9. Phases 7 AI Explorer Lab, 8 Robot Engineers, 9 4th-Grade Star are data stubs with no `lessons`, so the path shows "coming soon" (goals 125/130/135).
- "🤖 Robot glitch" = an ordinary quiz item ("which sentence is TRUE?"); no engine change needed.
- Hyphenated words break read-aloud scoring: `Listener.tokens` strips "-" (three-way → threeway) but the recogniser returns two words. Keep passages hyphen-free (p3 check still has one).
- New names (Ortiz, Kai, Ada, Clank, Shelly, Bolt) added to listener `ALIKE`; don't add real words that change meaning (e.g. bolt→boat).
- Seeding passed checks in a test fires the Dollar Bank $ popup (`.kb-veil`) over everything; click via `el.click()` in `evaluate` or remove the veil.
- Admin readrocket totals still 24 lessons / 6 phases; bump when Phase 7 lands.

## FEATURE — Academy lessons for all 278 units (42 files, 2,032 questions) · 2026-10-31
- The user said to finish every phase without stopping. All 42 grade-subject lesson files were written and shipped in commits of 2–4 files, ticking `academy/PROGRESS.md` each time so a fresh session could resume.
- Pre-K units have 6 questions (3 easy, 3 medium); the other core units have 8; Computing and Health have 6. The test requires at least 3 easy and 3 medium per unit so every Quiz Kit mode can fill.
- GOTCHA (matching): a matching question cannot repeat an answer ("Pull" twice, "Need" twice). The test reports "repeated choice"; turn these into multiple choice instead.
- GOTCHA (test recompute): the first regex took `(\d[\d,]*)` from the end of the prompt, so "4.7 × 100" was checked as 7 × 100 and "2 + 3 × 4" as 3 × 4. It now matches only a bare `What is A op B?` with decimals allowed, and compares with a tolerance.
- The test now rejects regional-indicator pairs (flag emoji), since Windows shows letters. Lesson pictures use 🗽 / 🐘 / 🚑 / ⚖️ instead of flags.
- Real answer errors the review caught: dictionary order (brick comes before bridge), and a "check by adding" item whose explanation contradicted its answer. The automated test can't catch these, so reread what you write.
- `academy/lesson.html` re-renders on `hashchange`, so one browser page can step through all 278 `#u=` units; the Edge sweep did this to confirm each opens a Mixed Test question.

## FEATURE — Academy lesson engine (C1) + AdHoc topics (B) · 2026-10-31
- Lessons reuse the Quiz Kit: `academy/js/lessons.js` turns a compact lesson (`learn` cards + question arrays, right answer first) into a Quiz Kit pack, so read-aloud, stars, Tracker and RewardKit come for free. One file per grade and subject, `academy/lessons/<g>-<s>.js`, loaded by script injection (works on file:// and in the APK) by both the Hub and `academy/lesson.html#u=<unitId>`. No manifest: a missing file just means "coming soon". Status: `academy/PROGRESS.md`.
- Progress is `acad_progress` per learner `{unitId|"adhoc:<id>": {r, best, m}}`. The lesson page wraps `Tracker.complete` to catch the kit's `"<packId>-<mode>"` round reports. A Mixed Test with 2+ stars masters a unit. The Hub reads it raw as `k<kidId>::acad_progress`, the way RewardKit does.
- GOTCHA (tests): inside an app page, `localStorage.key(i)` returns namespaced keys but `getItem` maps them again (`kk1::kk1::…`), so read progress through the page's API, not raw keys. Also, a hash-only `page.goto` does not reload, so a login overlay from an earlier load stays up; reload after seeding `hub_activeKid`.
- AdHoc topics live in `hub_adhoc` (shared by every learner, kept in Admin backups) via `js/adhoc.js`. Remove hides (`hid`), and the topic can be restored. Import adds topics and never replaces them. Kids see a topic only when the Admin switch AND the topic's own switch are on, and it fits their grade (no grades = everyone). Questions alternate easy/medium, so every Quiz Kit mode has some.
- The Quiz Kit's summary stars are ★, not ⭐.

## FEATURE — Academy Phase A: combined US/UK/Sweden PreK–5 syllabus, Academy-first Hub, AdHoc switch · 2026-10-31
- The user asked to turn the Hub's subjects into a "Homeschool Academy" with a top syllabus that combines the US, UK and Sweden, plus an AdHoc subject that can be switched on in Admin. Their choices: the Academy comes first and existing apps sit inside units (nothing is removed); there are six subjects (Math, English, Science, Social Studies, Computing, Health & Life Skills); AdHoc content is written by grown-ups (Phase B). Lessons come unit by unit (Phase C+).
- `js/syllabus.js`: `UNITS[grade][subject]` holds 278 units, each `{emoji,title,goals["I can…"],us,uk,se,acts[catalog ids]}`. Ids like `g3-math-2` are computed from the order, so **insert new units only at the end**, or saved lesson progress keyed by id will shift.
- Grades line up by age: Grade n = UK Year n+1 = Sweden year n (KG = UK Y1 = förskoleklass; Pre-K = Reception = förskola). US standards set the order. The UK adds earlier targets (times tables to 12 by G3, apostrophes and commas in lists by G1–2, ancient history). Sweden adds source criticism, democracy and children's rights, sustainability, the Sámi, and programming in maths from KG.
- `js/catalog.js` stays the list of apps. `Syllabus.catalogMatch()` maps it: catalog `language`+english → English, tamil/arabic → World Languages. Old `#s=language&l=…` links are redirected in `hub.js`. Apps not attached to any unit show under "More practice", so nothing disappears.
- AdHoc is `HubSettings.adhoc.enabled` (default off), switched in Admin → 🎓 Academy. GOTCHA: Admin's "Reset money settings" calls `H.reset()`, which deletes the whole `hub_settings` key; it now re-saves `gifts` and `adhoc`. Any new setting must be added to that keep-list.
- Flag emoji are avoided again (Windows shows letters): curriculum refs are labelled US / UK / SE in text.
- `test/academy-syllabus.js` checks: every grade has every subject with a minimum number of units, 2–3 "I can" goals per unit, US/UK/SE refs, and every `acts` id is a real catalog item of the same subject that is visible to that grade.

## FEATURE — Class Corner Phase 4: class feed with hearts, private notes · 2026-10-31
- The feed is stored as `cc_data.feed[]` = `{i,c,t,text,media?,w?,s?,likes:{studentId|"teacher": time},hid?}`. Teacher posts need words or a photo. `shareWork` takes approved work only, once while its post is showing; when that post is taken down, the work can be shared again. A journal post shows the work's text from `w`, so nothing is copied. Taking a post down sets `hid`; nothing is deleted, and the backup keeps it.
- Hearts are a toggle per student (or "teacher"), stored as a map, so one student can't heart a post twice. Archived students can't give hearts. On a shared device a child can heart as any name; that is a screen-level guard, the same as the rest of the Student space.
- Notes are stored as `cc_data.notes[]` = `{i,c,s,t,kind: praise|concern|family|other,text,hid?}`. The audit log records only the kind and the student, never the note text, so the readable 📜 Log can't leak it.
- PRIVACY GOTCHA: when the Student space was entered, the Notes view stayed in the DOM under the hidden `#app`, so the text was still in the page. `enterKid()` now empties `#tool` and `#dlg`. The e2e test checks that `page.content()` has no note text.
- e2e gotcha: a toast (2.6 s) sits over buttons near the bottom of the viewport, so clicks right after a toast land on it. Tests remove `.show` first.
- Phase 3 data without `feed`/`notes` loads with empty lists, an additive change.

## FEATURE — Class Corner Phase 1: teacher points board (classroom/) · 2026-10-30
- Built from a ClassDojo-style blueprint written for Next.js, Postgres and Socket.IO. The user chose to keep it on-device: no server, plain HTML/JS, works offline and in the APK. It is an original design (own name, critters), not a clone.
- It is for a real school class: its own roster in `cc_data`, separate from the Hub's `hub_kids`. Its behavior points are separate from RewardKit stars and money, so needs-work points never take away earned rewards.
- `classroom/js/classstore.js`: every award is a record `{i,c,s,k,v,t,b,g?,u?}`. Totals, today and undo are computed from the records. Undo sets `u`. Students and skills are archived, never deleted. Every change goes to the audit log. Short keys keep a busy year under the ~5 MB localStorage limit. `save()` returns false when storage is full and the app asks for a backup. Unreadable data is parked in `cc_data_unreadable_<ts>`.
- `award()` checks the class, every student (in this class and not archived) and the skill before writing, so a bad request stores nothing. Skill values are 1–10, and the skill type sets the sign.
- It uses the same grown-up gate as Admin: the same `adm_ok` session flag and the same `hub_adminPin` hash, so passing one opens both.
- Gotcha: a refused edit redraws the dialog to restore the old value, and that redraw wiped the error message. `openSkills(msg)` shows it after the redraw. So `onclick = openSkills` must be wrapped, or the click event arrives as `msg`.
- Gotcha: a toast hidden only by `translate(…140%)` still peeks above `bottom:18px`. Add visibility/opacity.
- Hub: `.grownup-links` holds 🏫 Class and ⚙️ Admin. Both sit under the login overlay until a learner is picked, so e2e tests must set `hub_activeKid`.
- All four phases are done (Phase 4 finished 2026-10-31).

## FEATURE — Class Corner Phase 3: portfolio, Student space, approvals · 2026-10-31
- Work is stored as `cc_data.sub[]` = `{i,c,s,type: journal|drawing|photo, text, media?, t, st: pending|approved|sent_back, rt?, note?}`. Only pending work can be reviewed. Send back needs a note (≤300 characters), which the student sees. Journals can be up to 2000 characters. All of it is audited.
- Pictures live in IndexedDB `ClassCornerMedia` (`classroom/js/media.js`). localStorage can't hold them, so a submission keeps only the media id. Photos are shrunk to 1280px JPEG; drawings are 800×600 PNG. `navigator.storage.persist()` is requested. Backups add `media: {id: dataURL}`, so one file holds everything.
- The Student space is a kid mode on the same device, set by sessionStorage `cc_kid` = class id. Entering it removes `adm_ok`, so leaving asks the grown-up question again. A reload stays in kid mode with no gate. Each student sees only their own work. Kid vs teacher is a screen-level guard, not real security (on-device, no accounts).
- GOTCHA: the gate's password box kept the previous answer when it reopened, so the right answer got appended to dots and failed. `gate()` now clears it. The first gate of a session hid this.
- `start()` can run again after kid mode, so it is guarded by `started`. A second run would bind every button twice, and toggles would cancel out.
- APK: `onShowFileChooser` follows the page's `accept` types. `image/*` opens a photo picker; Admin's `.json` restore still gets */*.
- e2e: a click on a lower button scrolls the page, so measure the canvas (boundingBox) before every stroke. Edge headless can upload a hand-made PNG (built with zlib in Node, no image library).

## FEATURE — Class Corner Phase 2: attendance, picker and groups, noise meter · 2026-10-30
- Attendance is stored as `cc_data.att[class][day][student]` = p/a/t/l: one record per student per day, with every change audited. Phase 1 data with no `att` field loads fine. Future dates are refused.
- `inRoom()`: before attendance is taken that day, everyone counts. After that, only present or tardy students. The picker and the group maker both use it.
- `classroom/js/tools.js` holds the pure maths: shuffle, `makeGroups` and `level`. Groups have at most `size` students and differ by at most 1 in size. Nobody is left alone (3 by 2 makes one group of 3). `level` maps RMS dB from -60…0 to 0–100.
- APK: the WebView never granted `getUserMedia`, because Phonics Pals uses the native SpeechRecognizer instead. `onPermissionRequest` now grants AUDIO_CAPTURE only, asking for RECORD_AUDIO at runtime first (REQ_WEB_MIC = 8). The manifest gains MODIFY_AUDIO_SETTINGS, which WebView audio capture needs. Pages on `file:///android_asset` count as secure, so `navigator.mediaDevices` exists. Not yet tried on a real tablet.
- The mic turns off whenever the noise view is left, the class changes, the page is hidden, or on pagehide. A reload never reopens the noise view. Nothing is recorded or stored except the limit (`cc_noiseLimit`).
- Gotcha: a full-panel "Too loud!" overlay covered Stop and the slider during an alarm. It now covers only the meter, with `pointer-events:none`.
- e2e: Edge's `--use-fake-device-for-media-stream` beeps about once a second, so sample the peak level, not one reading. `--deny-permission-prompts` tests the refused-mic message.

## FEATURE — Phases 6c–6e: G1–2 Plants & Animals, G1–2 Word Wizards, G4–5 Math Lab · 2026-10-30
- GOTCHA: `QuizLogic.readText` ignores `audioText` on multiple_choice/choose_two, on purpose. Unit 2's bank auto-fills audioText with the choices in their *unshuffled* order, and `test/unit2-logic.js` checks the spoken choices follow the shown order. For a choice question whose prompt can't be spoken as is (a `___` blank, ×, ÷, a fraction), use `audioPrompt`: it replaces the prompt only, and the shuffled choices follow. The pack test fails audioText on a choice question.
- Fractions ("3/4") go only where an audioText/audioPrompt speaks them ("three fourths"): some TTS voices read 3/4 as a date. Choice options are always read raw, so keep fractions out of them.
- Name sounds by example words ("the vowel sound in bed"), never "/e/": TTS says "slash".
- The math checker also does × and ÷ (and "times"/"divided by"), strips thousands commas, and expects "q R r" for a division with a remainder.
- GOTCHA: Windows has no flag emoji, so 🇺🇸 and 🇮🇳 render as the letters "US" and "IN" ("US United States"). Android draws them. Packs use no flags; use 🌏 or words instead.
- 6h/6i: every grade PK–G5 now has its own pack in all four subjects. Matching works with 2 items (community cm2).
- G4/G5 learners get `quiz/packs/mathlab.js` plus their band-g3 apps (`Catalog.forLearner` adds the band). `readToMe: false` for G4–5 packs.

## FEATURE — Phase 6b: Grades 1–2 math, Number Fun pack · 2026-10-30
- `quiz/packs/numbers.js` (g1, g2) is the first content written for grades 1–2; until now they only saw band-g3 apps. Catalog grades `["g1","g2"]`, so G3 doesn't get it.
- `test/phase4-quizkit.js` recomputes math answer keys: "What is a + b?", "a minus b = c" true/false, all-expression matching, and "Which TWO make/equal N". A math pack with nothing checkable fails. Word problems and place value aren't parsed; check them by hand.
- Prompts say "minus" in words. Matching items may show "14 − 6" because their `audioText` says "14 minus 6", so TTS never meets the − symbol.
- The word rule counts "+" and "=" as words, so number facts hit 12 quickly.

## FEATURE — Phase 6a: KG Social Studies, Community Helpers pack · 2026-10-30
- `quiz/packs/helpers.js` (pk, kg, Benny the Bus) fills the last "Coming soon" KG subject. A new pack needs: the file, a script tag, a catalog line, a Hub tile (its own look/tip) and Admin's hand-kept pack list.
- Safety answers say "tell a grown-up", never an emergency number: the family uses both US (911) and India (112).
- A random e2e round may skip a question type (here: no true/false in 3 rounds). Use `__qk.start()` until the type you need comes up instead of counting on coverage.

## FEATURE — Phase 5: Tamil Starter (Quiz Kit native words, two-voice read-aloud) · 2026-10-30
- Pack text marks foreign words `{{வணக்கம்|vanakkam}}` and sets `native: {lang}`. `QuizLogic.segments`/`plain` parse them. The kit shows `<span lang="ta">` + `(spelling)`, and ARIA labels use `plain()`.
- `speak()` queues one utterance per part: English parts get the English voice, native parts the first on-device voice whose lang matches. With no such voice, the English voice says the spelling. Native script never reaches an English voice (same rule as Arabic Oasis). Parts with no letters/digits are skipped (`/[\p{L}\p{N}]/u`).
- Edge (headed and headless) lists "Microsoft Valluvar - Tamil (India)" ta-IN, localService, once the Windows capability is installed (see Tamil FINDING).
- Android: `bridge.js` now lists "Android Tamil" (`lang:ta`) when `ttsHasLang("ta")`; the Java side was already language-generic. Still unverified on the tablet (needs Google TTS Tamil data).
- The Hub's subject cards borrow the look of the tile with the same href, so a second pack on the same app (`quiz`) needs its own Hub tile, or it shows the other pack's tip.
- `test/phase4-quizkit.js` fails Tamil script outside `{{…}}`, broken markers, and non-ASCII spellings. Admin's Quiz Corner row lists each pack id by hand.
- Gotcha: Python heredocs writing JS turn `஀` / `\p` into literal text or warnings. Check the written JS, and prove a check fails by injecting bad data with Node, not sed (`|` in patterns).

## FEATURE — Phase 4: shared Quiz Kit + Quiz Corner · 2026-10-30
- `js/quizkit/logic.js` (QuizLogic) is Unit 2's tested rules, with per-pack `sizes`. Mixed now caps at the pool size and works with no medium questions. Sticker Quest's `unit2Logic.js` returns QuizLogic (`require` in Node, the global on the page), so `test/unit2-logic.js` still checks it.
- `QuizKit.mount(host, pack, hooks)` draws everything inside `host` with `qk-` classes. Sticker Quest passes `store: save.unit2`, `prefix "u2"` and `complete "unit2"`, so old saves, sticker ids (`u2:<id>`) and Tracker names didn't change.
- `quizkit.css` was generated from unit2.css (u2→qk), and its colours fall back to the Sticker Quest palette. Picture motion classes (`u2-spin`…) stay in each pack's own CSS.
- Quiz Corner (`quiz/index.html#<pack>`, Tracker app `quiz`): packs are classic scripts calling `QuizPacks.add`. Adding one means a file, a script tag and a catalog line (`quiz/packs/README.md`). Saves go to `qk_<pack>` and `qk_stickers`.
- `test/phase4-quizkit.js` checks every listed pack: answer ids, ≤12-word sentences, enough easy/medium for a round, catalog entry, KG packs readToMe. Phase 0's hash check knows `quiz/index.html#<pack>` = a pack file with that id.
- Test gotcha: RewardKit's level-up card (`.kb-party`) covers the page after a round, so puppeteer clicks land on it. Tap `.kb-party .kb-ok` first. `host.__qk.state()` exposes the current question.
- A 🔊 emoji as a question picture looks like the read-aloud button; avoid it.

## FEATURE — Phase 3: money settings in Admin (USD/INR, Bronze/Silver/Gold) · 2026-10-30
- Admin's tab id stays `dollars` (saved in sessionStorage `adm_view`); the label is now 💰 Money. It holds the settings card, the ledgers and a level picker per challenge (`money.levelOf[challengeId]`).
- Rows store `lv`, `amt`, `cur` at earn time; changing settings never rewrites them. Old rows without `cur` are USD, so an INR switch shows "$4 + ₹…" and never converts.
- With money off (device switch AND learner switch must both be on), `sync` still writes the win as `off: true, amt: 0, seen: true`, so switching back on does not back-pay. `setPaid("*")` skips off rows.
- `forKid(id).g` carries `.kid` so `sync`/`totals` pick that learner's currency in Admin. On app pages the learner is raw `hub_activeKid`.
- Reading Adventures' own `amount` is now a count × the Silver amount (2 → $2 or ₹200).
- Per-learner "Same as device" is stored as `enabled: null` / `currency: ""`; `settings.merge` can't delete keys, and `moneyFor` treats both as unset.
- Every page that loads `dollars.js` must load `settings.js` first; `test/phase3-money.js` checks this.

## FEATURE — Phase 2: RewardKit (stars, levels, streaks, virtual gifts) · 2026-10-30
- `js/rewardkit.js` wraps `Tracker.answer`/`Tracker.complete`, so no app changed. +1 per correct answer, +5 per complete (+5 at ≥90%), capped at 300/day. Pages load tracker → settings → rewardkit → dollars → kidbar (the test checks the order).
- State is `kb_rewards`, per learner. A `kb_` key is skipped by tracker progress events and by kidbar's DollarBank re-check. The Hub reads it raw via `RewardKit.forKid(id)`.
- Gifts are virtual only. Tickets and critters go to the SHARED `rw_` Prize Wheel pot; stickers go to `kb_album.surprise` (KidBar APPS has a `surprise` entry). `RewardKit.CRITTERS` must match `rewards/js/data.js`.
- Level-ups and streak milestones always give a gift. Random surprises come only after `complete`, capped by `HubSettings.gifts.perDay`.
- Popups wait for a `complete` or the next page so a question is never interrupted. Gotcha: KidBar's mount timer once fired mid-quiz; it now runs only when news already exists at load.
- Streaks use calendar days (`daysBetween` via Date.UTC), so they are midnight- and DST-safe. A missed day shows 0 until the next star.
- Gotcha: the `.kb-stars` chip sat 58px above the 🎒 pocket, mid-screen on phones, and covered page buttons (the quiz 🔊). At ≤520px it now sits beside the pocket in one bottom row. Page padding was not added: 25 apps include full-screen games. Check with a rect-overlap test at 320/375/1100px.
- Gotcha: Git Bash `sed -i` turned the mixed-CRLF adventurepack pages (`.gitattributes -text`) into all-LF, a whole-file diff. Edit those with byte-safe Python (`rb`/`wb`).

## FEATURE — Phase 1: subject Hub from the catalog · 2026-10-30
- Logged-in learners start on subject cards (`renderSubjectHome` in `js/hub.js`); the old grade grid is one tap away as All My Apps (`#apps`). Logged out = old grid + age filter, unchanged.
- Routes are in the hash (`""`, `#apps`, `#s=math`, `#s=language&l=arabic`) so browser/Android Back and returning from an app restore the page.
- `Catalog.forLearner(grade, band, …)` = own grade OR band, so g1–g5 see g3 work and pk sees kg work until they get their own.
- Subject cards borrow colours + tip from the matching grid tile (same href first, then same `data-app`). New catalog items need a Hub tile, or they render grey; `test/phase1-subject-hub.js` checks this.
- Gotcha: `applyFilter` once toggled `.active` on every `.filter-chip` on the page, wiping the view/language chips. Chip queries are now scoped to `#filterBar`.
- Open-app tracking is delegated on `document`, because subject cards are drawn after boot.
- `color-mix()` has a plain fallback line above it for older Android WebViews.
- Puppeteer: a `position: fixed` element always has `offsetParent === null`; check `.hidden` for overlays.

## BUG-FIX — Cross-device QA: offline fonts, local photos, contrast, tap targets · 2026-10-29
- Hub + 19 apps loaded Google Fonts; now `fonts/fonts.css` + `fonts/files/*.woff2` (latin, latin-ext, arabic subsets only).
- Pirate Math injects `@import` in a `<style>`; its path resolves from piratemath/index.html, so `../../fonts/fonts.css`.
- Bill of Rights photos now in `billofrights/img/`; two are CC (BY-SA 2.5, BY 2.0) and credits must name author+license.
- White text on the pastel Hub gradient was ~1.5:1; ink overrides live in a labeled block at end of `css/dashboard.css`.
- Learner ✕ removed instantly; now `confirmRemove()` in `js/hub.js` asks first, Keep focused. Kept at 36px deliberately.
- Playwright full-page shots lose `background-attachment: fixed` below the fold; check real scrolling before calling it a bug.

## FINDING — Tamil (ta-IN) speech on Windows · 2026-10-29
- Windows offers `Language.TextToSpeech~~~ta-IN~0.0.1.0`; install with `dism /Online /Add-Capability` (admin), no display-language change.
- It adds OneCore voice "Microsoft Valluvar - Tamil (India)"; Chromium lists it as `ta-IN`, `localService: true`.
- Chrome on Windows uses OneCore voices (names lack "Desktop"), so OneCore-only installs work without registry tricks.
- PowerShell 7 `Get-WindowsCapability` fails "Class not registered"; use `dism.exe /Get-Capabilities` instead.
- Offline WAV from a voice: WinRT `SpeechSynthesizer.SynthesizeTextToStreamAsync` in Windows PowerShell 5.1.
- Android APK uses the native bridge TTS; Tamil there needs Google TTS Tamil data on the tablet (unverified).

## FEATURE — Phase 0: PreK–5 grades, subject catalog, Hub settings · 2026-10-29
- Grades pk, kg, g1–g5 (`KidsDB.GRADE_ORDER`). Apps only know "kg"/"g3", so each grade has a `band` (pk→kg, g1–g5→g3); use `KidsDB.band()` wherever code asks "KG or G3?". Profiles keep the real grade.
- Apps that read `hub_kids` raw (Arabic Oasis, Reading Adventures `src/base.html` → `node build.js`) carry their own small grade→band map; keep them in step with KidsDB.
- `js/catalog.js`: every activity by subject/lang/section/grades; one app can appear in several places via #hash deep links. The test checks hrefs exist, each #hash is read by its app, and every Hub `data-app` is listed.
- `js/settings.js` (`hub_settings`, global): stores only what a grown-up changed on top of DEFAULTS; arrays replace, objects merge. Money = device switch AND per-learner switch; currency USD | INR; levels small/big/huge = $0.25/$1/$5, ₹25/₹100/₹500. Gifts forced virtual-only.
- Nothing reads settings or the catalog yet (Phases 1 and 3), so behaviour is unchanged.
- Login grade grid uses `minmax(88px,1fr)` so all 7 grades show in 3 rows on a 375px phone.

## FEATURE — Sticker Quest tab 4: Unit 2 Test Prep · 2026-10-29
- Tabs show/hide from each `.tab`'s `data-tab` now; the old hard-coded id list hid any new tab.
- A new round avoids the last round's ids (`save.unit2.last[mode]`). The mixed split must fit the UNUSED easy ones, or 5 easy last time forces a repeat (test caught it).
- Scoring: right first try = 1, fixed on the retry = ½; 3 stars ≥ 85%, 2 ≥ 60%, else 1. Retry-right keeps but doesn't grow the streak.
- 🔊 reads the choices in the SHOWN (shuffled) order via `U2Logic.readText`, not the bank's `audioText`.
- `.toast` is now `pointer-events:none`: it sat over the Next button and swallowed taps for 1.8 s.
- Python on Windows writes CRLF in text mode; use `newline=''` (the last commit flipped KNOWLEDGE.md to CRLF; fixed back to LF).
- `"speechSynthesis" in window` is true even when it's undefined; test the objects themselves before hiding 🔊 buttons.
- True/false has no retry: after one wrong pick only the answer is left, so a miss shows the answer (scores 0, not ½).
- Unit 2 speech uses on-device voices only (`localService`); network voices send the text to a server. voice.js can still apply a network voice a parent picks on the Hub.
- `test/unit2-questions.js` fails any Unit 2 sentence over 12 words or a story outside 2–4 sentences. The study guide's own Q/option wording stays as given.
- Headless check: `playwright-core` + the cached `ms-playwright/chromium-1223` exe, served on a spare port; drives every question type.

## FEATURE — Sticker Quest Unit 2 question bank · 2026-10-29
- `adventurepack/stickerquest/src/data/unit2Questions.js` is a classic script (global `UNIT2_QUESTIONS` + `module.exports`): ES modules don't load from file://.
- Answers are option ids, never text: `correctAnswer` (MC, T/F), `correctAnswers` array (choose_two) or `{itemId: optionId}` map (matching).
- `audioText` has no A/B/C letters, so the page may shuffle options without the read-aloud going wrong.
- APK `SKIP_DIRS` only skips ROOT folders, so a nested `src/` ships in the APK; `test/` doesn't. Test: `node test/unit2-questions.js`.

## FEATURE — Adventure Pack: Times Table Quest + Sticker Quest (from docs/ zips) · 2026-10-28
- Save keys kept from the zips (`timesTableQuest_v2`, `stickerQuest_v1`) so upstream saves stay compatible.
- Sticker Quest stickers key off item ids in `save.got`; the prototype re-awarded per click and never saved.
- kidbar `glob()` uses `new Function("typeof X")`, so it reads top-level `const` arrays like `BADGES`.
- Pages without a Hub link get the floating 🏠 top-left; pad header/top or it covers titles on phones.
- Headless tests: use a spare `http.server` port so the kids' real file:// data is untouched.
- profile-store namespaces getItem too: read `kb_album`, not `kk1::kb_album` (that becomes `kk1::kk1::…`).

## FEATURE — Rocket Phase 5, Phonics Magic e, Arabic Phase 3, Write & Trace Phase 3 · 2026-10-21
- Magic e sounding out says the vowel's NAME (`MAGIC_E[v].name`) and keeps the e silent. Avoid soft-c words (dice): `LETTER_SOUNDS.c` is "kuh".
- Arabic sukoon/shadda can't be voiced alone: syllables ride on a carrier alif (أَبْ "ab", أَبَّ "abba"); Trace It drops the carrier (`traceSyl`).
- `wordParts` must accept shadda before OR after the vowel (Unicode order varies), so it keeps `p.sh` and recomputes tr. `CONS["ا"] = ""` makes an alif after fathatan silent.
- Each new haraka has `pair` (dammatan↔damma, sukoon↔fatha); random distractors from 8 known marks hid the key contrast.
- Rocket root write goals reuse `team` (substring), so "sport" also passes `port`. Every `focus` word must appear in the passage (the content audit checks it).
- Old test suites auto-close the $1 celebration (lib.js observer) unless the seed sets `window.__keepParty`; retro dollars otherwise cover the buttons they click.

## FEATURE — Shared KidBar: floating Home, 🎒 pocket, Dollar Bank ($1 challenges) · 2026-10-21
- Every app page loads `js/dollars.js` then `js/kidbar.js` right after tracker.js. Rewards Center passes `data-pocket="off"`. Admin loads only dollars.js.
- $1 challenges are read from each app's saved state (mostly hard trophies), so apps need no calls. New phase trophies need a new `trophy(...)` line in `CHALLENGES`.
- Ledger `kb_dollars` is per learner. Rows carry `ch` (challenge id), `seen` (celebrated) and `paid` (set in Admin). `sync()` is idempotent by row id, so earlier wins pay out on first load.
- Admin's 💵 Dollars tab runs `sync` for every kid via `DollarBank.forKid(id)` raw keys. Rows a kid hasn't seen get celebrated in the next app they open.
- Many apps store sticker ids, not emojis. On the app's own page kidbar maps them through its data globals and mirrors them into `kb_album` for the cross-app album. Before that, other pages can only show a count.
- The floating 🏠 shows only when no `a[href]` equal to the Hub URL is on screen. That is why the bottom-left "🎒 Hub" pills were removed from the adventure-pack pages. tracker.js skips `kb_` keys.

## FEATURE — Round 2: Rocket Phase 4, Phonics Blends, Arabic harakat, Write & Trace Phase 2 · 2026-10-20
- A speech bubble that changes height moves the tracing pad under the child's finger mid-letter. It showed on phones as a "failed" ش trace even though every stroke was right. While a pad is open, `jamal()`/`buddy()` lock the bubble's `min-height` so it can only grow. The pad also scrolls itself fully into view, because it captures touches and kids can't scroll by dragging on it.
- Glyph tracing handles harakat for free. A fatha/kasra/damma is a separate connected piece, so "forgot the mark" works like "forgot the dots" (use `PRAISE.mark` for syllables).
- Phonics blends reuse the sh/ch/th screens through `isTeam(l)`. Each lesson's `teams` list drives highlighting, the "which team?" choices and wrong-answer pictures. Blends must NOT be added to `letterGroups` (st is two sounds). `teamCard()` only highlights them.
- WriteCheck `useAll` matches whole words, so it can't require "?" or "!". Use `need.marks: ["?", "!"]`.
- Arabic syllables: `CONS` + `HARAKAT[m].v` give the written form (ba, bi, bu). The English-voice fallback uses `fb` (bah, bee, boo), because an English voice reads "bi" as "bye".
- Tests: map pointer coordinates from the `.tp-ink` canvas rect, not `.tp-wrap`. The wrap's 3px border skews strokes on small screens.

## FEATURE — Write & Trace (KG), Arabic Oasis (KG+G3), Phase 3 / Step 4 · 2026-10-20
- `TracePad` (`tracewrite/js/tracepad.js` + `css/tracepad.css`, identical copies in `arabic/`) has two modes: SVG stroke paths (English handwriting) or a font glyph (Arabic, no stroke data).
- Stroke mode: one finger stroke may finish several guide strokes ("a" without lifting), but only if it is ≥75% of their combined length. Extra strokes are checked at half the tolerance. Without both rules, the c of "a" completed its stem and the stem of "t" completed its crossbar, so the child's next correct stroke got "wandered off".
- Glyph mode checks the font letter's pieces (connected components: body + each dot) and Zhang-Suen centre line. Area coverage and grid-cell coverage both accepted half letters: the thick ends of ت outweighed its bowl, and the head of م outweighed its tail.
- A pad sized by width with `aspect-ratio` makes thin letters (t, i) taller than the screen, and finger points off-screen are lost. Centre single letters on a sheet ≥120 wide and cap the pad width from the window height.
- A touch during the "watch me" demo must cancel the demo. Ignoring input while it played made the first strokes vanish.
- Arabic speech: `js/voice.js` no longer puts the learner's English Hub voice on non-English utterances. Android: `bridge.js` adds an "Android Arabic" voice when `AndroidBridge.ttsHasLang("ar")` is true, and non-English utterances go as voice `lang:ar` (`MainActivity.useVoice` → `setLanguage`). With no Arabic voice, the app speaks English spellings (`say`, `tr`) and never sends Arabic text to an English voice.
- WriteCheck `need.starts` (prefix goals) ignores look-alikes in `NOT_PREFIX` (under, uncle, unicorn, ready, really…). Otherwise "under" passes an un- goal.
- Phonics `letterGroups` keeps sh/ch/th/ck together, so sounding out says "shhh" and not "sss, huh". Step 4 opens only after Step 3 is done. `finishSightLesson` now serves sight-word and sound-team lessons.
- Admin `SUBJECTS` gained a 9th entry "Arabic" with `--s9` in admin.css (all 3 theme blocks).
- Tests: profile-store prefixes keys with `k` + kid id, so kid id "k1" stores `kk1::ar_lessons`.

## FINDING — Tooling gotchas on this Windows box · 2026-10-19
- Git Bash heredocs mangle backslash escapes (e.g. `\n`) in inline Python; write Python to a scratch file instead.
- `python -m http.server` responses get cached; refresh with `fetch(url, {cache:'reload'})` before reloading.
- Driven Chrome window reports `visibilityState: hidden`: time-on-task barely accrues and screenshots time out intermittently.
- CDP `type` into inputs may not land while hidden; set `.value` via JS and click submit instead.
- Claude-in-Chrome cannot open `file://` URLs; IndexedDB under file:// stays untested by automation.
- Python `open(p,"w")` on Windows writes CRLF; pass `newline=""` or LF files become whole-file git diffs.
- Line endings vary per file (barquest app.js/logic.js are CRLF, data.js/css LF); check `git diff --stat` after scripted edits.
- Line-ending-only changes alter the APK content hash: rebuild before committing, or the Stop hook bumps the version.
- The Bash tool runs commands through `eval`: an apostrophe inside a quoted heredoc (Ma'am, Grandma's) breaks parsing. Write such files with the Write tool.

## FINDING — Headless verification without Claude-in-Chrome · 2026-10-19
- Edge `--headless --dump-dom` silently outputs nothing here; use `playwright-core` with `executablePath` to msedge.exe.
- Install playwright-core in the scratchpad, not the project; no browser download needed.
- Lone 404 in console with no failing page response = auto `favicon.ico` request; harmless.
- Stub `speechSynthesis.speak` to fire `onend` at once; muted app speech still waits up to 2.5 s per line.
- Fake `SpeechRecognition` + `webkitSpeechRecognition` emitting `window.__said` as one final result drives mic flows.
- `evaluateOnNewDocument` seeds rerun on every reload: open a new page to keep seeded localStorage.

## FEATURE — Writing: Sentence Studio (G3) + Write It + Phase 2 of both reading paths · 2026-10-19
- `writecheck.js` + `writepad.js` + `css/writepad.css` exist as identical copies in `writestudio/` and `readrocket/`. Apps stay standalone, so edit one copy and `cp` it to the other.
- The writing box turns off spellcheck, autocorrect and auto-capitalize. Otherwise the phone keyboard fixes capitals and spelling before the checker can teach them.
- Feedback shows at most 3 fix notes, sorted by importance (length/goal → capitals/end marks → spelling). A wall of red ink discourages kids.
- "Say it first" dictation needs `single: true` plus a never-matching target. In continuous mode the listener only stops after 4 s of silence.
- Write It became a lesson requirement only for lessons not yet done (`!wasDone`), so lessons finished earlier keep their sticker/done state.
- Phonics steps 1–3 are all open from the start: sight words don't depend on finishing the storybooks.
- In "find the missing word", when the blank starts the sentence, show the choices capitalized ("The", not "the").
- Admin colors subjects from a fixed 8-slot list. A new subject needs a new color, so writing joined "Grammar & Writing". Subject names are derived from the registry, not stored, so renaming one is safe.

## FINDING — Publishing the repo safely (public GitHub) · 2026-10-17
- `kferoz/kids-app` is public. Keystore, signing password, PDFs, zips and `android/build/` are gitignored.
- The signing password moved to `android/signing.local.json` or env `KIDSAPP_KEY_PASS`. It never goes in source.
- `.gitattributes` sets `* -text`, so files stay byte-identical (CRLF kept) and the APK `--if-changed` hash stays stable.
- Commit only the latest `apk/KidsLearningHub.apk`. Versioned copies would bloat history.

## FEATURE — Android APK without Gradle (`android/build-apk.mjs`) · 2026-10-16
- Pipeline: aapt2 compile/link → javac → d8 → `jar -u` (assets + dex) → zipalign → apksigner.
- On Windows, `aapt2 -A` writes `assets/www\x` entry names that Android can't open. Add assets with `jar -u -M`.
- javac needs `core-lambda-stubs.jar` on the bootclasspath, or it can't find LambdaMetafactory.
- Every build bumps versionCode and uses the same keystore. Updates then install over the old app and keep its data.
- A Stop hook runs `--if-changed --hook`, so every change rebuilds the APK automatically.

## FINDING — WebView has no Web Speech; bridge it · 2026-10-16
- Android WebView lacks `speechSynthesis` and `webkitSpeechRecognition`. `bridge.js` polyfills both over `window.AndroidBridge`.
- The build injects `bridge.js` into every page's `<head>`, so the app code itself is unchanged.
- Session tokens on recognizer callbacks drop late results from a stopped session.
- `cancel()` must fire the utterance's error asynchronously. Apps that chain `onend` otherwise re-enter.
- Downloads use `saveFile` (MediaStore Downloads) because WebView ignores `<a download>`.

## FEATURE — Phased reading: Read-Aloud Rocket (G3) + Phonics Pals steps (KG) · 2026-10-16
- One phase per request. Phases without `lessons` in `data.js` render as "coming soon".
- Fluency score: words per minute from the first to the last heard word, plus 800 ms (minimum 4 s), capped at 220.
- Write numbers as words in passages. The listener maps recognized digits back to words.
- Never offer same-sound letters (c/k) together. They create two right answers.
- Ignore mic taps while listening, and drop results once the round has moved on.

## FEATURE — Per-learner voice, speed, pitch (`js/voice.js`) · 2026-10-16
- Wraps `speechSynthesis.speak`: swaps in the chosen voice and multiplies the app's rate and pitch.
- Stored globally in `hub_voice` `{kidId: {voice, rate, pitch}}`. Learners with no choice keep app defaults.
- Must load right after `profile-store.js` on every page, before any app script speaks.

## FEATURE — One class per login + never wipe data · 2026-10-16
- While a learner is logged in, the Hub hides other-grade tiles and the filter bar. Empty sections are hidden too.
- Reading Adventures maps `hub_activeKid` grade to `kinder`/`grade3` and filters its stories and stickers.
- ActivityDB schema changes are additive only. `navigator.storage.persist()` runs when the DB opens.
- Admin "Reset everything" needs the word RESET and auto-downloads a backup first.

## FEATURE — Phonics Pals read-aloud storybooks (`phonics/`, KG) · 2026-10-15
- Source: `docs/maahiphonics1–5.zip` phone photos; zips 3 and 4 contain only 0-byte JPGs.
- Books 3/4 (`sam`, `pip`) are original stand-ins flagged `bonus: true`; replace in `js/data.js` when re-sent.
- Illustrations are data-driven SVG: `art: { bg, items: [[type,x,y,scale,opts]] }` drawn by `js/art.js`.
- Listener aligns heard words to page tokens via LCS; ALIKE map forgives sound-alikes like "all"→Al.
- Fuzzy one-letter match is refused when heard word is another word in the same book (dog≠Dot).
- Async callbacks are wrapped in `onNav()` (nav counter) so late TTS/mic results can't render on a new screen.

## FINDING — Web Speech recognition gotchas · 2026-10-15
- Chrome now exposes unprefixed `SpeechRecognition`; test fakes must override it AND `webkitSpeechRecognition`.
- Headless Chrome's real recognizer fails with `not-allowed`; fake it via `evaluateOnNewDocument`.
- Continuous recognition can end on a pause; restart in `onend` while within the time budget.
- Aborted sessions still fire `onerror('aborted')`/`onend`; mark them dead and ignore, or the app wrongly falls back to helper mode.
- Recognition needs Chrome/Edge plus internet; `network`/`audio-capture` errors → grown-up helper mode.
- Stop TTS before listening, or the recognizer transcribes the app's own voice.

## FEATURE — Science Test Prep in Reading Adventures (zip drop 2) · 2026-10-13
- `readingadventures/index.html` is BUILT: `node build.js` splices `src/science/*` into `src/base.html` markers.
- Markers `/*SCIENCE_CSS*/` (before `</style>`) and `/*SCIENCE_JS*/` (must sit before INIT `showHome()` — SCI consts TDZ).
- `src/base.html` = our hub copy + upstream hooks (setView, goBack→sciBack, 'sci' celebration, home card, library banner).
- Upstream G3 stories 11–20 skipped: ids clash with our car stories 11–15; renumber to 16+ if wanted.
- `#science` hash opens the section; Hub "Science Prep" tile uses `data-app="readingadventures"` so tracking aggregates there.
- Science progress key `readingAdventuresScience_v1`; `test.best` is a percentage, not a question count.

## FEATURE — Activity database + tracker in every app · 2026-10-09
- `js/activitydb.js`: IndexedDB `KidsLearningHub` v1; stores `events` (indexes ts/kid/app/type/[kid,ts]), `students`, `meta`.
- IndexedDB chosen over SQLite/Mongo: no server, offline, keeps "open index.html" working.
- Writes during page close go to localStorage `hub_evq` (sync); ActivityDB flushes the queue on next page open.
- `js/tracker.js data-app="id"` must load after profile-store.js + activitydb.js, before app scripts.
- Tracker wraps `Storage.prototype.setItem` (after the profile shim) to log every progress-key delta automatically.
- Answers/finishes need hand-placed `Tracker.answer(ok, skill)` / `Tracker.complete(...)` hooks in each app's handlers.

## FEATURE — Common Admin page (replaces Insights) · 2026-10-09
- `admin/`: tabs Overview, Students, Progress, Suggestions, Forecast, Activity Log, Data; gate = math question or hashed `hub_adminPin`.
- `APPS` registry in `admin/js/admin.js` holds subject, grades, `progress(reader, kid)` → {done,total,label}; add new apps there.
- Admin reads learner progress raw as `k<id>::key`; it must NOT load profile-store.js.
- `KidsDB.addKid(..., {activate:false})` adds a student from Admin without switching the logged-in learner.
- `admin/js/charts.js`: dependency-free SVG charts; colours via CSS tokens `--s1..8`, `--seq-1..6` for dark mode.
- Forecast = least-squares line over 8 weekly points; ETA = remaining ÷ completes in last 28 days.

## FEATURE — Hub home screen as icon tiles · 2026-10-09
- Each app is `a.tile` with `--c1/--c2` gradient; Adventure Pack tiles filter by `data-grades="kg g3"`.
- Hidden `.tile-tip` bubbles widened phones' scrollWidth; now `display:none` unless `(hover: hover)`.
- `.kid-text` is a flex column — wrap inline greeting text in one span or each node becomes a line.

## FEATURE — Adventure Pack (imported kids-learning-apps.zip) · 2026-10-08
- `adventurepack/` holds readingadventures (KG+G3), piratemath, subtraction, billofrights; original looks kept.
- Pirate Math is React+Tailwind+lucide JSX, prebuilt with esbuild + tailwind CLI into `js/app.js` + `css/app.css`.
- Rebuild deps pinned: react 18.3.1, lucide-react 0.460.0, esbuild 0.24.0, tailwindcss 3.4.14 (steps in adventurepack/README.md).
- Pirate chapters switch via URL hash `#ch1`/`#ch2` from `src/entry.jsx` wrapper.
- Reading Adventures stories 11–15 per grade award `sticker.kind:'car'` + `bonus`; sticker book has Car/Bonus/Story shelves.
- Reading Adventures tricky-word matcher only matches single `[A-Za-z']+` tokens — no hyphenated tricky words.

## FEATURE — Clue Island drag-the-map reading app (Grade 3) · 2026-09-19
- `clueisland/` (`ci_`): drag Mira onto the next stop to unlock its passage + 2 questions.
- Each island needs `start:{x,y}`; without it Mira renders on the stop she must drag to.
- Trail path is `[start].concat(stops)`; segment j is walked once `at > j`.
- `near()` converts percent to PIXELS first — the map box is wider than tall.
- Wrong answer keeps the passage on screen and shows `q.lookFor`; 5 gems first try, 2 after.
- Answers are stored as text plus `wrong[3]`, never indexes, so shuffling cannot desync.

## FINDING — Authored-content checks that actually catch things · 2026-09-19
- Structural checks (one right answer, unique options) pass content still broken for a child.
- Distractor length: a 59-char answer against 19-26 is pickable without reading; cap ~2.2x.
- Passage length band of 35-95 words keeps every passage in Grade-3 range.
- Map stops closer than 12 percent units overlap once marker and label are drawn.
- Assert trophy reachability against the data: 15 skills exist, the trophy needs 12.
- Checker is pure data — `test/ci-content.js`, no browser needed; rerun after content edits.

## FEATURE — Turbo Grand Prix car game (Grade 3) · 2026-09-19
- `grandprix/` (`gp_`): 8 races of 10 questions, you against 3 rivals.
- Rivals advance `pace * (0.9 + rnd*0.2)` per question; final distance decides position.
- `UPGRADES` feed `tuning()` and change the real race maths — the catch-up mechanic.
- Championship points keep your BEST result per race, so a re-run only improves a season.
- Time Trial reuses the same engine with `trial=true`: no rivals, no championship points.
- Orbitron + Rubik night palette deliberately breaks house style for an older kid.

## FINDING — Simulate game balance instead of guessing it · 2026-09-19
- A 20k-race sim over accuracy x speed x upgrades showed 10/10-but-slow losing 41%.
- Knowing the material must always win; the whole fix was rival pace 11.5 to 11.0.
- After: 10/10-slow wins 82% and never places below 2nd; 8/10-fast is 50/50.
- Upgrades lift a 6/10 driver from 4% to 49% wins — the intended catch-up curve.
- `test/gp-balance.js` reads the real constants via `vm`, so it cannot drift from shipped values.

## FINDING — Verify generated questions by RE-COMPUTING them · 2026-09-19
- "answerKey appears once in choices" passes broken generators; re-parse the question and recompute.
- Caught `placeValue` asking "value of the 9" when 9 appeared twice — two right answers.
- Caught `rounding` and `fracCompare` filling only 3 of the 4 required options.
- Strip HTML (`replace(/<[^>]+>/g,'')`) before regex-parsing question text in the checker.
- Volume that found these: speedway 16 makers x 4000 rounds, grandprix 25 x 3000.

## FINDING — Fixed backgrounds need an explicit background-color · 2026-09-19
- `background-attachment: fixed` on a dark theme showed WHITE below the fold.
- Put `background-color` AFTER the `background:` shorthand — before it, the shorthand resets it.
- Orbitron lacks U+2B1A (⬚); use a styled `<span class="box">?</span>` for a blank.

## FEATURE — Learning Speedway car game (KG) · 2026-09-19
- `speedway/` (`sw_`): a 3-lane road where every answer is a gate you steer into.
- 16 courses x 8 laps in 2 zones, plus endless Highway Dash with no timer or fail state.
- Rounds are GENERATED: `ROUND_MAKERS[course.gen]()`; correct is `choice.key === answerKey`.
- `swOptions(correct, make)` dedupes; a `make()` returning null is skipped (guard 300).
- New subject = ZONE entry + `.z-<id> { --accent }` + COURSES; UI scales off `COURSES.length`.
- `sw_stars` `{courseId:1-3}` doubles as the done-map that Insights reads.

## FINDING — Author `display` rules beat the UA's `[hidden]` · 2026-09-19
- `el.hidden = true` failed to hide: `.big-btn { display: block }` outranks the UA's `[hidden]`.
- Add `[hidden] { display: none !important; }` whenever a toggled element has a display class.
- Only a screenshot caught it — the DOM property was being set correctly all along.
- Recurred 2026-11-24 in syllables/ (`.btn` buttons): put the global `[hidden]` rule in every new app's CSS.

## FINDING — Seeding per-learner progress in a driven browser · 2026-09-19 (updated 2026-12-15)
- `profile-store.js` re-prefixes every non-`hub_`/`rw_` key, so seeding from an app page double-prefixes.
- Seed from the Hub or Admin page (no shim), or use `ProfileStore.rawSet`.
- Raw key is `"k" + kidId + "::" + key`; ids already start with k, so it reads `kk…::`.
- Wrong prefix fails silently: Admin shows 0 progress, which looks like an app bug.
- `KidsDB.addKid` takes positional args `(name, avatar, grade)`, not an object.
- Each `puppeteer.launch` gets a fresh profile, so seed and assert inside one run.

## FEATURE — Per-profile progress via localStorage shim · 2026-07-06
- `js/profile-store.js` monkeypatches `Storage.prototype` get/set/removeItem (guarded `this===localStorage`) to prefix keys `k<hub_activeKid>::`.
- Global (unprefixed) keys = anything starting `hub_` (profiles/log) OR `rw_` (SHARED Prize Wheel: tickets/critters/milestones); guest (no kid) = no prefix.
- Include `../js/profile-store.js` BEFORE `js/data.js` in all 10 app pages; NOT on Hub or Insights (they need raw/explicit-namespace access).
- No app iterates localStorage (verified), so the shim needs no `key()`/`length` faking.
- Migration: `KidsDB.addKid` runs `migrateLegacyProgress` for the FIRST learner only — copies legacy non-`hub_`/non-`rw_`/non-`::` keys into `k<id>::`, gated by global flag `hub_legacyMigrated` (non-destructive).
- Insights reads the SELECTED (not active) learner via `nsKey(k)=k<selectedId>::key`; to make wheel per-kid, drop `rw_` from the two global lists.

## FEATURE — Kid login, KidsDB action log & Grown-Ups Insights · 2026-07-06 (superseded 2026-10-09)
- Hub-level (all apps share one file:// localStorage): `js/kidsdb.js` = `window.KidsDB` over `hub_kids`/`hub_activeKid`/`hub_events` (ring-buffer 800).
- Two grades only: `"kg"`/`"g3"`; `GRADES[code].cat` (`kinder`/`elementary`) auto-filters the Hub after login.
- `js/hub.js` builds the login overlay, greeting bar, and logs `open_app` via clicks on `[data-app]` tiles.
- `insights/` is now only a meta-refresh redirect to `admin/`; the old insights.js/css were removed.
- `hub_events` is still written, but ActivityDB (IndexedDB) is the full history — see Activity database entry.

## FEATURE — Reading Detectives comprehension app · 2026-07-05
- App in `detectives/` (localStorage `rc_`); Grade-3 reading-comprehension journey, mascot Roco the Raccoon 🦝.
- 15 `CASES` unlock in order (n===1 || solved(n-1)); each is a comprehension skill, beginner→expert (case 15 = mixed capstone).
- Data-driven steps by `k`: teach / read (unscored passage "case file") / pick / order (tap-to-sequence); +10 pts per pick/order.
- `order` step: `items` stored IN correct order, engine scrambles; wrong order shakes + returns all chips to retry.
- Rewards: `rc_points`/`rc_stickers`/`rc_solved`/`rc_beststreak`/`rc_cluebest`/`rc_trophies`; RANKS ladder (need 0/3/6/10/15); +1 `rw_tickets`/case.
- Chief trophy & Power Meter scale off `CASES.length` (auto-update on new cases); only hardcoded "N cases" UI/README text is manual.
- Clue Hunt bonus game (CLUE_HUNT): 10 shuffled context-clue rounds, choices stored as text+wrong[] (not index), awards tickets.

## FEATURE — Homeschool Academy numbered-lesson app · 2026-07-05 (expanded 2026-07-06)
- App in `homeschool/` (localStorage `hs_`); 4 `TRACKS` (kg-math/kg-english/g3-math/g3-english) × **20 lessons = 80 total** (n:16–20 appended 2026-07-06).
- HUD total is dynamic via `totalLessons()`; `HS_BADGES` top tier is `b80` (🏆, need 80); adding lessons is pure data append.
- Fully data-driven: lesson `{n,title,emoji,sticker,steps[]}`; step dispatched by `k`: teach/pick/count/type.
- `pick`=`{q,choices,answer}` (answer is index); `count`=`{emoji,n}` auto-builds numeric choices; `type`=`{q,answer}` (`"*"`=any non-empty).
- Path unlocks lesson n if `n===1 || done(n-1)`; +5 pts/correct, 1 sticker/lesson, +1 shared `rw_tickets`/lesson.
- Rewards: `hs_points`/`hs_stickers`/`hs_badges` (HS_BADGES by total lessons)/`hs_trophies` (HS_TROPHIES); registered in `rewards/js/data.js`.
- Serves two ages → placed in BOTH hub cat-sections (two `.app-card.homeschool` cards); indigo+gold theme, per-track accent.

## FINDING — Headless Chrome verification gotchas (Windows) · 2026-07-05
- `--dump-dom` emits nothing to stdout with `--headless=new` here (both Git Bash and PowerShell); use `--screenshot` instead.
- Launch via PowerShell `Start-Process -Wait -PassThru` + a unique `--user-data-dir`; bare `& chrome`/bash pipe returns 0 bytes.
- To auto-drive a `file://` app, load it in an iframe and poll — but parent↔iframe `contentDocument` is opaque-origin-blocked by default.
- Add `--allow-file-access-from-files` (and `--disable-web-security`) so cross-`file://` iframe DOM access works.
- Poll for `iframe.contentDocument.readyState==='complete'`; iframe `onload` races and is missed for fast local files.
- Validate data-only logic (e.g. answer-index ranges) in Node via `vm.runInContext`, appending `this.X=X;` since top-level `const` isn't a context property.
- To read a top-level `const` (e.g. `CASES`) from a driven iframe, use `iframe.contentWindow.eval('CASES…')` — it isn't on `window` (masks as `undefined.length`).
- Hub filter test lives at `test/hub-filter.html` (loads `../index.html` in an iframe, drives filter chips, asserts card visibility incl. the two Grade 3 cards).
- Gotcha: `el.offsetParent` is null for EVERYTHING inside a `display:none` iframe, so visibility checks there must walk the `hidden`-attribute chain, not use offsetParent.

## FINDING — file:// pages share ONE localStorage store · 2026-07-04
- All apps open as `file://` pages; their origin is `file://`, so they share one localStorage.
- Verified: `gg_stars` written in `grammar/` is readable from `index.html` and `multiply/`.
- This is what lets the Rewards Center aggregate every app and Arcade tickets reach the wheel.
- No per-folder isolation → every app MUST prefix keys (ff_/gg_/ll_/th_/rd_/tt_/rw_) to avoid collisions.
- Chrome-specific behaviour for file://; a real http origin would partition differently.

## FEATURE — Fun Zone: Free Games Arcade + Rewards Center · 2026-07-04
- `arcade/` = 4 quick mini-games (Quick Math, Word Scramble, Memory Match, Odd One Out).
- Every arcade win adds a 🎟️ to the SHARED `rw_tickets` key (spent on the Prize Wheel).
- `rewards/` aggregates all apps via registry `REWARD_APPS` (each app → its `cur`/`troph` keys).
- Cross-app `RW_MILESTONES` "hub badges" grant bonus tickets when newly earned.
- Prize Wheel: CSS conic-gradient, spends `rw_tickets`, `WHEEL` segments win `CRITTERS`.
- Rewards keys `rw_tickets`/`rw_critters`/`rw_milestones`; seeds 5 tickets if `rw_tickets` unset.

## FINDING — Reading scanned-image PDFs (SummerPacket) · 2026-07-04
- The packet PDFs are scanned images: `pdftotext`/pdfplumber return ~0 text chars.
- `pdftoppm` is not installed and the Read tool cannot rasterize PDFs itself.
- Install a rasterizer with `python -m pip install pymupdf` (`pip` alone is not on PATH).
- Render: `fitz.open(f)[n].get_pixmap(matrix=fitz.Matrix(2,2)).save(png)`, then Read the PNG.
- Assemble a PIL contact-sheet grid to survey many pages in one Read call.
- Gr3 pages render ~4000px at 2×; use ~1.1× for multi-page surveys.

## FEATURE — Times Table Takeoff (multiplication) · 2026-07-04
- Summer multiplication-fluency app in `multiply/`, localStorage `tt_`; from Gr3 packet p.2 teacher letter.
- Four phases: Skip Counting → Learn a Table → Fact Practice → Fluency Blast-off.
- Facts are generated in app.js (no fact list); `data.js` holds `TABLES` (2–12), `PHASES`, `TT_TROPHIES`.
- Practice masters a table at ≥9/10 (`tt_mastered` set + gold-star board); includes `a × ⬚ = p` items.
- Graded-quiz model (one attempt, reveals correct) — unlike the younger apps' retry model.
- Trophies: blastoff / skip-star / halfway / fluent / champion.

## FEATURE — Little Learners: Summer School mode · 2026-07-04
- Added `summerScreen` + `summerGrid` (home ☀️ button) reusing the existing pick engine.
- `SUMMER_GAMES` in kinder data.js: firstsound, readword, countmatch, sightword, finishsentence.
- `startPickGame` lookup changed to `GAMES.concat(SUMMER_GAMES)`; countmatch folded into the `numbers` branch.
- New data pools: `SUMMER_WORDS`, `SIGHT_WORDS`, `SUMMER_SENTENCES`.
- Summer trophies `game:<id>` (☀️) + grand `summer-champ` via `checkSummerGrand()`.
- Built from `SummerPacket/KG Summer Packet.pdf` skills.

## FINDING — Browser TTS speaks letter names, not phonemes · 2026-07-04
- `speechSynthesis` reads an isolated letter as its NAME ("em"), not its sound ("/m/").
- So phonics activities must use whole-word or first-sound framing, not isolated letters.
- Syllable chunks like "rab"/"bit" speak acceptably via TTS; single letters do not.
- True phoneme audio would need recorded clips (external hosts blocked offline).

## FEATURE — Reading Trail learn-to-read app · 2026-07-04
- Learn-to-read app in `reading/`, localStorage `rd_`; 10-stage unlock-in-order trail (structured-literacy sequence).
- One play screen; `renderRound` dispatches by `stage.activity`: pick/clap/soundout/karaoke/story.
- `soundout` engine serves both letter-blending and syllable-chunking (parts = letters or syllables).
- `story` stage: `stepsTotal = rounds.length + 1` (passage step 0, then comprehension `pick` questions).
- Three reward types: points ⭐ per step, stickers 🎟️ per stage, trophies 🏆 (`READING_TROPHIES`).
- `speakParts(parts, whole)` queues sequential utterances (syllables) then the whole word.

## FEATURE — Grammar Treasure Hunt app · 2026-07-04
- Pirate map grammar game in `treasure/`, localStorage `th_`; deliberately non-template look (parchment/teal, Pirata One + Fredoka).
- `ADVENTURES`: `{id,name,emoji,blurb,route:[emoji/stop],clues:[{q,options,answer}]}`; keep `route` length == `clues` length.
- Map renders island nodes + dashed `.trail-seg` connectors; ship sits at node index === correct-count.
- Reward currency is gold coins 🪙 (not stars); result 3-star rating derived from mistake count.
- Trophies `map:<id>` + grand `master`; kindness-first — a wrong answer never advances the ship.
- Built via the `frontend-design` skill; each app may carry its own visual identity.

## FEATURE — Grammar Galaxy: Superhero Story Rescue · 2026-07-04
- Reading-comprehension mode lives inside the grammar app, not a separate app.
- Stories in `grammar/js/data.js` `STORIES`; shape `{id,title,emoji,heroes,pages[{emoji,text}],questions[{q,options,answer}]}`.
- Four dedicated screens (storyScreen/readScreen/storyQuizScreen/storyResultScreen) registered in `el.screens`.
- Story quiz duplicates grammar-quiz logic under `sq*` element ids to avoid state entanglement.
- Trophies: `story:<id>` (📖) per story, grand `super-reader` (🦸) when all read; catalog now 33.
- Reader auto-reads each page via speechSynthesis; pages navigable with ← → keys.

## FEATURE — Kids Hub: Fun Zone + age-category filter · 2026-07-04
- Hub is split into a `.funzone` section (`.feature-card` arcade/rewards) then `.cat-section`s.
- Fun Zone is NOT a `.cat-section`, so the filter script leaves it visible for every filter.
- Inline script toggles each `.cat-section`'s `hidden` from `.filter-chip[data-filter]`; "all" shows both.
- Each app card carries an absolute `.level-badge` pill showing its age range.
- Styles live in `css/dashboard.css`; learning apps go under the right cat-section, cross-cutting apps in the Fun Zone.

## FEATURE — Little Learners kindergarten app · 2026-07-04
- Game-first app in `kinder/`, localStorage prefix `ll_`, for pre-readers (ages 4–6).
- All non-match games share one engine: `makeRound(type)` → `{stage,prompt,say,choices:[{html,correct}]}`.
- New game = add `GAMES` entry + `makeRound` branch + data pool; home/trophies auto-scale.
- Data pools: LETTERS, COLORS, SHAPES, COUNT_EMOJIS, MATCH_EMOJIS, RHYMES, OPPOSITES, ANIMAL_SOUNDS.
- Kindness-first: wrong taps wiggle + "try again", never penalize; one star per finished round.
- 16 trophies: per-game 🏅, star milestones 10/25/50/75/100, grand `champion` via `checkGrand()`.
- Colors are recolored CSS blobs; shapes are emoji (emoji can't be recolored).

## FINDING — No-build verification via puppeteer-core + system Chrome · 2026-07-04
- Apps are static `file://` no-build; drive with `puppeteer-core@23` against `C:/Program Files/Google/Chrome/Application/chrome.exe`.
- Use `headless:"new"`, args `--no-sandbox --disable-gpu`; install puppeteer-core in scratchpad, not the project.
- Cross-check wiring by diffing `getElementById`/`$("id")` refs against `id="..."` in the HTML.
- A top-level `const` in a classic script IS reachable by bare name in `page.evaluate` (not on `window`).
- Google Fonts fall back to a system font in offline/headless runs; visually harmless.
