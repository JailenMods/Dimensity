import { FolderOpen, Save } from "lucide-react";
import { pickFolder } from "../lib/tauri";
import type { Lang, LauncherConfig } from "../types";

export function SettingsPage({
  lang,
  cfg,
  onUpdate,
  onSaveConfig,
}: {
  lang: Lang;
  cfg: LauncherConfig;
  onUpdate: (patch: Partial<LauncherConfig>) => void;
  onSaveConfig: () => void;
}) {
  const browse = async (field: keyof LauncherConfig, title: string) => {
    const dir = await pickFolder(title);
    if (dir) onUpdate({ [field]: dir });
  };

  return (
    <div className="scroll-pane">
      <div className="row-between" style={{ marginBottom: 14 }}>
        <div>
          <h2 className="page-title">{lang === "es" ? "Ajustes del Launcher" : "Launcher Settings"}</h2>
          <p className="page-sub">
            {lang === "es" ? "Rutas, comportamiento al iniciar y preferencias de Dimensity." : "Paths, launch behavior, and Dimensity preferences."}
          </p>
        </div>
        <button className="btn btn-primary" onClick={onSaveConfig}>
          <Save size={14} /> {lang === "es" ? "Guardar configuración" : "Save config"}
        </button>
      </div>

      <div className="card col" style={{ gap: 12, marginBottom: 16 }}>
        <div className="card-title" style={{ marginBottom: 0 }}>{lang === "es" ? "Rutas" : "Paths"}</div>
        <PathField label={lang === "es" ? "Carpeta de Dimensity (auto)" : "Dimensity folder (auto)"} value={cfg.engineDir} onChange={(v) => onUpdate({ engineDir: v })} onBrowse={() => browse("engineDir", "Carpeta de Dimensity")} />
        <PathField label={lang === "es" ? "Carpeta del juego (game_scarlett_master.exe)" : "Game dump folder"} value={cfg.gameDir} onChange={(v) => onUpdate({ gameDir: v })} onBrowse={() => browse("gameDir", "Carpeta del juego")} />
        <PathField label="LARP_DATA_DIR (saves + settings.ini)" value={cfg.dataDir} onChange={(v) => onUpdate({ dataDir: v })} onBrowse={() => browse("dataDir", "LARP_DATA_DIR")} />
        <PathField label="LARP_CACHE_DIR (pipelines + dstorage)" value={cfg.cacheDir} onChange={(v) => onUpdate({ cacheDir: v })} onBrowse={() => browse("cacheDir", "LARP_CACHE_DIR")} />
        <PathField label="LARP_MODS_DIR (opcional)" value={cfg.customModsDir} onChange={(v) => onUpdate({ customModsDir: v })} onBrowse={() => browse("customModsDir", "Carpeta de mods")} />
      </div>

      <div className="card col" style={{ gap: 10, marginBottom: 16 }}>
        <div className="card-title" style={{ marginBottom: 0 }}>{lang === "es" ? "Comportamiento" : "Behavior"}</div>
        <ToggleRow label={lang === "es" ? "Pasar -skipToIIS al iniciar" : "Pass -skipToIIS on launch"} val={cfg.skipToIis} onChange={(v) => onUpdate({ skipToIis: v })} />
        <ToggleRow label={lang === "es" ? "Minimizar Dimensity al abrir el juego" : "Minimize Dimensity on launch"} val={cfg.minimizeOnLaunch} onChange={(v) => onUpdate({ minimizeOnLaunch: v })} />
        <ToggleRow label={lang === "es" ? "Respaldar partidas automáticamente si hay mods activos" : "Auto-backup saves when launching with mods"} val={cfg.autoBackupSavesOnModLaunch} onChange={(v) => onUpdate({ autoBackupSavesOnModLaunch: v })} />
        <ToggleRow label={lang === "es" ? "Fondo prismático animado" : "Animated ambient prism background"} val={cfg.animatedBg} onChange={(v) => onUpdate({ animatedBg: v })} />
        <div className="row-between" style={{ paddingTop: 4 }}>
          <span style={{ fontSize: 12.5 }}>{lang === "es" ? "Argumentos CLI extra" : "Extra CLI arguments"}</span>
          <input className="input mono" style={{ width: 280 }} value={cfg.extraCliArgs} onChange={(e) => onUpdate({ extraCliArgs: e.target.value })} placeholder="-skipToIIS ..." />
        </div>
        <div className="row-between">
          <span style={{ fontSize: 12.5 }}>{lang === "es" ? "URL de releases (opcional)" : "Release feed URL (optional)"}</span>
          <input className="input mono" style={{ width: 280 }} value={cfg.updateFeedUrl} onChange={(e) => onUpdate({ updateFeedUrl: e.target.value })} placeholder="https://api.github.com/repos/..." />
        </div>
      </div>

      <div className="card" style={{ fontSize: 12, color: "var(--text-dim)", lineHeight: 1.6 }}>
        <div className="card-title">{lang === "es" ? "Licencia y créditos" : "License & Credits"}</div>
        <p>
          <b>Dimensity Launcher v0.4.0</b> — GPL-3.0-or-later. Basado en <b>Hustler</b> (d137). Consulta <code>LICENSE</code> y <code>NOTICE.md</code> para la atribución completa.
          No incluye archivos del juego ni funciones para desbloquear contenido de pago.
        </p>
      </div>
    </div>
  );
}

function PathField({ label, value, onChange, onBrowse }: { label: string; value: string; onChange: (v: string) => void; onBrowse: () => void }) {
  return (
    <div>
      <div style={{ fontSize: 11.5, color: "var(--text-dim)", marginBottom: 4 }}>{label}</div>
      <div className="row" style={{ gap: 8 }}>
        <input className="input mono" style={{ flex: 1 }} value={value} onChange={(e) => onChange(e.target.value)} />
        <button className="btn btn-sm" onClick={onBrowse}><FolderOpen size={13} /></button>
      </div>
    </div>
  );
}

function ToggleRow({ label, val, onChange }: { label: string; val: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="row-between" style={{ padding: "4px 0" }}>
      <span style={{ fontSize: 12.5 }}>{label}</span>
      <button className={`toggle ${val ? "on" : ""}`} onClick={() => onChange(!val)} />
    </div>
  );
}
