# CSUF GEOL 101 interactives

Practice tools for GEOL 101 (Physical Geology), California State University, Fullerton.

## Tools

| Tool | Folder | What students do |
| --- | --- | --- |
| Build a geological history | `history-builder/` | Build a cross-section one event at a time, rebuild a target, build named terms (unconformities, inclusions, cross-cutting), and put a finished history in order with a reason for each event. Level 3 adds ages: fossil ranges, radiometric dating, a sample hunt and a timeline. Level 4 puts the whole history together: fix a written history, write one, and make real decisions in five capstone stories. |

Student link (after GitHub Pages is on): `https://quakedr.github.io/CSUF-GEOL101/history-builder/`

Every level is open; the tabs inside a level unlock in order. Reviewers: add `#unlock-all` to the end of the link to open every tab without playing through.

## How the history builder is organized

- `history-builder/index.html`: the page students see (layout, buttons, drawing).
- `history-builder/engine.js`: the geology shared by every level: how each event changes the cross-section, the rules, the wording and the checks.
- `history-builder/level1.js`: Level 1 data: the 5-event cap, the "Make this" targets, the "Put it in order" cases and the "Build the term" list.
- `history-builder/level2.js`: Level 2 data: 7 events, new events (sill, chosen fault and fold types), rock variety, 10 terms, and ordering cases with "can't tell" pairs.
- `history-builder/level3.js`: Level 3 data: 4 fixed cross-sections with true ages, fossils (simplified ranges), lab dates, half-lives and the period table. New levels get their own file.
- `history-builder/level4.js`: Level 4 data: the course's key fossils (trilobite, ammonite, dinosaur bone, mammal tooth, mammoth tusk) and their eras, 3 cross-sections with planted mistakes for Fix and Write, and the 5 capstone stories (each with one or two versions that lead to different decisions).
- `history-builder/tests/run-tests.js`: run `node history-builder/tests/run-tests.js` after every change. It checks, for every level, that each built-in case follows the rules and the clarity rule, that only the declared "can't tell" pairs can swap, that each term check works, and that 300 random builds run without errors.

## Help on every tab

- **Show me one:** a worked example for the current tab. Build tabs show an example history with its steps; answer tabs fill in the solution and run the check, so every ✓ note explains why. Worked examples never count toward progress or unlocks.
- **Read this:** links to the matching sections of Earle, Physical Geology 2nd ed. (8.1–8.4; 12.2 Folding and 12.3 Faulting for Level 2).
- Cards in "Put it in order" and "Write the history" can be dragged by their ⠿ handle (arrows still work). Reason menus use short wording that doesn't name the units, so they don't give the order away.
- The sample hunt, the capstone lab and the timeline also work from a list or a typed age, for students who can't tap the drawing. The footer asks students with access needs to contact the instructor.

## Level 2 (suggested after Level 1)

Unlocks when every Level 1 part is done and "Put it in order" is solved on the first check twice in a row. Tabs: Build (with a "Make this" challenge button), Build the term (10 terms), Put it in order (with "can't tell which came first" links). Rock names are highlighted next to unit letters; faults show the hanging wall and footwall.

## Level 3 · ages (suggested after Level 2)

Unlocks when every Level 2 part is done and "Put it in order" is solved on the first check twice in a row. The cross-sections are fixed pictures (up to 9 events plus the basement). Tabs, each unlocking after 2 successes in the one before:

1. Fossil ages: starts with a one-layer, two-fossil warm-up (shown until done once; a button brings it back). Then overlapping fossil ranges date each layer; an event is then bracketed between the layers below and above it. Confirmations name the period and era.
2. Radiometric clocks: opens with a radioactive-clock simulation. Students read the number of half-lives from a decay graph (U-Pb with the real U-235 half-life of 704 million years; carbon-14 for young charcoal) and multiply. The full equation is only in an optional box. One case has a lab date that contradicts the order of events.
3. Sample hunt: tap up to 3 rocks to send to the lab, then give the tightest age bracket for an event. Taps near a thin dike or flow snap to it.
4. Timeline: the events are listed in scrambled order; place each one on a time line so fossils, lab dates and the order of events all agree. Undo takes back the last placement. When everything is right, the full written history (oldest first, with ages and periods) appears under the cross-section.

## Level 4 · the whole history (suggested after Level 3)

Unlocks when every Level 3 tab has 2 solved cross-sections. Fossils appear without range charts: students give the era from the key fossils they learned in class. Tabs, each unlocking after 2 successes in the one before:

1. Fix the history: an intern's written history with 4 planted mistakes (granite "deposited", lava that "intruded", wrong era for a key fossil, carbon-14 on dinosaur bones, inclusions read backwards, a missing erosion event). Students flag each wrong sentence and pick the fix.
2. Write the history: order the events, choose the reason for each, and choose its era (from key fossils, lab dates and an era table, or by bracketing). A paragraph builds as they go; when everything is right, a model paragraph appears under the cross-section with a Copy button. Optional exam practice: students can first write the history in their own words (not saved), then compare it with the model and a 6-item checklist.
3. Capstone: five decision stories, rotating, each with key fossils, a 3-sample lab budget (carbon-14 always involved) and a decision with its evidence: Is the fault active? (Holocene rule), Is it worth digging for dinosaurs?, Stop the bulldozers? (Ice Age bones), Is this volcano still dangerous? (charcoal under lava), How often does this canyon flood? (count the gaps, not the floods). After the right decision, the full dated history appears under the cross-section.

## Level 1 design decisions

- Every build starts on gneiss (step 0), already uplifted and eroded. It does not count toward the 5 events.
- Events: deposit (sand, mud, lime mud and shells, gravel), lava flow (volcano with a feeder pipe), ash fall, dike, pluton, tilt, fold, fault (random normal or reverse), erode (depth chosen with a slider).
- Built-in cases must be unambiguous: every intrusion touches the unit formed just before it and the first layer laid on top of it.
- Tilting or folding can't be the last event. If one hasn't been eroded before the last event, the last event must be Erode.
- Unlocks: 2 builds open "Make this"; one rebuilt target opens "Build the term"; 4 of 7 terms open "Put it in order". Replay in "Put it in order" stays locked until the order and every reason are correct.

Practice only: nothing is graded or sent anywhere. Progress is saved only in the student's browser.
