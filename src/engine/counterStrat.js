function formatSec(sec) {
  const s = Math.max(0, Math.round(Number(sec || 0)));
  const m = Math.floor(s / 60);
  const rem = String(s % 60).padStart(2, "0");
  return `${m}:${rem}`;
}

/**
 * Synthesizes actionable, zero-jargon Counter-Strat Cards for Cloud9 coaches
 * from clustered utility setups and Operator/Sniper tendency profiles.
 */
export function generateCounterStrats({ teamName, mapName, clusters, sniperProfile }) {
  const cards = [];

  // 1. Placeable traps & trips (top priority)
  const placeables = clusters.filter((c) => c.abilityClass === "placeable" && c.frequencyPct >= 30);
  for (const p of placeables.slice(0, 3)) {
    const timeWindow = formatSec(p.avgTimeSec);
    cards.push({
      id: `trap_${p.id}`,
      severity: p.frequencyPct >= 65 ? "HIGH" : "MEDIUM",
      category: "Placeable Counter",
      title: `Break ${p.agent}'s ${p.ability} at ${p.callout}`,
      evidence: `Placed in ${p.roundCount} ${p.side} rounds (${p.frequencyPct}%), avg setup ${timeWindow} (Rounds ${p.rounds.join(", ")}).`,
      action: `Pre-nade or Sova Shock Dart ${p.callout} before ${timeWindow} execute, or run Yoru/Raze util to clear before entry.`,
      confidence: p.avgConfidence,
    });
  }

  // 2. Operator / Sniper Profiler counter-strat
  if (sniperProfile.players.length > 0) {
    const star = sniperProfile.players[0];
    const mainAngle = star.topAngles[0]?.name || "Main Choke";
    const styleLabel = star.aggressivePct >= 55 ? "Aggressive Forward Peek" : "Passive Pixel Hold";
    const impactText =
      sniperProfile.earlyDeathDropWinPct === null
        ? "No early sniper deaths recorded yet."
        : `Team loses ${sniperProfile.earlyDeathDropWinPct}% of rounds when eliminated early.`;
    cards.push({
      id: `op_${star.player}`,
      severity: sniperProfile.buyRateWhenAffordPct >= 60 ? "HIGH" : "MEDIUM",
      category: "Operator Counter-Strat",
      title: `Deny ${star.player} (${star.agent}) ${sniperProfile.weaponFilter} at ${mainAngle}`,
      evidence: `${star.roundsUsed} rounds (${sniperProfile.buyRateWhenAffordPct}% of full-buys), ${star.aggressivePct}% ${styleLabel}, ${star.firstKills} First Kills. ${impactText}`,
      action:
        star.aggressivePct >= 55
          ? `Condition ${mainAngle} with early Recon/Drone + double-flash at 0:08–0:14 to force ${star.player} off the forward peek without giving a 1v1.`
          : `Smoke off ${mainAngle} sightline and run a fast split through secondary lane to isolate ${star.player} into a retake with ${sniperProfile.weaponFilter}.`,
      confidence: 0.9,
    });
  }

  // 3. Reactive Stall / Recon timing warning
  const stalls = clusters.filter((c) => (c.abilityClass === "stall" || c.abilityClass === "recon") && c.frequencyPct >= 35);
  for (const s of stalls.slice(0, 2)) {
    cards.push({
      id: `util_${s.id}`,
      severity: "MEDIUM",
      category: s.abilityClass === "recon" ? "Info Denial" : "Stall Bait",
      title: `Bait ${s.agent}'s ${s.ability} at ${s.callout}`,
      evidence: `Triggered in ${s.roundCount} rounds (${s.frequencyPct}%) around ${formatSec(s.avgTimeSec)}.`,
      action:
        s.abilityClass === "recon"
          ? `Assign anchor to shoot ${s.ability} immediately on audio cue and hold silent lurk for 4s after scan clears.`
          : `Fake presence at ${s.callout} to force ${s.ability} cooldown, then hit opposite site within the 12s window.`,
      confidence: s.avgConfidence,
    });
  }

  return {
    teamName,
    mapName,
    generatedAt: new Date().toISOString().slice(0, 10),
    cards,
  };
}

export function formatBriefingMarkdown({ seriesTitle, teamName, mapName, clusters, sniperProfile, counterStrats }) {
  const lines = [
    `# Cloud9 Pre-Match Scouting Briefing — ${teamName} on ${mapName}`,
    `- **Series:** ${seriesTitle}`,
    `- **Generated:** ${counterStrats.generatedAt}`,
    "",
    "## 1. Priority Counter-Strat Action Cards",
  ];

  for (const c of counterStrats.cards) {
    lines.push(`### [${c.severity}] ${c.title}`);
    lines.push(`- **Evidence:** ${c.evidence}`);
    lines.push(`- **Counter-Call:** ${c.action}`);
    lines.push("");
  }

  lines.push("## 2. Placeable & Key Utility Clusters");
  for (const cl of clusters.slice(0, 8)) {
    lines.push(
      `- **${cl.side} | ${cl.agent} — ${cl.ability}** @ **${cl.callout}** (${cl.frequencyPct}% — ${cl.roundCount} rds, avg ${formatSec(cl.avgTimeSec)}, inference conf ${Math.round(cl.avgConfidence * 100)}%)`
    );
  }

  lines.push("");
  lines.push("## 3. Operator & Sniper Tendency Profile");
  lines.push(`- **Buy Rate (when >=4,700 cr):** ${sniperProfile.buyRateWhenAffordPct}%`);
  lines.push(`- **Win Rate w/ Sniper:** ${sniperProfile.sniperWinRatePct}%`);
  lines.push(
    `- **Opponent Loss Rate when Sniper Dies Early:** ${
      sniperProfile.earlyDeathDropWinPct === null ? "N/A (0 early deaths)" : `${sniperProfile.earlyDeathDropWinPct}%`
    }`
  );
  for (const p of sniperProfile.players) {
    const angles = p.topAngles.map((a) => `${a.name} (${a.count}x)`).join(", ");
    lines.push(`- **${p.player} (${p.agent}):** ${p.roundsUsed} rds | ${p.aggressivePct}% Aggressive | Top Angles: ${angles}`);
  }

  return lines.join("\n");
}
