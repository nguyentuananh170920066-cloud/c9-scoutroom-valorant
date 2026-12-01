# Independent QA & Hackathon Judge Review — C9 ScoutRoom

**Target:** `cloud9-valorant-scout` (Cloud9 x JetBrains: Sky's The Limit Hackathon 2026 — Category 1: VAL/GC Tactical Scouting)  
**Reviewer Role:** Independent QA & Hackathon Judge  
**Test Suite Status:** `npm test` passes `6/6` tests (`node --test tests/*.test.mjs`), but unit tests only exercise normalized `0..1000` synthetic fixtures and miss critical real-world GRID, UI, and security failures.

---

## Executive Verdict

**C9 ScoutRoom** has a strong, coach-centric product thesis—combining **Placeable Utility Clustering** (with Cast-to-Landing inference) and **Operator Posture Profiling** into auto-generated Counter-Strat cards. However, in its current state, **it will fail live judge testing if anyone drops a real GRID Series State / Events file**, contains **multiple stored DOM XSS vulnerabilities**, and lacks **JetBrains IDE integration artifacts (`.idea/`)**.

---

## 1. Technical Bugs & Edge Cases (P0 / P1)

### P0 — Critical Blockers

1. **Real-World GRID Coordinates (`-4000..8000`) Collapse & Render Off-Canvas**
   - **Files & Lines:**
     - `src/engine/gridParser.js:118,128,135,141`
     - `src/engine/utilityInference.js:53-63,100-101`
     - `src/engine/operatorProfiler.js:14-24`
     - `src/ui/mapCanvas.js:19-20`
   - **Bug:** The entire engine assumes `0..1000` normalized coordinates. When a real GRID event has game-world coordinates like `x: -3500, y: 6500`:
     - `inferLandingLocation()` (`utilityInference.js:100-101`) clamps `x` and `y` to `[60, 940]`, piling every inferred utility onto the map corners `(60, 940)` or `(940, 940)`.
     - Explicit `landingPos` (`utilityInference.js:53-63`) and `sniperEvents` (`mapCanvas.js:148-149`) are **not** normalized, so `sx(x) = (x / 1000) * W` renders them completely off-canvas.
     - `classifyAnglePosture()` (`operatorProfiler.js:14-24`) compares raw `y` against hardcoded `430`, `470`, `380`, misclassifying every sniper angle on real GRID coordinates.
   - **Fix:** Add per-map real-world coordinate transforms (`minX, maxX, minY, maxY` or Riot/Valorant API `xMultiplier, yMultiplier, xScalarToAdd, yScalarToAdd`) in `src/engine/maps.js` with a `normalizeGridCoords(mapName, x, y)` helper called in `gridParser.js` whenever `x < 0 || x > 1000 || y < 0 || y > 1000`.

2. **Real GRID Series State / Events Schema Mismatch**
   - **Files & Lines:** `src/engine/gridParser.js:23-31,110-153`
   - **Bug:** `parseTelemetryInput()` only accepts custom `{ rounds, map }` or flat `{ events: [...] }` with `ev.roundNumber`, `ev.position`, `ev.timeSec`, `ev.weapon`. Official GRID Series State JSON (`seriesState.games[].segments[]`) throws `Unrecognized JSON structure` (`line 30`). Real GRID event streams with ISO `occurredAt` timestamps, `actor.state.game.position`, or `actor.character.name` silently fall back to `round: 1`, `timeSec: 12`, and `{ x: 500, y: 500 }`.
   - **Fix:** Add schema adapters in `gridParser.js` for:
     1. GRID Series State (`seriesState.games` / `games[].segments`), computing `timeSec` from segment/round `clock` or `startedAt` delta.
     2. Nested GRID Event payloads (`ev.actor?.state?.game?.position`, `ev.actor?.character?.name`, `ev.ability?.id || ev.ability?.name`, `ev.target?.weapon?.name`).

3. **Stored / DOM XSS via `innerHTML` on Imported Telemetry**
   - **Files & Lines:**
     - `src/main.js:99-112` (`kpiGrid.innerHTML`)
     - `src/main.js:115-127` (`counterStratList.innerHTML`)
     - `src/main.js:132-160` (`detailList.innerHTML`)
     - `src/main.js:247` (`mapTooltip.innerHTML`)
   - **Bug:** Player names, agent names, ability names, and weapon names from imported `.json`/`.jsonl` files are interpolated directly into `innerHTML`. A payload with `actor: { name: "<img src=x onerror=alert(1)>" }` executes arbitrary JavaScript on hover or render.
   - **Fix:** Add an `escapeHtml(str)` utility in `src/main.js` and wrap every dynamic field (`hit.title`, `hit.subtitle`, `c.title`, `c.evidence`, `c.action`, `cl.agent`, `cl.ability`, `p.player`, `p.agent`, `state.weaponFilter`), or build DOM nodes with `textContent`.

4. **Missing JetBrains IDE Configuration (`.idea/`)**
   - **Files & Lines:** Project root (`cloud9-valorant-scout/`)
   - **Bug:** No `.idea/` directory (`modules.xml`, `workspace.xml`, `runConfigurations/`) exists in the repository. Only a single parenthetical in `README.md:20` mentions WebStorm.
   - **Fix:** Open the project in WebStorm / IntelliJ IDEA and commit `.idea/runConfigurations/C9_ScoutRoom_Tests.xml`, `.idea/runConfigurations/C9_ScoutRoom_Preview.xml`, and `.idea/modules.xml` (excluding personal `workspace.xml` secrets), plus document the JetBrains workflow (WebStorm + Junie / AI Assistant) in `README.md`.

---

### P1 — High-Impact Functional & UX Bugs

5. **`timeSlider` Caps at 60s Instead of Full 145s VALORANT Round**
   - **Files & Lines:** `index.html:81-82`, `src/main.js:95`
   - **Bug:** `max="60"` cuts off all late-round executes, post-plant utility (Nanoswarms, Snake Bites, Recon retakes), and late Operator clutches (VALORANT rounds are 100s + 45s spike = **145s**). Additionally, `src/main.js:95` formats `0:${String(state.maxTimeSec).padStart(2, "0")}`, which would display `0:95` instead of `1:35` once raised.
   - **Fix:** Set `max="145"` and `value="100"` (or `145` default) in `index.html:82`, and add a `formatClock(sec)` helper in `src/main.js` (`${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`).

6. **Unknown Abilities Default to `"placeable"` (Priority 1 False Positives)**
   - **Files & Lines:** `src/engine/utilityInference.js:36-44`
   - **Bug:** `classifyAbility()` returns `"placeable"` as its fallback (`line 43`). Any movement/heal/unrecognized ability in a real GRID stream (e.g., Jett `Tailwind`, Reyna `Dismiss`, Sage `Healing Orb`) is flagged as a Priority 1 Trap/Trip and generates bogus `"Break Jett's Tailwind"` Counter-Strat cards.
   - **Fix:** Return `"other"` as the default fallback in `classifyAbility()`, and exclude `"other"` from `placeable` counter-strat generation.

7. **Operator Buy-Rate & Early-Death Math Edge Cases**
   - **Files & Lines:** `src/engine/operatorProfiler.js:40-43,76-79,129-131` and `src/engine/gridParser.js:100-101`
   - **Bugs:**
     - `gridParser.js:100-101` defaults every GRID round to `buyType: "Full"` and `teamAvgCredits: 5000`, inflating `eligibleBuyRounds` to 100% of rounds when economy events are absent.
     - `operatorProfiler.js:41` treats `r.buyType === "Full"` as Operator-eligible even if `teamAvgCredits` is `3,900–4,500` (rifle buy, cannot afford 4,700 cr Operator).
     - `operatorProfiler.js:76-79` counts `earlyDeathRounds` per *event* rather than per *round*; if two heavy/sniper players die early in the same round (`weaponFilter === "ALL"`), one round loss is double-counted.
     - `counterStrat.js:33` prints `"Team loses 0% of rounds when eliminated early"` even when `earlyDeathRounds === 0` (no sample).
   - **Fix:** Gate `eligibleBuyRounds` on `teamCredits >= 4700 || appearances.some(a => a.creditsAtBuy >= 4700)`, track `earlyDeathRounds` using a `Set` of round numbers, and omit/qualify the early-death loss stat when `earlyDeathRounds === 0`.

8. **Time Slider Desync Between Canvas & KPIs / Player Profiles**
   - **Files & Lines:** `src/main.js:77-80,167`
   - **Bug:** `sniperEvents` passed to `renderTacticalMap()` are filtered by `e.timeSec <= state.maxTimeSec` (`line 167`), but `profileSniperTendencies()` (`line 77`) receives unfiltered `filteredRounds`. Moving the time slider removes dots from the map while KPIs and Player Profiles remain static.
   - **Fix:** Filter `sniperEvents` inside `filteredRounds` (or pass `maxTimeSec` into `profileSniperTendencies`) so KPIs, counter-strats, and canvas stay synchronized.

9. **Non-Square Canvas Stretches Map Geometry by 22.6%**
   - **Files & Lines:** `index.html:76` (`width="760" height="620"`), `src/ui/mapCanvas.js:19-20,114`
   - **Bug:** `maps.js` uses a `1000x1000` square space, but `tacticalCanvas` is `760x620`. `sx` and `sy` have different scales (`0.76` vs `0.62`), stretching circles into ellipses and distorting distances relative to `Math.hypot` clustering.
   - **Fix:** Make the canvas square (e.g. `width="720" height="720"`) or compute a uniform `scale = Math.min(W, H) / 1000` with centered offsets.

10. **Minor Bugs (`sampleData.js` & `Blob` Download)**
    - `src/engine/sampleData.js:83`: Dead ternary `player: 7 ? "vortex" : "vortex"` — replace with `player: "vortex"`.
    - `src/main.js:263`: `URL.revokeObjectURL(a.href)` runs synchronously after `a.click()`, which can abort downloads in Safari/Firefox; wrap in `setTimeout(() => URL.revokeObjectURL(a.href), 1000)`.
    - `src/engine/maps.js:5`: Only 3 maps (`Ascent`, `Haven`, `Bind`) are defined; any other VCT map silently falls back to `Ascent`.

---

## 2. Hard Differentiation Questions (vs. 50+ GRID Visualizer Submissions)

1. **Why wouldn't a Cloud9 coach just use Rib.gg / VLR / ValoPlant?**
   - **Current Gap:** VLR and Rib.gg already provide post-match round stats, economy, and heatmaps, while ValoPlant provides clean official minimaps for strat-boarding. C9 ScoutRoom's *unique hook* is **Cast-to-Landing Vector Inference + Operator Posture Classification + Auto-Generated Counter-Strat Cards**—but with only 3 hardcoded maps and a parser that fails on real GRID Series State payloads, a coach cannot yet run this on tonight's scrim or VCT opponent.
2. **Is the 2D minimap accurate enough or too boxy/abstract for real pro coaches?**
   - **Current Gap:** **Too boxy/abstract.** `maps.js` renders 4–5 generic rectangles (`kind: "block"`) on a dark grid, stretched by a `760x620` aspect ratio. Pro coaches need true Riot/Valorant minimap silhouettes (with exact choke widths, elevation/heaven cutouts, and teleporters on Bind) to distinguish e.g. an *inside* B Main Cypher trip from a *deep* B Lane trip.
3. **What happens when a user drops a REAL GRID Series State / Events JSON file with negative/large coordinates (`-4000..8000`)?**
   - **Current Answer:** It **breaks silently or throws**. Series State JSON throws `Unrecognized JSON structure`; real GRID Event JSONs clamp all utility to `(60, 940)` corners, draw Operator positions off-canvas, and misclassify every posture. Fixing this is mandatory before submission.
4. **Does the project visibly demonstrate JetBrains tooling usage required by the rules?**
   - **Current Answer:** **No.** Without `.idea/` run configurations, JetBrains AI/Junie usage evidence, or a dedicated JetBrains workflow section in `README.md`, judges have no proof JetBrains tools were used.

---

## 3. Scorecard (0–10) — Official Cloud9 x JetBrains Criteria

| Criterion | Score | Rationale |
|---|---:|---|
| **Technological Implementation** | **5.5 / 10** | Clean modular ES6 architecture (`utilityInference`, `operatorProfiler`, `counterStrat`) and passing unit tests, **but** severely penalized by broken real-world GRID coordinate normalization, missing GRID Series State support, `innerHTML` XSS, and `60s` round truncation. |
| **Design** | **6.5 / 10** | Crisp Cloud9 dark-mode UI (`styles.css`), clear KPI cards, and good filter ergonomics; held back by boxy `walls[]` placeholder rectangles and `760x620` aspect-ratio stretching. |
| **Potential Impact** | **7.5 / 10** | Directly targets high-pain pre-match VAL/GC scouting workflows (placeable trap setups + Operator economy/early-death impact + `.md`/`.png` export) if wired to real GRID data. |
| **Quality of the Idea** | **8.0 / 10** | Cast-to-Landing vector inference (solving missing landing coords in telemetry) + Operator posture classification is a genuinely smart differentiator over generic heatmap viewers. |
| **Presentation Readiness** | **5.0 / 10** | Instant zero-server demo works nicely on 3 sample series, **but** missing `.idea/` JetBrains config, missing live GRID file compatibility, and `README.md` lacks architecture/screenshot/JetBrains proof. |
| **Overall Weighted Average** | **6.5 / 10** | **Promising concept, not yet judge-proof.** Fixing the P0s (real GRID coords/schema, XSS, `.idea/`) will push this into **8.5+ / 10** territory. |
