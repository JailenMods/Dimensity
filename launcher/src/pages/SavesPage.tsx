import { useState } from "react";
import { Archive, FolderOpen, RefreshCw, RotateCcw, ShieldCheck, Upload } from "lucide-react";
import { api, pickFolder } from "../lib/tauri";
import type { Lang, LauncherConfig, SavesOverview } from "../types";

export function SavesPage({
  lang,
  cfg,
  saves,
  onRefresh,
  onToast,
}: {
  lang: Lang;
  cfg: LauncherConfig;
  saves: SavesOverview | null;
  onRefresh: () => void;
  onToast: (kind: "ok" | "err" | "info", text: string) => void;
}) {
  const [label, setLabel] = useState("");
  const [busy, setBusy] = useState(false);

  const handleBackup = async () => {
    setBusy(true);
    try {
      const out = await api.createBackup(cfg, label || "manual");
      setLabel("");
      onToast("ok", `${lang === "es" ? "Respaldo creado:" : "Backup created:"} ${out.split("\\").pop()}`);
      onRefresh();
    } catch (e) {
      onToast("err", String(e));
    } finally {
      setBusy(false);
    }
  };

  const handleRestore = async (path: string, name: string) => {
    const ok = confirm(
      lang === "es"
        ? `¿Restaurar ${name}? Dimensity creará un respaldo automático previo de tus partidas actuales.`
        : `Restore ${name}? Dimensity will automatically snapshot your current saves first.`
    );
    if (!ok) return;
    setBusy(true);
    try {
      const msg = await api.restoreBackup(cfg, path);
      onToast("ok", msg);
      onRefresh();
    } catch (e) {
      onToast("err", String(e));
    } finally {
      setBusy(false);
    }
  };

  const handleImport = async () => {
    const dir = await pickFolder(
      lang === "es" ? "Elige carpeta 7952987A (VODKA / LMB / respaldo)" : "Pick 7952987A folder"
    );
    if (!dir) return;
    setBusy(true);
    try {
      const msg = await api.importSaves(cfg, dir);
      onToast("ok", msg);
      onRefresh();
    } catch (e) {
      onToast("err", String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="scroll-pane">
      <div className="row-between" style={{ marginBottom: 14 }}>
        <div>
          <h2 className="page-title">{lang === "es" ? "Bóveda de Partidas" : "Save Vault"}</h2>
          <p className="page-sub">
            {lang === "es"
              ? "Respalda y restaura saves/0009000000000001 y storage/ en ZIP con protección automática."
              : "Backs up and restores both saves/0009000000000001 and storage/ into safe ZIP archives."}
          </p>
        </div>
        <div className="row" style={{ gap: 8 }}>
          <button className="btn btn-sm" onClick={() => saves?.savesRoot && api.openPath(saves.savesRoot)}>
            <FolderOpen size={13} /> {lang === "es" ? "Abrir 7952987A" : "Open 7952987A"}
          </button>
          <button className="btn btn-sm" onClick={handleImport} disabled={busy}>
            <Upload size={13} /> {lang === "es" ? "Importar VODKA/LMB" : "Import VODKA/LMB"}
          </button>
          <button className="btn btn-sm" onClick={onRefresh}><RefreshCw size={13} /></button>
        </div>
      </div>

      {/* Create backup bar */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="row-between" style={{ gap: 12 }}>
          <div className="row" style={{ flex: 1, gap: 10 }}>
            <Archive size={18} color="var(--teal)" />
            <input
              className="input"
              style={{ flex: 1 }}
              placeholder={lang === "es" ? "Nombre del respaldo (ej. antes-de-mods)" : "Backup label (e.g. before-mods)"}
              value={label}
              onChange={(e) => setLabel(e.target.value)}
            />
          </div>
          <button className="btn btn-primary" onClick={handleBackup} disabled={busy}>
            <ShieldCheck size={15} /> {lang === "es" ? "Crear respaldo ZIP" : "Create ZIP backup"}
          </button>
        </div>
        <div className="mono" style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 8 }}>
          {saves?.savesRoot} · {(saves?.totalSavesMb ?? 0).toFixed(2)} MB (saves + storage)
        </div>
      </div>

      <div className="grid-2">
        {/* Slots */}
        <div className="card">
          <div className="card-title">
            {lang === "es" ? "Ranuras activas (0009000000000001)" : "Active slots"} ({saves?.slots.length ?? 0})
          </div>
          <div className="col" style={{ gap: 6, maxHeight: 420, overflowY: "auto" }}>
            {(saves?.slots || []).length === 0 ? (
              <div style={{ color: "var(--text-muted)", fontSize: 12.5, padding: 16 }}>
                {lang === "es" ? "No se detectaron ranuras en saves/." : "No save slots found."}
              </div>
            ) : (
              saves!.slots.map((s) => (
                <div key={s.path} className="row-between" style={{ padding: "8px 10px", borderRadius: 9, background: "rgba(255,255,255,0.03)" }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 12.5 }}>{s.slotName}</div>
                    <div className="mono" style={{ fontSize: 10.5, color: "var(--text-muted)" }}>
                      {s.configName} · v{s.latestVersion} ({s.versionCount} ver.) · {s.sizeKb.toFixed(0)} KB
                    </div>
                  </div>
                  <div className="row" style={{ gap: 5 }}>
                    {s.brokenCount > 0 && <span className="pill pill-coral">{s.brokenCount} broken</span>}
                    <span className="mono" style={{ fontSize: 10.5, color: "var(--text-dim)" }}>{s.modified}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Backups */}
        <div className="card">
          <div className="card-title">
            {lang === "es" ? "Respaldos disponibles" : "Available backups"} ({saves?.backups.length ?? 0})
          </div>
          <div className="col" style={{ gap: 6, maxHeight: 420, overflowY: "auto" }}>
            {(saves?.backups || []).length === 0 ? (
              <div style={{ color: "var(--text-muted)", fontSize: 12.5, padding: 16 }}>
                {lang === "es" ? "Sin respaldos aún." : "No backups yet."}
              </div>
            ) : (
              saves!.backups.map((b) => (
                <div key={b.path} className="row-between" style={{ padding: "8px 10px", borderRadius: 9, background: "rgba(255,255,255,0.03)" }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 12, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={b.name}>
                      {b.name}
                    </div>
                    <div className="mono" style={{ fontSize: 10.5, color: "var(--text-muted)" }}>
                      {b.kind.toUpperCase()} · {b.sizeMb.toFixed(2)} MB · {b.modified}
                    </div>
                  </div>
                  <button className="btn btn-sm" onClick={() => handleRestore(b.path, b.name)} disabled={busy}>
                    <RotateCcw size={12} /> {lang === "es" ? "Restaurar" : "Restore"}
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
