import { MAPS } from "../engine/maps.js";
import { ABILITY_CLASSES } from "../engine/utilityInference.js";

/**
 * Renders the 2D tactical map, utility cast->landing vectors, clustered setups,
 * and Operator sightlines onto an HTML5 Canvas with interactive hover hitboxes.
 */
export function renderTacticalMap(canvas, {
  mapName = "Ascent",
  mode = "utility", // "utility" | "operator"
  clusters = [],
  sniperEvents = [],
  showCastVectors = true,
  selectedClusterId = null,
}) {
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;
  const sx = (x) => (x / 1000) * W;
  const sy = (y) => (y / 1000) * H;
  const map = MAPS[mapName] || MAPS.Ascent;
  const hitboxes = [];

  // Background
  ctx.fillStyle = "#0b111a";
  ctx.fillRect(0, 0, W, H);

  // Subtle tactical grid
  ctx.strokeStyle = "rgba(0, 158, 226, 0.08)";
  ctx.lineWidth = 1;
  for (let i = 1; i < 10; i += 1) {
    ctx.beginPath();
    ctx.moveTo((W / 10) * i, 0);
    ctx.lineTo((W / 10) * i, H);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, (H / 10) * i);
    ctx.lineTo(W, (H / 10) * i);
    ctx.stroke();
  }

  // Map walls / blocks
  for (const w of map.walls) {
    if (w.kind === "bounds") {
      ctx.strokeStyle = "#1e324a";
      ctx.lineWidth = 2;
      ctx.strokeRect(sx(w.x), sy(w.y), sx(w.w), sy(w.h));
    } else {
      ctx.fillStyle = "#142233";
      ctx.strokeStyle = "#263e59";
      ctx.lineWidth = 1.5;
      ctx.fillRect(sx(w.x), sy(w.y), sx(w.w), sy(w.h));
      ctx.strokeRect(sx(w.x), sy(w.y), sx(w.w), sy(w.h));
    }
  }

  // Plant Sites
  for (const site of map.sites) {
    ctx.fillStyle = "rgba(0, 158, 226, 0.12)";
    ctx.strokeStyle = "rgba(0, 158, 226, 0.55)";
    ctx.lineWidth = 1.5;
    ctx.fillRect(sx(site.x - site.w / 2), sy(site.y - site.h / 2), sx(site.w), sy(site.h));
    ctx.strokeRect(sx(site.x - site.w / 2), sy(site.y - site.h / 2), sx(site.w), sy(site.h));

    ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
    ctx.font = "bold 14px Inter, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(site.label, sx(site.x), sy(site.y) + 5);
  }

  // Spawn indicators
  ctx.font = "600 11px Inter, system-ui, sans-serif";
  ctx.fillStyle = "#5eead4";
  ctx.fillText("DEFENSE SPAWN", sx(map.defenseSpawn.x), sy(map.defenseSpawn.y));
  ctx.fillStyle = "#fca5a5";
  ctx.fillText("ATTACK SPAWN", sx(map.attackSpawn.x), sy(map.attackSpawn.y));

  // Callout labels (subtle)
  ctx.font = "11px Inter, system-ui, sans-serif";
  ctx.fillStyle = "rgba(148, 163, 184, 0.65)";
  for (const c of map.callouts) {
    ctx.fillText(c.name, sx(c.x), sy(c.y) - 10);
  }

  if (mode === "utility") {
    for (const cl of clusters) {
      const meta = ABILITY_CLASSES[cl.abilityClass] || ABILITY_CLASSES.placeable;
      const cx = sx(cl.x);
      const cy = sy(cl.y);

      // Draw cast -> landing inference lines
      if (showCastVectors) {
        for (const ev of cl.events) {
          if (ev.castPos) {
            ctx.save();
            ctx.setLineDash([4, 4]);
            ctx.strokeStyle = `${meta.color}66`;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(sx(ev.castPos.x), sy(ev.castPos.y));
            ctx.lineTo(sx(ev.inferred.x), sy(ev.inferred.y));
            ctx.stroke();
            ctx.restore();

            ctx.fillStyle = "rgba(255,255,255,0.45)";
            ctx.beginPath();
            ctx.arc(sx(ev.castPos.x), sy(ev.castPos.y), 3, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Radius halo
      const rad = (meta.radius / 1000) * W * 0.55;
      ctx.fillStyle = `${meta.color}24`;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fill();

      // Core node
      const isSelected = cl.id === selectedClusterId;
      ctx.fillStyle = meta.color;
      ctx.strokeStyle = isSelected ? "#ffffff" : "#0b111a";
      ctx.lineWidth = isSelected ? 3 : 2;
      ctx.beginPath();
      ctx.arc(cx, cy, isSelected ? 11 : 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Frequency badge
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 11px Inter, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`${cl.frequencyPct}%`, cx, cy - 12);

      hitboxes.push({
        x: cx,
        y: cy,
        r: 18,
        title: `${cl.agent} — ${cl.ability}`,
        subtitle: `${cl.callout} (${cl.frequencyPct}% · ${cl.roundCount} rds · conf ${Math.round(cl.avgConfidence * 100)}%)`,
        cluster: cl,
      });
    }
  } else {
    // Operator / Sniper Profiler mode
    for (const ev of sniperEvents) {
      const px = sx(ev.pos.x);
      const py = sy(ev.pos.y);
      const color = ev.posture === "aggressive" ? "#ff4655" : "#00c8ff";

      // Aim sightline cone
      if (ev.aimPos) {
        const ax = sx(ev.aimPos.x);
        const ay = sy(ev.aimPos.y);
        const grad = ctx.createLinearGradient(px, py, ax, ay);
        grad.addColorStop(0, `${color}99`);
        grad.addColorStop(1, `${color}08`);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(ax, ay);
        ctx.stroke();
      }

      ctx.fillStyle = color;
      ctx.strokeStyle = ev.firstKill ? "#ffe66d" : "#0b111a";
      ctx.lineWidth = ev.firstKill ? 2.5 : 1.5;
      ctx.beginPath();
      ctx.arc(px, py, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#e2e8f0";
      ctx.font = "bold 10px Inter, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`R${ev.round} ${ev.player}`, px, py - 11);

      hitboxes.push({
        x: px,
        y: py,
        r: 16,
        title: `${ev.player} (${ev.agent}) — ${ev.weapon}`,
        subtitle: `R${ev.round} @ ${ev.callout} · ${ev.posture.toUpperCase()} · ${ev.firstKill ? "First Kill" : ev.diedEarly ? "Died Early" : "Survived"}`,
      });
    }
  }

  return hitboxes;
}
