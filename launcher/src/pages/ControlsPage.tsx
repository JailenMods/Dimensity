import { useEffect, useState } from "react";
import { Gamepad2, Save } from "lucide-react";
import { ENV_SCHEMA } from "../data/envSchema";
import { EnvRow } from "./TuningPage";
import { api } from "../lib/tauri";
import type { Inspectable, Lang, LauncherConfig } from "../types";
import { Inspector } from "../components/Inspector";

export function ControlsPage({
  lang,
  cfg,
  onSetEnv,
  onToast,
}: {
  lang: Lang;
  cfg: LauncherConfig;
  onSetEnv: (k: string, v: string) => void;
  onToast: (kind: "ok" | "err" | "info", text: string) => void;
}) {
  const dsVars = ENV_SCHEMA.filter((e) => e.group === "dualsense");
  const inVars = ENV_SCHEMA.filter((e) => e.group === "input");
  const [inspected, setInspected] = useState<Inspectable | null>({ kind: "env", env: dsVars[0] });
  const [bindings, setBindings] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!cfg.engineDir) return;
    api.readBindings(cfg.engineDir).then((txt) => {
      setBindings(txt);
      setLoaded(true);
    }).catch(() => setLoaded(true));
  }, [cfg.engineDir]);

  const saveBindings = async () => {
    try {
      await api.saveBindings(cfg.engineDir, bindings);
      onToast("ok", "bindings.ini guardado.");
    } catch (e) {
      onToast("err", String(e));
    }
  };

  return (
    <div className="tuning-layout">
      <div className="scroll-pane">
        <div className="row-between" style={{ marginBottom: 16 }}>
          <div>
            <h2 className="page-title">{lang === "es" ? "DualSense e Input Studio" : "DualSense & Input Studio"}</h2>
            <p className="page-sub">
              {lang === "es"
                ? "Control nativo de háptica, gatillos adaptativos, barra de luz LED, prompts y bindings.ini."
                : "Native haptics, adaptive triggers, lightbar color, button prompts, and bindings.ini."}
            </p>
          </div>
          <Gamepad2 size={28} color="var(--teal)" />
        </div>

        <div className="card-title">PlayStation DualSense / DualShock 4</div>
        <div className="col" style={{ gap: 6, marginBottom: 18 }}>
          {dsVars.map((e) => (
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

        <div className="card-title">{lang === "es" ? "Teclado, Ratón y Prompts" : "Keyboard, Mouse & Prompts"}</div>
        <div className="col" style={{ gap: 6, marginBottom: 18 }}>
          {inVars.map((e) => (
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

        <div className="card">
          <div className="row-between" style={{ marginBottom: 10 }}>
            <div className="card-title" style={{ marginBottom: 0 }}>bin/bindings.ini</div>
            <button className="btn btn-primary btn-sm" onClick={saveBindings} disabled={!cfg.engineDir}>
              <Save size={13} /> {lang === "es" ? "Guardar bindings" : "Save bindings"}
            </button>
          </div>
          <textarea
            className="textarea"
            rows={11}
            value={bindings}
            placeholder={loaded ? "; bindings.ini vacío" : "Cargando..."}
            onChange={(e) => setBindings(e.target.value)}
          />
        </div>
      </div>

      <aside className="inspector">
        <Inspector
          item={inspected}
          lang={lang}
          currentVal={inspected?.env ? cfg.envVars[inspected.env.key] ?? inspected.env.defaultVal : undefined}
        />
        <div className="banner banner-teal" style={{ fontSize: 11.5 }}>
          {lang === "es"
            ? "Tip: si usas DSX emulando Xbox 360 y notas botones duplicados en el mapa, pon LARP_DUALSENSE en 0."
            : "Tip: if using DSX Xbox emulation and seeing double input on the map, set LARP_DUALSENSE to 0."}
        </div>
      </aside>
    </div>
  );
}
