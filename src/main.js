import { SAMPLE_SERIES } from "./engine/sampleData.js";
import { clusterUtilityEvents } from "./engine/utilityInference.js";
import { profileSniperTendencies } from "./engine/operatorProfiler.js";
import { generateCounterStrats, formatBriefingMarkdown } from "./engine/counterStrat.js";
import { parseTelemetryInput } from "./engine/gridParser.js";
import { renderTacticalMap } from "./ui/mapCanvas.js";

const state = {
  seriesList: [...SAMPLE_SERIES],
  activeSeriesIdx: 0,
  mode: "utility",
  side: "Defense",
  buyType: "ALL",
  abilityClass: "ALL",
  weaponFilter: "Operator",
  maxTimeSec: 45,
  showCastVectors: true,
  selectedClusterId: null,
  hitboxes: [],
};

const els = {
  seriesSelect: document.getElementById("seriesSelect"),
  sideSelect: document.getElementById("sideSelect"),
  buySelect: document.getElementById("buySelect"),
  vectorsToggle: document.getElementById("vectorsToggle"),
  timeSlider: document.getElementById("timeSlider"),
  timeLabel: document.getElementById("timeLabel"),
  tacticalCanvas: document.getElementById("tacticalCanvas"),
  mapTooltip: document.getElementById("mapTooltip"),
  kpiGrid: document.getElementById("kpiGrid"),
  mapBadge: document.getElementById("mapBadge"),
  counterStratList: document.getElementById("counterStratList"),
  detailTitle: document.getElementById("detailTitle"),
  detailList: document.getElementById("detailList"),
  utilityFilters: document.getElementById("utilityFilters"),
  operatorFilters: document.getElementById("operatorFilters"),
  exportMdBtn: document.getElementById("exportMdBtn"),
  exportPngBtn: document.getElementById("exportPngBtn"),
  gridFileInput: document.getElementById("gridFileInput"),
  gridPasteInput: document.getElementById("gridPasteInput"),
  loadPasteBtn: document.getElementById("loadPasteBtn"),
  importStatus: document.getElementById("importStatus"),
};

function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatSec(sec) {
  const s = Math.max(0, Math.round(Number(sec || 0)));
  const m = Math.floor(s / 60);
  const rem = String(s % 60).padStart(2, "0");
  return `${m}:${rem}`;
}

function populateSeriesDropdown() {
  els.seriesSelect.innerHTML = "";
  state.seriesList.forEach((s, idx) => {
    const opt = document.createElement("option");
    opt.value = String(idx);
    opt.textContent = `${s.map} — ${s.opponentTeam} (${s.rounds.length} rds)`;
    els.seriesSelect.appendChild(opt);
  });
  els.seriesSelect.value = String(state.activeSeriesIdx);
}

function getFilteredData() {
  const series = state.seriesList[state.activeSeriesIdx];
  const filteredRounds = series.rounds.filter((r) => {
    const sideOk = state.side === "ALL" || r.side === state.side;
    const buyOk = state.buyType === "ALL" || r.buyType === state.buyType;
    return sideOk && buyOk;
  });

  const rawUtility = filteredRounds.flatMap((r) =>
    r.utilityEvents.filter((u) => u.timeSec <= state.maxTimeSec)
  );
  const clustersAll = clusterUtilityEvents(rawUtility, {
    mapName: series.map,
    totalRounds: Math.max(1, filteredRounds.length),
  });
  const clusters =
    state.abilityClass === "ALL"
      ? clustersAll
      : clustersAll.filter((c) => c.abilityClass === state.abilityClass);

  const sniperProfile = profileSniperTendencies(filteredRounds, {
    mapName: series.map,
    weaponFilter: state.weaponFilter,
    maxTimeSec: state.maxTimeSec,
  });

  const counterStrats = generateCounterStrats({
    teamName: series.opponentTeam,
    mapName: series.map,
    clusters: clustersAll,
    sniperProfile,
  });

  return { series, filteredRounds, clusters, sniperProfile, counterStrats };
}

function render() {
  const { series, filteredRounds, clusters, sniperProfile, counterStrats } = getFilteredData();
  els.mapBadge.textContent = series.map;
  els.timeLabel.textContent = `0:00 – ${formatSec(state.maxTimeSec)}`;

  // KPIs
  const topTrap = clusters.find((c) => c.abilityClass === "placeable");
  const earlyDeathDisplay =
    sniperProfile.earlyDeathDropWinPct === null ? "N/A" : `${sniperProfile.earlyDeathDropWinPct}%`;
  els.kpiGrid.innerHTML = `
    <div class="kpi">
      <div class="kpi-label">Placeable Setup #1</div>
      <div class="kpi-value">${topTrap ? `${topTrap.frequencyPct}%` : "0%"}</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">${escapeHtml(state.weaponFilter)} Buy Rate</div>
      <div class="kpi-value">${sniperProfile.buyRateWhenAffordPct}%</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">Loss Rate if Sniper Dies Early</div>
      <div class="kpi-value">${earlyDeathDisplay}</div>
    </div>
  `;

  // Counter-strats
  els.counterStratList.innerHTML =
    counterStrats.cards.length === 0
      ? `<p class="muted">No high-frequency patterns in this filter window (${filteredRounds.length} rounds).</p>`
      : counterStrats.cards
          .map(
            (c) => `
          <div class="item sev-${escapeHtml(c.severity)}">
            <div class="item-title">[${escapeHtml(c.severity)}] ${escapeHtml(c.title)}</div>
            <div class="item-meta">${escapeHtml(c.evidence)}</div>
            <div style="margin-top:4px;color:#38bdf8;font-size:0.79rem;"><strong>Call:</strong> ${escapeHtml(c.action)}</div>
          </div>`
          )
          .join("");

  // Detail list
  if (state.mode === "utility") {
    els.detailTitle.textContent = "Top Clustered Utility Setups";
    els.detailList.innerHTML =
      clusters.length === 0
        ? `<p class="muted">No utility events match this filter.</p>`
        : clusters
            .slice(0, 10)
            .map(
              (cl) => `
            <div class="item" data-cluster-id="${escapeHtml(cl.id)}" style="cursor:pointer">
              <div class="item-title">${escapeHtml(cl.agent)} — ${escapeHtml(cl.ability)} @ ${escapeHtml(cl.callout)} (${cl.frequencyPct}%)</div>
              <div class="item-meta">${cl.roundCount} rounds · avg ${formatSec(cl.avgTimeSec)} · inference conf ${Math.round(cl.avgConfidence * 100)}%</div>
            </div>`
            )
            .join("");
  } else {
    els.detailTitle.textContent = `${state.weaponFilter} Player Profiles`;
    els.detailList.innerHTML =
      sniperProfile.players.length === 0
        ? `<p class="muted">No ${escapeHtml(state.weaponFilter)} rounds in this filter.</p>`
        : sniperProfile.players
            .map(
              (p) => `
            <div class="item">
              <div class="item-title">${escapeHtml(p.player)} (${escapeHtml(p.agent)}) — ${p.roundsUsed} rounds (${p.winRatePct}% WR)</div>
              <div class="item-meta">${p.aggressivePct}% Aggressive Forward · ${p.firstKills} First Kills · ${p.earlyDeaths} Early Deaths</div>
              <div class="item-meta">Top Angles: ${p.topAngles.map((a) => `${escapeHtml(a.name)} (${a.count}x)`).join(", ")}</div>
            </div>`
            )
            .join("");
  }

  // Canvas render
  state.hitboxes = renderTacticalMap(els.tacticalCanvas, {
    mapName: series.map,
    mode: state.mode,
    clusters,
    sniperEvents: sniperProfile.events.filter((e) => e.timeSec <= state.maxTimeSec),
    showCastVectors: state.showCastVectors,
    selectedClusterId: state.selectedClusterId,
  });
}

// Event listeners
els.seriesSelect.addEventListener("change", (e) => {
  state.activeSeriesIdx = Number(e.target.value);
  state.selectedClusterId = null;
  render();
});

els.sideSelect.addEventListener("change", (e) => {
  state.side = e.target.value;
  render();
});

els.buySelect.addEventListener("change", (e) => {
  state.buyType = e.target.value;
  render();
});

els.vectorsToggle.addEventListener("change", (e) => {
  state.showCastVectors = e.target.checked;
  render();
});

els.timeSlider.addEventListener("input", (e) => {
  state.maxTimeSec = Number(e.target.value);
  render();
});

document.querySelectorAll(".mode-tabs .tab").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".mode-tabs .tab").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.mode = btn.dataset.mode;
    els.utilityFilters.classList.toggle("hidden", state.mode !== "utility");
    els.operatorFilters.classList.toggle("hidden", state.mode !== "operator");
    render();
  });
});

els.utilityFilters.querySelectorAll(".chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    els.utilityFilters.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    state.abilityClass = chip.dataset.class;
    render();
  });
});

els.operatorFilters.querySelectorAll(".chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    els.operatorFilters.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    state.weaponFilter = chip.dataset.weapon;
    render();
  });
});

els.detailList.addEventListener("click", (e) => {
  const item = e.target.closest("[data-cluster-id]");
  if (!item) return;
  state.selectedClusterId = item.dataset.clusterId;
  render();
});

els.tacticalCanvas.addEventListener("mousemove", (e) => {
  const rect = els.tacticalCanvas.getBoundingClientRect();
  const scaleX = els.tacticalCanvas.width / rect.width;
  const scaleY = els.tacticalCanvas.height / rect.height;
  const x = (e.clientX - rect.left) * scaleX;
  const y = (e.clientY - rect.top) * scaleY;
  const hit = state.hitboxes.find((h) => Math.hypot(h.x - x, h.y - y) <= h.r);
  if (!hit) {
    els.mapTooltip.classList.add("hidden");
    return;
  }
  els.mapTooltip.innerHTML = `<strong>${escapeHtml(hit.title)}</strong><br/><span>${escapeHtml(hit.subtitle)}</span>`;
  els.mapTooltip.style.left = `${Math.min(rect.width - 220, e.clientX - rect.left + 12)}px`;
  els.mapTooltip.style.top = `${Math.max(8, e.clientY - rect.top - 12)}px`;
  els.mapTooltip.classList.remove("hidden");
});

els.tacticalCanvas.addEventListener("mouseleave", () => {
  els.mapTooltip.classList.add("hidden");
});

function downloadBlob(filename, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

els.exportMdBtn.addEventListener("click", () => {
  const { series, clusters, sniperProfile, counterStrats } = getFilteredData();
  const md = formatBriefingMarkdown({
    seriesTitle: series.title,
    teamName: series.opponentTeam,
    mapName: series.map,
    clusters,
    sniperProfile,
    counterStrats,
  });
  downloadBlob(`C9_Briefing_${series.map}_${series.opponentTeam}.md`, md, "text/markdown");
});

els.exportPngBtn.addEventListener("click", () => {
  const { series } = getFilteredData();
  const a = document.createElement("a");
  a.href = els.tacticalCanvas.toDataURL("image/png");
  a.download = `C9_Tactical_${series.map}_${state.mode}.png`;
  a.click();
});

function loadRawTelemetry(rawText) {
  try {
    const parsed = parseTelemetryInput(rawText);
    state.seriesList.unshift(parsed);
    state.activeSeriesIdx = 0;
    populateSeriesDropdown();
    els.importStatus.textContent = `Loaded ${parsed.rounds.length} rounds (${parsed.sourceFormat})`;
    render();
  } catch (err) {
    els.importStatus.textContent = `Error: ${err.message}`;
  }
}

els.loadPasteBtn.addEventListener("click", () => loadRawTelemetry(els.gridPasteInput.value));
els.gridFileInput.addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  loadRawTelemetry(await file.text());
});

populateSeriesDropdown();
render();
