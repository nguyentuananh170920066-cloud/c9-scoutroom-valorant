# Submission Guide — Cloud9 x JetBrains: Sky's The Limit Hackathon 2026 ($25,000)

- **Category:** Category 1 (VAL/GC): VALORANT Tactical Scouting, Utility Placement & Operator Profiler
- **Hackathon URL:** https://cloud9.devpost.com/
- **Deadline:** January 12, 2027 @ 11:00am PST
- **Project Folder:** `AI-BUSINESS/opportunities/bounties/cloud9-valorant-scout/`

## What's Ready
- Working browser app (100% client-side, zero-server) combining **both** Category 1 featured blueprints:
  1. **Utility Placement & Ability Analysis Engine** (Placeables priority + Cast-to-Landing Vector Inference + Spatial Clustering)
  2. **Operator Tendency & Sniper Profiler** (Buy rate, Aggressive vs Passive posture, early-death win-rate impact)
- Supports **official GRID Series State JSON**, **GRID Events JSON/JSONL** (with automatic world-coordinate `-4000..8000` normalization), and 3 pre-loaded VCT/GC series (Ascent, Haven, Bind).
- `.idea/` WebStorm/JetBrains project configuration included (`Run Unit Tests` run configuration).

## Quick Steps Before Submitting on Devpost
1. Open `AI-BUSINESS/opportunities/bounties/cloud9-valorant-scout/` in **WebStorm / PyCharm / IntelliJ** (free Community Edition or hackathon trial code), run `Run Unit Tests`, and record a 2-minute YouTube demo showing:
   - Switching series (Ascent -> Haven -> Bind) and toggling **Cast -> Landing Vectors**
   - Filtering **1. Placeables (Priority)** + time slider `0:00 -> 2:25`
   - Switching to **Operator & Sniper Profiler** and hovering aggressive vs passive angles
   - Importing a GRID JSONL file and clicking **Export Briefing (.md)**
2. Push to a public GitHub repo (`c9-scoutroom-valorant`) and submit on https://cloud9.devpost.com/.
