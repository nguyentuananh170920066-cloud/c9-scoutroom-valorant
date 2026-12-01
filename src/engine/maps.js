/**
 * Map geometries & callout anchors for VALORANT tactical minimaps (0..1000 normalized coords).
 * Each site/lane anchor enables Cast-to-Landing inference and readable coach callouts.
 */
export const MAPS = {
  Ascent: {
    name: "Ascent",
    defenseSpawn: { x: 500, y: 120 },
    attackSpawn: { x: 500, y: 880 },
    sites: [
      { id: "A", label: "A Site", x: 760, y: 310, w: 150, h: 140 },
      { id: "B", label: "B Site", x: 220, y: 300, w: 150, h: 150 },
    ],
    callouts: [
      { name: "A Main", x: 780, y: 560, zone: "A", type: "choke" },
      { name: "A Wine", x: 885, y: 520, zone: "A", type: "pocket" },
      { name: "A Tree / Cat", x: 640, y: 360, zone: "A", type: "choke" },
      { name: "A Heaven", x: 710, y: 215, zone: "A", type: "elevated" },
      { name: "A Hell", x: 715, y: 265, zone: "A", type: "pocket" },
      { name: "Mid Market", x: 375, y: 340, zone: "Mid", type: "choke" },
      { name: "Mid Top / Link", x: 500, y: 470, zone: "Mid", type: "open" },
      { name: "Mid Pizza", x: 430, y: 405, zone: "Mid", type: "pocket" },
      { name: "B Main", x: 205, y: 565, zone: "B", type: "choke" },
      { name: "B Lane", x: 135, y: 410, zone: "B", type: "choke" },
      { name: "B Boathouse", x: 220, y: 215, zone: "B", type: "pocket" },
      { name: "B Stairs", x: 325, y: 295, zone: "B", type: "elevated" },
    ],
    walls: [
      { x: 100, y: 180, w: 800, h: 640, kind: "bounds" },
      { x: 390, y: 220, w: 70, h: 170, kind: "block" },
      { x: 560, y: 230, w: 70, h: 180, kind: "block" },
      { x: 350, y: 550, w: 90, h: 130, kind: "block" },
      { x: 580, y: 550, w: 90, h: 130, kind: "block" },
    ],
  },
  Haven: {
    name: "Haven",
    defenseSpawn: { x: 500, y: 120 },
    attackSpawn: { x: 500, y: 880 },
    sites: [
      { id: "A", label: "A Site", x: 790, y: 310, w: 135, h: 135 },
      { id: "B", label: "B Site", x: 500, y: 350, w: 125, h: 125 },
      { id: "C", label: "C Site", x: 205, y: 305, w: 135, h: 135 },
    ],
    callouts: [
      { name: "A Long", x: 855, y: 580, zone: "A", type: "choke" },
      { name: "A Short / Sewers", x: 715, y: 515, zone: "A", type: "choke" },
      { name: "A Heaven", x: 765, y: 210, zone: "A", type: "elevated" },
      { name: "Mid Window", x: 500, y: 500, zone: "B", type: "choke" },
      { name: "Mid Courtyard", x: 500, y: 605, zone: "Mid", type: "open" },
      { name: "Garage", x: 345, y: 455, zone: "C", type: "choke" },
      { name: "C Long", x: 155, y: 585, zone: "C", type: "choke" },
      { name: "C Back / Logs", x: 210, y: 215, zone: "C", type: "pocket" },
    ],
    walls: [
      { x: 90, y: 180, w: 820, h: 640, kind: "bounds" },
      { x: 310, y: 240, w: 80, h: 150, kind: "block" },
      { x: 610, y: 240, w: 80, h: 150, kind: "block" },
      { x: 250, y: 560, w: 90, h: 120, kind: "block" },
      { x: 660, y: 560, w: 90, h: 120, kind: "block" },
    ],
  },
  Bind: {
    name: "Bind",
    defenseSpawn: { x: 500, y: 125 },
    attackSpawn: { x: 500, y: 875 },
    sites: [
      { id: "A", label: "A Site", x: 735, y: 315, w: 155, h: 145 },
      { id: "B", label: "B Site", x: 245, y: 310, w: 155, h: 145 },
    ],
    callouts: [
      { name: "A Short", x: 655, y: 515, zone: "A", type: "choke" },
      { name: "A Bath / Showers", x: 865, y: 495, zone: "A", type: "choke" },
      { name: "A Lamps (U-Hall)", x: 695, y: 255, zone: "A", type: "pocket" },
      { name: "A Heaven / Tower", x: 785, y: 205, zone: "A", type: "elevated" },
      { name: "B Hookah", x: 355, y: 495, zone: "B", type: "choke" },
      { name: "B Long", x: 155, y: 565, zone: "B", type: "choke" },
      { name: "B Elbow", x: 200, y: 215, zone: "B", type: "pocket" },
      { name: "B Garden", x: 165, y: 695, zone: "B", type: "open" },
    ],
    walls: [
      { x: 100, y: 180, w: 800, h: 640, kind: "bounds" },
      { x: 455, y: 250, w: 90, h: 360, kind: "block" },
      { x: 310, y: 580, w: 80, h: 100, kind: "block" },
      { x: 610, y: 580, w: 80, h: 100, kind: "block" },
    ],
  },
};

export function findNearestCallout(mapName, x, y) {
  const map = MAPS[mapName] || MAPS.Ascent;
  let best = map.callouts[0];
  let bestDist = Infinity;
  for (const c of map.callouts) {
    const d = Math.hypot(c.x - x, c.y - y);
    if (d < bestDist) {
      bestDist = d;
      best = c;
    }
  }
  return { ...best, distance: Math.round(bestDist) };
}

/**
 * Normalizes real-world GRID/VALORANT coordinates (e.g. -5000..8000) into 0..1000 minimap space.
 */
export function normalizeWorldPoint(x, y, bounds) {
  if (!bounds) return { x: Number(x), y: Number(y) };
  const spanX = Math.max(1, bounds.maxX - bounds.minX);
  const spanY = Math.max(1, bounds.maxY - bounds.minY);
  const nx = 80 + ((Number(x) - bounds.minX) / spanX) * 840;
  const ny = 80 + ((Number(y) - bounds.minY) / spanY) * 840;
  return {
    x: Math.max(60, Math.min(940, Math.round(nx))),
    y: Math.max(60, Math.min(940, Math.round(ny))),
  };
}
