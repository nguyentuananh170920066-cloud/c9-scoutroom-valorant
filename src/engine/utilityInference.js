import { MAPS, findNearestCallout } from "./maps.js";

/**
 * Priority order mandated by Cloud9 VAL/GC coaching workflow:
 * 1. placeable (Trapwire, Alarmbot, Turret, Vyse Shear/Arc Rose, Chamber Trademark)
 * 2. recon (Sova Dart/Drone, Fade Haunt/Prowler, Skye Dog, KAY/O Knife)
 * 3. smoke (Omen Dark Cover, Astra Stars, Brimstone Sky Smoke, Viper Orb/Wall)
 * 4. stall (Killjoy Nanoswarm, Viper Snakebite, Sage Slow, Deadlock GravNet)
 * 5. flash (KAY/O Flash, Breach Flashpoint, Skye Guiding Light, Phoenix Curveball)
 */
export const ABILITY_CLASSES = {
  placeable: { label: "Placeable (Traps/Trips)", priority: 1, color: "#ff4655", radius: 34 },
  recon: { label: "Recon & Info", priority: 2, color: "#00c8ff", radius: 95 },
  smoke: { label: "Smokes & Vision", priority: 3, color: "#a87cff", radius: 68 },
  stall: { label: "Reactive Stall", priority: 4, color: "#ff9f1c", radius: 58 },
  flash: { label: "Flashes & Breach", priority: 5, color: "#ffe66d", radius: 42 },
  other: { label: "Other Utility", priority: 6, color: "#94a3b8", radius: 40 },
};

const PLACEABLE_KEYWORDS = [
  "trapwire", "cyber cage", "alarmbot", "turret", "shear", "arc rose",
  "trademark", "rendezvous", "sonic sensor", "barrier mesh",
];
const RECON_KEYWORDS = [
  "recon", "owl drone", "haunt", "prowler", "trailblazer", "zero/point", "spycam",
];
const SMOKE_KEYWORDS = [
  "smoke", "dark cover", "nebula", "toxic screen", "poison cloud", "cascade", "high tide", "cove",
];
const STALL_KEYWORDS = [
  "nanoswarm", "snake bite", "slow orb", "incendiary", "mosh pit", "gravnet", "aftershock", "hot hands", "paint shells",
];
const FLASH_KEYWORDS = [
  "flash", "guiding light", "leer", "paranoia", "curveball", "dizzy", "blindside",
];

export function classifyAbility(abilityName = "") {
  const lower = String(abilityName).toLowerCase();
  if (PLACEABLE_KEYWORDS.some((k) => lower.includes(k))) return "placeable";
  if (RECON_KEYWORDS.some((k) => lower.includes(k))) return "recon";
  if (SMOKE_KEYWORDS.some((k) => lower.includes(k))) return "smoke";
  if (STALL_KEYWORDS.some((k) => lower.includes(k))) return "stall";
  if (FLASH_KEYWORDS.some((k) => lower.includes(k))) return "flash";
  return "other";
}

/**
 * Infers the likely landing / active zone of an ability from GRID cast coordinates.
 * When `landingPos` is not provided by GRID, uses:
 *  - Placeables: short-range forward projection (25..45 units) toward nearest choke/anchor
 *  - Smokes/Recon/Stall: directional vector along `yawDeg` (or toward nearest choke) clamped to map bounds
 */
export function inferLandingLocation(event, mapName) {
  if (event.landingPos && typeof event.landingPos.x === "number" && typeof event.landingPos.y === "number") {
    const callout = findNearestCallout(mapName, event.landingPos.x, event.landingPos.y);
    return {
      x: event.landingPos.x,
      y: event.landingPos.y,
      confidence: 1.0,
      method: "explicit",
      callout: callout.name,
      zone: callout.zone,
    };
  }

  const cls = event.abilityClass || classifyAbility(event.ability);
  const castX = Number(event.castPos?.x ?? 500);
  const castY = Number(event.castPos?.y ?? 500);
  const map = MAPS[mapName] || MAPS.Ascent;

  const rangeByClass = {
    placeable: 28,
    flash: 110,
    stall: 135,
    recon: 170,
    smoke: 195,
  };
  const dist = rangeByClass[cls] ?? 40;

  let dx = 0;
  let dy = 0;
  let confidence = 0.68;

  if (typeof event.yawDeg === "number" && Number.isFinite(event.yawDeg)) {
    const rad = (event.yawDeg * Math.PI) / 180;
    dx = Math.cos(rad) * dist;
    dy = Math.sin(rad) * dist;
    confidence = cls === "placeable" ? 0.91 : 0.78;
  } else {
    // Fallback heuristic: project toward nearest choke/site callout
    const nearest = findNearestCallout(mapName, castX, castY);
    const vx = nearest.x - castX;
    const vy = nearest.y - castY;
    const mag = Math.hypot(vx, vy) || 1;
    const step = Math.min(dist, mag);
    dx = (vx / mag) * step;
    dy = (vy / mag) * step;
    confidence = cls === "placeable" ? 0.82 : 0.61;
  }

  const x = Math.max(60, Math.min(940, Math.round(castX + dx)));
  const y = Math.max(60, Math.min(940, Math.round(castY + dy)));
  const callout = findNearestCallout(mapName, x, y);

  return {
    x,
    y,
    confidence: Number(confidence.toFixed(2)),
    method: typeof event.yawDeg === "number" ? "yaw_projection" : "choke_heuristic",
    callout: callout.name,
    zone: callout.zone,
  };
}

/**
 * Spatial clustering of inferred utility landings into repeatable coach setups.
 */
export function clusterUtilityEvents(events, { mapName = "Ascent", totalRounds = 1, clusterRadius = 70 } = {}) {
  const enriched = events.map((ev) => {
    const abilityClass = ev.abilityClass || classifyAbility(ev.ability);
    const inferred = inferLandingLocation({ ...ev, abilityClass }, mapName);
    return { ...ev, abilityClass, inferred };
  });

  const clusters = [];
  for (const ev of enriched) {
    let target = null;
    for (const c of clusters) {
      if (
        c.abilityClass === ev.abilityClass &&
        c.ability === ev.ability &&
        c.side === ev.side &&
        Math.hypot(c.x - ev.inferred.x, c.y - ev.inferred.y) <= clusterRadius
      ) {
        target = c;
        break;
      }
    }
    if (!target) {
      target = {
        id: `${ev.side}_${ev.ability}_${clusters.length + 1}`,
        ability: ev.ability,
        abilityClass: ev.abilityClass,
        agent: ev.agent,
        player: ev.player,
        side: ev.side,
        x: ev.inferred.x,
        y: ev.inferred.y,
        callout: ev.inferred.callout,
        zone: ev.inferred.zone,
        rounds: new Set([ev.round]),
        timesSec: [ev.timeSec],
        buyTypes: [ev.buyType || "Full"],
        avgConfidence: ev.inferred.confidence,
        events: [ev],
      };
      clusters.push(target);
    } else {
      const n = target.events.length;
      target.x = Math.round((target.x * n + ev.inferred.x) / (n + 1));
      target.y = Math.round((target.y * n + ev.inferred.y) / (n + 1));
      target.avgConfidence = Number(((target.avgConfidence * n + ev.inferred.confidence) / (n + 1)).toFixed(2));
      target.rounds.add(ev.round);
      target.timesSec.push(ev.timeSec);
      target.buyTypes.push(ev.buyType || "Full");
      target.events.push(ev);
    }
  }

  const denom = Math.max(1, totalRounds);
  return clusters
    .map((c) => {
      const roundCount = c.rounds.size;
      const avgTimeSec = Math.round(c.timesSec.reduce((a, b) => a + b, 0) / c.timesSec.length);
      return {
        ...c,
        rounds: Array.from(c.rounds).sort((a, b) => a - b),
        count: c.events.length,
        roundCount,
        frequencyPct: Math.min(100, Math.round((roundCount / denom) * 100)),
        avgTimeSec,
        priority: ABILITY_CLASSES[c.abilityClass]?.priority ?? 9,
      };
    })
    .sort((a, b) => a.priority - b.priority || b.frequencyPct - a.frequencyPct || b.count - a.count);
}
