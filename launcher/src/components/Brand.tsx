export function DimensityLogo({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="3" y="3" width="58" height="58" rx="14" fill="#090D15" stroke="url(#dg_rim)" strokeWidth="2.2" />
      <polygon points="22,12 51,28 51,37 31,52 22,46" fill="#FF4D6D" fillOpacity="0.9" />
      <polygon points="15,15 37,15 49,32 37,49 15,49" fill="url(#dg_teal)" />
      <polygon points="37,15 49,32 37,32" fill="#C6FFF0" fillOpacity="0.88" />
      <polygon points="23,23 33,23 39,32 33,41 23,41" fill="#090D15" />
      <polygon points="27,29 32,32 27,35 25,32" fill="#FF4D6D" />
      <defs>
        <linearGradient id="dg_rim" x1="3" y1="3" x2="61" y2="61" gradientUnits="userSpaceOnUse">
          <stop stopColor="#00F0B5" stopOpacity="0.8" />
          <stop offset="1" stopColor="#FF4D6D" stopOpacity="0.55" />
        </linearGradient>
        <linearGradient id="dg_teal" x1="15" y1="15" x2="49" y2="49" gradientUnits="userSpaceOnUse">
          <stop stopColor="#00F0B5" />
          <stop offset="1" stopColor="#00B8D9" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function AmbientBackdrop({ animated }: { animated: boolean }) {
  return (
    <div className={`ambient-bg ${animated ? "ambient-anim" : ""}`}>
      <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
        <defs>
          <pattern id="dim_grid" width="48" height="48" patternUnits="userSpaceOnUse">
            <path d="M 48 0 L 0 0 0 48" fill="none" stroke="rgba(255,255,255,0.025)" strokeWidth="1" />
          </pattern>
          <radialGradient id="orb_teal" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#00F0B5" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#00F0B5" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="orb_coral" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FF4D6D" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#FF4D6D" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1440" height="900" fill="url(#dim_grid)" />
        <g stroke="rgba(0,240,181,0.06)" strokeWidth="1" fill="none">
          <polygon points="1080,-80 1480,220 1240,620 840,320" />
          <polygon points="1140,-20 1420,190 1230,510 950,300" stroke="rgba(255,77,109,0.05)" />
        </g>
        <circle className="orb-a" cx="240" cy="140" r="340" fill="url(#orb_teal)" />
        <circle className="orb-b" cx="1220" cy="760" r="360" fill="url(#orb_coral)" />
      </svg>
    </div>
  );
}
