import { classifyAbility } from "./utilityInference.js";
import { MAPS, normalizeWorldPoint } from "./maps.js";

/**
 * Parses:
 *  1) Normalized C9 ScoutRoom Series JSON (`{ seriesId, map, opponentTeam, rounds: [...] }`)
 *  2) Official GRID Series State JSON (`{ seriesState: { games: [...] } }` or `{ games: [...] }`)
 *  3) Official GRID Events JSON / JSONL stream (`player-used-ability`, `player-killed-player`, `round-started`, etc.)
 * Automatically normalizes out-of-range world coordinates (e.g. -4000..8000) into 0..1000 minimap space.
 */
export function parseTelemetryInput(rawText) {
  if (!rawText || !String(rawText).trim()) {
    throw new Error("Empty telemetry input.");
  }
  const trimmed = String(rawText).trim();

  if (trimmed.startsWith("{")) {
    let singleParsed = null;
    try {
      singleParsed = JSON.parse(trimmed);
    } catch {
      singleParsed = null;
    }
    if (singleParsed) {
      if (Array.isArray(singleParsed.rounds) && singleParsed.map) {
        return normalizeCoordinatesIfNeeded(normalizeCustomSeries(singleParsed));
      }
      if (singleParsed.seriesState?.games || Array.isArray(singleParsed.games)) {
        return normalizeCoordinatesIfNeeded(normalizeGridSeriesState(singleParsed));
      }
      if (Array.isArray(singleParsed.events)) {
        return normalizeCoordinatesIfNeeded(normalizeGridEventStream(singleParsed.events, singleParsed));
      }
      if (!trimmed.includes("\n")) {
        throw new Error("Unrecognized JSON structure: expected `rounds`, `seriesState.games`, or GRID `events` array.");
      }
    }
  }

  // JSONL stream (one GRID event per line)
  const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);
  const events = [];
  for (let i = 0; i < lines.length; i += 1) {
    try {
      events.push(JSON.parse(lines[i]));
    } catch {
      throw new Error(`Invalid JSONL on line ${i + 1}.`);
    }
  }
  return normalizeCoordinatesIfNeeded(normalizeGridEventStream(events, {}));
}

function resolveMapName(rawMap) {
  const s = String(rawMap || "Ascent").trim();
  const match = Object.keys(MAPS).find((m) => m.toLowerCase() === s.toLowerCase());
  return match || "Ascent";
}

function extractPos(obj) {
  const p = obj?.position || obj?.castPos || obj?.pos || obj?.state?.game?.position || obj?.actor?.state?.game?.position;
  if (p && typeof p.x === "number" && typeof p.y === "number") {
    return { x: p.x, y: p.y };
  }
  if (typeof obj?.x === "number" && typeof obj?.y === "number") {
    return { x: obj.x, y: obj.y };
  }
  return { x: 500, y: 500 };
}

function normalizeCustomSeries(series) {
  const rounds = series.rounds.map((r, idx) => ({
    round: Number(r.round ?? idx + 1),
    side: r.side || "Defense",
    buyType: r.buyType || "Full",
    teamAvgCredits: Number(r.teamAvgCredits ?? 4900),
    opponentWon: Boolean(r.opponentWon),
    utilityEvents: (r.utilityEvents || []).map((u) => ({
      round: Number(r.round ?? idx + 1),
      side: u.side || r.side || "Defense",
      buyType: u.buyType || r.buyType || "Full",
      player: u.player || "Unknown",
      agent: u.agent || "Unknown",
      ability: u.ability || "Unknown",
      abilityClass: u.abilityClass || classifyAbility(u.ability),
      timeSec: Number(u.timeSec ?? 15),
      castPos: u.castPos || { x: 500, y: 500 },
      yawDeg: typeof u.yawDeg === "number" ? u.yawDeg : undefined,
      landingPos: u.landingPos || undefined,
    })),
    sniperEvents: (r.sniperEvents || []).map((s) => ({
      player: s.player || "Unknown",
      agent: s.agent || "Jett",
      weapon: s.weapon || "Operator",
      side: s.side || r.side || "Defense",
      pos: s.pos || { x: 500, y: 500 },
      aimPos: s.aimPos || null,
      timeSec: Number(s.timeSec ?? 12),
      creditsAtBuy: Number(s.creditsAtBuy ?? r.teamAvgCredits ?? 5200),
      firstKill: Boolean(s.firstKill),
      diedEarly: Boolean(s.diedEarly),
    })),
  }));

  return {
    seriesId: series.seriesId || "custom-import",
    title: series.title || "Imported Series",
    map: resolveMapName(series.map),
    opponentTeam: series.opponentTeam || "Opponent",
    sourceFormat: "ScoutRoom JSON",
    rounds,
  };
}

function normalizeGridSeriesState(root) {
  const state = root.seriesState || root;
  const game = (state.games || [])[0];
  if (!game) {
    throw new Error("GRID seriesState contains no games.");
  }
  const mapName = resolveMapName(game.map?.name || root.map);
  const segments = game.segments || [];
  const rounds = segments.map((seg, idx) => {
    const roundNum = Number(seg.sequenceNumber ?? seg.roundNumber ?? idx + 1);
    const teams = seg.teams || [];
    const opp = teams[0] || {};
    const side = opp.side ? String(opp.side)[0].toUpperCase() + String(opp.side).slice(1).toLowerCase() : "Defense";
    const buyType = Number(opp.money ?? opp.netWorth ?? 5000) < 2500 ? "Pistol" : "Full";
    const utilityEvents = [];
    const sniperEvents = [];

    for (const p of opp.players || []) {
      const pos = extractPos(p);
      for (const ab of p.abilitiesUsed || []) {
        const abName = ab.name || ab.id || "Ability";
        utilityEvents.push({
          round: roundNum,
          side,
          buyType,
          player: p.name || "Player",
          agent: p.character?.name || p.agent || "Agent",
          ability: abName,
          abilityClass: classifyAbility(abName),
          timeSec: Number(ab.timeSec ?? 14),
          castPos: extractPos(ab.position ? ab : { position: pos }),
          yawDeg: typeof ab.yawDeg === "number" ? ab.yawDeg : undefined,
        });
      }
      const hasSniper = (p.inventory || p.weapons || []).find((w) =>
        ["Operator", "Odin", "Outlaw"].includes(w.name || w)
      );
      if (hasSniper) {
        sniperEvents.push({
          player: p.name || "Player",
          agent: p.character?.name || p.agent || "Jett",
          weapon: hasSniper.name || hasSniper,
          side,
          pos,
          timeSec: Number(p.firstContactSec ?? 12),
          creditsAtBuy: Number(opp.money ?? 5000),
          firstKill: Boolean(p.firstKill),
          diedEarly: Boolean(p.diedEarly),
        });
      }
    }

    return {
      round: roundNum,
      side,
      buyType,
      teamAvgCredits: Number(opp.money ?? 5000),
      opponentWon: Boolean(opp.won),
      utilityEvents,
      sniperEvents,
    };
  });

  if (rounds.length === 0) {
    throw new Error("GRID seriesState contains no segments/rounds.");
  }

  return {
    seriesId: state.id || "grid-series-state",
    title: root.title || "GRID Series State Import",
    map: mapName,
    opponentTeam: game.teams?.[0]?.name || segments[0]?.teams?.[0]?.name || root.opponentTeam || "GRID Opponent",
    sourceFormat: "GRID Series State",
    rounds,
  };
}

function normalizeGridEventStream(events, meta = {}) {
  const roundsMap = new Map();
  let roundStartMs = null;

  const ensureRound = (num) => {
    const rNum = Number(num || 1);
    if (!roundsMap.has(rNum)) {
      roundsMap.set(rNum, {
        round: rNum,
        side: "Defense",
        buyType: "Full",
        teamAvgCredits: 5000,
        opponentWon: false,
        utilityEvents: [],
        sniperEvents: [],
      });
    }
    return roundsMap.get(rNum);
  };

  for (const ev of events) {
    const type = String(ev.type || ev.eventType || "").toLowerCase();
    const r = ensureRound(ev.roundNumber ?? ev.round ?? ev.sequenceNumber ?? 1);
    if (ev.side) r.side = ev.side;
    if (ev.teamAvgCredits) r.teamAvgCredits = Number(ev.teamAvgCredits);

    if (type.includes("round-started") && ev.occurredAt) {
      roundStartMs = Date.parse(ev.occurredAt) || null;
    }

    let timeSec = ev.timeSec ?? ev.roundTimeSec;
    if (timeSec === undefined && ev.occurredAt && roundStartMs) {
      timeSec = Math.max(0, Math.round((Date.parse(ev.occurredAt) - roundStartMs) / 1000));
    }
    timeSec = Number(timeSec ?? 12);

    if (type.includes("ability") || ev.ability) {
      const abilityName = ev.ability?.name || ev.abilityName || ev.ability || "Ability";
      r.utilityEvents.push({
        round: r.round,
        side: ev.side || r.side,
        buyType: ev.buyType || r.buyType,
        player: ev.actor?.name || ev.actor?.state?.name || ev.player || "Player",
        agent: ev.actor?.agent || ev.actor?.state?.character?.name || ev.agent || "Agent",
        ability: abilityName,
        abilityClass: classifyAbility(abilityName),
        timeSec,
        castPos: extractPos(ev),
        yawDeg: typeof ev.yawDeg === "number" ? ev.yawDeg : undefined,
        landingPos: ev.landingPos,
      });
    }

    if (type.includes("weapon") || type.includes("sniper") || ["Operator", "Odin", "Outlaw"].includes(ev.weapon)) {
      r.sniperEvents.push({
        player: ev.actor?.name || ev.actor?.state?.name || ev.player || "Player",
        agent: ev.actor?.agent || ev.actor?.state?.character?.name || ev.agent || "Jett",
        weapon: ev.weapon || "Operator",
        side: ev.side || r.side,
        pos: extractPos(ev),
        aimPos: ev.aimPos || null,
        timeSec,
        creditsAtBuy: Number(ev.creditsAtBuy ?? 5200),
        firstKill: Boolean(ev.firstKill),
        diedEarly: Boolean(ev.diedEarly),
      });
    }

    if (type.includes("round-ended") || type.includes("round_end")) {
      r.opponentWon = Boolean(ev.opponentWon ?? ev.won);
    }
  }

  const rounds = Array.from(roundsMap.values()).sort((a, b) => a.round - b.round);
  if (rounds.length === 0) {
    throw new Error("No valid round or ability events found in GRID stream.");
  }

  return {
    seriesId: meta.seriesId || "grid-jsonl-import",
    title: meta.title || "GRID Telemetry Stream",
    map: resolveMapName(meta.map),
    opponentTeam: meta.opponentTeam || "GRID Opponent",
    sourceFormat: "GRID Event Stream",
    rounds,
  };
}

/**
 * Detects if any coordinates are outside 0..1000 minimap space (e.g. raw GRID game coords)
 * and rescales them into [80..920] so maps and posture heuristics work seamlessly.
 */
function normalizeCoordinatesIfNeeded(series) {
  const pts = [];
  for (const r of series.rounds) {
    for (const u of r.utilityEvents) {
      pts.push(u.castPos);
      if (u.landingPos) pts.push(u.landingPos);
    }
    for (const s of r.sniperEvents) {
      pts.push(s.pos);
      if (s.aimPos) pts.push(s.aimPos);
    }
  }
  const outOfRange = pts.some((p) => p && (p.x < 0 || p.x > 1000 || p.y < 0 || p.y > 1000));
  if (!outOfRange || pts.length === 0) return series;

  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const p of pts) {
    if (!p) continue;
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }
  const bounds = { minX, maxX, minY, maxY };

  for (const r of series.rounds) {
    for (const u of r.utilityEvents) {
      u.castPos = normalizeWorldPoint(u.castPos.x, u.castPos.y, bounds);
      if (u.landingPos) u.landingPos = normalizeWorldPoint(u.landingPos.x, u.landingPos.y, bounds);
    }
    for (const s of r.sniperEvents) {
      s.pos = normalizeWorldPoint(s.pos.x, s.pos.y, bounds);
      if (s.aimPos) s.aimPos = normalizeWorldPoint(s.aimPos.x, s.aimPos.y, bounds);
    }
  }
  return series;
}
