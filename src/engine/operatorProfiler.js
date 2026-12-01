import { MAPS, findNearestCallout } from "./maps.js";

export const SNIPER_WEAPONS = ["Operator", "Odin", "Outlaw"];

/**
 * Classifies whether a defensive sniper setup is:
 *  - "aggressive": pushed past site anchor toward attack spawn / main choke
 *  - "passive": deep site / heaven / pixel angle close to defense anchor
 *  - "mid_control": contesting central map lane
 */
export function classifyAnglePosture(mapName, side, x, y) {
  const map = MAPS[mapName] || MAPS.Ascent;
  const callout = findNearestCallout(mapName, x, y);
  if (callout.zone === "Mid" && side === "Defense") {
    return y > 430 ? "aggressive" : "mid_control";
  }
  if (side === "Defense") {
    // In normalized coords: Attack spawn is y ~ 880, Defense spawn is y ~ 120.
    // Holding choke points at y >= 470 on defense is an aggressive forward peek.
    if (y >= 470 || callout.type === "choke") return "aggressive";
    return "passive";
  }
  // Attack side: holding deep flank/lurk vs post-plant
  return y <= 380 ? "aggressive" : "passive";
}

/**
 * Profiles Operator / Odin economy, player attribution, angle posture, and round impact.
 */
export function profileSniperTendencies(rounds, { mapName = "Ascent", weaponFilter = "Operator", maxTimeSec = Infinity } = {}) {
  const weaponEvents = [];
  const playerStats = new Map();
  let eligibleBuyRounds = 0;
  let sniperRounds = 0;
  let sniperWins = 0;
  const earlyDeathRoundSet = new Set();
  const earlyDeathLossSet = new Set();

  for (const r of rounds) {
    const teamCredits = Number(r.teamAvgCredits ?? 0);
    if (teamCredits >= 4700 || r.buyType === "Full") {
      eligibleBuyRounds += 1;
    }

    const appearances = (r.sniperEvents || []).filter(
      (ev) => (weaponFilter === "ALL" || ev.weapon === weaponFilter) && Number(ev.timeSec ?? 12) <= maxTimeSec
    );

    if (appearances.length > 0) {
      sniperRounds += 1;
      if (r.opponentWon) sniperWins += 1;
    }

    for (const ev of appearances) {
      const posture = classifyAnglePosture(mapName, ev.side || r.side, ev.pos.x, ev.pos.y);
      const callout = findNearestCallout(mapName, ev.pos.x, ev.pos.y);
      const enriched = {
        round: r.round,
        side: ev.side || r.side,
        player: ev.player,
        agent: ev.agent,
        weapon: ev.weapon,
        pos: ev.pos,
        aimPos: ev.aimPos || null,
        timeSec: ev.timeSec ?? 12,
        creditsAtBuy: ev.creditsAtBuy ?? teamCredits,
        firstKill: Boolean(ev.firstKill),
        diedEarly: Boolean(ev.diedEarly),
        opponentWon: Boolean(r.opponentWon),
        posture,
        callout: callout.name,
        zone: callout.zone,
      };
      weaponEvents.push(enriched);

      if (enriched.diedEarly) {
        earlyDeathRoundSet.add(r.round);
        if (!r.opponentWon) earlyDeathLossSet.add(r.round);
      }

      if (!playerStats.has(ev.player)) {
        playerStats.set(ev.player, {
          player: ev.player,
          agent: ev.agent,
          roundsUsed: 0,
          aggressiveCount: 0,
          passiveCount: 0,
          midCount: 0,
          firstKills: 0,
          earlyDeaths: 0,
          winsWithWeapon: 0,
          topCallouts: new Map(),
        });
      }
      const p = playerStats.get(ev.player);
      p.roundsUsed += 1;
      if (posture === "aggressive") p.aggressiveCount += 1;
      else if (posture === "mid_control") p.midCount += 1;
      else p.passiveCount += 1;
      if (enriched.firstKill) p.firstKills += 1;
      if (enriched.diedEarly) p.earlyDeaths += 1;
      if (r.opponentWon) p.winsWithWeapon += 1;
      p.topCallouts.set(callout.name, (p.topCallouts.get(callout.name) || 0) + 1);
    }
  }

  const players = Array.from(playerStats.values())
    .map((p) => {
      const topAngles = Array.from(p.topCallouts.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([name, count]) => ({ name, count }));
      const total = Math.max(1, p.roundsUsed);
      return {
        player: p.player,
        agent: p.agent,
        roundsUsed: p.roundsUsed,
        aggressivePct: Math.round((p.aggressiveCount / total) * 100),
        passivePct: Math.round(((p.passiveCount + p.midCount) / total) * 100),
        firstKills: p.firstKills,
        earlyDeaths: p.earlyDeaths,
        winRatePct: Math.round((p.winsWithWeapon / total) * 100),
        topAngles,
      };
    })
    .sort((a, b) => b.roundsUsed - a.roundsUsed);

  const totalRounds = Math.max(1, rounds.length);
  const buyRateWhenAffordPct = eligibleBuyRounds
    ? Math.min(100, Math.round((sniperRounds / eligibleBuyRounds) * 100))
    : 0;

  const earlyDeathRounds = earlyDeathRoundSet.size;
  const earlyDeathLosses = earlyDeathLossSet.size;

  return {
    weaponFilter,
    totalRounds: rounds.length,
    sniperRounds,
    earlyDeathRounds,
    overallPresencePct: Math.round((sniperRounds / totalRounds) * 100),
    buyRateWhenAffordPct,
    sniperWinRatePct: sniperRounds ? Math.round((sniperWins / sniperRounds) * 100) : 0,
    earlyDeathDropWinPct: earlyDeathRounds ? Math.round((earlyDeathLosses / earlyDeathRounds) * 100) : null,
    events: weaponEvents,
    players,
  };
}
