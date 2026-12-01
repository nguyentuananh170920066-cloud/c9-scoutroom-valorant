# C9 ScoutRoom — VALORANT Tactical & Operator Intelligence

> Built for **Cloud9 x JetBrains: Sky's The Limit Hackathon 2026** — Category 1 (VAL/GC: Utility Placement & Operator Profiler)

## What It Solves
Before every VCT / Game Changers match, coaches spend hours scrubbing VODs to map:
1. **Placeable Utility Setups** (Cypher Trapwires, Killjoy Alarmbots/Swarms, Vyse Shears/Arc Roses, Chamber Trademarks)
2. **Operator & Odin Tendencies** (buy threshold `>= 4,700 cr`, Aggressive Forward Peeks vs Passive Pixel Angles, early-death round-loss impact)

**C9 ScoutRoom** combines both featured Category 1 blueprints into a zero-server, 100% browser-side pre-match briefing console with:
- **Cast-to-Landing Vector Inference Engine (`src/engine/utilityInference.js`)**: Enriches raw GRID cast coordinates (`castPos` + `yawDeg` / choke heuristic) into inferred landing zones with confidence scores and spatial clustering.
- **Operator & Sniper Profiler (`src/engine/operatorProfiler.js`)**: Classifies angle posture (`aggressive` vs `passive` vs `mid_control`), tracks economy triggers, and quantifies round-win collapse when the star sniper dies early.
- **Counter-Strat Briefing Generator (`src/engine/counterStrat.js`)**: Produces coach-ready anti-strat cards with 1-click `.md` briefing and `.png` tactical map export.
- **GRID JSON / JSONL Importer (`src/engine/gridParser.js`)**: Drop in any GRID event stream or evaluate immediately with 3 pre-loaded series (Ascent, Haven, Bind).

## Local Development & Tests
```bash
npm test
```
Open `index.html` via any static server (e.g. WebStorm built-in preview or `python3 -m http.server 8080`).
