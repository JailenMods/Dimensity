import { Minus, Square, X } from "lucide-react";
import { DimensityLogo } from "./Brand";
import { winClose, winMinimize, winToggleMax } from "../lib/tauri";
import type { Lang } from "../types";

export function Titlebar({
  lang,
  onToggleLang,
  gameRunning,
}: {
  lang: Lang;
  onToggleLang: () => void;
  gameRunning: boolean;
}) {
  return (
    <header className="titlebar" data-tauri-drag-region>
      <div className="titlebar-left" data-tauri-drag-region>
        <DimensityLogo size={22} />
        <span className="titlebar-brand">Dimensity</span>
        <span className="titlebar-ver mono">v1.0.0 · d137</span>
        {gameRunning && (
          <span className="pill pill-coral mono" style={{ marginLeft: 4 }}>
            ● LIVE
          </span>
        )}
      </div>
      <div className="titlebar-right">
        <button className="lang-btn mono" onClick={onToggleLang} title="ES / EN">
          {lang.toUpperCase()}
        </button>
        <button className="win-btn" onClick={() => winMinimize()} aria-label="Minimize">
          <Minus size={14} />
        </button>
        <button className="win-btn" onClick={() => winToggleMax()} aria-label="Maximize">
          <Square size={12} />
        </button>
        <button className="win-btn close" onClick={() => winClose()} aria-label="Close">
          <X size={14} />
        </button>
      </div>
    </header>
  );
}
