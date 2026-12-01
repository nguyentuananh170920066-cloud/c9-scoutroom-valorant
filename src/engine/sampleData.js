/**
 * Pre-loaded VCT / Game Changers style scouting datasets (GRID-compatible telemetry)
 * for instant coach evaluation across Ascent, Haven, and Bind.
 */
export const SAMPLE_SERIES = [
  {
    seriesId: "vct-ascent-sentinel-op",
    title: "VCT Americas Week 4 — Team Apex vs Cloud9",
    map: "Ascent",
    opponentTeam: "Team Apex",
    sourceFormat: "GRID Series Telemetry (Normalized)",
    rounds: [
      {
        round: 1,
        side: "Defense",
        buyType: "Pistol",
        teamAvgCredits: 800,
        opponentWon: true,
        utilityEvents: [
          { round: 1, side: "Defense", buyType: "Pistol", player: "vortex", agent: "Cypher", ability: "Trapwire", timeSec: 4, castPos: { x: 205, y: 515 }, yawDeg: 90 },
          { round: 1, side: "Defense", buyType: "Pistol", player: "vortex", agent: "Cypher", ability: "Cyber Cage", timeSec: 6, castPos: { x: 205, y: 525 }, yawDeg: 85 },
          { round: 1, side: "Defense", buyType: "Pistol", player: "kairo", agent: "Omen", ability: "Dark Cover", timeSec: 18, castPos: { x: 640, y: 310 }, yawDeg: 70 },
        ],
        sniperEvents: [],
      },
      {
        round: 3,
        side: "Defense",
        buyType: "Full",
        teamAvgCredits: 5150,
        opponentWon: true,
        utilityEvents: [
          { round: 3, side: "Defense", buyType: "Full", player: "vortex", agent: "Cypher", ability: "Trapwire", timeSec: 5, castPos: { x: 205, y: 520 }, yawDeg: 90 },
          { round: 3, side: "Defense", buyType: "Full", player: "vortex", agent: "Cypher", ability: "Trapwire", timeSec: 8, castPos: { x: 140, y: 390 }, yawDeg: 80 },
          { round: 3, side: "Defense", buyType: "Full", player: "lumen", agent: "Sova", ability: "Recon Bolt", timeSec: 11, castPos: { x: 755, y: 410 }, yawDeg: 85 },
          { round: 3, side: "Defense", buyType: "Full", player: "kairo", agent: "Omen", ability: "Dark Cover", timeSec: 19, castPos: { x: 710, y: 390 }, yawDeg: 65 },
        ],
        sniperEvents: [
          { player: "zyx", agent: "Jett", weapon: "Operator", side: "Defense", pos: { x: 775, y: 515 }, aimPos: { x: 785, y: 630 }, timeSec: 9, creditsAtBuy: 5400, firstKill: true, diedEarly: false },
        ],
      },
      {
        round: 4,
        side: "Defense",
        buyType: "Full",
        teamAvgCredits: 5600,
        opponentWon: true,
        utilityEvents: [
          { round: 4, side: "Defense", buyType: "Full", player: "vortex", agent: "Cypher", ability: "Trapwire", timeSec: 4, castPos: { x: 208, y: 522 }, yawDeg: 88 },
          { round: 4, side: "Defense", buyType: "Full", player: "lumen", agent: "Sova", ability: "Recon Bolt", timeSec: 12, castPos: { x: 760, y: 415 }, yawDeg: 82 },
          { round: 4, side: "Defense", buyType: "Full", player: "riven", agent: "KAY/O", ability: "FLASH/drive", timeSec: 14, castPos: { x: 640, y: 410 }, yawDeg: 110 },
        ],
        sniperEvents: [
          { player: "zyx", agent: "Jett", weapon: "Operator", side: "Defense", pos: { x: 778, y: 520 }, aimPos: { x: 785, y: 635 }, timeSec: 10, creditsAtBuy: 5800, firstKill: true, diedEarly: false },
        ],
      },
      {
        round: 5,
        side: "Defense",
        buyType: "Full",
        teamAvgCredits: 5200,
        opponentWon: false,
        utilityEvents: [
          { round: 5, side: "Defense", buyType: "Full", player: "vortex", agent: "Cypher", ability: "Trapwire", timeSec: 5, castPos: { x: 202, y: 518 }, yawDeg: 92 },
          { round: 5, side: "Defense", buyType: "Full", player: "kairo", agent: "Omen", ability: "Paranoia", timeSec: 22, castPos: { x: 470, y: 390 }, yawDeg: 90 },
        ],
        sniperEvents: [
          { player: "zyx", agent: "Jett", weapon: "Operator", side: "Defense", pos: { x: 500, y: 470 }, aimPos: { x: 500, y: 620 }, timeSec: 11, creditsAtBuy: 5100, firstKill: false, diedEarly: true },
        ],
      },
      {
        round: 7,
        side: "Defense",
        buyType: "Full",
        teamAvgCredits: 5000,
        opponentWon: false,
        utilityEvents: [
          { round: 7, side: "Defense", buyType: "Full", player: "vortex", agent: "Cypher", ability: "Trapwire", timeSec: 6, castPos: { x: 138, y: 392 }, yawDeg: 85 },
          { round: 7, side: "Defense", buyType: "Full", player: "lumen", agent: "Sova", ability: "Owl Drone", timeSec: 24, castPos: { x: 645, y: 365 }, yawDeg: 90 },
        ],
        sniperEvents: [
          { player: "zyx", agent: "Jett", weapon: "Operator", side: "Defense", pos: { x: 770, y: 505 }, aimPos: { x: 785, y: 625 }, timeSec: 9, creditsAtBuy: 4950, firstKill: false, diedEarly: true },
          { player: "vortex", agent: "Cypher", weapon: "Odin", side: "Defense", pos: { x: 220, y: 300 }, aimPos: { x: 205, y: 470 }, timeSec: 28, creditsAtBuy: 4800, firstKill: false, diedEarly: false },
        ],
      },
      {
        round: 9,
        side: "Defense",
        buyType: "Full",
        teamAvgCredits: 5900,
        opponentWon: true,
        utilityEvents: [
          { round: 9, side: "Defense", buyType: "Full", player: "vortex", agent: "Cypher", ability: "Trapwire", timeSec: 4, castPos: { x: 206, y: 520 }, yawDeg: 90 },
          { round: 9, side: "Defense", buyType: "Full", player: "riven", agent: "KAY/O", ability: "ZERO/point", timeSec: 10, castPos: { x: 710, y: 260 }, yawDeg: 65 },
        ],
        sniperEvents: [
          { player: "zyx", agent: "Jett", weapon: "Operator", side: "Defense", pos: { x: 710, y: 220 }, aimPos: { x: 780, y: 460 }, timeSec: 16, creditsAtBuy: 6100, firstKill: true, diedEarly: false },
        ],
      },
      {
        round: 14,
        side: "Attack",
        buyType: "Full",
        teamAvgCredits: 5300,
        opponentWon: true,
        utilityEvents: [
          { round: 14, side: "Attack", buyType: "Full", player: "vortex", agent: "Cypher", ability: "Trapwire", timeSec: 9, castPos: { x: 500, y: 690 }, yawDeg: -90 },
          { round: 14, side: "Attack", buyType: "Full", player: "kairo", agent: "Omen", ability: "Dark Cover", timeSec: 26, castPos: { x: 640, y: 430 }, yawDeg: -75 },
        ],
        sniperEvents: [],
      },
    ],
  },
  {
    seriesId: "gc-haven-vyse-chamber",
    title: "Game Changers Championship — Valkyrie GC vs C9 White",
    map: "Haven",
    opponentTeam: "Valkyrie GC",
    sourceFormat: "GRID Series Telemetry (Normalized)",
    rounds: [
      {
        round: 2,
        side: "Defense",
        buyType: "Full",
        teamAvgCredits: 4850,
        opponentWon: true,
        utilityEvents: [
          { round: 2, side: "Defense", buyType: "Full", player: "nyx", agent: "Vyse", ability: "Shear", timeSec: 5, castPos: { x: 345, y: 430 }, yawDeg: 90 },
          { round: 2, side: "Defense", buyType: "Full", player: "nyx", agent: "Vyse", ability: "Arc Rose", timeSec: 7, castPos: { x: 160, y: 540 }, yawDeg: 85 },
          { round: 2, side: "Defense", buyType: "Full", player: "sol", agent: "Killjoy", ability: "Alarmbot", timeSec: 6, castPos: { x: 785, y: 340 }, yawDeg: 75 },
        ],
        sniperEvents: [
          { player: "aria", agent: "Chamber", weapon: "Operator", side: "Defense", pos: { x: 160, y: 545 }, aimPos: { x: 155, y: 690 }, timeSec: 11, creditsAtBuy: 5000, firstKill: true, diedEarly: false },
        ],
      },
      {
        round: 4,
        side: "Defense",
        buyType: "Full",
        teamAvgCredits: 5300,
        opponentWon: true,
        utilityEvents: [
          { round: 4, side: "Defense", buyType: "Full", player: "nyx", agent: "Vyse", ability: "Shear", timeSec: 4, castPos: { x: 348, y: 428 }, yawDeg: 90 },
          { round: 4, side: "Defense", buyType: "Full", player: "sol", agent: "Killjoy", ability: "Nanoswarm", timeSec: 28, castPos: { x: 810, y: 360 }, yawDeg: 70 },
          { round: 4, side: "Defense", buyType: "Full", player: "mira", agent: "Fade", ability: "Haunt", timeSec: 13, castPos: { x: 500, y: 480 }, yawDeg: 90 },
        ],
        sniperEvents: [
          { player: "aria", agent: "Chamber", weapon: "Operator", side: "Defense", pos: { x: 845, y: 535 }, aimPos: { x: 855, y: 685 }, timeSec: 10, creditsAtBuy: 5400, firstKill: true, diedEarly: false },
        ],
      },
      {
        round: 6,
        side: "Defense",
        buyType: "Full",
        teamAvgCredits: 5100,
        opponentWon: false,
        utilityEvents: [
          { round: 6, side: "Defense", buyType: "Full", player: "nyx", agent: "Vyse", ability: "Shear", timeSec: 5, castPos: { x: 344, y: 432 }, yawDeg: 90 },
          { round: 6, side: "Defense", buyType: "Full", player: "sol", agent: "Killjoy", ability: "Alarmbot", timeSec: 7, castPos: { x: 788, y: 342 }, yawDeg: 75 },
        ],
        sniperEvents: [
          { player: "aria", agent: "Chamber", weapon: "Operator", side: "Defense", pos: { x: 500, y: 500 }, aimPos: { x: 500, y: 640 }, timeSec: 12, creditsAtBuy: 5100, firstKill: false, diedEarly: true },
        ],
      },
      {
        round: 8,
        side: "Defense",
        buyType: "Full",
        teamAvgCredits: 5500,
        opponentWon: true,
        utilityEvents: [
          { round: 8, side: "Defense", buyType: "Full", player: "nyx", agent: "Vyse", ability: "Shear", timeSec: 5, castPos: { x: 346, y: 429 }, yawDeg: 90 },
          { round: 8, side: "Defense", buyType: "Full", player: "sol", agent: "Killjoy", ability: "Nanoswarm", timeSec: 30, castPos: { x: 812, y: 365 }, yawDeg: 75 },
        ],
        sniperEvents: [
          { player: "aria", agent: "Chamber", weapon: "Operator", side: "Defense", pos: { x: 765, y: 215 }, aimPos: { x: 840, y: 490 }, timeSec: 17, creditsAtBuy: 5700, firstKill: true, diedEarly: false },
        ],
      },
    ],
  },
  {
    seriesId: "vct-bind-double-stall",
    title: "VCT Masters Scrim — Horizon Esports vs Cloud9",
    map: "Bind",
    opponentTeam: "Horizon Esports",
    sourceFormat: "GRID Series Telemetry (Normalized)",
    rounds: [
      {
        round: 3,
        side: "Defense",
        buyType: "Full",
        teamAvgCredits: 5250,
        opponentWon: true,
        utilityEvents: [
          { round: 3, side: "Defense", buyType: "Full", player: "hex", agent: "Cypher", ability: "Trapwire", timeSec: 4, castPos: { x: 350, y: 465 }, yawDeg: 90 },
          { round: 3, side: "Defense", buyType: "Full", player: "hex", agent: "Cypher", ability: "Trapwire", timeSec: 6, castPos: { x: 165, y: 525 }, yawDeg: 90 },
          { round: 3, side: "Defense", buyType: "Full", player: "faye", agent: "Viper", ability: "Snake Bite", timeSec: 26, castPos: { x: 675, y: 390 }, yawDeg: 100 },
          { round: 3, side: "Defense", buyType: "Full", player: "faye", agent: "Viper", ability: "Poison Cloud", timeSec: 12, castPos: { x: 655, y: 475 }, yawDeg: 85 },
        ],
        sniperEvents: [
          { player: "kael", agent: "Jett", weapon: "Operator", side: "Defense", pos: { x: 165, y: 530 }, aimPos: { x: 155, y: 690 }, timeSec: 9, creditsAtBuy: 5300, firstKill: true, diedEarly: false },
        ],
      },
      {
        round: 5,
        side: "Defense",
        buyType: "Full",
        teamAvgCredits: 5050,
        opponentWon: false,
        utilityEvents: [
          { round: 5, side: "Defense", buyType: "Full", player: "hex", agent: "Cypher", ability: "Trapwire", timeSec: 5, castPos: { x: 352, y: 462 }, yawDeg: 90 },
          { round: 5, side: "Defense", buyType: "Full", player: "faye", agent: "Viper", ability: "Snake Bite", timeSec: 24, castPos: { x: 670, y: 395 }, yawDeg: 105 },
        ],
        sniperEvents: [
          { player: "kael", agent: "Jett", weapon: "Operator", side: "Defense", pos: { x: 865, y: 495 }, aimPos: { x: 865, y: 660 }, timeSec: 11, creditsAtBuy: 5000, firstKill: false, diedEarly: true },
        ],
      },
      {
        round: 7,
        side: "Defense",
        buyType: "Full",
        teamAvgCredits: 5400,
        opponentWon: true,
        utilityEvents: [
          { round: 7, side: "Defense", buyType: "Full", player: "hex", agent: "Cypher", ability: "Trapwire", timeSec: 4, castPos: { x: 349, y: 467 }, yawDeg: 90 },
          { round: 7, side: "Defense", buyType: "Full", player: "faye", agent: "Viper", ability: "Snake Bite", timeSec: 27, castPos: { x: 672, y: 392 }, yawDeg: 98 },
        ],
        sniperEvents: [
          { player: "kael", agent: "Jett", weapon: "Operator", side: "Defense", pos: { x: 785, y: 210 }, aimPos: { x: 750, y: 450 }, timeSec: 18, creditsAtBuy: 5600, firstKill: true, diedEarly: false },
        ],
      },
    ],
  },
];
