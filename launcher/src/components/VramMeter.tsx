import type { VramBreakdown } from "../lib/vram";
import type { Lang } from "../types";
import { tr } from "../data/i18n";

export function VramMeter({ load, lang, gpuName }: { load: VramBreakdown; lang: Lang; gpuName: string }) {
  const t = tr(lang);
  const totGb = (load.totalMb / 1024).toFixed(2);
  const budGb = (load.budgetMb / 1024).toFixed(1);
  const scale = Math.max(load.budgetMb, load.totalMb);
  const w = (mb: number) => `${Math.max(0, (mb / scale) * 100).toFixed(1)}%`;

  const badgeClass =
    load.status === "danger" ? "pill-coral" : load.status === "warn" ? "pill-amber" : "pill-teal";
  const badgeText =
    load.status === "danger"
      ? lang === "es" ? "ALTO RIESGO" : "OVER BUDGET"
      : load.status === "warn"
      ? lang === "es" ? "AJUSTADO" : "TIGHT"
      : lang === "es" ? "ÓPTIMO" : "HEALTHY";

  return (
    <div className="card" style={{ padding: 14 }}>
      <div className="row-between" style={{ marginBottom: 4 }}>
        <span style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--text-dim)" }}>
          {t.vramTitle}
        </span>
        <span className={`pill ${badgeClass}`}>{badgeText}</span>
      </div>
      <div style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 4, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
        {gpuName}
      </div>
      <div className="row-between mono" style={{ alignItems: "baseline" }}>
        <span style={{ fontSize: 22, fontWeight: 700, color: load.status === "danger" ? "var(--coral)" : "var(--text)" }}>
          {totGb} <span style={{ fontSize: 12, fontWeight: 500, color: "var(--text-dim)" }}>GB</span>
        </span>
        <span style={{ fontSize: 11.5, color: "var(--text-dim)" }}>
          / {budGb} GB {t.vramUsable} ({load.pct}%)
        </span>
      </div>

      <div className="vram-bar">
        <div className="vram-seg" style={{ width: w(load.baseMb), background: "#00F0B5" }} title="Base" />
        <div className="vram-seg" style={{ width: w(load.resMb), background: "#38BDF8" }} title="Res/DLSS" />
        <div className="vram-seg" style={{ width: w(load.texturesMb), background: "#8B5CF6" }} title="Textures" />
        <div className="vram-seg" style={{ width: w(load.fgMb), background: "#FF4D6D" }} title="Frame Gen" />
        <div className="vram-seg" style={{ width: w(load.worldMb + load.extraMb), background: "#FFB020" }} title="World/Extra" />
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px 10px", fontSize: 10.5, color: "var(--text-muted)", marginTop: 6 }}>
        <span><b style={{ color: "#00F0B5" }}>●</b> Base {(load.baseMb/1024).toFixed(1)}G</span>
        <span><b style={{ color: "#38BDF8" }}>●</b> Res {Math.round(load.resMb)}M</span>
        <span><b style={{ color: "#8B5CF6" }}>●</b> Tex {Math.round(load.texturesMb)}M</span>
        {load.fgMb > 0 && <span><b style={{ color: "#FF4D6D" }}>●</b> FG {load.fgMb}M</span>}
        {(load.worldMb + load.extraMb) > 0 && <span><b style={{ color: "#FFB020" }}>●</b> World {load.worldMb + load.extraMb}M</span>}
      </div>

      <div className="grid-2" style={{ marginTop: 12, gap: 8 }}>
        <MiniGauge label="CPU" val={load.cpuScore} color="#00F0B5" />
        <MiniGauge label="GPU" val={load.gpuScore} color="#FF4D6D" />
      </div>

      <div className="mono" style={{ fontSize: 10.5, color: "var(--text-muted)", marginTop: 8 }}>
        RAM pipelines: ~{load.ramPipelinesGb.toFixed(1)} GB
      </div>
      <div style={{ fontSize: 10.5, color: "var(--text-muted)", marginTop: 4, lineHeight: 1.35 }}>
        {t.vramNote}
      </div>
    </div>
  );
}

function MiniGauge({ label, val, color }: { label: string; val: number; color: string }) {
  return (
    <div>
      <div className="row-between mono" style={{ fontSize: 10.5, color: "var(--text-dim)", marginBottom: 3 }}>
        <span>{label}</span>
        <span>{val}%</span>
      </div>
      <div style={{ height: 5, borderRadius: 99, background: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
        <div style={{ width: `${val}%`, height: "100%", background: color, borderRadius: 99, transition: "width 0.25s" }} />
      </div>
    </div>
  );
}
