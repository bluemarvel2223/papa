# Graph Report - papa  (2026-12-05)

## Corpus Check
- Corpus is ~31,456 words - fits in a single context window. You may not need a graph.

## Summary
- 465 nodes · 1070 edges · 28 communities (25 shown, 3 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 38 edges (avg confidence: 0.82)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Film Audio Mix
- Color Validation (make-colors)
- Film Camera & Timing
- Film Drawing Primitives
- Sheet Annotation Helpers
- Plugin README & Indicators
- Machine Parts & Shadows
- Film Rendering Core
- Storyboard & Evidence Rules
- Look Definitions
- Usage Meter Drawing
- Register & /look Command
- Poster: Machine & Notes
- Film Package & Build
- Treatment: Beats & Voiceover
- Opening Shots & Check Gate
- Aurora Scenes & HUD
- Meter Tests
- Ladder of Proof & Benchmarks
- Music Cue Map & Mix
- Accept Stamp & Scale
- Color Helper Types
- Subtitle Tool
- Fonts & Subtitles
- Plugin Type Defs
- Blueprint Style & Poster
- Build Script
- TypeScript Config

## God Nodes (most connected - your core abstractions)
1. `renderFilm()` - 42 edges
2. `line()` - 35 edges
3. `text()` - 28 edges
4. `clamp()` - 22 edges
5. `stag()` - 19 edges
6. `nz()` - 17 edges
7. `tt()` - 17 edges
8. `deriveWith()` - 17 edges
9. `balloon()` - 16 edges
10. `S()` - 15 edges

## Surprising Connections (you probably didn't know these)
- `Drawing-note subtitles (NOTE / n cell, also fill GENERAL NOTES)` --references--> `subtitles_en.srt (separate subtitle track)`  [INFERRED]
  film/TREATMENT.md → film/README.md
- `camAt()` --calls--> `ov`  [EXTRACTED]
  film/source/film.js → film/source/draw.js
- `TX` --calls--> `S()`  [EXTRACTED]
  film/source/film.js → film/source/draw.js
- `realWeight()` --calls--> `S()`  [EXTRACTED]
  film/source/machine.js → film/source/draw.js
- `renderFilm()` --calls--> `line()`  [EXTRACTED]
  film/source/film.js → film/source/draw.js

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Looks and indicators implementation files** — readme_hooks_looks_ts, readme_hooks_scenes_ts, readme_hooks_aurora_ts, readme_hooks_meter_ts, readme_hooks_register_tsx [EXTRACTED 0.85]
- **Six stations an evidence card travels through** — film_treatment_hopper, film_treatment_check_gate, film_treatment_ladder_of_proof, film_treatment_considering_tray, film_treatment_accepted_stamp, film_treatment_balance_scale [EXTRACTED 0.95]
- **Decision climax: silence, hand shadow, red stamp, scale tip** — film_treatment_silence_before_stamp, film_treatment_hand_shadow, film_treatment_accepted_stamp, film_treatment_score_e_accept, film_treatment_balance_scale [INFERRED 0.85]
- **Item travel pipeline: hopper to check gate to ladder grade to tray selector to scale** — film_poster_review_inbox, film_poster_belt, film_poster_check_gate, film_poster_ladder_of_proof, film_poster_tray_selector, film_poster_scale [EXTRACTED 1.00]
- **Evidence item journey: inbox, check gate, ladder grading, human review, scale** — film_storyboard_review_inbox_hopper, film_storyboard_check_gate, film_storyboard_evidence_ladder, film_storyboard_human_review, film_storyboard_accepted_stamp, film_storyboard_net_scale [INFERRED 0.85]

## Communities (28 total, 3 thin omitted)

### Community 0 - "Film Audio Mix"
Cohesion: 0.10
Nodes (30): air(), arms(), bellows(), brass(), cap(), chain(), clunk(), compass() (+22 more)

### Community 1 - "Color Validation (make-colors)"
Cohesion: 0.11
Nodes (46): assertHexColor(), assertThemeId(), channelsOf(), checkColors(), checkTheme(), checkThemeWith(), colorsAt(), contrastProblems() (+38 more)

### Community 2 - "Film Camera & Timing"
Cohesion: 0.10
Nodes (37): clear(), NIBS, proj, setCam(), back(), BAR, BEAT, beltPhase() (+29 more)

### Community 3 - "Film Drawing Primitives"
Cohesion: 0.11
Nodes (21): DASH, fxC, H, inkC, inPoly(), line2(), lw(), ov (+13 more)

### Community 4 - "Sheet Annotation Helpers"
Cohesion: 0.30
Nodes (26): balloon(), circ(), dim(), hatch(), knock(), line(), rect(), text() (+18 more)

### Community 5 - "Plugin README & Indicators"
Cohesion: 0.11
Nodes (25): Claude desktop and mobile apps (draw looks; terminal does not), Glowing ring gauge (empties as limit is used), hooks/aurora.ts (moving sky), hooks/looks.ts (look definitions), hooks/make-colors.js (color helper from plugin-authoring skill), hooks/meter.ts (ring, pill, bar drawing), hooks/register.tsx (/look command and indicators), hooks/scenes.ts (per-look backdrops) (+17 more)

### Community 6 - "Machine Parts & Shadows"
Cohesion: 0.15
Nodes (21): arrow(), fillV(), fxShadow(), fxUnshadow(), pathScreen(), xf(), BT, CARD (+13 more)

### Community 7 - "Film Rendering Core"
Cohesion: 0.11
Nodes (21): cam, camMatrix(), f, FONT, fxWet(), g, LW, nibs() (+13 more)

### Community 8 - "Storyboard & Evidence Rules"
Cohesion: 0.14
Nodes (19): TDS Corruption Tracker Fig. 1 Storyboard (45 s, blueprint), ACCEPTED stamp (red), Blueprint visual style (blue drafting sheet, annotated notes), Check gate: item checked against primary record or wire report (MATCH), A denial, from anyone with a stake, weighs nothing, Evidence ladder: Documented 3 pts, Reported 2 pts, Inference 1 pt, Denial 0, Human review: awaiting review, considering, dismissed or accepted; a person decides, Scale with FOR/AGAINST pans and NET gauge (-9 to +9) (+11 more)

### Community 9 - "Look Definitions"
Cohesion: 0.11
Nodes (17): aurora, auroraGround, auroraLook, azure, azureGround, azureLook, cork, corkGround (+9 more)

### Community 10 - "Usage Meter Drawing"
Cohesion: 0.21
Nodes (17): along(), barCells(), clamp(), HIGH, hudMarkup(), LOW, MID, mix() (+9 more)

### Community 11 - "Register & /look Command"
Cohesion: 0.20
Nodes (17): coarse(), apply(), countdown(), hud, leftOf(), limits, listing(), look (+9 more)

### Community 12 - "Poster: Machine & Notes"
Cohesion: 0.15
Nodes (15): ACCEPTED red stamp, Conveyor belt carrying items, Check Gate (part 2): item checked against primary record or wire report, MATCH, General Notes (12 rules of method), Rule: a person decides; only accepted items move the scale, Ladder of Proof (part 3): Documented 3, Reported 2, Inference 1, Denial 0, Principle: measures what has been found, not guilt; never says case closed, updated weekly, Rule: a missing record is not evidence (+7 more)

### Community 13 - "Film Package & Build"
Cohesion: 0.19
Nodes (15): source/build.sh (rebuilds the film), CREDITS (third-party assets and licences) and LICENSE (MIT for reused drawing code), ffmpeg 7+, Lemo-Opuscar library (LIB), tds-tracker-blueprint.mp4 (1920x1080, 24 fps, -14 LUFS, burned-in subtitles), poster.jpg and storyboard.jpg, source/ (page, score and mix code), subtitles_en.srt (separate subtitle track) (+7 more)

### Community 14 - "Treatment: Beats & Voiceover"
Cohesion: 0.20
Nodes (12): Beat sheet and voiceover V1-V10, Camera moves (locked-off, track, cut-in pan, hold, bump and push-in, pull-back), Drawing-note subtitles (NOTE / n cell, also fill GENERAL NOTES), Hand shadow with pen (a person decides), English voice (female, offline Kokoro), Logline and five-part arc (setup, development, turn, climax, ending), Theme: the scale moves only when a person accepts evidence, Shot 4 (25-30 s): CONSIDERING tray, lever, silence (+4 more)

### Community 15 - "Opening Shots & Check Gate"
Cohesion: 0.25
Nodes (11): Centre line becoming the conveyor (opening), Check gate with calipers and RECORD plate (MATCH), Evidence card (the traveling item), Hopper (WEEKLY SEARCH and REVIEW INBOX chutes), Structure 2: ladder as revisions (rejected), Next card drops into the hopper (looping ending), Shot 1 (0-5 s): hopper draws in, card drops, Shot 2 (5-15 s): belt track to check gate and calipers (+3 more)

### Community 16 - "Aurora Scenes & HUD"
Cohesion: 0.22
Nodes (7): AURORA_BODY, stars(), HudItem, hudSpace(), GROUNDS, sceneIds, sceneSvg()

### Community 17 - "Meter Tests"
Cohesion: 0.20
Nodes (6): BAND, Engine, LIMITS, NOW, On, UNDERLAY

### Community 18 - "Ladder of Proof & Benchmarks"
Cohesion: 0.28
Nodes (9): Benchmarks (what to learn, what not to take), Bartosz Ciechanowski mechanism explainers (Mechanical Watch, 2022), CONSIDERING tray and selector lever, Ghost DENIAL card (phantom, weighs nothing), Ladder of proof (Documented 3, Reported 2, Inference 1, Denial 0), Shot 3 (15-25 s): grading ladder close-up, Status: Accepted, Considering, Dismissed, Tracker Methodology section (source of every statement) (+1 more)

### Community 19 - "Music Cue Map & Mix"
Cohesion: 0.25
Nodes (9): Cue map (96 bpm, sections A-F), Mix (voice ~10 dB over music, music ducked 0.36x, -14 LUFS), Section A Intake (harpsichord gear motive), Section B Check (bassoon, two-part invention), Section C Grade (spiccato strings, descending harpsichord), Section D Wait (bassoon, then true silence), Section F Coda (motive as round, stops on open fifth), Silence before the stamp (paper-only, ~1.25 s) (+1 more)

### Community 20 - "Accept Stamp & Scale"
Cohesion: 0.47
Nodes (6): Red ACCEPTED stamp (the only colour, used once), Balance scale (FOR pan, needle settles at +3), Comparison with demo The Cloud Catcher (DEMO.md), Section E Accept (dry stamp in silence, ensemble re-enters on weight landing), Shot 5 (30-37.5 s): stamp, weight becomes real, scale tips (signature shot), 3-unit weight leaving the drawing language

### Community 21 - "Color Helper Types"
Cohesion: 0.33
Nodes (4): Hex, Mode, Role, Roles

### Community 23 - "Fonts & Subtitles"
Cohesion: 0.67
Nodes (4): @font-face: Architects (ArchitectsDaughter-Regular.ttf), B612 Regular and Bold, Architects Daughter (hand lettering font), B612 (technical sans for title-block fields), Subtitles and titles (drawing-note subtitles, fonts, one colour)

### Community 24 - "Plugin Type Defs"
Cohesion: 0.50
Nodes (3): claude-code, PluginState, Limit

### Community 25 - "Blueprint Style & Poster"
Cohesion: 0.67
Nodes (3): Blueprint / technical drawing visual style (blue field, white linework, mechanical metaphor), Concept: instrument for weighing evidence that does not pick a side, TDS Corruption Tracker blueprint poster (Fig. 1 How an Item Travels)

## Knowledge Gaps
- **30 isolated node(s):** `HF_HUB_DISABLE_XET`, `./.claude-plugin/types/tsconfig.json`, `Install (plugin install --marketplace bluemarvel2223/papa)`, `midnight look`, `cork look (sticky-note messages)` (+25 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 122 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `renderFilm()` connect `Film Camera & Timing` to `Film Drawing Primitives`, `Sheet Annotation Helpers`, `Machine Parts & Shadows`, `Film Rendering Core`?**
  _High betweenness centrality (0.005) - this node is a cross-community bridge._
- **What connects `HF_HUB_DISABLE_XET`, `./.claude-plugin/types/tsconfig.json`, `Install (plugin install --marketplace bluemarvel2223/papa)` to the rest of the system?**
  _30 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Film Audio Mix` be split into smaller, more focused modules?**
  _Cohesion score 0.0962962962962963 - nodes in this community are weakly interconnected._
- **Why does `TDS Corruption Tracker - How an Item Travels (treatment)` connect `Film Package & Build` to `Ladder of Proof & Benchmarks`, `Treatment: Beats & Voiceover`, `Opening Shots & Check Gate`?**
  _High betweenness centrality (0.005) - this node is a cross-community bridge._
- **Should `Color Validation (make-colors)` be split into smaller, more focused modules?**
  _Cohesion score 0.11100832562442182 - nodes in this community are weakly interconnected._
- **Why does `Shot list (six shots on a 4800x2700 sheet)` connect `Treatment: Beats & Voiceover` to `Ladder of Proof & Benchmarks`, `Accept Stamp & Scale`, `Opening Shots & Check Gate`?**
  _High betweenness centrality (0.004) - this node is a cross-community bridge._
- **Should `Film Camera & Timing` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._