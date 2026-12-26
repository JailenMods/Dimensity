import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  FolderOpen,
  HardDrive,
  Monitor,
  Play,
  Sliders,
  Sparkles,
  Square,
  XCircle,
} from "lucide-react";
import type {
  HardwareInfo,
  InstallStatus,
  Lang,
  LauncherConfig,
  NavTab,
  SessionTelemetry,
} from "../types";
import type { VramBreakdown } from "../lib/vram";
import { PRESETS } from "../data/presets";
import { tr } from "../data/i18n";

export function HomePage({
  lang,
  cfg,
  hw,
  status,
  load,
  telemetry,
  gameRunning,
  ini,
  onLaunch,
  onStop,
  onApplyPreset,
  onAutoTune,
  onPickGameDir,
  onNavigate,
}: {
  lang: Lang;
  cfg: LauncherConfig;
  hw: HardwareInfo;
  status: InstallStatus;
  load: VramBreakdown;
  telemetry: SessionTelemetry;
  gameRunning: boolean;
  ini: Record<string, string>;
  onLaunch: () => void;
  onStop: () => void;
  onApplyPreset: (id: string) => void;
  onAutoTune: () => void;
  onPickGameDir: () => void;
  onNavigate: (tab: NavTab) => void;
}) {
  const t = tr(lang);
  const isReady = status.hasHustlerExe && status.hasGameDump && status.hasRenderPack;
  const consoleMode = (cfg.envVars.LARP_CONSOLE || "series-s").toUpperCase();
  const res = ini.resolution || "1920x1080";
  const fg = ini.frame_generation || "off";
  const cap = ini.frame_rate || "auto";

  const fmtDur = (sec: number) => {
    if (!sec) return "—";
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return m > 0 ? `${m}m ${s}s` : `${s}s`;
  };

  return (
    <div className="scroll-pane">
      {/* Editorial Hero */}
      <section className="hero">
        <div>
          <div className="hero-kicker mono">
            <span>● DIMENSITY · RUNTIME v0.4 · d137</span>
            <span style={{ opacity: 0.4 }}>/</span>
            <span>{consoleMode}</span>
          </div>
          <h1 className="hero-title">
            DIMEN<span>SITY</span>
          </h1>
          <p className="hero-sub">
            {lang === "es"
              ? "Centro de control nativo con escritura atómica de settings.ini, entorno LARP_* limpio, gestor de mods en 3 capas y telemetría real."
              : "Native control hub with atomic settings.ini writes, clean LARP_* isolation, 3-layer mod management, and real session telemetry."}
          </p>
          <div className="row" style={{ marginTop: 14, flexWrap: "wrap", gap: 7 }}>
            <span className="pill pill-teal mono">{res}</span>
            <span className="pill mono">{(ini.upscaler || "off").toUpperCase()} {ini.upscaler === "dlss" ? `· ${ini.upscaler_mode || "quality"}` : ""}</span>
            {fg !== "off" && <span className="pill pill-violet mono">FG {fg} ({ini.frame_generator || "dlss"})</span>}
            <span className="pill mono">CAP {cap}</span>
            <span className={`pill mono ${load.status === "danger" ? "pill-coral" : load.status === "warn" ? "pill-amber" : "pill-sky"}`}>
              VRAM ~{(load.totalMb / 1024).toFixed(1)} / {(load.budgetMb / 1024).toFixed(1)} GB
            </span>
          </div>
        </div>

        <div className="hero-actions">
          <div className="row" style={{ gap: 8 }}>
            <span className={`pill ${gameRunning ? "pill-coral" : isReady ? "pill-teal" : "pill-amber"}`}>
              {gameRunning ? t.running : isReady ? t.ready : t.notReady}
            </span>
            {cfg.lastSessionSec > 0 && (
              <span className="pill mono">{lang === "es" ? "Última:" : "Last:"} {fmtDur(cfg.lastSessionSec)}</span>
            )}
          </div>
          <button
            className={`btn-hero ${gameRunning ? "running" : ""}`}
            onClick={gameRunning ? onStop : onLaunch}
          >
            {gameRunning ? <Square size={18} fill="currentColor" /> : <Play size={19} fill="currentColor" />}
            {gameRunning ? t.stop : t.play}
          </button>
          <div className="row" style={{ gap: 8 }}>
            <button className="btn btn-sm" onClick={onAutoTune}>
              <Sparkles size={13} /> {t.autoTune}
            </button>
            <button className="btn btn-sm" onClick={() => onNavigate("tuning")}>
              <Sliders size={13} /> {lang === "es" ? "Personalizar" : "Customize"}
            </button>
          </div>
        </div>
      </section>

      {/* First-run game folder prompt */}
      {!status.hasGameDump && (
        <div className="banner banner-teal row-between" style={{ marginBottom: 16, gap: 12, flexWrap: "wrap", alignItems: "center" }}>
          <div className="row" style={{ gap: 10, alignItems: "flex-start" }}>
            <AlertTriangle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <div style={{ fontWeight: 700 }}>
                {lang === "es" ? "Primer paso: selecciona la carpeta del juego" : "First step: select your game folder"}
              </div>
              <div style={{ fontSize: 12, opacity: 0.9, marginTop: 2 }}>
                {lang === "es"
                  ? "Elige la carpeta que contiene game_scarlett_master.exe (por ejemplo ...\\game). Solo tendrás que hacerlo una vez."
                  : "Choose the folder containing game_scarlett_master.exe. You only need to do this once."}
              </div>
            </div>
          </div>
          <button className="btn btn-primary btn-sm" onClick={onPickGameDir}>
            <FolderOpen size={14} /> {lang === "es" ? "Seleccionar carpeta" : "Select folder"}
          </button>
        </div>
      )}

      {/* Quick Presets */}
      <div className="row-between" style={{ marginBottom: 10 }}>
        <div className="card-title" style={{ marginBottom: 0 }}>
          {lang === "es" ? "Perfiles rápidos" : "Quick presets"}
        </div>
        <span className="mono" style={{ fontSize: 11, color: "var(--text-muted)" }}>
          {lang === "es" ? "Activo:" : "Active:"} {cfg.activePreset}
        </span>
      </div>
      <div className="grid-4" style={{ marginBottom: 18 }}>
        {PRESETS.map((p) => (
          <button
            key={p.id}
            className={`preset-card ${cfg.activePreset === p.id ? "active" : ""}`}
            onClick={() => onApplyPreset(p.id)}
          >
            <div className="row-between" style={{ marginBottom: 6 }}>
              <span className="display" style={{ fontWeight: 700, fontSize: 14.5 }}>{p.name[lang]}</span>
              <span className="mono" style={{ fontSize: 10.5, color: p.accent }}>{p.targetVram}</span>
            </div>
            <div style={{ fontSize: 11.5, color: "var(--text-dim)", lineHeight: 1.35 }}>{p.tagline[lang]}</div>
          </button>
        ))}
      </div>

      {/* Status + Telemetry */}
      <div className="grid-2" style={{ marginBottom: 18 }}>
        <div className="card">
          <div className="row-between" style={{ marginBottom: 12 }}>
            <div className="card-title" style={{ marginBottom: 0 }}>
              <HardDrive size={14} /> {lang === "es" ? "Estado de preparación" : "Readiness checks"}
            </div>
            <button className="btn btn-sm" onClick={() => onNavigate("system")}>
              {lang === "es" ? "Abrir Sistema" : "Open System"}
            </button>
          </div>
          <div className="col" style={{ gap: 7 }}>
            <CheckRow ok={status.hasHustlerExe} label="bin/hustler.exe" detail={status.hasHustlerExe ? "OK" : lang === "es" ? "Construir en Sistema" : "Build in System"} />
            <CheckRow ok={status.hasGameDump} label="game_scarlett_master.exe" detail={status.hasGameDump ? "OK" : lang === "es" ? "Configurar ruta" : "Set path"} />
            <CheckRow ok={status.hasRenderPack} label="bin/render.pack" detail={status.hasRenderPack ? "OK" : "Faltante"} />
            <CheckRow ok={status.hasReadyMarker || status.hasCompiledCache} label={lang === "es" ? "Caché de pipelines" : "Pipeline cache"} detail={status.hasReadyMarker ? `READY (${(status.cachePipelinesMb/1024).toFixed(1)} GB)` : `${(status.cachePipelinesMb/1024).toFixed(1)} GB`} />
            <CheckRow ok={hw.developerModeOn === false} label={lang === "es" ? "Modo para programadores" : "Developer Mode"} detail={hw.developerModeOn === false ? "OFF (óptimo)" : hw.developerModeOn === true ? "ON (desactivar en Sistema)" : "—"} />
            <CheckRow ok={hw.aslrBottomUp === "ON" && hw.aslrHighEntropy === "ON"} label="ASLR (hustler.exe)" detail={`${hw.aslrBottomUp} / ${hw.aslrHighEntropy}`} />
          </div>
        </div>

        <div className="card">
          <div className="row-between" style={{ marginBottom: 10 }}>
            <div className="card-title" style={{ marginBottom: 0 }}>
              <Activity size={14} /> {lang === "es" ? "Telemetría última sesión (play.log)" : "Last session telemetry"}
            </div>
            {telemetry.buildId && <span className="pill mono">{telemetry.buildId}</span>}
          </div>
          {telemetry.sampleCount > 0 ? (
            <>
              <div className="grid-4" style={{ gap: 8, marginBottom: 10 }}>
                <StatBox label="AVG FPS" value={telemetry.avgFps.toFixed(1)} color="var(--teal)" />
                <StatBox label="MIN FPS" value={telemetry.minFps.toFixed(1)} color="var(--amber)" />
                <StatBox label="MAX FPS" value={telemetry.maxFps.toFixed(1)} color="var(--sky)" />
                <StatBox label="PEAK VRAM" value={telemetry.peakVramMb > 0 ? `${(telemetry.peakVramMb/1024).toFixed(1)}G` : "—"} color="var(--coral)" />
              </div>
              <Sparkline points={telemetry.points.map((p) => p.fps)} />
              <div className="row-between mono" style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 8 }}>
                <span>{telemetry.sampleCount} {lang === "es" ? "muestras" : "samples"}</span>
                <span>WARN {telemetry.warnCount} · ERR {telemetry.errorCount}</span>
              </div>
            </>
          ) : (
            <div style={{ padding: "24px 0", textAlign: "center", color: "var(--text-muted)", fontSize: 12.5 }}>
              {telemetry.hasLog
                ? (lang === "es" ? "Sin muestras larp_gpu::host aún en play.log. Juega unos segundos y actualiza." : "No larp_gpu::host samples in play.log yet.")
                : (lang === "es" ? "Aún no existe logs/play.log. Inicia el juego para registrar métricas." : "No logs/play.log yet. Launch the game to record telemetry.")}
            </div>
          )}
          {telemetry.lastCrashLine && (
            <div className="mono" style={{ fontSize: 10.5, color: "#ff8097", marginTop: 8, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              crashes.log: {telemetry.lastCrashLine}
            </div>
          )}
        </div>
      </div>

      {/* Hardware Strip */}
      <div className="grid-4">
        <HwTile icon={<Monitor size={15} />} title="GPU" main={hw.gpuName} sub={`${(hw.gpuVramMb/1024).toFixed(1)} GB VRAM`} />
        <HwTile icon={<Cpu size={15} />} title="CPU" main={hw.cpuName} sub={`${hw.cpuCoresLogical} hilos · AVX2 ${hw.cpuHasAvx2 ? "✓" : "✗"} · CLZERO ${hw.cpuHasClzero ? "✓" : "✗"}`} />
        <HwTile icon={<HardDrive size={15} />} title="RAM" main={`${hw.ramTotalGb.toFixed(1)} GB`} sub={`${hw.ramAvailableGb.toFixed(1)} GB libre`} />
        <HwTile icon={<Monitor size={15} />} title={lang === "es" ? "PANTALLA" : "DISPLAY"} main={`${hw.primaryRes} @ ${hw.primaryHz} Hz`} sub={hw.osName} />
      </div>
    </div>
  );
}

function CheckRow({ ok, label, detail }: { ok: boolean; label: string; detail: string }) {
  return (
    <div className="row-between" style={{ padding: "6px 9px", borderRadius: 8, background: "rgba(255,255,255,0.025)" }}>
      <div className="row" style={{ gap: 8 }}>
        {ok ? <CheckCircle2 size={15} color="#00F0B5" /> : <XCircle size={15} color="#FFB020" />}
        <span style={{ fontSize: 12.5 }}>{label}</span>
      </div>
      <span className="mono" style={{ fontSize: 11, color: ok ? "var(--teal)" : "var(--amber)" }}>{detail}</span>
    </div>
  );
}

function StatBox({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div style={{ padding: "8px 10px", borderRadius: 9, background: "rgba(255,255,255,0.03)", border: "1px solid var(--border)" }}>
      <div className="mono" style={{ fontSize: 9.5, color: "var(--text-muted)" }}>{label}</div>
      <div className="mono" style={{ fontSize: 17, fontWeight: 700, color }}>{value}</div>
    </div>
  );
}

function Sparkline({ points }: { points: number[] }) {
  if (points.length < 2) return null;
  const min = Math.min(...points) * 0.9;
  const max = Math.max(...points) * 1.05;
  const span = Math.max(1, max - min);
  const w = 420, h = 76;
  const coords = points.map((v, i) => {
    const x = (i / (points.length - 1)) * w;
    const y = h - ((v - min) / span) * (h - 10) - 5;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ width: "100%", height: 76, display: "block", background: "rgba(0,0,0,0.28)", borderRadius: 9 }}>
      <defs>
        <linearGradient id="sp_fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#00F0B5" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#00F0B5" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={`0,${h} ${coords} ${w},${h}`} fill="url(#sp_fill)" />
      <polyline points={coords} fill="none" stroke="#00F0B5" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

function HwTile({ icon, title, main, sub }: { icon: React.ReactNode; title: string; main: string; sub: string }) {
  return (
    <div className="card" style={{ padding: "12px 14px" }}>
      <div className="row mono" style={{ fontSize: 10.5, color: "var(--teal)", marginBottom: 4 }}>{icon} {title}</div>
      <div style={{ fontWeight: 600, fontSize: 12.5, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }} title={main}>{main}</div>
      <div className="mono" style={{ fontSize: 10.5, color: "var(--text-muted)", marginTop: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }} title={sub}>{sub}</div>
    </div>
  );
}
