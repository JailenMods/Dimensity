import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Archive,
  Gamepad2,
  Home,
  Play,
  Puzzle,
  Settings,
  Sliders,
  Square,
  Terminal,
} from "lucide-react";
import { AmbientBackdrop } from "./components/Brand";
import { Titlebar } from "./components/Titlebar";
import { HomePage } from "./pages/HomePage";
import { TuningPage } from "./pages/TuningPage";
import { ControlsPage } from "./pages/ControlsPage";
import { ModsPage } from "./pages/ModsPage";
import { SavesPage } from "./pages/SavesPage";
import { SystemPage } from "./pages/SystemPage";
import { SettingsPage } from "./pages/SettingsPage";
import { SETTINGS_SCHEMA } from "./data/settingsSchema";
import { PRESETS, buildAutoTune } from "./data/presets";
import { estimateLoad } from "./lib/vram";
import { api, isTauri, pickFile, pickFolder, pickSaveFile } from "./lib/tauri";
import { tr } from "./data/i18n";
import type {
  HardwareInfo,
  InstallStatus,
  LauncherConfig,
  LogLine,
  ModsOverview,
  NavTab,
  SavesOverview,
  SessionTelemetry,
  ToastMsg,
} from "./types";

const DEFAULT_CFG: LauncherConfig = {
  engineDir: "",
  gameDir: "",
  dataDir: "",
  cacheDir: "",
  customModsDir: "",
  language: "es",
  activePreset: "custom",
  skipToIis: true,
  minimizeOnLaunch: true,
  autoBackupSavesOnModLaunch: false,
  animatedBg: true,
  updateFeedUrl: "",
  extraCliArgs: "",
  envVars: {
    LARP_CONSOLE: "series-s",
    LARP_DSTORAGE_CACHE_GB: "15",
    LARP_NO_MODS: "0",
    LARP_NO_TEARING: "1",
    LARP_VSYNC: "0",
    LARP_ANISO: "16",
    LARP_PROMPTS: "auto",
  },
  lastSessionSec: 0,
  lastPlayedIso: null,
};

const DEFAULT_HW: HardwareInfo = {
  cpuName: "CPU",
  cpuCoresLogical: 8,
  cpuHasAvx2: true,
  cpuHasClzero: true,
  ramTotalGb: 16,
  ramAvailableGb: 8,
  gpuName: "GPU",
  gpuVramMb: 8192,
  gpuDriver: "",
  osName: "Windows 11",
  developerModeOn: null,
  aslrBottomUp: "UNKNOWN",
  aslrHighEntropy: "UNKNOWN",
  primaryRes: "1920x1080",
  primaryHz: 60,
};

const DEFAULT_STATUS: InstallStatus = {
  hasEngineDir: false,
  hasHustlerExe: false,
  hasBuilderExe: false,
  hasGameDll: false,
  hasRenderPack: false,
  hasRenderPipelines: false,
  hasGameDump: false,
  hasSettingsIni: false,
  hasCompiledCache: false,
  hasReadyMarker: false,
  startCmdOverrides: [],
  cachePipelinesMb: 0,
  cacheDstorageMb: 0,
  cacheImagesMb: 0,
  d3dsCacheMb: 0,
  gameDirTxt: null,
};

const DEFAULT_TEL: SessionTelemetry = {
  hasLog: false,
  buildId: "",
  consoleMode: "",
  avgFps: 0,
  minFps: 0,
  maxFps: 0,
  peakVramMb: 0,
  sampleCount: 0,
  errorCount: 0,
  warnCount: 0,
  slowFrames: [],
  points: [],
  observedVramRaw: null,
  lastCrashLine: null,
};

export function App() {
  const [tab, setTab] = useState<NavTab>("home");
  const [cfg, setCfg] = useState<LauncherConfig>(DEFAULT_CFG);
  const [hw, setHw] = useState<HardwareInfo>(DEFAULT_HW);
  const [status, setStatus] = useState<InstallStatus>(DEFAULT_STATUS);
  const [ini, setIni] = useState<Record<string, string>>({});
  const [savedIni, setSavedIni] = useState<Record<string, string>>({});
  const [mods, setMods] = useState<ModsOverview | null>(null);
  const [saves, setSaves] = useState<SavesOverview | null>(null);
  const [telemetry, setTelemetry] = useState<SessionTelemetry>(DEFAULT_TEL);
  const [logs, setLogs] = useState<LogLine[]>([]);
  const [gameRunning, setGameRunning] = useState(false);
  const [taskRunning, setTaskRunning] = useState(false);
  const [toasts, setToasts] = useState<ToastMsg[]>([]);
  const seqRef = useRef(1);
  const cfgRef = useRef(cfg);
  cfgRef.current = cfg;

  const lang = cfg.language || "es";
  const t = tr(lang);

  const toast = useCallback((kind: ToastMsg["kind"], text: string) => {
    const id = seqRef.current++;
    setToasts((prev) => [...prev, { id, kind, text }]);
    setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== id)), 3800);
  }, []);

  const refreshAll = useCallback(async (c: LauncherConfig) => {
    if (!isTauri()) return;
    try {
      const [st, m, sv, tel] = await Promise.all([
        api.getStatus(c),
        api.getMods(c),
        api.getSaves(c),
        api.getTelemetry(c),
      ]);
      setStatus(st);
      setMods(m);
      setSaves(sv);
      setTelemetry(tel);
    } catch (e) {
      console.error(e);
    }
  }, []);

  // Boot
  useEffect(() => {
    if (!isTauri()) return;
    (async () => {
      try {
        const loaded = await api.loadConfig();
        setCfg(loaded);
        api.getHardware().then(setHw).catch(console.error);
        if (loaded.dataDir) {
          const map = await api.readIni(loaded.dataDir);
          setIni(map);
          setSavedIni(map);
        }
        await refreshAll(loaded);
      } catch (e) {
        toast("err", String(e));
      }
    })();

    const unLog = api.onLog((p) => {
      const ts = new Date().toLocaleTimeString([], { hour12: false });
      setLogs((prev) => {
        const next = [...prev, { id: seqRef.current++, ...p, ts }];
        return next.length > 1000 ? next.slice(next.length - 1000) : next;
      });
    });

    const unProc = api.onProcess((p) => {
      if (p.kind === "game") {
        setGameRunning(p.running);
        if (!p.running && p.durationSec != null) {
          const updated = {
            ...cfgRef.current,
            lastSessionSec: p.durationSec,
            lastPlayedIso: new Date().toISOString(),
          };
          setCfg(updated);
          api.saveConfig(updated).catch(console.error);
          refreshAll(updated);
        }
      } else {
        setTaskRunning(p.running);
        if (!p.running) refreshAll(cfgRef.current);
      }
    });

    return () => {
      unLog.then((f) => f());
      unProc.then((f) => f());
    };
  }, [refreshAll, toast]);

  // Keyboard shortcuts 1-7
  useEffect(() => {
    const order: NavTab[] = ["home", "tuning", "controls", "mods", "saves", "system", "settings"];
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      const n = parseInt(e.key, 10);
      if (n >= 1 && n <= 7) setTab(order[n - 1]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const dirtyCount = useMemo(() => {
    const keys = new Set([...Object.keys(ini), ...Object.keys(savedIni)]);
    let c = 0;
    keys.forEach((k) => { if ((ini[k] ?? "default") !== (savedIni[k] ?? "default")) c++; });
    return c;
  }, [ini, savedIni]);

  const load = useMemo(
    () => estimateLoad(ini, cfg.envVars, hw.gpuVramMb, hw.ramTotalGb),
    [ini, cfg.envVars, hw.gpuVramMb, hw.ramTotalGb]
  );

  const sectionByKey = useMemo(() => {
    const m: Record<string, string> = {};
    SETTINGS_SCHEMA.forEach((s) => { m[s.key] = s.section; });
    return m;
  }, []);

  const handleSetIni = (key: string, val: string) => {
    setIni((prev) => ({ ...prev, [key]: val }));
    setCfg((prev) => ({ ...prev, activePreset: "custom" }));
  };

  const handleSetEnv = (key: string, val: string) => {
    setCfg((prev) => {
      const next = { ...prev, activePreset: "custom", envVars: { ...prev.envVars, [key]: val } };
      if (isTauri()) api.saveConfig(next).catch(console.error);
      return next;
    });
  };

  const handleSaveIni = async (overrideIni?: Record<string, string>) => {
    const target = overrideIni ?? ini;
    const updates: Record<string, [string, string]> = {};
    Object.entries(target).forEach(([k, v]) => {
      if ((savedIni[k] ?? "default") !== (v ?? "default")) {
        updates[k] = [v || "default", sectionByKey[k] || "picture"];
      }
    });
    if (Object.keys(updates).length === 0) return;
    if (!isTauri()) { setSavedIni(target); toast("ok", t.saved); return; }
    try {
      await api.saveIni(cfg.dataDir, updates);
      setSavedIni({ ...target });
      toast("ok", t.saved);
    } catch (e) {
      toast("err", String(e));
    }
  };

  const handleApplyPreset = async (id: string) => {
    const p = PRESETS.find((x) => x.id === id);
    if (!p) return;
    const nextIni = { ...ini, ...p.ini };
    const nextCfg = { ...cfg, activePreset: id, envVars: { ...cfg.envVars, ...p.env } };
    setIni(nextIni);
    setCfg(nextCfg);
    if (isTauri()) {
      await api.saveConfig(nextCfg).catch(console.error);
      await handleSaveIni(nextIni);
    }
    toast("ok", `${lang === "es" ? "Perfil aplicado:" : "Preset applied:"} ${p.name[lang]}`);
  };

  const handleAutoTune = async () => {
    const res = buildAutoTune(hw);
    const nextIni = { ...ini, ...res.ini };
    const nextCfg = { ...cfg, activePreset: "auto-tune", envVars: { ...cfg.envVars, ...res.env } };
    setIni(nextIni);
    setCfg(nextCfg);
    if (isTauri()) {
      await api.saveConfig(nextCfg).catch(console.error);
      await handleSaveIni(nextIni);
    }
    toast("ok", lang === "es" ? res.summaryEs : res.summaryEn);
  };

  const handlePickGameDir = async (): Promise<LauncherConfig | null> => {
    if (!isTauri()) return null;
    const dir = await pickFolder(
      lang === "es"
        ? "Selecciona la carpeta del juego (con game_scarlett_master.exe)"
        : "Select the game folder (containing game_scarlett_master.exe)"
    );
    if (!dir) return null;
    const nextCfg: LauncherConfig = { ...cfgRef.current, gameDir: dir };
    const st = await api.getStatus(nextCfg);
    if (!st.hasGameDump) {
      toast(
        "err",
        lang === "es"
          ? "No se encontró game_scarlett_master.exe en esa carpeta. Elige la carpeta interna (ej. ...\\game)."
          : "game_scarlett_master.exe not found in that folder."
      );
      return null;
    }
    setCfg(nextCfg);
    setStatus(st);
    await api.saveConfig(nextCfg);
    await refreshAll(nextCfg);
    toast("ok", lang === "es" ? "Carpeta del juego guardada." : "Game folder saved.");
    return nextCfg;
  };

  const handleLaunch = async () => {
    if (!isTauri()) { toast("info", "Compila con Tauri para ejecutar Dimensity."); return; }
    try {
      let activeCfg = cfg;
      if (!status.hasGameDump) {
        const picked = await handlePickGameDir();
        if (!picked) return;
        activeCfg = picked;
      }
      if (dirtyCount > 0) await handleSaveIni();
      await api.saveConfig(activeCfg);
      await api.launchGame(activeCfg, ini.resolution);
    } catch (e) {
      toast("err", String(e));
    }
  };

  const handleStop = async () => {
    try { await api.stopGame(); } catch (e) { toast("err", String(e)); }
  };

  const handleExportProfile = async () => {
    const dest = await pickSaveFile("Export profile", "dimensity-profile.json", [{ name: "JSON", extensions: ["json"] }]);
    if (!dest) return;
    try {
      await api.exportProfile(dest, {
        format: "dimensity-profile-v1",
        name: cfg.activePreset,
        exportedAt: new Date().toISOString(),
        iniValues: ini,
        envVars: cfg.envVars,
      });
      toast("ok", lang === "es" ? "Perfil exportado." : "Profile exported.");
    } catch (e) {
      toast("err", String(e));
    }
  };

  const handleImportProfile = async () => {
    const src = await pickFile("Import profile", [{ name: "JSON", extensions: ["json"] }]);
    if (!src) return;
    try {
      const prof = await api.importProfile(src);
      const nextIni = { ...ini, ...prof.iniValues };
      const nextCfg = { ...cfg, activePreset: prof.name || "imported", envVars: { ...cfg.envVars, ...prof.envVars } };
      setIni(nextIni);
      setCfg(nextCfg);
      toast("ok", lang === "es" ? "Perfil cargado (pulsa Guardar para aplicar)." : "Profile loaded (click Save to apply).");
    } catch (e) {
      toast("err", String(e));
    }
  };

  const navItems: { id: NavTab; icon: React.ReactNode; label: string; dot?: boolean }[] = [
    { id: "home", icon: <Home size={19} />, label: t.nav.home },
    { id: "tuning", icon: <Sliders size={19} />, label: t.nav.tuning, dot: dirtyCount > 0 },
    { id: "controls", icon: <Gamepad2 size={19} />, label: t.nav.controls },
    { id: "mods", icon: <Puzzle size={19} />, label: t.nav.mods },
    { id: "saves", icon: <Archive size={19} />, label: t.nav.saves },
    { id: "system", icon: <Terminal size={19} />, label: t.nav.system, dot: taskRunning },
    { id: "settings", icon: <Settings size={19} />, label: t.nav.settings },
  ];

  return (
    <div className="app-shell">
      <AmbientBackdrop animated={cfg.animatedBg} />
      <Titlebar
        lang={lang}
        gameRunning={gameRunning}
        onToggleLang={() => {
          const next: LauncherConfig = { ...cfg, language: lang === "es" ? "en" : "es" };
          setCfg(next);
          if (isTauri()) api.saveConfig(next).catch(console.error);
        }}
      />

      <div className="app-body">
        <nav className="rail">
          {navItems.map((n) => (
            <button
              key={n.id}
              className={`rail-btn ${tab === n.id ? "active" : ""}`}
              onClick={() => setTab(n.id)}
            >
              {n.icon}
              <span>{n.label}</span>
              {n.dot && <span className="rail-dot" />}
            </button>
          ))}
          <div className="rail-spacer" />
          <button
            className={`rail-play ${gameRunning ? "running" : ""}`}
            onClick={gameRunning ? handleStop : handleLaunch}
            title={gameRunning ? t.stop : t.play}
          >
            {gameRunning ? <Square size={20} fill="currentColor" /> : <Play size={22} fill="currentColor" style={{ marginLeft: 2 }} />}
          </button>
        </nav>

        <main className="main-area">
          {tab === "home" && (
            <HomePage
              lang={lang} cfg={cfg} hw={hw} status={status} load={load}
              telemetry={telemetry} gameRunning={gameRunning} ini={ini}
              onLaunch={handleLaunch} onStop={handleStop}
              onApplyPreset={handleApplyPreset} onAutoTune={handleAutoTune}
              onPickGameDir={() => { void handlePickGameDir(); }}
              onNavigate={setTab}
            />
          )}
          {tab === "tuning" && (
            <TuningPage
              lang={lang} ini={ini} savedIni={savedIni} cfg={cfg}
              load={load} gpuName={hw.gpuName} dirtyCount={dirtyCount}
              onSetIni={handleSetIni} onSetEnv={handleSetEnv}
              onSave={() => handleSaveIni()}
              onDiscard={() => setIni({ ...savedIni })}
              onResetSection={(keys) => {
                setIni((prev) => {
                  const next = { ...prev };
                  keys.forEach((k) => { next[k] = "default"; });
                  return next;
                });
              }}
              onExportProfile={handleExportProfile}
              onImportProfile={handleImportProfile}
            />
          )}
          {tab === "controls" && (
            <ControlsPage lang={lang} cfg={cfg} onSetEnv={handleSetEnv} onToast={toast} />
          )}
          {tab === "mods" && (
            <ModsPage
              lang={lang} cfg={cfg} mods={mods}
              onRefresh={() => refreshAll(cfg)} onSetEnv={handleSetEnv} onToast={toast}
            />
          )}
          {tab === "saves" && (
            <SavesPage
              lang={lang} cfg={cfg} saves={saves}
              onRefresh={() => refreshAll(cfg)} onToast={toast}
            />
          )}
          {tab === "system" && (
            <SystemPage
              lang={lang} cfg={cfg} hw={hw} status={status}
              logs={logs} taskRunning={taskRunning}
              onClearLogs={() => setLogs([])}
              onRefresh={() => { refreshAll(cfg); if (isTauri()) api.getHardware().then(setHw).catch(console.error); }}
              onToast={toast}
            />
          )}
          {tab === "settings" && (
            <SettingsPage
              lang={lang} cfg={cfg}
              onUpdate={(patch) => setCfg((prev) => ({ ...prev, ...patch }))}
              onSaveConfig={async () => {
                if (isTauri()) {
                  await api.saveConfig(cfg);
                  const map = await api.readIni(cfg.dataDir).catch(() => ({}));
                  setIni(map);
                  setSavedIni(map);
                  await refreshAll(cfg);
                }
                toast("ok", lang === "es" ? "Configuración guardada." : "Config saved.");
              }}
            />
          )}
        </main>
      </div>

      <div className="toast-stack">
        {toasts.map((x) => (
          <div key={x.id} className={`toast toast-${x.kind}`}>{x.text}</div>
        ))}
      </div>
    </div>
  );
}
