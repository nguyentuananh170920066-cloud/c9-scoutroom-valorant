import test from "node:test";
import assert from "node:assert/strict";
import { classifyAbility, inferLandingLocation, clusterUtilityEvents } from "../src/engine/utilityInference.js";
import { classifyAnglePosture, profileSniperTendencies } from "../src/engine/operatorProfiler.js";
import { generateCounterStrats, formatBriefingMarkdown } from "../src/engine/counterStrat.js";
import { parseTelemetryInput } from "../src/engine/gridParser.js";
import { SAMPLE_SERIES } from "../src/engine/sampleData.js";

test("classifyAbility prioritizes placeables, recon, smokes, stall, and flashes", () => {
  assert.equal(classifyAbility("Trapwire"), "placeable");
  assert.equal(classifyAbility("Vyse Shear"), "placeable");
  assert.equal(classifyAbility("Recon Bolt"), "recon");
  assert.equal(classifyAbility("Dark Cover"), "smoke");
  assert.equal(classifyAbility("Nanoswarm"), "stall");
  assert.equal(classifyAbility("FLASH/drive"), "flash");
});

test("inferLandingLocation projects cast position along yawDeg and resolves callout", () => {
  const res = inferLandingLocation(
    { ability: "Trapwire", abilityClass: "placeable", castPos: { x: 205, y: 520 }, yawDeg: 90 },
    "Ascent"
  );
  assert.equal(res.method, "yaw_projection");
  assert.ok(res.y > 520);
  assert.ok(res.confidence >= 0.85);
  assert.equal(res.callout, "B Main");
});

test("clusterUtilityEvents groups repeated Cypher trapwires by proximity and computes frequency", () => {
  const ascent = SAMPLE_SERIES[0];
  const defenseRounds = ascent.rounds.filter((r) => r.side === "Defense");
  const events = defenseRounds.flatMap((r) => r.utilityEvents);
  const clusters = clusterUtilityEvents(events, {
    mapName: "Ascent",
    totalRounds: defenseRounds.length,
  });
  assert.ok(clusters.length > 0);
  const top = clusters[0];
  assert.equal(top.abilityClass, "placeable");
  assert.equal(top.ability, "Trapwire");
  assert.ok(top.frequencyPct >= 50);
});

test("profileSniperTendencies distinguishes aggressive vs passive angles and early-death loss impact", () => {
  const ascent = SAMPLE_SERIES[0];
  const profile = profileSniperTendencies(ascent.rounds, { mapName: "Ascent", weaponFilter: "Operator" });
  assert.ok(profile.sniperRounds >= 4);
  assert.ok(profile.buyRateWhenAffordPct >= 60);
  assert.equal(profile.players[0].player, "zyx");
  assert.ok(profile.players[0].aggressivePct > 50);
  assert.equal(profile.earlyDeathDropWinPct, 100);
  assert.equal(classifyAnglePosture("Ascent", "Defense", 775, 515), "aggressive");
  assert.equal(classifyAnglePosture("Ascent", "Defense", 710, 220), "passive");
});

test("generateCounterStrats & formatBriefingMarkdown produce actionable coach output", () => {
  const ascent = SAMPLE_SERIES[0];
  const defRounds = ascent.rounds.filter((r) => r.side === "Defense");
  const clusters = clusterUtilityEvents(defRounds.flatMap((r) => r.utilityEvents), {
    mapName: "Ascent",
    totalRounds: defRounds.length,
  });
  const sniperProfile = profileSniperTendencies(ascent.rounds, { mapName: "Ascent", weaponFilter: "Operator" });
  const strats = generateCounterStrats({
    teamName: ascent.opponentTeam,
    mapName: ascent.map,
    clusters,
    sniperProfile,
  });
  assert.ok(strats.cards.length >= 2);
  const md = formatBriefingMarkdown({
    seriesTitle: ascent.title,
    teamName: ascent.opponentTeam,
    mapName: ascent.map,
    clusters,
    sniperProfile,
    counterStrats: strats,
  });
  assert.ok(md.includes("Cloud9 Pre-Match Scouting Briefing"));
  assert.ok(md.includes("Operator"));
});

test("parseTelemetryInput handles GRID JSONL streams and rejects malformed input", () => {
  const jsonl = [
    JSON.stringify({ type: "player-used-ability", roundNumber: 1, side: "Defense", actor: { name: "vortex", agent: "Cypher" }, ability: { name: "Trapwire" }, position: { x: 205, y: 520 }, yawDeg: 90 }),
    JSON.stringify({ type: "player-equipped-weapon", roundNumber: 2, side: "Defense", actor: { name: "zyx", agent: "Jett" }, weapon: "Operator", position: { x: 775, y: 515 }, firstKill: true }),
    JSON.stringify({ type: "round-ended", roundNumber: 2, won: true }),
  ].join("\n");

  const parsed = parseTelemetryInput(jsonl);
  assert.equal(parsed.rounds.length, 2);
  assert.equal(parsed.rounds[0].utilityEvents[0].ability, "Trapwire");
  assert.equal(parsed.rounds[1].sniperEvents[0].weapon, "Operator");
  assert.throws(() => parseTelemetryInput(""), /Empty telemetry/);
  assert.throws(() => parseTelemetryInput("{bad json"), /Invalid JSONL/);
});

test("classifyAbility returns 'other' for unknown abilities so no false-positive trap cards fire", () => {
  assert.equal(classifyAbility("Mystery Orb"), "other");
});

test("parseTelemetryInput normalizes real-world GRID coordinates (-4000..8000) and supports seriesState", () => {
  const seriesStatePayload = JSON.stringify({
    seriesState: {
      id: "grid-real-1",
      games: [
        {
          map: { name: "Haven" },
          segments: [
            {
              sequenceNumber: 1,
              teams: [
                {
                  name: "Fnatic",
                  side: "DEFENSE",
                  money: 5200,
                  won: true,
                  players: [
                    {
                      name: "Chronicle",
                      character: { name: "Vyse" },
                      position: { x: -3200, y: 4100 },
                      abilitiesUsed: [{ name: "Shear", timeSec: 65, position: { x: -3200, y: 4100 } }],
                    },
                    {
                      name: "Derke",
                      character: { name: "Jett" },
                      position: { x: 6400, y: -1500 },
                      weapons: [{ name: "Operator" }],
                      firstKill: true,
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  });

  const parsed = parseTelemetryInput(seriesStatePayload);
  assert.equal(parsed.map, "Haven");
  assert.equal(parsed.opponentTeam, "Fnatic");
  const pos = parsed.rounds[0].utilityEvents[0].castPos;
  assert.ok(pos.x >= 60 && pos.x <= 940);
  assert.ok(pos.y >= 60 && pos.y <= 940);

  const prof = profileSniperTendencies(parsed.rounds, { mapName: "Haven", maxTimeSec: 45 });
  assert.equal(prof.earlyDeathDropWinPct, null);
  const clusters = clusterUtilityEvents(parsed.rounds[0].utilityEvents, { mapName: "Haven", totalRounds: 1 });
  const md = formatBriefingMarkdown({
    seriesTitle: parsed.title,
    teamName: parsed.opponentTeam,
    mapName: parsed.map,
    clusters,
    sniperProfile: prof,
    counterStrats: generateCounterStrats({ teamName: "Fnatic", mapName: "Haven", clusters, sniperProfile: prof }),
  });
  assert.ok(md.includes("1:05"));
  assert.ok(md.includes("N/A (0 early deaths)"));
});
