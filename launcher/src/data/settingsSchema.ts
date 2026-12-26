import type { SettingDef } from "../types";

export const SETTINGS_SCHEMA: SettingDef[] = [
  {
    "key": "resolution",
    "section": "picture",
    "category": "display",
    "label": {
      "es": "Resolución de salida",
      "en": "Output resolution"
    },
    "about": {
      "es": "Tamaño de la ventana y back buffers que crea el juego. Hustler solo admite estas 5 resoluciones 16:9 (ultrawide aún no está implementado).",
      "en": "Output window and back-buffer size. Hustler lists only these five 16:9 sizes (ultrawide is not implemented yet)."
    },
    "choices": [
      "default",
      "3840x2160",
      "2560x1440",
      "1920x1080",
      "1664x936",
      "1280x720"
    ],
    "defaultVal": "1920x1080",
    "when": "start",
    "fpsImpact": "high",
    "vramImpact": "high",
    "cpuImpact": "low",
    "gpuImpact": "high",
    "consumes": [
      "GPU",
      "VRAM"
    ],
    "tip": {
      "es": "En gráficas de 8 GB usa 1920x1080. El plano de interfaz (UI) siempre se dibuja a 3840x2160 salvo en 4K.",
      "en": "On 8 GB GPUs stay at 1920x1080. The engine keeps a separate 3840x2160 UI plane below 4K."
    },
    "whenReason": {
      "es": "El juego crea su ventana y back buffers una sola vez al arrancar.",
      "en": "Window and back buffers are created once at startup."
    },
    "env": "LARP_RESOLUTION"
  },
  {
    "key": "display_mode",
    "section": "picture",
    "category": "display",
    "label": {
      "es": "Modo de ventana",
      "en": "Window mode"
    },
    "about": {
      "es": "Sin bordes llena la pantalla con Direct Flip y Alt+Tab instantáneo (recomendado). Ventana permite mover el marco. Alt+Enter alterna jugando.",
      "en": "Borderless fills the monitor with Direct Flip and instant Alt+Tab. Windowed uses a standard frame. Alt+Enter toggles live."
    },
    "choices": [
      "default",
      "borderless",
      "windowed"
    ],
    "defaultVal": "borderless",
    "when": "now",
    "fpsImpact": "low",
    "vramImpact": "none",
    "cpuImpact": "none",
    "gpuImpact": "low",
    "consumes": [
      "GPU"
    ],
    "env": "LARP_DISPLAY_MODE"
  },
  {
    "key": "hdr",
    "section": "picture",
    "category": "display",
    "label": {
      "es": "HDR10 (BT.2020 PQ)",
      "en": "HDR10 (BT.2020 PQ)"
    },
    "about": {
      "es": "Salida HDR10. Requiere tener Windows HDR activado previamente en tu pantalla; de lo contrario cae a SDR.",
      "en": "HDR10 output (BT.2020 PQ). Requires Windows HDR enabled on the display; falls back to SDR otherwise."
    },
    "choices": [
      "default",
      "off",
      "on"
    ],
    "defaultVal": "off",
    "when": "start",
    "fpsImpact": "low",
    "vramImpact": "low",
    "cpuImpact": "none",
    "gpuImpact": "low",
    "consumes": [
      "GPU",
      "VRAM"
    ],
    "whenReason": {
      "es": "La capacidad HDR se consulta una sola vez al inicio.",
      "en": "HDR capability is queried once at startup."
    },
    "env": "LARP_HDR"
  },
  {
    "key": "frame_rate",
    "section": "picture",
    "category": "display",
    "label": {
      "es": "Límite de FPS base",
      "en": "Frame-rate cap"
    },
    "about": {
      "es": "Fotogramas por segundo reales que busca el motor (sin contar los generados por Frame Gen). Fija el paso mínimo del reloj del juego.",
      "en": "Target base frames per second (before Frame Gen). Sets the engine's minimum frame interval and game clock step."
    },
    "choices": [
      "default",
      "20",
      "30",
      "40",
      "60",
      "120",
      "144",
      "240"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "high",
    "vramImpact": "none",
    "cpuImpact": "high",
    "gpuImpact": "high",
    "consumes": [
      "CPU",
      "GPU"
    ],
    "tip": {
      "es": "Con Frame Gen 2x: 30→60 FPS o 40→80 FPS. Dimensity evita que variables externas pisen este valor.",
      "en": "With 2x Frame Gen: 30→60 FPS or 40→80 FPS. Dimensity prevents external env vars from overriding this value."
    },
    "env": "LARP_FRAME_RATE",
    "latencyImpact": "med"
  },
  {
    "key": "upscaler",
    "section": "picture",
    "category": "upscaling",
    "label": {
      "es": "Reescalador",
      "en": "Upscaler"
    },
    "about": {
      "es": "Off usa el reescalador temporal interno del juego (TAAU). DLSS activa NVIDIA DLSS Super Resolution (Native = DLAA).",
      "en": "Off uses the title's built-in temporal upscaler (TAAU). DLSS enables NVIDIA DLSS Super Resolution (Native = DLAA)."
    },
    "choices": [
      "default",
      "off",
      "dlss"
    ],
    "defaultVal": "off",
    "when": "start",
    "fpsImpact": "boost",
    "vramImpact": "low",
    "cpuImpact": "none",
    "gpuImpact": "boost",
    "consumes": [
      "GPU",
      "VRAM"
    ],
    "whenReason": {
      "es": "DLSS se inicializa una sola vez al arrancar el juego.",
      "en": "DLSS is created once at startup."
    },
    "env": "LARP_UPSCALER"
  },
  {
    "key": "upscaler_mode",
    "section": "picture",
    "category": "upscaling",
    "label": {
      "es": "Modo de DLSS",
      "en": "Upscaler mode"
    },
    "about": {
      "es": "Resolución interna de DLSS: Native (DLAA 100%), Ultra Quality (77%), Quality (67%), Balanced (58%), Performance (50%), Ultra Performance (33%).",
      "en": "Internal DLSS render scale: Native (DLAA 100%), Ultra Quality (77%), Quality (67%), Balanced (58%), Performance (50%), Ultra Performance (33%)."
    },
    "choices": [
      "default",
      "native",
      "ultra quality",
      "quality",
      "balanced",
      "performance",
      "ultra performance"
    ],
    "defaultVal": "quality",
    "when": "reset",
    "fpsImpact": "boost",
    "vramImpact": "med",
    "cpuImpact": "none",
    "gpuImpact": "boost",
    "consumes": [
      "GPU",
      "VRAM"
    ],
    "tip": {
      "es": "A 1080p, Quality (720p interna) ofrece el mejor equilibrio nitidez/rendimiento.",
      "en": "At 1080p, Quality (720p internal) is the sharpest sweet spot."
    },
    "env": "LARP_UPSCALER_SCALE"
  },
  {
    "key": "dlss_preset",
    "section": "picture",
    "category": "upscaling",
    "label": {
      "es": "Preajuste de modelo DLSS",
      "en": "DLSS preset"
    },
    "about": {
      "es": "Perfil del modelo neuronal DLSS de la A a la O. E es el valor por defecto; J y K suelen corresponder a modelos Transformer recientes si la DLL los incluye.",
      "en": "NVIDIA DLSS model preset from A to O. E is default; J/K typically select newer Transformer models when supported by the DLL."
    },
    "choices": [
      "default",
      "A",
      "B",
      "C",
      "D",
      "E",
      "F",
      "G",
      "H",
      "I",
      "J",
      "K",
      "L",
      "M",
      "N",
      "O"
    ],
    "defaultVal": "E",
    "when": "now",
    "fpsImpact": "low",
    "vramImpact": "none",
    "cpuImpact": "none",
    "gpuImpact": "low",
    "consumes": [
      "GPU"
    ],
    "env": "LARP_DLSS_PRESET"
  },
  {
    "key": "upscaler_sharpening",
    "section": "picture",
    "category": "upscaling",
    "label": {
      "es": "Nitidez del reescalado",
      "en": "Upscaler sharpening"
    },
    "about": {
      "es": "Fuerza del filtro de nitidez (off a 1.0) sobre la imagen reescalada.",
      "en": "Sharpening strength (off to 1.0) applied to the upscaled image."
    },
    "choices": [
      "default",
      "off",
      "0.1",
      "0.2",
      "0.3",
      "0.4",
      "0.5",
      "0.6",
      "0.7",
      "0.8",
      "0.9",
      "1"
    ],
    "defaultVal": "0.2",
    "when": "now",
    "fpsImpact": "none",
    "vramImpact": "none",
    "cpuImpact": "none",
    "gpuImpact": "low",
    "consumes": [
      "GPU"
    ],
    "tip": {
      "es": "En hustler-pc/settings/mod.rs aparece en la lista idle(): se guarda en settings.ini pero esta build d137 aún no lo aplica.",
      "en": "Listed in idle() in hustler-pc/settings/mod.rs: saved to settings.ini but not hooked up yet in d137."
    },
    "env": "LARP_SHARPENING",
    "idleInD137": true
  },
  {
    "key": "upscaler_sharpener",
    "section": "picture",
    "category": "upscaling",
    "label": {
      "es": "Filtro de nitidez DLSS",
      "en": "DLSS sharpener"
    },
    "about": {
      "es": "Elige entre AMD RCAS (anti-ringing) o AMD CAS (contraste adaptativo).",
      "en": "Chooses between AMD RCAS (anti-ringing) or AMD CAS (contrast-adaptive)."
    },
    "choices": [
      "default",
      "rcas",
      "cas"
    ],
    "defaultVal": "rcas",
    "when": "now",
    "fpsImpact": "none",
    "vramImpact": "none",
    "cpuImpact": "none",
    "gpuImpact": "none",
    "consumes": [
      "GPU"
    ],
    "env": "LARP_SHARPENER",
    "idleInD137": true
  },
  {
    "key": "ray_reconstruction",
    "section": "picture",
    "category": "upscaling",
    "label": {
      "es": "Ray Reconstruction (DLSS RR)",
      "en": "Ray Reconstruction (DLSS RR)"
    },
    "about": {
      "es": "Usa DLSS para limpiar el ruido de reflejos y sombras con trazado de rayos. Requiere nvngx_dlssd.dll.",
      "en": "Uses DLSS to denoise ray-traced reflections and shadows. Requires nvngx_dlssd.dll."
    },
    "choices": [
      "default",
      "off",
      "on"
    ],
    "defaultVal": "off",
    "when": "now",
    "fpsImpact": "med",
    "vramImpact": "med",
    "cpuImpact": "none",
    "gpuImpact": "med",
    "consumes": [
      "GPU",
      "VRAM"
    ],
    "env": "LARP_RR",
    "idleInD137": true
  },
  {
    "key": "neural_rendering",
    "section": "picture",
    "category": "upscaling",
    "label": {
      "es": "Renderizado neuronal (DLSS 5)",
      "en": "Neural Rendering (DLSS 5)"
    },
    "about": {
      "es": "Renderizado neuronal experimental sobre la imagen final. Desactivado por defecto.",
      "en": "Experimental DLSS 5 neural rendering pass on the finished picture. Off by default."
    },
    "choices": [
      "default",
      "off",
      "on"
    ],
    "defaultVal": "off",
    "when": "now",
    "fpsImpact": "high",
    "vramImpact": "high",
    "cpuImpact": "none",
    "gpuImpact": "high",
    "consumes": [
      "GPU",
      "VRAM"
    ],
    "idleInD137": true
  },
  {
    "key": "neural_rendering_scale",
    "section": "picture",
    "category": "upscaling",
    "label": {
      "es": "Resolución renderizado neuronal",
      "en": "Neural Rendering scale"
    },
    "about": {
      "es": "Escala a la que trabaja el modelo neuronal sin cambiar la resolución de salida.",
      "en": "Model resolution factor while keeping display output unchanged."
    },
    "choices": [
      "default",
      "100%",
      "75%",
      "50%"
    ],
    "defaultVal": "100%",
    "when": "now",
    "fpsImpact": "med",
    "vramImpact": "med",
    "cpuImpact": "none",
    "gpuImpact": "med",
    "consumes": [
      "GPU",
      "VRAM"
    ],
    "idleInD137": true
  },
  {
    "key": "frame_generation",
    "section": "picture",
    "category": "framegen",
    "label": {
      "es": "Generación de fotogramas",
      "en": "Frame generation"
    },
    "about": {
      "es": "Inserta fotogramas generados por IA: 2x (1 extra), 3x (2 extra) o 4x (3 extra). Requiere DLSS y Reflex activos. RTX 30 necesita winmm.dll.",
      "en": "Generates intermediate frames via Streamline: 2x, 3x, or 4x. Requires DLSS and Reflex on. RTX 30 needs MFG Unlocker winmm.dll."
    },
    "choices": [
      "default",
      "off",
      "2x",
      "3x",
      "4x"
    ],
    "defaultVal": "off",
    "when": "now",
    "fpsImpact": "boost",
    "vramImpact": "med",
    "cpuImpact": "low",
    "gpuImpact": "med",
    "consumes": [
      "GPU",
      "VRAM"
    ],
    "tip": {
      "es": "En 8 GB VRAM usa 2x (~450 MB extra). Evita 3x/4x si tus FPS base son inferiores a 40.",
      "en": "On 8 GB VRAM stick to 2x (~450 MB extra). Avoid 3x/4x below ~40 base FPS."
    },
    "env": "LARP_FRAME_GENERATION",
    "latencyImpact": "med"
  },
  {
    "key": "frame_generator",
    "section": "picture",
    "category": "framegen",
    "label": {
      "es": "Motor de FrameGen",
      "en": "Frame generator backend"
    },
    "about": {
      "es": "DLSS: ruta Streamline estándar de Hustler. Skodar: swap chain proxy de Streamline con mejor ritmo de fotogramas en muchos equipos.",
      "en": "DLSS: Hustler's standard Streamline path. Skodar: Streamline's own proxy swap chain for smoother pacing."
    },
    "choices": [
      "default",
      "dlss",
      "skodar"
    ],
    "defaultVal": "dlss",
    "when": "start",
    "fpsImpact": "boost",
    "vramImpact": "low",
    "cpuImpact": "low",
    "gpuImpact": "low",
    "consumes": [
      "GPU",
      "VRAM"
    ],
    "whenReason": {
      "es": "Streamline selecciona el backend al iniciarse.",
      "en": "Streamline selects the frame generation backend at startup."
    },
    "env": "LARP_FRAME_GENERATOR"
  },
  {
    "key": "reflex",
    "section": "picture",
    "category": "framegen",
    "label": {
      "es": "NVIDIA Reflex",
      "en": "NVIDIA Reflex"
    },
    "about": {
      "es": "Reduce la latencia de entrada sincronizando CPU y GPU. Boost mantiene la gráfica en frecuencias altas. Obligatorio con Frame Gen.",
      "en": "Lowers input latency via Streamline. Boost keeps GPU clocks high. Required while Frame Gen is active."
    },
    "choices": [
      "default",
      "off",
      "on",
      "boost"
    ],
    "defaultVal": "off",
    "when": "now",
    "fpsImpact": "none",
    "vramImpact": "none",
    "cpuImpact": "low",
    "gpuImpact": "low",
    "consumes": [
      "CPU",
      "GPU"
    ],
    "env": "LARP_REFLEX",
    "latencyImpact": "boost"
  },
  {
    "key": "frame_warp",
    "section": "picture",
    "category": "framegen",
    "label": {
      "es": "Reflex 2 Frame Warp",
      "en": "Reflex 2 Frame Warp"
    },
    "about": {
      "es": "Experimental (requiere nvngx_latewarp.dll). Reproyecta el último fotograma 3D según el movimiento de cámara.",
      "en": "Experimental (requires nvngx_latewarp.dll). Warps HUDless 3D frame to latest camera aim."
    },
    "choices": [
      "default",
      "off",
      "on"
    ],
    "defaultVal": "off",
    "when": "now",
    "fpsImpact": "low",
    "vramImpact": "low",
    "cpuImpact": "none",
    "gpuImpact": "low",
    "consumes": [
      "GPU"
    ],
    "idleInD137": true
  },
  {
    "key": "texture_detail",
    "section": "picture",
    "category": "world",
    "label": {
      "es": "Detalle de texturas (mip drop)",
      "en": "Texture detail (mip drop)"
    },
    "about": {
      "es": "Baja 1 o 2 niveles de resolución a todas las texturas en streaming. Cada nivel reduce ~75% la memoria de las texturas más cercanas.",
      "en": "Drops streamed textures 1 or 2 mip levels coarser. Each step cuts ~75% of nearest-texture VRAM usage."
    },
    "choices": [
      "default",
      "full",
      "1 level down",
      "2 levels down"
    ],
    "defaultVal": "full",
    "when": "now",
    "fpsImpact": "low",
    "vramImpact": "high",
    "cpuImpact": "none",
    "gpuImpact": "low",
    "consumes": [
      "VRAM"
    ],
    "tip": {
      "es": "Si en tu 8 GB notas tirones al conducir rápido o texturas borrosas por desbordamiento, prueba '1 level down'.",
      "en": "If 8 GB VRAM overflows while driving fast, switching to '1 level down' frees ~1.1 GB immediately."
    },
    "env": "LARP_TEXTURE_DETAIL"
  },
  {
    "key": "draw_scale",
    "section": "picture",
    "category": "world",
    "label": {
      "es": "Escala de distancia de dibujado",
      "en": "Draw distance scale"
    },
    "about": {
      "es": "Escala dinámicamente lod_scale, grass_lod y small_cull_threshold (si no están fijados aparte). Reduce mucho las draw calls de CPU.",
      "en": "Dynamically scales lod_scale, grass_lod, and inverse small_cull_threshold to cut CPU draw calls live."
    },
    "choices": [
      "default",
      "20%",
      "30%",
      "40%",
      "50%",
      "60%",
      "70%",
      "80%",
      "90%",
      "100%",
      "125%",
      "150%"
    ],
    "defaultVal": "100%",
    "when": "now",
    "fpsImpact": "high",
    "vramImpact": "med",
    "cpuImpact": "high",
    "gpuImpact": "med",
    "consumes": [
      "CPU",
      "GPU",
      "VRAM"
    ],
    "tip": {
      "es": "60%–80% da un salto enorme en estabilidad de CPU (1% lows) con mínima pérdida visual.",
      "en": "60%–80% gives a strong CPU 1% low boost with minimal visual loss."
    },
    "env": "LARP_DRAW_SCALE"
  },
  {
    "key": "crowd_density",
    "section": "picture",
    "category": "world",
    "label": {
      "es": "Densidad de peatones",
      "en": "Crowd density"
    },
    "about": {
      "es": "Multiplicador en vivo de generación de peatones y escenarios (0% a 150%). Impacta directamente en la IA del CPU.",
      "en": "Live ambient pedestrian spawn multiplier (0% to 150%). Directly affects CPU AI load."
    },
    "choices": [
      "default",
      "0%",
      "10%",
      "25%",
      "40%",
      "50%",
      "65%",
      "75%",
      "85%",
      "100%",
      "125%",
      "150%"
    ],
    "defaultVal": "100%",
    "when": "now",
    "fpsImpact": "high",
    "vramImpact": "low",
    "cpuImpact": "high",
    "gpuImpact": "low",
    "consumes": [
      "CPU",
      "RAM"
    ],
    "env": "LARP_CROWD_DENSITY"
  },
  {
    "key": "traffic_density",
    "section": "picture",
    "category": "world",
    "label": {
      "es": "Densidad de tráfico",
      "en": "Traffic density"
    },
    "about": {
      "es": "Multiplicador en vivo de vehículos en carretera y estacionados (0% a 150%). Reduce simulación y draw calls en CPU.",
      "en": "Live road and parked vehicle multiplier (0% to 150%). Cuts CPU simulation and draw calls."
    },
    "choices": [
      "default",
      "0%",
      "10%",
      "25%",
      "40%",
      "50%",
      "65%",
      "75%",
      "85%",
      "100%",
      "125%",
      "150%"
    ],
    "defaultVal": "100%",
    "when": "now",
    "fpsImpact": "high",
    "vramImpact": "low",
    "cpuImpact": "high",
    "gpuImpact": "low",
    "consumes": [
      "CPU",
      "RAM"
    ],
    "env": "LARP_TRAFFIC_DENSITY"
  },
  {
    "key": "depth_of_field",
    "section": "picture",
    "category": "postfx",
    "label": {
      "es": "Profundidad de campo (DoF)",
      "en": "Depth of field"
    },
    "about": {
      "es": "Desactivado elimina el desenfoque cinematográfico de fondo; todo se mantiene nítido. Se omite en el origen.",
      "en": "Off removes background blur completely; skipped at the source in the engine."
    },
    "choices": [
      "default",
      "off",
      "on"
    ],
    "defaultVal": "on",
    "when": "now",
    "fpsImpact": "low",
    "vramImpact": "none",
    "cpuImpact": "none",
    "gpuImpact": "low",
    "consumes": [
      "GPU"
    ],
    "env": "LARP_DEPTH_OF_FIELD"
  },
  {
    "key": "vignette",
    "section": "picture",
    "category": "postfx",
    "label": {
      "es": "Viñeta",
      "en": "Vignette"
    },
    "about": {
      "es": "Desactivado quita el oscurecimiento de las esquinas de la pantalla.",
      "en": "Off removes darkening around screen corners."
    },
    "choices": [
      "default",
      "off",
      "on"
    ],
    "defaultVal": "on",
    "when": "now",
    "fpsImpact": "none",
    "vramImpact": "none",
    "cpuImpact": "none",
    "gpuImpact": "none",
    "consumes": [
      "GPU"
    ],
    "env": "LARP_VIGNETTE"
  },
  {
    "key": "aim_vignette",
    "section": "picture",
    "category": "postfx",
    "label": {
      "es": "Viñeta al apuntar / velocidad",
      "en": "Aim & speed vignette"
    },
    "about": {
      "es": "Experimental (build 1.0.2.1). Quita la viñeta oscura al apuntar o ir rápido.",
      "en": "Experimental (build 1.0.2.1). Disables dark vignette while aiming or moving fast."
    },
    "choices": [
      "default",
      "off",
      "on"
    ],
    "defaultVal": "on",
    "when": "start",
    "fpsImpact": "none",
    "vramImpact": "none",
    "cpuImpact": "none",
    "gpuImpact": "none",
    "consumes": [
      "GPU"
    ],
    "whenReason": {
      "es": "Se parcha el código del juego una vez antes de arrancar.",
      "en": "Patched once in title code before launch."
    },
    "env": "LARP_AIM_VIGNETTE"
  },
  {
    "key": "dark_edges",
    "section": "picture",
    "category": "postfx",
    "label": {
      "es": "Bordes oscuros de pantalla",
      "en": "Dark screen edges"
    },
    "about": {
      "es": "Quita el degradado oscuro superior, inferior y lateral.",
      "en": "Removes top, bottom, and side darkening gradient."
    },
    "choices": [
      "default",
      "off",
      "on"
    ],
    "defaultVal": "on",
    "when": "now",
    "fpsImpact": "none",
    "vramImpact": "none",
    "cpuImpact": "none",
    "gpuImpact": "none",
    "consumes": [
      "GPU"
    ],
    "env": "LARP_DARK_EDGES"
  },
  {
    "key": "heat_haze",
    "section": "picture",
    "category": "postfx",
    "label": {
      "es": "Distorsión por calor",
      "en": "Heat haze"
    },
    "about": {
      "es": "Quita la onda de calor sobre el asfalto caliente.",
      "en": "Disables heat shimmer distortion over hot ground."
    },
    "choices": [
      "default",
      "off",
      "on"
    ],
    "defaultVal": "on",
    "when": "now",
    "fpsImpact": "low",
    "vramImpact": "none",
    "cpuImpact": "none",
    "gpuImpact": "low",
    "consumes": [
      "GPU"
    ],
    "env": "LARP_HEAT_HAZE"
  },
  {
    "key": "taa",
    "section": "picture",
    "category": "postfx",
    "label": {
      "es": "Antialiasing temporal (TAA)",
      "en": "Temporal anti-aliasing (TAA)"
    },
    "about": {
      "es": "TAA propio del juego (0 = apagado, 1 = defecto, 2 = alto). Con DLSS activo conviene dejarlo en 0 o default.",
      "en": "Title's built-in TAA (0 = off, 1 = default, 2 = high). With DLSS active, 0 or default is preferred."
    },
    "choices": [
      "default",
      "0",
      "1",
      "2"
    ],
    "defaultVal": "default",
    "when": "reset",
    "fpsImpact": "low",
    "vramImpact": "low",
    "cpuImpact": "none",
    "gpuImpact": "low",
    "consumes": [
      "GPU"
    ]
  },
  {
    "key": "scaling_mode",
    "section": "picture",
    "category": "upscaling",
    "label": {
      "es": "Escala de render (del título)",
      "en": "Render scale (title's)"
    },
    "about": {
      "es": "Escala interna nativa del motor. Ignorado cuando DLSS está activo.",
      "en": "Title's own internal render ratio. Ignored when DLSS is active."
    },
    "choices": [
      "default",
      "1/1",
      "1/2",
      "2/3",
      "3/4",
      "4/5",
      "5/6",
      "7/8",
      "9/10",
      "11/12",
      "14/15",
      "29/30"
    ],
    "defaultVal": "default",
    "when": "reset",
    "fpsImpact": "high",
    "vramImpact": "med",
    "cpuImpact": "none",
    "gpuImpact": "high",
    "consumes": [
      "GPU",
      "VRAM"
    ],
    "idleInD137": true
  },
  {
    "key": "motion_blur",
    "section": "picture",
    "category": "postfx",
    "label": {
      "es": "Desenfoque de movimiento",
      "en": "Motion blur"
    },
    "about": {
      "es": "Activa o desactiva el desenfoque de movimiento del motor.",
      "en": "Toggles the engine's motion blur."
    },
    "choices": [
      "default",
      "off",
      "on"
    ],
    "defaultVal": "default",
    "when": "reset",
    "fpsImpact": "low",
    "vramImpact": "none",
    "cpuImpact": "none",
    "gpuImpact": "low",
    "consumes": [
      "GPU"
    ]
  },
  {
    "key": "motion_blur_limit",
    "section": "picture",
    "category": "postfx",
    "label": {
      "es": "Límite de motion blur",
      "en": "Motion blur limit"
    },
    "about": {
      "es": "Longitud máxima del desenfoque en píxeles (defecto del juego: 16).",
      "en": "Maximum blur length (title default: 16)."
    },
    "choices": [
      "default",
      "4",
      "8",
      "12",
      "16",
      "24",
      "32"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "none",
    "vramImpact": "none",
    "cpuImpact": "none",
    "gpuImpact": "none",
    "consumes": [
      "GPU"
    ]
  },
  {
    "key": "motion_blur_scale",
    "section": "picture",
    "category": "postfx",
    "label": {
      "es": "Intensidad de motion blur",
      "en": "Motion blur scale"
    },
    "about": {
      "es": "Multiplicador de fuerza del desenfoque (defecto: 1).",
      "en": "Strength multiplier on motion blur length (default: 1)."
    },
    "choices": [
      "default",
      "0.25",
      "0.5",
      "0.75",
      "1",
      "1.5",
      "2"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "none",
    "vramImpact": "none",
    "cpuImpact": "none",
    "gpuImpact": "none",
    "consumes": [
      "GPU"
    ]
  },
  {
    "key": "gamma",
    "section": "picture",
    "category": "display",
    "label": {
      "es": "Gamma / Brillo",
      "en": "Gamma"
    },
    "about": {
      "es": "Gamma de la imagen: 2.4 en el valor por defecto 15 (fórmula: gamma × 0.0533 + 1.6). 30 equivale a ~3.20.",
      "en": "Picture gamma: 2.4 at default 15 (gamma × 0.0533 + 1.6). 30 equals ~3.20."
    },
    "choices": [
      "default",
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9",
      "10",
      "11",
      "12",
      "13",
      "14",
      "15",
      "16",
      "17",
      "18",
      "19",
      "20",
      "21",
      "22",
      "23",
      "24",
      "25",
      "26",
      "27",
      "28",
      "29",
      "30"
    ],
    "defaultVal": "15",
    "when": "now",
    "fpsImpact": "none",
    "vramImpact": "none",
    "cpuImpact": "none",
    "gpuImpact": "none",
    "consumes": [
      "GPU"
    ]
  },
  {
    "key": "sync_interval",
    "section": "picture",
    "category": "display",
    "label": {
      "es": "Intervalo de sincronización",
      "en": "Sync interval"
    },
    "about": {
      "es": "Refrescos de pantalla por fotograma (solo actúa si el límite de FPS es 0).",
      "en": "Display refreshes per frame (only applies when FPS cap is 0)."
    },
    "choices": [
      "default",
      "1",
      "2",
      "3",
      "4"
    ],
    "defaultVal": "default",
    "when": "reset",
    "fpsImpact": "none",
    "vramImpact": "none",
    "cpuImpact": "none",
    "gpuImpact": "none",
    "consumes": [
      "GPU"
    ],
    "tip": {
      "es": "En d137 está en idle(). Usa LARP_VSYNC y LARP_NO_TEARING en Sync Doctor / Motor.",
      "en": "Idle in d137. Use LARP_VSYNC and LARP_NO_TEARING in Sync Doctor / Engine."
    },
    "idleInD137": true
  },
  {
    "key": "first_person",
    "section": "picture",
    "category": "camera",
    "label": {
      "es": "Vista en primera persona",
      "en": "First-person view"
    },
    "about": {
      "es": "Inicia en cámara en primera persona a pie y conduciendo. F7 alterna dentro del juego.",
      "en": "Switches to first-person camera on foot and driving. F7 toggles live."
    },
    "choices": [
      "default",
      "off",
      "on"
    ],
    "defaultVal": "off",
    "when": "now",
    "fpsImpact": "none",
    "vramImpact": "none",
    "cpuImpact": "none",
    "gpuImpact": "none",
    "consumes": [
      "CPU"
    ],
    "env": "LARP_FIRST_PERSON"
  },
  {
    "key": "first_person_fov",
    "section": "picture",
    "category": "camera",
    "label": {
      "es": "FOV primera persona",
      "en": "First-person FOV"
    },
    "about": {
      "es": "Campo de visión horizontal base a 16:9 (70°–120°).",
      "en": "Base horizontal field of view at 16:9 (70°–120°)."
    },
    "choices": [
      "default",
      "70",
      "71",
      "72",
      "73",
      "74",
      "75",
      "76",
      "77",
      "78",
      "79",
      "80",
      "81",
      "82",
      "83",
      "84",
      "85",
      "86",
      "87",
      "88",
      "89",
      "90",
      "91",
      "92",
      "93",
      "94",
      "95",
      "96",
      "97",
      "98",
      "99",
      "100",
      "101",
      "102",
      "103",
      "104",
      "105",
      "106",
      "107",
      "108",
      "109",
      "110",
      "111",
      "112",
      "113",
      "114",
      "115",
      "116",
      "117",
      "118",
      "119",
      "120"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "low",
    "vramImpact": "none",
    "cpuImpact": "none",
    "gpuImpact": "low",
    "consumes": [
      "GPU"
    ]
  },
  {
    "key": "panel_scale",
    "section": "picture",
    "category": "overlay",
    "label": {
      "es": "Escala del panel F9",
      "en": "F9 overlay scale"
    },
    "about": {
      "es": "Tamaño del panel de rendimiento integrado (tecla F9).",
      "en": "Scale of the built-in F9 performance overlay."
    },
    "choices": [
      "default",
      "50%",
      "75%",
      "100%",
      "125%",
      "150%",
      "200%",
      "250%"
    ],
    "defaultVal": "100%",
    "when": "now",
    "fpsImpact": "none",
    "vramImpact": "none",
    "cpuImpact": "none",
    "gpuImpact": "none",
    "consumes": [
      "CPU"
    ],
    "env": "LARP_PANEL_SCALE"
  },
  {
    "key": "panel_side",
    "section": "picture",
    "category": "overlay",
    "label": {
      "es": "Esquina del panel F9",
      "en": "F9 overlay corner"
    },
    "about": {
      "es": "Esquina superior donde se dibuja el panel F9 (izquierda o derecha).",
      "en": "Top corner for the F9 performance overlay."
    },
    "choices": [
      "default",
      "left",
      "right"
    ],
    "defaultVal": "right",
    "when": "now",
    "fpsImpact": "none",
    "vramImpact": "none",
    "cpuImpact": "none",
    "gpuImpact": "none",
    "consumes": [
      "CPU"
    ],
    "env": "LARP_HUD_SIDE"
  },
  {
    "key": "desired_fps",
    "section": "untested",
    "category": "engine",
    "label": {
      "es": "FPS deseados",
      "en": "Desired frame rate"
    },
    "about": {
      "es": "Sin lector encontrado en el motor.",
      "en": "No reader found in engine."
    },
    "choices": [
      "default",
      "30",
      "40",
      "60"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "none",
    "vramImpact": "none",
    "cpuImpact": "none",
    "gpuImpact": "none",
    "consumes": [
      "CPU"
    ],
    "offset": "0x49c",
    "noReader": true,
    "crashWarn": false
  },
  {
    "key": "directional_shadow_quality",
    "section": "untested",
    "category": "shadows",
    "label": {
      "es": "Calidad sombras solares",
      "en": "Sun shadow quality"
    },
    "about": {
      "es": "Resolución y filtrado de sombras del sol.",
      "en": "Sun shadow resolution and filtering."
    },
    "choices": [
      "default",
      "low",
      "medium",
      "high",
      "ultra"
    ],
    "defaultVal": "default",
    "when": "reset",
    "fpsImpact": "high",
    "vramImpact": "med",
    "cpuImpact": "low",
    "gpuImpact": "high",
    "consumes": [
      "GPU",
      "VRAM"
    ],
    "offset": "0x4a0",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "global_illumination_quality",
    "section": "untested",
    "category": "lighting",
    "label": {
      "es": "Iluminación global (GI)",
      "en": "Global illumination quality"
    },
    "about": {
      "es": "Calidad de la iluminación global (alto impacto GPU).",
      "en": "Global illumination quality (heavy GPU)."
    },
    "choices": [
      "default",
      "low",
      "medium",
      "high",
      "ultra"
    ],
    "defaultVal": "default",
    "when": "reset",
    "fpsImpact": "high",
    "vramImpact": "med",
    "cpuImpact": "low",
    "gpuImpact": "high",
    "consumes": [
      "GPU",
      "VRAM"
    ],
    "offset": "0x4a8",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "graphics_quality_preset",
    "section": "untested",
    "category": "engine",
    "label": {
      "es": "Preajuste interno",
      "en": "Graphics quality preset"
    },
    "about": {
      "es": "Número de preset interno; sin lector encontrado.",
      "en": "Internal preset number; no reader found."
    },
    "choices": [
      "default",
      "0",
      "1",
      "2",
      "3"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "none",
    "vramImpact": "none",
    "cpuImpact": "none",
    "gpuImpact": "none",
    "consumes": [
      "GPU"
    ],
    "offset": "0x4ac",
    "noReader": true,
    "crashWarn": false
  },
  {
    "key": "lighting_quality",
    "section": "untested",
    "category": "lighting",
    "label": {
      "es": "Calidad de iluminación",
      "en": "Lighting quality"
    },
    "about": {
      "es": "Calidad general de luces dinámicas y directas.",
      "en": "Overall lighting quality."
    },
    "choices": [
      "default",
      "low",
      "medium",
      "high",
      "ultra"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "med",
    "vramImpact": "low",
    "cpuImpact": "low",
    "gpuImpact": "med",
    "consumes": [
      "GPU"
    ],
    "offset": "0x4b4",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "local_shadow_quality",
    "section": "untested",
    "category": "shadows",
    "label": {
      "es": "Sombras de luces locales",
      "en": "Local shadow quality"
    },
    "about": {
      "es": "Calidad de sombras de farolas, faros e interiores.",
      "en": "Shadows from local lights."
    },
    "choices": [
      "default",
      "low",
      "medium",
      "high",
      "ultra"
    ],
    "defaultVal": "default",
    "when": "reset",
    "fpsImpact": "high",
    "vramImpact": "med",
    "cpuImpact": "low",
    "gpuImpact": "high",
    "consumes": [
      "GPU",
      "VRAM"
    ],
    "offset": "0x4b8",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "mirror_quality",
    "section": "untested",
    "category": "lighting",
    "label": {
      "es": "Calidad de espejos",
      "en": "Mirror quality"
    },
    "about": {
      "es": "Calidad de reflejos en espejos y retrovisores.",
      "en": "Mirror reflection quality."
    },
    "choices": [
      "default",
      "low",
      "medium",
      "high",
      "ultra"
    ],
    "defaultVal": "default",
    "when": "reset",
    "fpsImpact": "med",
    "vramImpact": "low",
    "cpuImpact": "low",
    "gpuImpact": "med",
    "consumes": [
      "GPU"
    ],
    "offset": "0x4bc",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "particle_quality",
    "section": "untested",
    "category": "lighting",
    "label": {
      "es": "Calidad de partículas",
      "en": "Particle quality"
    },
    "about": {
      "es": "Humo, fuego, chispas y lluvia.",
      "en": "Smoke, fire, sparks, and weather particles."
    },
    "choices": [
      "default",
      "low",
      "medium",
      "high",
      "ultra"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "med",
    "vramImpact": "low",
    "cpuImpact": "med",
    "gpuImpact": "med",
    "consumes": [
      "GPU",
      "CPU"
    ],
    "offset": "0x4c0",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "reflection_quality",
    "section": "untested",
    "category": "lighting",
    "label": {
      "es": "Calidad de reflejos",
      "en": "Reflection quality"
    },
    "about": {
      "es": "Calidad de reflejos. Cambiarlo jugando puede provocar cierre (solo al inicio).",
      "en": "Reflection quality. Crash reported when changed mid-game (restart required)."
    },
    "choices": [
      "default",
      "low",
      "medium",
      "high",
      "ultra"
    ],
    "defaultVal": "default",
    "when": "start",
    "fpsImpact": "high",
    "vramImpact": "med",
    "cpuImpact": "low",
    "gpuImpact": "high",
    "consumes": [
      "GPU",
      "VRAM"
    ],
    "offset": "0x4c4",
    "noReader": false,
    "crashWarn": true
  },
  {
    "key": "subsurface_scatter_quality",
    "section": "untested",
    "category": "lighting",
    "label": {
      "es": "Subsurface scattering",
      "en": "Subsurface scattering"
    },
    "about": {
      "es": "Dispersión subsuperficial en piel y vegetación.",
      "en": "Subsurface scattering for skin and foliage."
    },
    "choices": [
      "default",
      "low",
      "medium",
      "high",
      "ultra"
    ],
    "defaultVal": "default",
    "when": "reset",
    "fpsImpact": "low",
    "vramImpact": "none",
    "cpuImpact": "none",
    "gpuImpact": "low",
    "consumes": [
      "GPU"
    ],
    "offset": "0x4c8",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "tessellation",
    "section": "untested",
    "category": "foliage",
    "label": {
      "es": "Teselado",
      "en": "Tessellation"
    },
    "about": {
      "es": "Nivel de subdivisión geométrica.",
      "en": "Geometric tessellation level."
    },
    "choices": [
      "default",
      "low",
      "medium",
      "high",
      "ultra"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "med",
    "vramImpact": "low",
    "cpuImpact": "none",
    "gpuImpact": "med",
    "consumes": [
      "GPU"
    ],
    "offset": "0x4d0",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "texture_quality",
    "section": "untested",
    "category": "textures",
    "label": {
      "es": "Calidad de texturas (legacy)",
      "en": "Texture quality"
    },
    "about": {
      "es": "Sin lector encontrado en el motor; usa texture_detail arriba.",
      "en": "No reader found; use texture_detail above."
    },
    "choices": [
      "default",
      "low",
      "medium",
      "high",
      "ultra"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "none",
    "vramImpact": "none",
    "cpuImpact": "none",
    "gpuImpact": "none",
    "consumes": [
      "VRAM"
    ],
    "offset": "0x4d4",
    "noReader": true,
    "crashWarn": false
  },
  {
    "key": "volumetrics_quality",
    "section": "untested",
    "category": "lighting",
    "label": {
      "es": "Volumétricos (niebla/luz)",
      "en": "Volumetrics quality"
    },
    "about": {
      "es": "Niebla volumétrica y haces de luz.",
      "en": "Volumetric fog and light shafts."
    },
    "choices": [
      "default",
      "low",
      "medium",
      "high",
      "ultra"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "high",
    "vramImpact": "low",
    "cpuImpact": "none",
    "gpuImpact": "high",
    "consumes": [
      "GPU"
    ],
    "offset": "0x4d8",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "water_quality",
    "section": "untested",
    "category": "water",
    "label": {
      "es": "Calidad del agua",
      "en": "Water quality"
    },
    "about": {
      "es": "Calidad general de cuerpos de agua.",
      "en": "Overall water quality."
    },
    "choices": [
      "default",
      "low",
      "medium",
      "high",
      "ultra"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "med",
    "vramImpact": "low",
    "cpuImpact": "none",
    "gpuImpact": "med",
    "consumes": [
      "GPU"
    ],
    "offset": "0x4dc",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "async_compute_enabled",
    "section": "untested",
    "category": "engine",
    "label": {
      "es": "Cómputo asíncrono",
      "en": "Asynchronous compute"
    },
    "about": {
      "es": "Permite usar la cola de cómputo asíncrono de DX12.",
      "en": "Allows title to use async compute queue."
    },
    "choices": [
      "default",
      "off",
      "on"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "boost",
    "vramImpact": "none",
    "cpuImpact": "none",
    "gpuImpact": "low",
    "consumes": [
      "GPU"
    ],
    "offset": "0x4f0",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "alpha_transmission",
    "section": "untested",
    "category": "foliage",
    "label": {
      "es": "Luz en superficies finas",
      "en": "Light through thin surfaces"
    },
    "about": {
      "es": "Transmisión de luz en hojas y telas.",
      "en": "Light transmission through leaves and cloth."
    },
    "choices": [
      "default",
      "low",
      "medium",
      "high",
      "ultra"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "low",
    "vramImpact": "none",
    "cpuImpact": "none",
    "gpuImpact": "low",
    "consumes": [
      "GPU"
    ],
    "offset": "0x4f4",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "bvh_quality",
    "section": "untested",
    "category": "raytracing",
    "label": {
      "es": "Calidad estructuras BVH (RT)",
      "en": "Ray-tracing BVH quality"
    },
    "about": {
      "es": "Calidad de las estructuras de aceleración de trazado de rayos.",
      "en": "Ray-tracing acceleration structure quality."
    },
    "choices": [
      "default",
      "low",
      "medium",
      "high",
      "ultra"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "high",
    "vramImpact": "med",
    "cpuImpact": "med",
    "gpuImpact": "high",
    "consumes": [
      "GPU",
      "CPU",
      "VRAM"
    ],
    "offset": "0x4f8",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "damage_models_enabled",
    "section": "untested",
    "category": "engine",
    "label": {
      "es": "Modelos de daño",
      "en": "Damage models"
    },
    "about": {
      "es": "Deformación de vehículos y objetos.",
      "en": "Vehicle and object damage models."
    },
    "choices": [
      "default",
      "off",
      "on"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "low",
    "vramImpact": "low",
    "cpuImpact": "low",
    "gpuImpact": "low",
    "consumes": [
      "CPU",
      "GPU"
    ],
    "offset": "0x4fc",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "decal_quality",
    "section": "untested",
    "category": "textures",
    "label": {
      "es": "Calidad de calcomanías",
      "en": "Decal quality"
    },
    "about": {
      "es": "Marcas de disparos, neumáticos y suciedad.",
      "en": "Bullet holes, tire marks, and decals."
    },
    "choices": [
      "default",
      "low",
      "medium",
      "high",
      "ultra"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "low",
    "vramImpact": "low",
    "cpuImpact": "none",
    "gpuImpact": "low",
    "consumes": [
      "GPU",
      "VRAM"
    ],
    "offset": "0x500",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "decoration_resolution_shift",
    "section": "untested",
    "category": "textures",
    "label": {
      "es": "Reducción texturas decoración",
      "en": "Decoration texture shift"
    },
    "about": {
      "es": "Reduce resolución de decoración en potencias de 2 (0 = máxima).",
      "en": "Power-of-two shift down for decoration textures."
    },
    "choices": [
      "default",
      "0",
      "1",
      "2",
      "3"
    ],
    "defaultVal": "default",
    "when": "reset",
    "fpsImpact": "low",
    "vramImpact": "med",
    "cpuImpact": "none",
    "gpuImpact": "low",
    "consumes": [
      "VRAM"
    ],
    "offset": "0x504",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "deepsurface_quality",
    "section": "untested",
    "category": "foliage",
    "label": {
      "es": "Superficies deformables",
      "en": "Deep surface quality"
    },
    "about": {
      "es": "Deformación de barro, arena y nieve.",
      "en": "Mud, sand, and snow deformation."
    },
    "choices": [
      "default",
      "low",
      "medium",
      "high",
      "ultra"
    ],
    "defaultVal": "default",
    "when": "reset",
    "fpsImpact": "med",
    "vramImpact": "low",
    "cpuImpact": "low",
    "gpuImpact": "med",
    "consumes": [
      "GPU",
      "CPU"
    ],
    "offset": "0x508",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "directional_screen_space_shadow_quality",
    "section": "untested",
    "category": "shadows",
    "label": {
      "es": "Sombras screen-space solares",
      "en": "Sun screen-space shadows"
    },
    "about": {
      "es": "Calidad de sombras de contacto en espacio de pantalla.",
      "en": "Screen-space contact shadow quality."
    },
    "choices": [
      "default",
      "0",
      "1",
      "2",
      "3"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "low",
    "vramImpact": "none",
    "cpuImpact": "none",
    "gpuImpact": "low",
    "consumes": [
      "GPU"
    ],
    "offset": "0x50c",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "fur_display_quality",
    "section": "untested",
    "category": "foliage",
    "label": {
      "es": "Calidad de pelaje",
      "en": "Fur display quality"
    },
    "about": {
      "es": "Detalle visual del pelaje.",
      "en": "Fur visual quality."
    },
    "choices": [
      "default",
      "low",
      "medium",
      "high",
      "ultra"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "low",
    "vramImpact": "low",
    "cpuImpact": "none",
    "gpuImpact": "low",
    "consumes": [
      "GPU"
    ],
    "offset": "0x514",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "grass_lod",
    "section": "untested",
    "category": "foliage",
    "label": {
      "es": "Distancia detalle de hierba",
      "en": "Grass detail distance"
    },
    "about": {
      "es": "Escala de distancia de la hierba (sobrescribe draw_scale).",
      "en": "Grass LOD distance scale (overrides draw_scale)."
    },
    "choices": [
      "default",
      "0.25",
      "0.5",
      "0.75",
      "1",
      "1.5",
      "2",
      "4"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "med",
    "vramImpact": "low",
    "cpuImpact": "med",
    "gpuImpact": "med",
    "consumes": [
      "CPU",
      "GPU"
    ],
    "offset": "0x518",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "hair_gpu_memory_budget",
    "section": "untested",
    "category": "foliage",
    "label": {
      "es": "Presupuesto VRAM de cabello",
      "en": "Hair memory budget"
    },
    "about": {
      "es": "Memoria reservada en GPU para cabello por hebras.",
      "en": "GPU memory budget for strand hair."
    },
    "choices": [
      "default",
      "low",
      "medium",
      "high",
      "ultra"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "low",
    "vramImpact": "med",
    "cpuImpact": "none",
    "gpuImpact": "low",
    "consumes": [
      "VRAM"
    ],
    "offset": "0x51c",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "hair_simulation_quality",
    "section": "untested",
    "category": "foliage",
    "label": {
      "es": "Simulación de cabello",
      "en": "Hair simulation quality"
    },
    "about": {
      "es": "Física de movimiento de cabello.",
      "en": "Hair physics simulation quality."
    },
    "choices": [
      "default",
      "low",
      "medium",
      "high",
      "ultra"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "low",
    "vramImpact": "none",
    "cpuImpact": "low",
    "gpuImpact": "low",
    "consumes": [
      "GPU",
      "CPU"
    ],
    "offset": "0x520",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "lod_scale",
    "section": "untested",
    "category": "foliage",
    "label": {
      "es": "Distancia detalle de objetos",
      "en": "Object detail distance"
    },
    "about": {
      "es": "Escala LOD global de objetos (sobrescribe draw_scale).",
      "en": "Global object LOD distance (overrides draw_scale)."
    },
    "choices": [
      "default",
      "0.25",
      "0.5",
      "0.75",
      "1",
      "1.5",
      "2",
      "4"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "high",
    "vramImpact": "med",
    "cpuImpact": "high",
    "gpuImpact": "med",
    "consumes": [
      "CPU",
      "GPU",
      "VRAM"
    ],
    "offset": "0x524",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "tex_lod_scale_global",
    "section": "untested",
    "category": "textures",
    "label": {
      "es": "LOD texturas (global)",
      "en": "Texture distance, all"
    },
    "about": {
      "es": "Escala de distancia de mipmap para todas las texturas.",
      "en": "Global texture mip distance scale."
    },
    "choices": [
      "default",
      "0.25",
      "0.5",
      "0.75",
      "1",
      "1.5",
      "2",
      "4"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "low",
    "vramImpact": "high",
    "cpuImpact": "none",
    "gpuImpact": "low",
    "consumes": [
      "VRAM"
    ],
    "offset": "0x528",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "tex_lod_scale_mat_high",
    "section": "untested",
    "category": "textures",
    "label": {
      "es": "LOD texturas (mat. altos)",
      "en": "Texture distance, high mat."
    },
    "about": {
      "es": "Distancia de mipmap para materiales de alto detalle.",
      "en": "High-detail material texture distance."
    },
    "choices": [
      "default",
      "0.0625",
      "0.125",
      "0.1875",
      "0.25",
      "0.375",
      "0.5",
      "1"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "none",
    "vramImpact": "med",
    "cpuImpact": "none",
    "gpuImpact": "none",
    "consumes": [
      "VRAM"
    ],
    "offset": "0x52c",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "tex_lod_scale_mat_med",
    "section": "untested",
    "category": "textures",
    "label": {
      "es": "LOD texturas (mat. medios)",
      "en": "Texture distance, medium mat."
    },
    "about": {
      "es": "Distancia de mipmap para materiales medios.",
      "en": "Medium-detail material texture distance."
    },
    "choices": [
      "default",
      "0.125",
      "0.25",
      "0.375",
      "0.5",
      "0.75",
      "1",
      "2"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "none",
    "vramImpact": "low",
    "cpuImpact": "none",
    "gpuImpact": "none",
    "consumes": [
      "VRAM"
    ],
    "offset": "0x530",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "tex_lod_scale_mat_low",
    "section": "untested",
    "category": "textures",
    "label": {
      "es": "LOD texturas (mat. bajos)",
      "en": "Texture distance, low mat."
    },
    "about": {
      "es": "Distancia de mipmap para materiales bajos.",
      "en": "Low-detail material texture distance."
    },
    "choices": [
      "default",
      "0.25",
      "0.5",
      "0.75",
      "1",
      "1.5",
      "2",
      "4"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "none",
    "vramImpact": "low",
    "cpuImpact": "none",
    "gpuImpact": "none",
    "consumes": [
      "VRAM"
    ],
    "offset": "0x534",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "tex_lod_scale_buildings",
    "section": "untested",
    "category": "textures",
    "label": {
      "es": "LOD texturas (edificios)",
      "en": "Texture distance, buildings"
    },
    "about": {
      "es": "Distancia de detalle de texturas en edificios.",
      "en": "Building texture distance scale."
    },
    "choices": [
      "default",
      "0.25",
      "0.5",
      "0.75",
      "1",
      "1.5",
      "2",
      "4"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "none",
    "vramImpact": "med",
    "cpuImpact": "none",
    "gpuImpact": "none",
    "consumes": [
      "VRAM"
    ],
    "offset": "0x538",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "tex_lod_scale_objects",
    "section": "untested",
    "category": "textures",
    "label": {
      "es": "LOD texturas (objetos)",
      "en": "Texture distance, objects"
    },
    "about": {
      "es": "Distancia de detalle de texturas en objetos.",
      "en": "Object texture distance scale."
    },
    "choices": [
      "default",
      "0.25",
      "0.5",
      "0.75",
      "1",
      "1.5",
      "2",
      "4"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "none",
    "vramImpact": "med",
    "cpuImpact": "none",
    "gpuImpact": "none",
    "consumes": [
      "VRAM"
    ],
    "offset": "0x53c",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "tex_lod_scale_hd",
    "section": "untested",
    "category": "textures",
    "label": {
      "es": "LOD texturas (modelos HD)",
      "en": "Texture distance, HD models"
    },
    "about": {
      "es": "Distancia de texturas en modelos HD.",
      "en": "HD model texture distance scale."
    },
    "choices": [
      "default",
      "0.25",
      "0.5",
      "0.75",
      "1",
      "1.5",
      "2",
      "4"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "none",
    "vramImpact": "med",
    "cpuImpact": "none",
    "gpuImpact": "none",
    "consumes": [
      "VRAM"
    ],
    "offset": "0x540",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "tex_lod_scale_orphan_hd",
    "section": "untested",
    "category": "textures",
    "label": {
      "es": "LOD texturas (HD sueltos)",
      "en": "Texture distance, lone HD"
    },
    "about": {
      "es": "Modelos HD sin padre.",
      "en": "Orphan HD model texture distance."
    },
    "choices": [
      "default",
      "0.25",
      "0.5",
      "0.75",
      "1",
      "1.5",
      "2",
      "4"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "none",
    "vramImpact": "low",
    "cpuImpact": "none",
    "gpuImpact": "none",
    "consumes": [
      "VRAM"
    ],
    "offset": "0x544",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "tex_lod_scale_lod",
    "section": "untested",
    "category": "textures",
    "label": {
      "es": "LOD texturas (distantes)",
      "en": "Texture distance, distant"
    },
    "about": {
      "es": "Modelos distantes.",
      "en": "Distant model texture distance."
    },
    "choices": [
      "default",
      "0.5",
      "1",
      "1.5",
      "2",
      "3",
      "4",
      "8"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "none",
    "vramImpact": "low",
    "cpuImpact": "none",
    "gpuImpact": "none",
    "consumes": [
      "VRAM"
    ],
    "offset": "0x548",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "tex_lod_scale_slod1",
    "section": "untested",
    "category": "textures",
    "label": {
      "es": "LOD texturas (lejos 1)",
      "en": "Texture distance, far 1"
    },
    "about": {
      "es": "Nivel SLOD 1.",
      "en": "Far models level 1."
    },
    "choices": [
      "default",
      "1",
      "2",
      "3",
      "4",
      "6",
      "8",
      "16"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "none",
    "vramImpact": "low",
    "cpuImpact": "none",
    "gpuImpact": "none",
    "consumes": [
      "VRAM"
    ],
    "offset": "0x54c",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "tex_lod_scale_slod2",
    "section": "untested",
    "category": "textures",
    "label": {
      "es": "LOD texturas (lejos 2)",
      "en": "Texture distance, far 2"
    },
    "about": {
      "es": "Nivel SLOD 2.",
      "en": "Far models level 2."
    },
    "choices": [
      "default",
      "2",
      "4",
      "6",
      "8",
      "12",
      "16",
      "32"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "none",
    "vramImpact": "low",
    "cpuImpact": "none",
    "gpuImpact": "none",
    "consumes": [
      "VRAM"
    ],
    "offset": "0x550",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "tex_lod_scale_slod3",
    "section": "untested",
    "category": "textures",
    "label": {
      "es": "LOD texturas (lejos 3)",
      "en": "Texture distance, far 3"
    },
    "about": {
      "es": "Nivel SLOD 3.",
      "en": "Far models level 3."
    },
    "choices": [
      "default",
      "4",
      "8",
      "12",
      "16",
      "24",
      "32",
      "64"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "none",
    "vramImpact": "none",
    "cpuImpact": "none",
    "gpuImpact": "none",
    "consumes": [
      "VRAM"
    ],
    "offset": "0x554",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "tex_lod_scale_slod4",
    "section": "untested",
    "category": "textures",
    "label": {
      "es": "LOD texturas (lejos 4)",
      "en": "Texture distance, far 4"
    },
    "about": {
      "es": "Nivel SLOD 4.",
      "en": "Far models level 4."
    },
    "choices": [
      "default",
      "8",
      "16",
      "24",
      "32",
      "48",
      "64",
      "128"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "none",
    "vramImpact": "none",
    "cpuImpact": "none",
    "gpuImpact": "none",
    "consumes": [
      "VRAM"
    ],
    "offset": "0x558",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "small_cull_threshold",
    "section": "untested",
    "category": "foliage",
    "label": {
      "es": "Descarte de objetos pequeños",
      "en": "Small object cull size"
    },
    "about": {
      "es": "Tamaño bajo el cual no se dibujan objetos (más alto = más FPS).",
      "en": "Size below which small objects are culled (higher = faster)."
    },
    "choices": [
      "default",
      "0",
      "0.5",
      "1",
      "2",
      "4"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "med",
    "vramImpact": "none",
    "cpuImpact": "med",
    "gpuImpact": "low",
    "consumes": [
      "CPU",
      "GPU"
    ],
    "offset": "0x55c",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "max_tex_upgrades_per_frame",
    "section": "untested",
    "category": "textures",
    "label": {
      "es": "Mejoras de textura / frame",
      "en": "Texture upgrades / frame"
    },
    "about": {
      "es": "Máximo de texturas que el streamer sube de nivel por fotograma.",
      "en": "Max streamed texture mip upgrades per frame."
    },
    "choices": [
      "default",
      "1",
      "2",
      "5",
      "10",
      "20",
      "40"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "low",
    "vramImpact": "low",
    "cpuImpact": "low",
    "gpuImpact": "low",
    "consumes": [
      "CPU",
      "VRAM",
      "SSD"
    ],
    "offset": "0x560",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "texture_streaming_quality",
    "section": "untested",
    "category": "textures",
    "label": {
      "es": "Calidad streaming texturas",
      "en": "Texture streaming quality"
    },
    "about": {
      "es": "Agresividad del sistema de streaming de texturas.",
      "en": "Texture streaming subsystem quality."
    },
    "choices": [
      "default",
      "low",
      "medium",
      "high",
      "ultra"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "low",
    "vramImpact": "med",
    "cpuImpact": "low",
    "gpuImpact": "none",
    "consumes": [
      "VRAM",
      "SSD"
    ],
    "offset": "0x564",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "lens_flares_screen_res_div_exponent",
    "section": "untested",
    "category": "lighting",
    "label": {
      "es": "Reducción destellos lente",
      "en": "Lens flare res shift"
    },
    "about": {
      "es": "Divisor potencia de 2 para destellos de lente.",
      "en": "Power-of-two resolution divider for lens flares."
    },
    "choices": [
      "default",
      "0",
      "1",
      "2",
      "3",
      "4"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "none",
    "vramImpact": "none",
    "cpuImpact": "none",
    "gpuImpact": "low",
    "consumes": [
      "GPU"
    ],
    "offset": "0x568",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "ped_max_texture_quality",
    "section": "untested",
    "category": "textures",
    "label": {
      "es": "Tope texturas peatones",
      "en": "People texture limit"
    },
    "about": {
      "es": "Calidad máxima de texturas en personajes y peatones.",
      "en": "Max texture quality for pedestrians."
    },
    "choices": [
      "default",
      "low",
      "medium",
      "high",
      "ultra"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "none",
    "vramImpact": "med",
    "cpuImpact": "none",
    "gpuImpact": "none",
    "consumes": [
      "VRAM"
    ],
    "offset": "0x57c",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "ped_prop_max_texture_quality",
    "section": "untested",
    "category": "textures",
    "label": {
      "es": "Tope texturas accesorios",
      "en": "People props texture limit"
    },
    "about": {
      "es": "Accesorios de peatones (gorras, bolsos, etc.).",
      "en": "Max texture quality for ped props."
    },
    "choices": [
      "default",
      "low",
      "medium",
      "high",
      "ultra"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "none",
    "vramImpact": "low",
    "cpuImpact": "none",
    "gpuImpact": "none",
    "consumes": [
      "VRAM"
    ],
    "offset": "0x580",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "pom_quality",
    "section": "untested",
    "category": "textures",
    "label": {
      "es": "Parallax occlusion (POM)",
      "en": "Parallax occlusion quality"
    },
    "about": {
      "es": "Relieve de superficies mediante parallax occlusion.",
      "en": "Parallax occlusion mapping quality."
    },
    "choices": [
      "default",
      "low",
      "medium",
      "high",
      "ultra"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "low",
    "vramImpact": "none",
    "cpuImpact": "none",
    "gpuImpact": "low",
    "consumes": [
      "GPU"
    ],
    "offset": "0x584",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "rt_directional_shadows",
    "section": "untested",
    "category": "raytracing",
    "label": {
      "es": "Sombras solares RT",
      "en": "Ray-traced sun shadows"
    },
    "about": {
      "es": "Sombras del sol trazadas por rayos.",
      "en": "Ray-traced sun shadows."
    },
    "choices": [
      "default",
      "low",
      "medium",
      "high",
      "ultra"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "high",
    "vramImpact": "low",
    "cpuImpact": "none",
    "gpuImpact": "high",
    "consumes": [
      "GPU"
    ],
    "offset": "0x588",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "rt_local_shadows",
    "section": "untested",
    "category": "raytracing",
    "label": {
      "es": "Sombras locales RT",
      "en": "Ray-traced local shadows"
    },
    "about": {
      "es": "Sombras de luces locales trazadas por rayos.",
      "en": "Ray-traced local light shadows."
    },
    "choices": [
      "default",
      "low",
      "medium",
      "high",
      "ultra"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "high",
    "vramImpact": "low",
    "cpuImpact": "none",
    "gpuImpact": "high",
    "consumes": [
      "GPU"
    ],
    "offset": "0x58c",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "rt_lod_light_shadows",
    "section": "untested",
    "category": "raytracing",
    "label": {
      "es": "Sombras luces distantes RT",
      "en": "Ray-traced distant lights"
    },
    "about": {
      "es": "Activa sombras RT en luces lejanas.",
      "en": "Ray-traced shadows for distant lights."
    },
    "choices": [
      "default",
      "off",
      "on"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "med",
    "vramImpact": "none",
    "cpuImpact": "none",
    "gpuImpact": "med",
    "consumes": [
      "GPU"
    ],
    "offset": "0x590",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "rt_dynamic_shadows",
    "section": "untested",
    "category": "raytracing",
    "label": {
      "es": "Sombras dinámicas RT",
      "en": "Ray-traced moving shadows"
    },
    "about": {
      "es": "Sombras RT en objetos en movimiento.",
      "en": "Ray-traced shadows for moving objects."
    },
    "choices": [
      "default",
      "off",
      "on"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "med",
    "vramImpact": "none",
    "cpuImpact": "low",
    "gpuImpact": "med",
    "consumes": [
      "GPU"
    ],
    "offset": "0x591",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "shadow_alpha_shadow_quality",
    "section": "untested",
    "category": "shadows",
    "label": {
      "es": "Sombras translúcidas",
      "en": "See-through shadow quality"
    },
    "about": {
      "es": "Sombras de superficies semitransparentes.",
      "en": "Shadows of see-through surfaces."
    },
    "choices": [
      "default",
      "low",
      "medium",
      "high",
      "ultra"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "low",
    "vramImpact": "none",
    "cpuImpact": "none",
    "gpuImpact": "low",
    "consumes": [
      "GPU"
    ],
    "offset": "0x59c",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "shadow_alpha_tinted_shadows",
    "section": "untested",
    "category": "shadows",
    "label": {
      "es": "Sombras translúcidas tintadas",
      "en": "Tinted see-through shadows"
    },
    "about": {
      "es": "Coloración de sombras al atravesar vidrio/tela.",
      "en": "Tinted shadows through translucent surfaces."
    },
    "choices": [
      "default",
      "off",
      "on"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "low",
    "vramImpact": "none",
    "cpuImpact": "none",
    "gpuImpact": "low",
    "consumes": [
      "GPU"
    ],
    "offset": "0x5a0",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "shadow_grass_shadows",
    "section": "untested",
    "category": "shadows",
    "label": {
      "es": "Sombras de hierba",
      "en": "Grass shadows"
    },
    "about": {
      "es": "Calidad de sombras proyectadas por la vegetación.",
      "en": "Grass shadow quality."
    },
    "choices": [
      "default",
      "low",
      "medium",
      "high",
      "ultra"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "med",
    "vramImpact": "low",
    "cpuImpact": "low",
    "gpuImpact": "med",
    "consumes": [
      "GPU"
    ],
    "offset": "0x5a4",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "shadow_long_shadows",
    "section": "untested",
    "category": "shadows",
    "label": {
      "es": "Sombras largas",
      "en": "Long shadows"
    },
    "about": {
      "es": "Sombras extendidas al amanecer y atardecer.",
      "en": "Long shadows at sunrise/sunset."
    },
    "choices": [
      "default",
      "off",
      "on"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "med",
    "vramImpact": "low",
    "cpuImpact": "low",
    "gpuImpact": "med",
    "consumes": [
      "GPU"
    ],
    "offset": "0x5a8",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "shadow_particle_shadows",
    "section": "untested",
    "category": "shadows",
    "label": {
      "es": "Sombras de partículas",
      "en": "Particle shadows"
    },
    "about": {
      "es": "Sombras proyectadas por humo y partículas.",
      "en": "Shadows cast by particles."
    },
    "choices": [
      "default",
      "off",
      "on"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "low",
    "vramImpact": "none",
    "cpuImpact": "none",
    "gpuImpact": "low",
    "consumes": [
      "GPU"
    ],
    "offset": "0x5a9",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "shadow_soft_shadows",
    "section": "untested",
    "category": "shadows",
    "label": {
      "es": "Sombras suaves",
      "en": "Soft shadows"
    },
    "about": {
      "es": "Suavizado de bordes de sombras.",
      "en": "Soft shadow filtering."
    },
    "choices": [
      "default",
      "low",
      "medium",
      "high",
      "ultra"
    ],
    "defaultVal": "default",
    "when": "reset",
    "fpsImpact": "med",
    "vramImpact": "low",
    "cpuImpact": "none",
    "gpuImpact": "med",
    "consumes": [
      "GPU"
    ],
    "offset": "0x5ac",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "sharpen_intensity",
    "section": "untested",
    "category": "engine",
    "label": {
      "es": "Nitidez avanzada (legacy)",
      "en": "Sharpening strength (adv.)"
    },
    "about": {
      "es": "Sin lector encontrado en el motor.",
      "en": "No reader found in engine."
    },
    "choices": [
      "default",
      "0",
      "0.25",
      "0.5",
      "0.75",
      "1",
      "1.25",
      "1.5",
      "2"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "none",
    "vramImpact": "none",
    "cpuImpact": "none",
    "gpuImpact": "none",
    "consumes": [
      "GPU"
    ],
    "offset": "0x5b4",
    "noReader": true,
    "crashWarn": false
  },
  {
    "key": "ssro_sample_count",
    "section": "untested",
    "category": "lighting",
    "label": {
      "es": "Muestras SSRO",
      "en": "Screen-space samples"
    },
    "about": {
      "es": "Muestras de reflexión y oclusión en espacio de pantalla.",
      "en": "Screen-space reflection and occlusion samples."
    },
    "choices": [
      "default",
      "1",
      "2",
      "4",
      "8"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "med",
    "vramImpact": "none",
    "cpuImpact": "none",
    "gpuImpact": "med",
    "consumes": [
      "GPU"
    ],
    "offset": "0x5b8",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "transfer_queues_enabled",
    "section": "untested",
    "category": "engine",
    "label": {
      "es": "Colas de transferencia",
      "en": "Transfer queues"
    },
    "about": {
      "es": "Permite colas dedicadas de copia DX12.",
      "en": "Allows dedicated DX12 transfer queues."
    },
    "choices": [
      "default",
      "off",
      "on"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "low",
    "vramImpact": "none",
    "cpuImpact": "low",
    "gpuImpact": "none",
    "consumes": [
      "GPU",
      "CPU"
    ],
    "offset": "0x5c4",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "tree_quality",
    "section": "untested",
    "category": "foliage",
    "label": {
      "es": "Calidad de árboles",
      "en": "Tree quality"
    },
    "about": {
      "es": "Detalle geométrico de árboles.",
      "en": "Tree geometry quality."
    },
    "choices": [
      "default",
      "low",
      "medium",
      "high",
      "ultra"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "med",
    "vramImpact": "low",
    "cpuImpact": "low",
    "gpuImpact": "med",
    "consumes": [
      "GPU",
      "CPU"
    ],
    "offset": "0x5c8",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "tree_tessellation_enabled",
    "section": "untested",
    "category": "foliage",
    "label": {
      "es": "Teselado de árboles",
      "en": "Tree tessellation"
    },
    "about": {
      "es": "Activa teselado en troncos y ramas.",
      "en": "Enables tessellation on trees."
    },
    "choices": [
      "default",
      "off",
      "on"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "low",
    "vramImpact": "none",
    "cpuImpact": "none",
    "gpuImpact": "low",
    "consumes": [
      "GPU"
    ],
    "offset": "0x5cc",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "imposter_quality",
    "section": "untested",
    "category": "foliage",
    "label": {
      "es": "Calidad de impostores",
      "en": "Imposter quality"
    },
    "about": {
      "es": "Sprites planos para objetos muy distantes.",
      "en": "Flat stand-ins for distant objects."
    },
    "choices": [
      "default",
      "low",
      "medium",
      "high",
      "ultra"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "low",
    "vramImpact": "low",
    "cpuImpact": "none",
    "gpuImpact": "low",
    "consumes": [
      "GPU",
      "VRAM"
    ],
    "offset": "0x5d0",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "vehicle_lod_bias",
    "section": "untested",
    "category": "foliage",
    "label": {
      "es": "Sesgo LOD de vehículos",
      "en": "Vehicle detail bias"
    },
    "about": {
      "es": "Sesgo de detalle de autos (-1 menos detalle / más FPS, +1 más detalle).",
      "en": "Vehicle detail bias (-1 faster, +1 sharper)."
    },
    "choices": [
      "default",
      "-1",
      "-0.5",
      "0",
      "0.5",
      "1"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "med",
    "vramImpact": "low",
    "cpuImpact": "med",
    "gpuImpact": "low",
    "consumes": [
      "CPU",
      "GPU"
    ],
    "offset": "0x5d4",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "vehicle_max_texture_quality",
    "section": "untested",
    "category": "textures",
    "label": {
      "es": "Tope texturas vehículos",
      "en": "Vehicle texture limit"
    },
    "about": {
      "es": "Calidad máxima de texturas en vehículos.",
      "en": "Max texture quality for vehicles."
    },
    "choices": [
      "default",
      "low",
      "medium",
      "high",
      "ultra"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "none",
    "vramImpact": "med",
    "cpuImpact": "none",
    "gpuImpact": "none",
    "consumes": [
      "VRAM"
    ],
    "offset": "0x5d8",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "vehicle_hd_count",
    "section": "untested",
    "category": "foliage",
    "label": {
      "es": "Vehículos HD simultáneos",
      "en": "High-detail vehicles"
    },
    "about": {
      "es": "Cantidad máxima de autos en malla HD a la vez.",
      "en": "Simultaneous high-detail vehicles."
    },
    "choices": [
      "default",
      "0",
      "1",
      "2",
      "3",
      "4",
      "6",
      "8"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "med",
    "vramImpact": "med",
    "cpuImpact": "med",
    "gpuImpact": "low",
    "consumes": [
      "CPU",
      "VRAM"
    ],
    "offset": "0x5dc",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "volumetrics_lighting_quality",
    "section": "untested",
    "category": "lighting",
    "label": {
      "es": "Iluminación volumétrica",
      "en": "Volumetric lighting quality"
    },
    "about": {
      "es": "Calidad de luz dentro de niebla y nubes.",
      "en": "Lighting quality for volumetric effects."
    },
    "choices": [
      "default",
      "low",
      "medium",
      "high",
      "ultra"
    ],
    "defaultVal": "default",
    "when": "reset",
    "fpsImpact": "high",
    "vramImpact": "low",
    "cpuImpact": "none",
    "gpuImpact": "high",
    "consumes": [
      "GPU"
    ],
    "offset": "0x5e0",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "volumetrics_raymarch_resolution_unclamped",
    "section": "untested",
    "category": "lighting",
    "label": {
      "es": "Volumétricos sin límite",
      "en": "Volumetric full resolution"
    },
    "about": {
      "es": "Ray marching volumétrico a resolución completa (muy pesado).",
      "en": "Unclamped volumetric ray marching (very heavy)."
    },
    "choices": [
      "default",
      "off",
      "on"
    ],
    "defaultVal": "default",
    "when": "reset",
    "fpsImpact": "high",
    "vramImpact": "med",
    "cpuImpact": "none",
    "gpuImpact": "high",
    "consumes": [
      "GPU",
      "VRAM"
    ],
    "offset": "0x5e8",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "water_lighting_quality",
    "section": "untested",
    "category": "water",
    "label": {
      "es": "Iluminación del agua",
      "en": "Water lighting quality"
    },
    "about": {
      "es": "Calidad de iluminación en el agua.",
      "en": "Water lighting quality."
    },
    "choices": [
      "default",
      "low",
      "medium",
      "high",
      "ultra"
    ],
    "defaultVal": "default",
    "when": "reset",
    "fpsImpact": "low",
    "vramImpact": "none",
    "cpuImpact": "none",
    "gpuImpact": "low",
    "consumes": [
      "GPU"
    ],
    "offset": "0x5ec",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "water_reflection_res_x",
    "section": "untested",
    "category": "water",
    "label": {
      "es": "Ancho reflejo agua",
      "en": "Water reflection width"
    },
    "about": {
      "es": "Ancho en píxeles de los reflejos del agua.",
      "en": "Water reflection width in pixels."
    },
    "choices": [
      "default",
      "256",
      "512",
      "1024",
      "2048"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "med",
    "vramImpact": "med",
    "cpuImpact": "none",
    "gpuImpact": "med",
    "consumes": [
      "GPU",
      "VRAM"
    ],
    "offset": "0x5f0",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "water_reflection_res_y",
    "section": "untested",
    "category": "water",
    "label": {
      "es": "Alto reflejo agua",
      "en": "Water reflection height"
    },
    "about": {
      "es": "Alto en píxeles de los reflejos del agua.",
      "en": "Water reflection height in pixels."
    },
    "choices": [
      "default",
      "128",
      "256",
      "512",
      "1024"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "med",
    "vramImpact": "med",
    "cpuImpact": "none",
    "gpuImpact": "med",
    "consumes": [
      "GPU",
      "VRAM"
    ],
    "offset": "0x5f4",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "water_reflection_ssr",
    "section": "untested",
    "category": "water",
    "label": {
      "es": "SSR en agua",
      "en": "Water SSR"
    },
    "about": {
      "es": "Reflejos en espacio de pantalla sobre el agua.",
      "en": "Screen-space reflections on water."
    },
    "choices": [
      "default",
      "off",
      "on"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "low",
    "vramImpact": "none",
    "cpuImpact": "none",
    "gpuImpact": "low",
    "consumes": [
      "GPU"
    ],
    "offset": "0x5f8",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "water_simulation_quality",
    "section": "untested",
    "category": "water",
    "label": {
      "es": "Simulación del agua",
      "en": "Water simulation quality"
    },
    "about": {
      "es": "Física general del agua.",
      "en": "Water simulation quality."
    },
    "choices": [
      "default",
      "low",
      "medium",
      "high",
      "ultra"
    ],
    "defaultVal": "default",
    "when": "reset",
    "fpsImpact": "med",
    "vramImpact": "low",
    "cpuImpact": "low",
    "gpuImpact": "med",
    "consumes": [
      "GPU",
      "CPU"
    ],
    "offset": "0x604",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "water_surface_wave_sim_quality",
    "section": "untested",
    "category": "water",
    "label": {
      "es": "Simulación de olas",
      "en": "Water wave simulation"
    },
    "about": {
      "es": "Calidad del oleaje superficial.",
      "en": "Surface wave simulation quality."
    },
    "choices": [
      "default",
      "low",
      "medium",
      "high",
      "ultra"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "low",
    "vramImpact": "none",
    "cpuImpact": "low",
    "gpuImpact": "low",
    "consumes": [
      "GPU",
      "CPU"
    ],
    "offset": "0x608",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "water_tessellation_quality",
    "section": "untested",
    "category": "water",
    "label": {
      "es": "Teselado del agua",
      "en": "Water tessellation"
    },
    "about": {
      "es": "Subdivisión geométrica de la superficie del agua.",
      "en": "Water surface tessellation."
    },
    "choices": [
      "default",
      "low",
      "medium",
      "high",
      "ultra"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "low",
    "vramImpact": "none",
    "cpuImpact": "none",
    "gpuImpact": "low",
    "consumes": [
      "GPU"
    ],
    "offset": "0x60c",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "weapon_max_texture_quality",
    "section": "untested",
    "category": "textures",
    "label": {
      "es": "Tope texturas armas",
      "en": "Weapon texture limit"
    },
    "about": {
      "es": "Calidad máxima de texturas en armas.",
      "en": "Max texture quality for weapons."
    },
    "choices": [
      "default",
      "low",
      "medium",
      "high",
      "ultra"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "none",
    "vramImpact": "low",
    "cpuImpact": "none",
    "gpuImpact": "none",
    "consumes": [
      "VRAM"
    ],
    "offset": "0x610",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "world_height_shadow_quality",
    "section": "untested",
    "category": "shadows",
    "label": {
      "es": "Sombras mapa de altura",
      "en": "Height-map shadow quality"
    },
    "about": {
      "es": "Sombras de terreno a larga distancia.",
      "en": "Distant world height-map shadows."
    },
    "choices": [
      "default",
      "0",
      "1",
      "2",
      "3"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "low",
    "vramImpact": "low",
    "cpuImpact": "none",
    "gpuImpact": "low",
    "consumes": [
      "GPU"
    ],
    "offset": "0x614",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "map_msaa",
    "section": "untested",
    "category": "engine",
    "label": {
      "es": "MSAA del mapa",
      "en": "Map multisampling"
    },
    "about": {
      "es": "Suavizado MSAA dentro de la pantalla del mapa.",
      "en": "Multisampling on the pause map."
    },
    "choices": [
      "default",
      "off",
      "on"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "none",
    "vramImpact": "low",
    "cpuImpact": "none",
    "gpuImpact": "low",
    "consumes": [
      "GPU"
    ],
    "offset": "0x618",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "vrs_enabled",
    "section": "untested",
    "category": "engine",
    "label": {
      "es": "Variable-Rate Shading (VRS)",
      "en": "Variable-rate shading"
    },
    "about": {
      "es": "Sombreado de tasa variable en hardware DX12 (RTX 20+). Puede sumar FPS.",
      "en": "DX12 hardware Variable-Rate Shading. Can improve GPU FPS."
    },
    "choices": [
      "default",
      "off",
      "on"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "boost",
    "vramImpact": "none",
    "cpuImpact": "none",
    "gpuImpact": "boost",
    "consumes": [
      "GPU"
    ],
    "offset": "0x619",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "timecycle_quality",
    "section": "untested",
    "category": "lighting",
    "label": {
      "es": "Calidad ciclo horario",
      "en": "Time-of-day quality"
    },
    "about": {
      "es": "Efectos atmosféricos de hora del día.",
      "en": "Time-of-day atmospheric effects."
    },
    "choices": [
      "default",
      "low",
      "medium",
      "high",
      "ultra"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "low",
    "vramImpact": "none",
    "cpuImpact": "none",
    "gpuImpact": "low",
    "consumes": [
      "GPU"
    ],
    "offset": "0x61c",
    "noReader": false,
    "crashWarn": false
  },
  {
    "key": "manual_mip_bias",
    "section": "untested",
    "category": "textures",
    "label": {
      "es": "Sesgo manual de mipmap",
      "en": "Texture mip bias"
    },
    "about": {
      "es": "Ajuste manual (-2 más nítido, +1 más borroso).",
      "en": "Manual mip bias (negative sharper, positive blurrier)."
    },
    "choices": [
      "default",
      "-2",
      "-1",
      "-0.5",
      "0",
      "0.5",
      "1"
    ],
    "defaultVal": "default",
    "when": "now",
    "fpsImpact": "none",
    "vramImpact": "low",
    "cpuImpact": "none",
    "gpuImpact": "none",
    "consumes": [
      "GPU",
      "VRAM"
    ],
    "offset": "0x620",
    "noReader": false,
    "crashWarn": false
  }
];
