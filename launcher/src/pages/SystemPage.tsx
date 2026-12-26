import { useEffect, useState } from "react";
import { Copy, Hammer, Lock, RefreshCw, ShieldAlert, Terminal, Trash2, Wrench, Zap } from "lucide-react";
import { api } from "../lib/tauri";
import type { HardwareInfo, InstallStatus, Lang, LauncherConfig, LogLine } from "../types";

export function SystemPage({
  lang,
  cfg,
  hw,
  status,
  logs,
  taskRunning,
  onClearLogs,
  onRefresh,
  onToast,
}: {
  lang: Lang;
  cfg: LauncherConfig;
  hw: HardwareInfo;
  status: InstallStatus;
  logs: LogLine[];
  taskRunning: boolean;
  onClearLogs: () => void;
  onRefresh: () => void;
  onToast: (kind: "ok" | "err" | "info", text: string) => void;
}) {
  const [threads, setThreads] = useState(Math.max(4, hw.cpuCoresLogical || 12));
  const [logTab, setLogTab] = useState<"live" | "play" | "compile" | "vise" | "crashes">("live");
  const [fileLog, setFileLog] = useState("");
  const [filter, setFilter] = useState("");

  useEffect(() => {
    if (logTab === "live" || !cfg.engineDir) return;
    api.readLog(cfg, logTab, 500).then(setFileLog).catch(() => setFileLog(""));
  }, [logTab, cfg.engineDir, cfg.dataDir]);

  const runAction = async (fn: () => Promise<unknown>, okMsg: string) => {
    try {
      await fn();
      onToast("ok", okMsg);
      onRefresh();
    } catch (e) {
      onToast("err", String(e));
    }
  };

  const clearDs = async () => {
    if (!confirm(lang === "es" ? "¿Limpiar caché de DirectStorage (dstorage)? Los pipelines NO se tocarán." : "Clear DirectStorage cache? Pipelines will NOT be touched.")) return;
    try {
      const msg = await api.clearDstorageCache(cfg.cacheDir);
      onToast("ok", msg);
      onRefresh();
    } catch (e) {
      onToast("err", String(e));
    }
  };

  const renderedLines = logTab === "live"
    ? logs.filter((l) => !filter || l.line.toLowerCase().includes(filter.toLowerCase()))
    : fileLog.split("\n").filter((l) => !filter || l.toLowerCase().includes(filter.toLowerCase())).map((line, i) => ({
        id: i, stream: logTab, line, ts: "",
        level: line.includes("ERROR") ? "error" as const : line.includes("WARN") ? "warn" as const : "info" as const,
      }));

  return (
    <div className="scroll-pane">
      <div className="row-between" style={{ marginBottom: 14 }}>
        <div>
          <h2 className="page-title">{lang === "es" ? "Sistema y Herramientas" : "System & Tools"}</h2>
          <p className="page-sub">
            {lang === "es"
              ? "Compilación de hustler.exe, precompilación de pipelines, reparaciones y consola en vivo."
              : "Build hustler.exe, precompile shader pipelines, run fixes, and inspect live logs."}
          </p>
        </div>
        <button className="btn btn-sm" onClick={onRefresh}><RefreshCw size={13} /></button>
      </div>

      {/* Action Cards */}
      <div className="grid-4" style={{ marginBottom: 16 }}>
        <div className="card col" style={{ gap: 8 }}>
          <div className="row" style={{ color: "var(--teal)", fontWeight: 700 }}><Hammer size={15} /> CONSTRUIR MOTOR</div>
          <p style={{ fontSize: 11.5, color: "var(--text-dim)", flex: 1 }}>
            {lang === "es" ? "Construye bin/hustler.exe (d137) desde tu game_scarlett_master.exe." : "Builds bin/hustler.exe (d137) from game_scarlett_master.exe."}
          </p>
          <button
            className="btn btn-primary btn-sm"
            disabled={taskRunning || !status.hasBuilderExe}
            onClick={() => { setLogTab("live"); runAction(() => api.buildExe(cfg), "Construcción iniciada."); }}
          >
            {lang === "es" ? "Construir EXE" : "Build EXE"}
          </button>
        </div>

        <div className="card col" style={{ gap: 8 }}>
          <div className="row" style={{ color: "var(--sky)", fontWeight: 700 }}><Zap size={15} /> SHADERS / PIPELINES</div>
          <p style={{ fontSize: 11.5, color: "var(--text-dim)" }}>
            {lang === "es" ? "Precompila los ~110k pipelines conocidos." : "Precompiles ~110k known pipelines."}
          </p>
          <div className="row" style={{ gap: 6 }}>
            <input type="number" className="input mono" style={{ width: 64 }} min={1} max={64} value={threads} onChange={(e) => setThreads(Number(e.target.value))} />
            <span style={{ fontSize: 11, color: "var(--text-muted)" }}>{lang === "es" ? "hilos" : "threads"}</span>
          </div>
          <button
            className="btn btn-sm"
            disabled={taskRunning || !status.hasHustlerExe}
            onClick={() => { setLogTab("live"); runAction(() => api.compilePipelines(cfg, threads), "Compilación iniciada."); }}
          >
            {lang === "es" ? "Precompilar" : "Precompile"}
          </button>
        </div>

        <div className="card col" style={{ gap: 8 }}>
          <div className="row" style={{ color: "var(--amber)", fontWeight: 700 }}><Wrench size={15} /> MODO PROGRAMADOR</div>
          <p style={{ fontSize: 11.5, color: "var(--text-dim)", flex: 1 }}>
            {lang === "es" ? "Apaga el Modo para programadores de Windows (Admin) para evitar tirones de shaders." : "Turns Windows Developer Mode OFF (Admin) to avoid shader stutters."}
          </p>
          <button
            className="btn btn-sm"
            disabled={taskRunning}
            onClick={() => runAction(() => api.runAdminScript(cfg.engineDir, "FIX-STUTTER.cmd"), "Solicitud enviada (Admin). Pulsa actualizar tras aceptar.")}
          >
            {lang === "es" ? "Ejecutar (Admin)" : "Run (Admin)"}
          </button>
        </div>

        <div className="card col" style={{ gap: 8 }}>
          <div className="row" style={{ color: "var(--coral)", fontWeight: 700 }}><ShieldAlert size={15} /> ASLR FIX</div>
          <p style={{ fontSize: 11.5, color: "var(--text-dim)", flex: 1 }}>
            {lang === "es" ? "Activa BottomUp y HighEntropy ASLR para el error 'no low addresses'." : "Enables BottomUp & HighEntropy ASLR for 'no low addresses'."}
          </p>
          <button
            className="btn btn-sm"
            onClick={() => runAction(() => api.runAdminScript(cfg.engineDir, "NO-LOW-ADDRESSES-FIX.cmd"), "Reparación ASLR enviada (Admin). Pulsa actualizar tras aceptar.")}
          >
            {lang === "es" ? "Reparar ASLR" : "Fix ASLR"}
          </button>
        </div>
      </div>

      {/* Cache Inspector */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-title">{lang === "es" ? "Inspector de caché" : "Cache inspector"}</div>
        <div className="grid-4" style={{ gap: 10 }}>
          <CacheBox name="pipelines (protegido)" mb={status.cachePipelinesMb} locked />
          <CacheBox name="dstorage (texturas)" mb={status.cacheDstorageMb} onClear={clearDs} />
          <CacheBox name="images" mb={status.cacheImagesMb} locked />
          <CacheBox name="Windows D3DSCache" mb={status.d3dsCacheMb} locked />
        </div>
        <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 8 }}>
          {lang === "es"
            ? "pipelines y D3DSCache están protegidos contra borrado accidental (borrarlos obliga a recompilar ~15 min)."
            : "pipelines and D3DSCache are locked against accidental deletion (clearing forces a ~15 min rebuild)."}
        </div>
      </div>

      {/* Console */}
      <div className="card">
        <div className="row-between" style={{ marginBottom: 10, flexWrap: "wrap", gap: 8 }}>
          <div className="row" style={{ gap: 8 }}>
            <Terminal size={15} color="var(--teal)" />
            <div className="subtabs">
              {([
                ["live", lang === "es" ? `En vivo (${logs.length})` : `Live (${logs.length})`],
                ["play", "play.log"],
                ["compile", "compile.log"],
                ["vise", "vise.log"],
                ["crashes", "crashes.log"],
              ] as [typeof logTab, string][]).map(([id, label]) => (
                <button key={id} className={`subtab ${logTab === id ? "active" : ""}`} onClick={() => setLogTab(id)}>
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className="row" style={{ gap: 6 }}>
            <input
              className="input mono"
              style={{ width: 190, padding: "4px 8px", fontSize: 11.5 }}
              placeholder={lang === "es" ? "Filtrar..." : "Filter..."}
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />
            <button
              className="btn btn-sm"
              onClick={() => {
                navigator.clipboard.writeText(renderedLines.map((l) => l.line).join("\n"));
                onToast("info", "Log copiado.");
              }}
            >
              <Copy size={12} />
            </button>
            {logTab === "live" && (
              <button className="btn btn-sm" onClick={onClearLogs}><Trash2 size={12} /></button>
            )}
          </div>
        </div>
        <div className="console-box">
          {renderedLines.length === 0 ? (
            <span style={{ color: "var(--text-muted)" }}>—</span>
          ) : (
            renderedLines.map((l) => (
              <div key={l.id} className={l.level === "error" ? "log-err" : l.level === "warn" ? "log-warn" : "log-info"}>
                {l.ts ? `[${l.ts}] ` : ""}{l.line}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function CacheBox({ name, mb, locked, onClear }: { name: string; mb: number; locked?: boolean; onClear?: () => void }) {
  const fmt = mb >= 1024 ? `${(mb / 1024).toFixed(2)} GB` : `${mb.toFixed(0)} MB`;
  return (
    <div style={{ padding: "10px 12px", borderRadius: 10, background: "rgba(255,255,255,0.03)", border: "1px solid var(--border)" }}>
      <div className="row-between" style={{ marginBottom: 4 }}>
        <span style={{ fontSize: 11.5, color: "var(--text-dim)" }}>{name}</span>
        {locked ? <Lock size={12} color="var(--text-muted)" /> : onClear && (
          <button className="btn btn-sm" style={{ padding: "2px 6px", fontSize: 10 }} onClick={onClear}>Limpiar</button>
        )}
      </div>
      <div className="mono" style={{ fontSize: 16, fontWeight: 700 }}>{fmt}</div>
    </div>
  );
}
