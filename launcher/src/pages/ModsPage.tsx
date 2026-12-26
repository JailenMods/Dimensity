import { useState } from "react";
import { AlertTriangle, CheckCircle2, FolderOpen, Plus, RefreshCw, Trash2, XCircle } from "lucide-react";
import { api, pickFile } from "../lib/tauri";
import type { Lang, LauncherConfig, ModsOverview } from "../types";

type Layer = "native" | "vise_plugin" | "vise_script";

export function ModsPage({
  lang,
  cfg,
  mods,
  onRefresh,
  onSetEnv,
  onToast,
}: {
  lang: Lang;
  cfg: LauncherConfig;
  mods: ModsOverview | null;
  onRefresh: () => void;
  onSetEnv: (k: string, v: string) => void;
  onToast: (kind: "ok" | "err" | "info", text: string) => void;
}) {
  const [layer, setLayer] = useState<Layer>("vise_plugin");
  const list = (mods?.items || []).filter((m) => m.layer === layer);
  const noMods = cfg.envVars.LARP_NO_MODS === "1";

  const handleInstall = async () => {
    const picked = await pickFile(
      lang === "es" ? "Seleccionar mod (.asi, .dll, .luau, .zip)" : "Select mod file",
      [{ name: "Mods", extensions: ["asi", "dll", "luau", "lua", "zip"] }]
    );
    if (!picked) return;
    try {
      const msg = await api.installMod(cfg, picked, layer);
      onToast("ok", msg);
      onRefresh();
    } catch (e) {
      onToast("err", String(e));
    }
  };

  const handleToggle = async (path: string) => {
    try {
      await api.toggleMod(path);
      onRefresh();
    } catch (e) {
      onToast("err", String(e));
    }
  };

  const handleDelete = async (path: string, name: string) => {
    if (!confirm(lang === "es" ? `¿Eliminar ${name}?` : `Delete ${name}?`)) return;
    try {
      await api.deleteMod(path);
      onToast("info", `${name} eliminado.`);
      onRefresh();
    } catch (e) {
      onToast("err", String(e));
    }
  };

  const openLayerDir = () => {
    if (!cfg.engineDir) return;
    const sub = layer === "vise_plugin" ? "bin\\plugins" : layer === "vise_script" ? "bin\\scripts" : "bin\\mods";
    api.openPath(`${cfg.engineDir}\\${sub}`).catch((e) => onToast("err", String(e)));
  };

  return (
    <div className="scroll-pane">
      <div className="row-between" style={{ marginBottom: 14 }}>
        <div>
          <h2 className="page-title">{lang === "es" ? "Gestor de Mods (3 Capas)" : "3-Layer Mod Manager"}</h2>
          <p className="page-sub">
            {lang === "es"
              ? "Administra mods nativos de Hustler, plugins VISE (.asi ↔ .disabled) y scripts Luau."
              : "Manage native Hustler mods, VISE plugins (.asi ↔ .disabled), and Luau scripts."}
          </p>
        </div>
        <div className="row" style={{ gap: 10 }}>
          <div className="row" style={{ gap: 8, padding: "6px 12px", borderRadius: 10, background: "rgba(255,255,255,0.04)", border: "1px solid var(--border)" }}>
            <span style={{ fontSize: 12, fontWeight: 600 }}>LARP_NO_MODS</span>
            <button
              className={`toggle ${noMods ? "on" : ""}`}
              onClick={() => onSetEnv("LARP_NO_MODS", noMods ? "0" : "1")}
              title="1 = desactivar carga de mods"
            />
          </div>
          <button className="btn btn-sm" onClick={onRefresh}><RefreshCw size={13} /></button>
        </div>
      </div>

      {noMods && (
        <div className="banner banner-warn" style={{ marginBottom: 14 }}>
          <AlertTriangle size={16} />
          <span>
            {lang === "es"
              ? "LARP_NO_MODS=1 está activo: Hustler no cargará mods al iniciar. Apaga el interruptor arriba para habilitarlos."
              : "LARP_NO_MODS=1 is enabled: Hustler will skip loading mods at launch."}
          </span>
        </div>
      )}

      {/* Runtime Health Pills */}
      <div className="card" style={{ marginBottom: 16, padding: 14 }}>
        <div className="row-between" style={{ marginBottom: 8 }}>
          <span className="card-title" style={{ marginBottom: 0 }}>
            {lang === "es" ? "Librerías y Proxies en bin/" : "Runtimes & Proxies in bin/"}
          </span>
          <div className="row" style={{ gap: 6 }}>
            {mods?.hasVise && <span className="pill pill-teal">VISE detectado</span>}
            {mods?.hasVicehook && <span className="pill pill-sky">ViceHook</span>}
            {mods?.hasKerosene && <span className="pill pill-violet">Kerosene</span>}
          </div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {(mods?.runtimes || []).map((r) => (
            <span key={r.name} className={`pill mono ${r.present ? "pill-teal" : ""}`} title={`${r.role} (${r.sizeMb} MB)`}>
              {r.present ? <CheckCircle2 size={10} /> : <XCircle size={10} />} {r.name}
            </span>
          ))}
        </div>
        {mods?.hasWinmm && (
          <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 8 }}>
            {lang === "es"
              ? "Nota: bin/winmm.dll (MFG Unlocker) está presente. Haz copia antes de reemplazarlo por otro proxy."
              : "Note: bin/winmm.dll (MFG Unlocker) is present. Back it up before replacing with another proxy."}
          </div>
        )}
      </div>

      {/* Layer Tabs */}
      <div className="row-between" style={{ marginBottom: 12 }}>
        <div className="subtabs">
          <button className={`subtab ${layer === "vise_plugin" ? "active" : ""}`} onClick={() => setLayer("vise_plugin")}>
            VISE Plugins ({(mods?.items || []).filter((m) => m.layer === "vise_plugin").length})
          </button>
          <button className={`subtab ${layer === "vise_script" ? "active" : ""}`} onClick={() => setLayer("vise_script")}>
            VISE Scripts ({(mods?.items || []).filter((m) => m.layer === "vise_script").length})
          </button>
          <button className={`subtab ${layer === "native" ? "active" : ""}`} onClick={() => setLayer("native")}>
            {lang === "es" ? "Nativos" : "Native"} bin/mods ({(mods?.items || []).filter((m) => m.layer === "native").length})
          </button>
        </div>
        <div className="row" style={{ gap: 8 }}>
          <button className="btn btn-sm" onClick={openLayerDir}><FolderOpen size={13} /> {lang === "es" ? "Abrir carpeta" : "Open folder"}</button>
          <button className="btn btn-primary btn-sm" onClick={handleInstall}><Plus size={13} /> {lang === "es" ? "Instalar mod / ZIP" : "Install mod / ZIP"}</button>
        </div>
      </div>

      <div className="col" style={{ gap: 7 }}>
        {list.length === 0 ? (
          <div className="card" style={{ textAlign: "center", padding: 34, color: "var(--text-muted)" }}>
            {lang === "es" ? "No hay archivos en esta capa todavía." : "No files in this layer yet."}
          </div>
        ) : (
          list.map((m) => (
            <div key={m.path} className={`setting-row ${m.enabled ? "modified" : "idle"}`}>
              <div>
                <div className="setting-name">
                  <span>{m.fileName}</span>
                  <span className={`pill mono ${m.enabled ? "pill-teal" : ""}`}>
                    {m.enabled ? (lang === "es" ? "ACTIVO" : "ON") : (lang === "es" ? "DESACTIVADO" : "OFF")}
                  </span>
                  {m.isCoreHost && <span className="pill pill-violet">CORE</span>}
                </div>
                <div className="setting-sub mono">{m.sizeKb.toFixed(1)} KB · {m.modified}</div>
              </div>
              <div className="row" style={{ gap: 8 }}>
                <button className={`toggle ${m.enabled ? "on" : ""}`} onClick={() => handleToggle(m.path)} />
                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(m.path, m.fileName)}>
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
