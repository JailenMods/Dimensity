import { useMemo, useState } from "react";
import { Download, Eye, RotateCcw, Save, Search, Upload, X } from "lucide-react";
import { SETTINGS_SCHEMA } from "../data/settingsSchema";
import { ENV_SCHEMA } from "../data/envSchema";
import { SYNC_PROFILES } from "../data/presets";
import type { EnvVarDef, Inspectable, Lang, LauncherConfig, SettingDef } from "../types";
import type { VramBreakdown } from "../lib/vram";
import { VramMeter } from "../components/VramMeter";
import { Inspector } from "../components/Inspector";
import { tr } from "../data/i18n";

type SubTab = "graphics" | "postfx" | "sync" | "engine" | "untested" | "debug";

const UNTESTED_CATS = ["all", "lighting", "shadows", "textures", "raytracing", "water", "foliage", "engine"] as const;

export function TuningPage({
  lang,
  ini,
  savedIni,
  cfg,
  load,
  gpuName,
  dirtyCount,
  onSetIni,
  onSetEnv,
  onSave,
  onDiscard,
  onResetSection,
  onExportProfile,
  onImportProfile,
}: {
  lang: Lang;
  ini: Record<string, string>;
  savedIni: Record<string, string>;
  cfg: LauncherConfig;
  load: VramBreakdown;
  gpuName: string;
  dirtyCount: number;
  onSetIni: (key: string, val: string) => void;
  onSetEnv: (key: string, val: string) => void;
  onSave: () => void;
  onDiscard: () => void;
  onResetSection: (keys: string[]) => void;
  onExportProfile: () => void;
  onImportProfile: () => void;
}) {
  const t = tr(lang);
  const [sub, setSub] = useState<SubTab>("graphics");
  const [query, setQuery] = useState("");
  const [untestedCat, setUntestedCat] = useState<(typeof UNTESTED_CATS)[number]>("all");
  const [hideIdle, setHideIdle] = useState(false);
  const [inspected, setInspected] = useState<Inspectable | null>({
    kind: "setting",
    setting: SETTINGS_SCHEMA[0],
  });
  const [showDiff, setShowDiff] = useState(false);

  const q = query.trim().toLowerCase();

  const filteredSettings = useMemo(() => {
    let list = SETTINGS_SCHEMA;
    if (hideIdle) list = list.filter((s) => !s.idleInD137 && !s.noReader);
    if (q) {
      return list.filter(
        (s) =>
          s.key.toLowerCase().includes(q) ||
          s.label.es.toLowerCase().includes(q) ||
          s.label.en.toLowerCase().includes(q) ||
          (s.env && s.env.toLowerCase().includes(q))
      );
    }
    if (sub === "graphics") {
      return list.filter((s) => ["display", "upscaling", "framegen", "world"].includes(s.category));
    }
    if (sub === "postfx") {
      return list.filter((s) => ["postfx", "camera", "overlay"].includes(s.category));
    }
    if (sub === "untested") {
      return list.filter((s) => s.section === "untested" && (untestedCat === "all" || s.category === untestedCat));
    }
    return [];
  }, [sub, q, untestedCat, hideIdle]);

  const filteredEnv = useMemo(() => {
    if (q) {
      return ENV_SCHEMA.filter(
        (e) =>
          e.group !== "dualsense" &&
          e.group !== "input" &&
          (e.key.toLowerCase().includes(q) || e.label.es.toLowerCase().includes(q) || e.label.en.toLowerCase().includes(q))
      );
    }
    if (sub === "sync") return ENV_SCHEMA.filter((e) => e.group === "sync");
    if (sub === "engine") return ENV_SCHEMA.filter((e) => ["core", "performance", "world"].includes(e.group));
    if (sub === "debug") return ENV_SCHEMA.filter((e) => e.group === "debug");
    return [];
  }, [sub, q]);

  const diffList = useMemo(() => {
    const keys = new Set([...Object.keys(ini), ...Object.keys(savedIni)]);
    const out: { key: string; from: string; to: string }[] = [];
    keys.forEach((k) => {
      const a = savedIni[k] ?? "default";
      const b = ini[k] ?? "default";
      if (a !== b) out.push({ key: k, from: a, to: b });
    });
    return out;
  }, [ini, savedIni]);

  const currentInspectedVal =
    inspected?.kind === "setting" && inspected.setting
      ? ini[inspected.setting.key] ?? inspected.setting.defaultVal
      : inspected?.kind === "env" && inspected.env
      ? cfg.envVars[inspected.env.key] ?? inspected.env.defaultVal
      : undefined;

  return (
    <div className="tuning-layout" style={{ position: "relative" }}>
      <div className="tuning-main">
        <div className="tuning-header">
          <div className="row-between">
            <div className="subtabs">
              {([
                ["graphics", lang === "es" ? "Gráficos y Pantalla" : "Graphics & Display"],
                ["postfx", lang === "es" ? "Efectos y Cámara" : "PostFX & Camera"],
                ["sync", "Sync Doctor"],
                ["engine", lang === "es" ? "Motor y Boost" : "Engine & Boost"],
                ["untested", `${lang === "es" ? "Experimentales" : "Untested"} (81)`],
                ["debug", lang === "es" ? "Diagnóstico" : "Diagnostics"],
              ] as [SubTab, string][]).map(([id, label]) => (
                <button
                  key={id}
                  className={`subtab ${sub === id && !q ? "active" : ""}`}
                  onClick={() => { setSub(id); setQuery(""); }}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="row" style={{ gap: 6 }}>
              <button className="btn btn-sm" onClick={() => setShowDiff(true)}>
                <Eye size={13} /> {t.viewChanges} ({diffList.length})
              </button>
              <button className="btn btn-sm" onClick={onImportProfile} title="Import JSON">
                <Upload size={13} />
              </button>
              <button className="btn btn-sm" onClick={onExportProfile} title="Export JSON">
                <Download size={13} />
              </button>
            </div>
          </div>

          <div className="row-between" style={{ gap: 10 }}>
            <div style={{ position: "relative", flex: 1, maxWidth: 420 }}>
              <Search size={14} style={{ position: "absolute", left: 10, top: 9, color: "var(--text-muted)" }} />
              <input
                className="input"
                style={{ width: "100%", paddingLeft: 32 }}
                placeholder={t.searchPlaceholder}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <div className="row" style={{ gap: 10 }}>
              <label className="row" style={{ fontSize: 11.5, color: "var(--text-dim)", cursor: "pointer", gap: 6 }}>
                <input type="checkbox" checked={hideIdle} onChange={(e) => setHideIdle(e.target.checked)} />
                {lang === "es" ? "Ocultar inactivos en d137" : "Hide d137 idle"}
              </label>
              {filteredSettings.length > 0 && (
                <button
                  className="btn btn-sm"
                  onClick={() => onResetSection(filteredSettings.map((s) => s.key))}
                >
                  <RotateCcw size={12} /> {t.resetSection}
                </button>
              )}
            </div>
          </div>

          {sub === "untested" && !q && (
            <div className="row" style={{ gap: 5, flexWrap: "wrap" }}>
              {UNTESTED_CATS.map((c) => (
                <button
                  key={c}
                  className={`pill ${untestedCat === c ? "pill-teal" : ""}`}
                  style={{ cursor: "pointer" }}
                  onClick={() => setUntestedCat(c)}
                >
                  {c.toUpperCase()}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="tuning-list">
          {sub === "sync" && !q && (
            <>
              <div className="grid-2" style={{ marginBottom: 12 }}>
                {SYNC_PROFILES.map((sp) => (
                  <button
                    key={sp.id}
                    className="preset-card"
                    onClick={() => {
                      Object.entries(sp.env).forEach(([k, v]) => onSetEnv(k, v));
                      if (sp.ini) Object.entries(sp.ini).forEach(([k, v]) => onSetIni(k, v));
                    }}
                  >
                    <div className="display" style={{ fontWeight: 700, fontSize: 14, color: "var(--teal)", marginBottom: 4 }}>
                      {sp.name[lang]}
                    </div>
                    <div style={{ fontSize: 12, color: "var(--text-dim)" }}>{sp.desc[lang]}</div>
                  </button>
                ))}
              </div>
            </>
          )}

          {sub === "engine" && !q && (
            <div className="banner banner-teal" style={{ marginBottom: 8, fontSize: 12 }}>
              {lang === "es"
                ? "Dimensity limpia todas las variables LARP_* antes de lanzar hustler.exe y solo inyecta las que configures aquí."
                : "Dimensity clears inherited LARP_* variables before launching hustler.exe and only injects what you configure here."}
            </div>
          )}

          {sub === "untested" && !q && (
            <div className="banner banner-warn" style={{ marginBottom: 8, fontSize: 12 }}>
              {lang === "es"
                ? "Estos 81 campos vienen del bloque interno de ajustes del motor (0x6F8 bytes). Si un ajuste no tiene efecto, déjalo en 'default'."
                : "These 81 fields map to the engine's internal 0x6F8 settings block. Leave on 'default' if unsure."}
            </div>
          )}

          {filteredSettings.map((s) => (
            <SettingRow
              key={s.key}
              s={s}
              lang={lang}
              val={ini[s.key] ?? "default"}
              modified={(ini[s.key] ?? "default") !== (savedIni[s.key] ?? "default")}
              onChange={(v) => onSetIni(s.key, v)}
              onInspect={() => setInspected({ kind: "setting", setting: s })}
            />
          ))}

          {filteredEnv.map((e) => (
            <EnvRow
              key={e.key}
              e={e}
              lang={lang}
              val={cfg.envVars[e.key] ?? e.defaultVal}
              onChange={(v) => onSetEnv(e.key, v)}
              onInspect={() => setInspected({ kind: "env", env: e })}
            />
          ))}
        </div>
      </div>

      {/* Right Persistent Drawer */}
      <aside className="inspector">
        <VramMeter load={load} lang={lang} gpuName={gpuName} />
        <Inspector item={inspected} lang={lang} currentVal={currentInspectedVal} />
      </aside>

      {/* Floating Save Bar */}
      {dirtyCount > 0 && (
        <div className="save-bar">
          <span className="mono" style={{ fontSize: 12.5 }}>
            <b style={{ color: "var(--teal)" }}>{dirtyCount}</b>{" "}
            {lang === "es" ? "cambios sin guardar en settings.ini" : "unsaved changes to settings.ini"}
          </span>
          <div className="row" style={{ gap: 8 }}>
            <button className="btn btn-sm" onClick={onDiscard}>{t.discard}</button>
            <button className="btn btn-primary btn-sm" onClick={onSave}>
              <Save size={13} /> {t.saveChanges}
            </button>
          </div>
        </div>
      )}

      {/* Diff Modal */}
      {showDiff && (
        <div className="modal-backdrop" onClick={() => setShowDiff(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <span className="display" style={{ fontWeight: 700 }}>
                {lang === "es" ? "Cambios pendientes" : "Pending changes"} ({diffList.length})
              </span>
              <button className="win-btn" onClick={() => setShowDiff(false)}><X size={15} /></button>
            </div>
            <div className="modal-body">
              {diffList.length === 0 ? (
                <p style={{ color: "var(--text-muted)", fontSize: 12.5 }}>
                  {lang === "es" ? "No hay diferencias respecto a settings.ini." : "No pending changes vs settings.ini."}
                </p>
              ) : (
                diffList.map((d) => (
                  <div key={d.key} className="row-between mono" style={{ padding: "6px 10px", background: "rgba(255,255,255,0.03)", borderRadius: 7, fontSize: 12 }}>
                    <span>{d.key}</span>
                    <span>
                      <span style={{ color: "var(--text-muted)" }}>{d.from}</span>
                      {" → "}
                      <span style={{ color: "var(--teal)" }}>{d.to}</span>
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SettingRow({
  s,
  lang,
  val,
  modified,
  onChange,
  onInspect,
}: {
  s: SettingDef;
  lang: Lang;
  val: string;
  modified: boolean;
  onChange: (v: string) => void;
  onInspect: () => void;
}) {
  return (
    <div
      className={`setting-row ${modified ? "modified" : ""} ${s.idleInD137 || s.noReader ? "idle" : ""}`}
      onMouseEnter={onInspect}
      onClick={onInspect}
    >
      <div style={{ minWidth: 0 }}>
        <div className="setting-name">
          <span>{s.label[lang]}</span>
          {s.idleInD137 && <span className="pill pill-amber">d137 idle</span>}
          {s.noReader && <span className="pill">no reader</span>}
          {s.when === "start" && <span className="pill pill-amber">↻</span>}
          {s.fpsImpact === "high" && <span className="pill pill-coral">FPS</span>}
          {s.fpsImpact === "boost" && <span className="pill pill-teal">↑FPS</span>}
          {s.vramImpact === "high" && <span className="pill pill-violet">VRAM</span>}
        </div>
        <div className="setting-sub mono">{s.key}{s.env ? ` · ${s.env}` : ""}</div>
      </div>
      <select
        className="select mono"
        value={s.choices.includes(val) ? val : "default"}
        onChange={(e) => onChange(e.target.value)}
      >
        {s.choices.map((ch) => (
          <option key={ch} value={ch}>{ch}</option>
        ))}
      </select>
    </div>
  );
}

export function EnvRow({
  e,
  lang,
  val,
  onChange,
  onInspect,
}: {
  e: EnvVarDef;
  lang: Lang;
  val: string;
  onChange: (v: string) => void;
  onInspect: () => void;
}) {
  return (
    <div className="setting-row" onMouseEnter={onInspect} onClick={onInspect}>
      <div style={{ minWidth: 0 }}>
        <div className="setting-name">
          <span>{e.label[lang]}</span>
          {e.fpsImpact === "boost" && <span className="pill pill-teal">↑FPS</span>}
          {e.fpsImpact === "high" && <span className="pill pill-coral">IMPACTO</span>}
        </div>
        <div className="setting-sub mono">{e.key}</div>
      </div>

      {e.control === "toggle" && (
        <button
          className={`toggle ${val === "1" ? "on" : ""}`}
          onClick={() => onChange(val === "1" ? "0" : "1")}
          aria-label={e.key}
        />
      )}
      {e.control === "select" && e.options && (
        <select className="select mono" value={val || e.defaultVal} onChange={(ev) => onChange(ev.target.value)}>
          {e.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      )}
      {e.control === "number" && (
        <input
          type="number"
          className="input mono"
          style={{ width: 120, textAlign: "right" }}
          min={e.min}
          max={e.max}
          step={e.step ?? 1}
          value={val}
          placeholder="auto"
          onChange={(ev) => onChange(ev.target.value)}
        />
      )}
      {e.control === "text" && (
        <input
          type="text"
          className="input mono"
          style={{ width: 190 }}
          value={val}
          placeholder="auto"
          onChange={(ev) => onChange(ev.target.value)}
        />
      )}
      {e.control === "color" && (
        <div className="row" style={{ gap: 6 }}>
          {["#00F0B5", "#FF4D6D", "#38BDF8", "#FFFFFF"].map((hex) => (
            <button
              key={hex}
              onClick={() => onChange(hex)}
              style={{
                width: 20, height: 20, borderRadius: 6, background: hex, cursor: "pointer",
                border: val.toLowerCase() === hex.toLowerCase() ? "2px solid #fff" : "1px solid var(--border)",
              }}
              title={hex}
            />
          ))}
          <input
            type="color"
            value={val && /^#[0-9a-fA-F]{6}$/.test(val) ? val : "#00f0b5"}
            onChange={(ev) => onChange(ev.target.value.toUpperCase())}
            style={{ width: 28, height: 26, border: "none", background: "transparent", cursor: "pointer" }}
          />
          {val && (
            <button className="btn btn-sm" onClick={() => onChange("")}>Auto</button>
          )}
        </div>
      )}
    </div>
  );
}
