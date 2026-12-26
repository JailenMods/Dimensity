import { AlertTriangle, Cpu, Info, Sparkles } from "lucide-react";
import type { ImpactLevel, Inspectable, Lang } from "../types";
import { tr } from "../data/i18n";

function impactMeta(lvl: ImpactLevel, lang: Lang): { text: string; cls: string } {
  if (lvl === "boost") return { text: lang === "es" ? "↑ Mejora" : "↑ Boost", cls: "pill-teal" };
  if (lvl === "high") return { text: lang === "es" ? "Alto" : "High", cls: "pill-coral" };
  if (lvl === "med") return { text: lang === "es" ? "Medio" : "Med", cls: "pill-amber" };
  if (lvl === "low") return { text: lang === "es" ? "Bajo" : "Low", cls: "pill-sky" };
  return { text: lang === "es" ? "Nulo" : "None", cls: "" };
}

export function Inspector({
  item,
  lang,
  currentVal,
}: {
  item: Inspectable | null;
  lang: Lang;
  currentVal?: string;
}) {
  const t = tr(lang);

  if (!item) {
    return (
      <div className="card" style={{ padding: 14, flex: 1 }}>
        <div className="card-title"><Info size={14} /> {t.inspectorTitle}</div>
        <p style={{ fontSize: 12, color: "var(--text-muted)", lineHeight: 1.5 }}>{t.inspectorEmpty}</p>
      </div>
    );
  }

  if (item.kind === "setting" && item.setting) {
    const s = item.setting;
    const whenText = s.when === "now" ? t.whenNow : s.when === "reset" ? t.whenReset : t.whenStart;
    const whenCls = s.when === "now" ? "pill-teal" : s.when === "reset" ? "pill-sky" : "pill-amber";
    return (
      <div className="card" style={{ padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>
        <div className="card-title" style={{ marginBottom: 0 }}>
          <Sparkles size={13} /> {s.section === "untested" ? "[untested]" : "[picture]"}
          {s.offset && <span className="mono" style={{ marginLeft: "auto", fontSize: 10.5, color: "var(--text-muted)" }}>{s.offset}</span>}
        </div>
        <div className="display" style={{ fontSize: 16, fontWeight: 700 }}>{s.label[lang]}</div>
        <div className="mono" style={{ fontSize: 11, color: "var(--teal)" }}>
          {s.key} = {currentVal ?? s.defaultVal}
        </div>
        {s.env && (
          <div className="mono" style={{ fontSize: 10.5, color: "var(--text-muted)" }}>
            ENV: {s.env}
          </div>
        )}

        <div className="row" style={{ flexWrap: "wrap", gap: 5 }}>
          <span className={`pill ${whenCls}`}>{whenText}</span>
          {s.idleInD137 && <span className="pill pill-amber">{t.idleBadge}</span>}
          {s.noReader && <span className="pill">{t.noReaderBadge}</span>}
          {s.crashWarn && <span className="pill pill-coral"><AlertTriangle size={10} /> {t.crashBadge}</span>}
        </div>

        <p style={{ fontSize: 12.5, color: "var(--text-dim)", lineHeight: 1.5 }}>{s.about[lang]}</p>

        <div style={{ borderTop: "1px solid var(--border)", paddingTop: 9, display: "flex", flexDirection: "column", gap: 6 }}>
          <ImpactRow label="FPS" lvl={s.fpsImpact} lang={lang} />
          <ImpactRow label="VRAM" lvl={s.vramImpact} lang={lang} />
          <ImpactRow label="CPU" lvl={s.cpuImpact} lang={lang} />
          <ImpactRow label="GPU" lvl={s.gpuImpact} lang={lang} />
          {s.latencyImpact && <ImpactRow label={lang === "es" ? "Latencia" : "Latency"} lvl={s.latencyImpact} lang={lang} />}
        </div>

        <div className="row" style={{ flexWrap: "wrap", gap: 5 }}>
          <span style={{ fontSize: 11, color: "var(--text-muted)", marginRight: 4 }}>
            <Cpu size={11} style={{ verticalAlign: "middle" }} /> {lang === "es" ? "Consume:" : "Uses:"}
          </span>
          {s.consumes.map((c) => <span key={c} className="pill mono">{c}</span>)}
        </div>

        {s.whenReason && (
          <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{s.whenReason[lang]}</div>
        )}
        {s.tip && (
          <div className="banner banner-teal" style={{ fontSize: 11.5, padding: "8px 10px" }}>
            <Info size={13} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>{s.tip[lang]}</span>
          </div>
        )}
      </div>
    );
  }

  if (item.kind === "env" && item.env) {
    const e = item.env;
    return (
      <div className="card" style={{ padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>
        <div className="card-title" style={{ marginBottom: 0 }}>ENV VARIABLE</div>
        <div className="display" style={{ fontSize: 16, fontWeight: 700 }}>{e.label[lang]}</div>
        <div className="mono" style={{ fontSize: 11, color: "var(--teal)" }}>
          {e.key}={currentVal ?? e.defaultVal}
        </div>
        <span className="pill pill-amber" style={{ alignSelf: "flex-start" }}>{t.whenStart}</span>
        <p style={{ fontSize: 12.5, color: "var(--text-dim)", lineHeight: 1.5 }}>{e.about[lang]}</p>
        <ImpactRow label="FPS" lvl={e.fpsImpact} lang={lang} />
        <div className="row" style={{ flexWrap: "wrap", gap: 5 }}>
          {e.consumes.map((c) => <span key={c} className="pill mono">{c}</span>)}
        </div>
        {e.ramNote && (
          <div className="banner banner-teal" style={{ fontSize: 11.5, padding: "8px 10px" }}>
            <Info size={13} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>{e.ramNote[lang]}</span>
          </div>
        )}
      </div>
    );
  }

  return null;
}

function ImpactRow({ label, lvl, lang }: { label: string; lvl: ImpactLevel; lang: Lang }) {
  const m = impactMeta(lvl, lang);
  return (
    <div className="row-between" style={{ fontSize: 11.5 }}>
      <span style={{ color: "var(--text-muted)" }}>{label}</span>
      <span className={`pill ${m.cls}`}>{m.text}</span>
    </div>
  );
}
