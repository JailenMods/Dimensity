import type { EnvVarDef } from "../types";

export const ENV_SCHEMA: EnvVarDef[] = [
  {
    "key": "LARP_CONSOLE",
    "group": "core",
    "label": {
      "es": "Perfil de consola emulado",
      "en": "Console target profile"
    },
    "about": {
      "es": "Series S reduce drásticamente la VRAM (~1.7 GB menos) y el coste de shaders. Recomendado en tarjetas de 8–10 GB.",
      "en": "Series S lowers VRAM (~1.7 GB less) and shader cost. Recommended for 8–10 GB GPUs."
    },
    "control": "select",
    "defaultVal": "series-s",
    "options": [
      {
        "value": "series-s",
        "label": "Xbox Series S (8–10 GB)"
      },
      {
        "value": "series-x",
        "label": "Xbox Series X (12 GB+)"
      }
    ],
    "fpsImpact": "high",
    "consumes": [
      "GPU",
      "VRAM"
    ]
  },
  {
    "key": "LARP_GAME_LANGUAGE",
    "group": "core",
    "label": {
      "es": "Idioma del juego",
      "en": "Game language"
    },
    "about": {
      "es": "Fuerza el idioma del juego en lugar del idioma de Windows (ej. es-MX, es-ES, en-US).",
      "en": "Overrides the game language instead of using Windows' locale."
    },
    "control": "select",
    "defaultVal": "auto",
    "options": [
      {
        "value": "auto",
        "label": "Auto (Windows)"
      },
      {
        "value": "es-MX",
        "label": "Español (Latam / MX)"
      },
      {
        "value": "es-ES",
        "label": "Español (España)"
      },
      {
        "value": "en-US",
        "label": "English (US)"
      },
      {
        "value": "pt-BR",
        "label": "Português (BR)"
      },
      {
        "value": "fr-FR",
        "label": "Français"
      },
      {
        "value": "de-DE",
        "label": "Deutsch"
      },
      {
        "value": "it-IT",
        "label": "Italiano"
      },
      {
        "value": "ja-JP",
        "label": "日本語"
      }
    ],
    "fpsImpact": "none",
    "consumes": [
      "SSD"
    ]
  },
  {
    "key": "LARP_PERF_OVERLAY",
    "group": "core",
    "label": {
      "es": "Panel F9 al iniciar",
      "en": "F9 overlay at start"
    },
    "about": {
      "es": "Muestra las métricas integradas (FPS, frametime, VRAM) automáticamente al abrir el juego.",
      "en": "Shows the built-in F9 overlay automatically on launch."
    },
    "control": "select",
    "defaultVal": "off",
    "options": [
      {
        "value": "off",
        "label": "Off"
      },
      {
        "value": "simple",
        "label": "Simple"
      },
      {
        "value": "full",
        "label": "Full"
      }
    ],
    "fpsImpact": "none",
    "consumes": [
      "CPU"
    ]
  },
  {
    "key": "LARP_NO_TEARING",
    "group": "sync",
    "label": {
      "es": "Bloquear tearing (Direct Flip)",
      "en": "Block tearing (No tearing)"
    },
    "about": {
      "es": "Desactiva DXGI_PRESENT_ALLOW_TEARING. Elimina cortes horizontales en modo sin bordes (ideal para TV LG 120 Hz y G-SYNC).",
      "en": "Disables ALLOW_TEARING. Eliminates horizontal splits in borderless mode (ideal for 120 Hz TVs & G-SYNC)."
    },
    "control": "toggle",
    "defaultVal": "1",
    "fpsImpact": "none",
    "consumes": [
      "GPU"
    ]
  },
  {
    "key": "LARP_VSYNC",
    "group": "sync",
    "label": {
      "es": "VSync interno del motor",
      "en": "Engine VSync"
    },
    "about": {
      "es": "Hace esperar cada fotograma al refresco de pantalla. Con Frame Gen 2x es mejor dejarlo OFF aquí y activar VSync solo en la App de NVIDIA.",
      "en": "Waits for display refresh on every present. With Frame Gen 2x, keep OFF here and enable VSync in NVIDIA App instead."
    },
    "control": "toggle",
    "defaultVal": "0",
    "fpsImpact": "low",
    "consumes": [
      "GPU"
    ]
  },
  {
    "key": "LARP_HDR_PAPER_WHITE",
    "group": "sync",
    "label": {
      "es": "HDR Paper White (nits)",
      "en": "HDR Paper White (nits)"
    },
    "about": {
      "es": "Brillo de referencia para blanco/UI cuando HDR10 está activo (típico: 200–300 nits).",
      "en": "Reference white brightness for UI when HDR10 is enabled (typical: 200–300 nits)."
    },
    "control": "number",
    "min": 80,
    "max": 600,
    "step": 10,
    "defaultVal": "",
    "fpsImpact": "none",
    "consumes": [
      "GPU"
    ]
  },
  {
    "key": "LARP_PC_RENDER_PIPELINES",
    "group": "performance",
    "label": {
      "es": "Estados de pipeline en RAM",
      "en": "Resident pipeline states"
    },
    "about": {
      "es": "Cada estado ocupa ~0.3–0.5 MB de RAM (0 VRAM). Más estados evitan reconstrucciones desde disco al girar la cámara (PC_RENDER.md).",
      "en": "Each state uses ~0.3–0.5 MB system RAM (0 VRAM). Higher values avoid disk reloads while driving (PC_RENDER.md)."
    },
    "control": "select",
    "defaultVal": "auto",
    "options": [
      {
        "value": "auto",
        "label": "Auto (4k / 8k / 16k según RAM)"
      },
      {
        "value": "4096",
        "label": "4,096 (~1.6 GB RAM)"
      },
      {
        "value": "8192",
        "label": "8,192 (~3.2 GB RAM)"
      },
      {
        "value": "16384",
        "label": "16,384 (~6.5 GB RAM · 32 GB+)"
      },
      {
        "value": "24576",
        "label": "24,576 (~9.8 GB RAM · 48 GB+)"
      },
      {
        "value": "32768",
        "label": "32,768 (~13 GB RAM · 64 GB+)"
      }
    ],
    "fpsImpact": "boost",
    "ramNote": {
      "es": "Con 48 GB de RAM, 16,384 o 24,576 reduce casi a cero los tirones por caché de pipelines.",
      "en": "On 48 GB RAM, 16,384 or 24,576 cuts pipeline eviction stutters."
    },
    "consumes": [
      "RAM",
      "SSD"
    ]
  },
  {
    "key": "LARP_DSTORAGE_CACHE_GB",
    "group": "performance",
    "label": {
      "es": "Caché de texturas descomprimidas (GB)",
      "en": "DirectStorage unpacked cache (GB)"
    },
    "about": {
      "es": "Guarda texturas ya descomprimidas en <cache>/dstorage (0 = desactivado, defecto 20 GB). Ahorra CPU al viajar por el mapa.",
      "en": "Keeps unpacked textures in <cache>/dstorage (0 = off, default 20 GB). Saves CPU during fast travel."
    },
    "control": "number",
    "min": 0,
    "max": 60,
    "step": 1,
    "defaultVal": "15",
    "fpsImpact": "boost",
    "consumes": [
      "SSD",
      "CPU"
    ]
  },
  {
    "key": "LARP_SUBRENDER_WORKERS",
    "group": "performance",
    "label": {
      "es": "Hilos de grabación (subrender)",
      "en": "Subrender recording threads"
    },
    "about": {
      "es": "Número de hilos grabando listas de comandos (5 a 8). En Ryzen 8 núcleos, 6 u 8 suele dar más rendimiento.",
      "en": "Number of command-list recording threads (5–8)."
    },
    "control": "select",
    "defaultVal": "auto",
    "options": [
      {
        "value": "auto",
        "label": "Auto"
      },
      {
        "value": "5",
        "label": "5 (original consola)"
      },
      {
        "value": "6",
        "label": "6 hilos"
      },
      {
        "value": "7",
        "label": "7 hilos"
      },
      {
        "value": "8",
        "label": "8 hilos (máximo)"
      }
    ],
    "fpsImpact": "med",
    "consumes": [
      "CPU"
    ]
  },
  {
    "key": "LARP_STREAM_BUDGET_MB",
    "group": "performance",
    "label": {
      "es": "Límite de streaming (MB)",
      "en": "Stream budget (MB)"
    },
    "about": {
      "es": "Opcional: fija el presupuesto de streaming en MB para evitar desbordamientos en gráficas justas de VRAM.",
      "en": "Optional cap for texture streaming budget in MB."
    },
    "control": "number",
    "min": 1024,
    "max": 24576,
    "step": 256,
    "defaultVal": "",
    "fpsImpact": "low",
    "consumes": [
      "VRAM"
    ]
  },
  {
    "key": "LARP_ANISO",
    "group": "performance",
    "label": {
      "es": "Filtrado anisotrópico",
      "en": "Anisotropic filtering"
    },
    "about": {
      "es": "Nitidez de texturas vistas en ángulo (0 a 16, defecto 16). Coste casi nulo en GPUs modernas.",
      "en": "Sharpness of angled surfaces (0–16, default 16). Almost free on modern GPUs."
    },
    "control": "select",
    "defaultVal": "16",
    "options": [
      {
        "value": "0",
        "label": "0 (motor)"
      },
      {
        "value": "2",
        "label": "2x"
      },
      {
        "value": "4",
        "label": "4x"
      },
      {
        "value": "8",
        "label": "8x"
      },
      {
        "value": "16",
        "label": "16x (recomendado)"
      }
    ],
    "fpsImpact": "none",
    "consumes": [
      "GPU"
    ]
  },
  {
    "key": "LARP_ANISO_ALL",
    "group": "performance",
    "label": {
      "es": "Forzar anisotrópico en todos los samplers",
      "en": "Force aniso on all samplers"
    },
    "about": {
      "es": "Aplica anisotrópico incluso a samplers que solo mezclan dos niveles.",
      "en": "Also applies aniso to samplers that only blend two mip levels."
    },
    "control": "toggle",
    "defaultVal": "0",
    "fpsImpact": "low",
    "consumes": [
      "GPU"
    ]
  },
  {
    "key": "LARP_PC_RENDER_LEARN",
    "group": "performance",
    "label": {
      "es": "Recompilación adaptativa del driver",
      "en": "Driver background re-learning"
    },
    "about": {
      "es": "Si lo apagas (0), evita que el driver NVIDIA recompile shaders en segundo plano mientras juegas (puede reducir micro-tirones).",
      "en": "Set to 0 to tell the driver not to recompile shaders in the background during play."
    },
    "control": "toggle",
    "defaultVal": "1",
    "fpsImpact": "low",
    "consumes": [
      "CPU"
    ]
  },
  {
    "key": "LARP_PC_RENDER_PREPARE",
    "group": "performance",
    "label": {
      "es": "Verificar pipelines al iniciar",
      "en": "Check missing pipelines on start"
    },
    "about": {
      "es": "Desactívalo (0) solo si quieres entrar al instante sin esperar la comprobación previa de 2 segundos.",
      "en": "Disable (0) to skip the pre-play missing-pipeline check."
    },
    "control": "toggle",
    "defaultVal": "1",
    "fpsImpact": "none",
    "consumes": [
      "SSD",
      "CPU"
    ]
  },
  {
    "key": "LARP_PC_RENDER_WAIT",
    "group": "performance",
    "label": {
      "es": "Esperar pipeline faltante",
      "en": "Wait for missing pipeline"
    },
    "about": {
      "es": "En 1 espera hasta 5 s si falta un shader. En 0 omite ese dibujo (menos tirones, pero pueden faltar objetos).",
      "en": "1 waits up to 5 s for an uncompiled pipeline. 0 skips the draw (less hitching, possible missing objects)."
    },
    "control": "toggle",
    "defaultVal": "1",
    "fpsImpact": "low",
    "consumes": [
      "GPU"
    ]
  },
  {
    "key": "LARP_PC_RENDER_RAYS",
    "group": "performance",
    "label": {
      "es": "Estructuras Ray Tracing (BVH)",
      "en": "Ray-tracing BVH builds"
    },
    "about": {
      "es": "En 0 no construye estructuras de rayos (todas vacías). Ahorra mucha GPU/VRAM pero apaga reflejos/sombras RT.",
      "en": "0 disables all RT structure builds (empty). Huge GPU/VRAM savings, disables RT visuals."
    },
    "control": "toggle",
    "defaultVal": "1",
    "fpsImpact": "boost",
    "consumes": [
      "GPU",
      "VRAM"
    ]
  },
  {
    "key": "LARP_TITLE_DENOISERS",
    "group": "performance",
    "label": {
      "es": "Denoisers temporales (GI/reflejos)",
      "en": "Title temporal denoisers"
    },
    "about": {
      "es": "Historial temporal de reflejos y GI. En 0 los desactiva (solo para pruebas o máximo FPS con más ruido).",
      "en": "Temporal reflection/GI history. 0 disables them (testing / raw speed)."
    },
    "control": "toggle",
    "defaultVal": "1",
    "fpsImpact": "med",
    "consumes": [
      "GPU"
    ]
  },
  {
    "key": "LARP_PC_JOB_ORDER",
    "group": "performance",
    "label": {
      "es": "Ordenamiento optimizado de jobs",
      "en": "Optimized job ordering"
    },
    "about": {
      "es": "Optimización de Hustler para el orden de trabajos en CPU. Desactivar solo si notas regresiones.",
      "en": "Hustler CPU job ordering optimization. Disable only for debugging."
    },
    "control": "toggle",
    "defaultVal": "1",
    "fpsImpact": "low",
    "consumes": [
      "CPU"
    ]
  },
  {
    "key": "LARP_PATCH_CLZERO",
    "group": "performance",
    "label": {
      "es": "Parche nativo de bucles CLZERO",
      "en": "Native CLZERO loop patching"
    },
    "about": {
      "es": "En CPUs sin CLZERO (Intel) evita excepciones #UD. En AMD Ryzen (Zen) ya es nativo y se omite automáticamente.",
      "en": "Rewrites CLZERO loops on Intel CPUs. AMD Ryzen supports CLZERO natively and skips this automatically."
    },
    "control": "toggle",
    "defaultVal": "1",
    "fpsImpact": "low",
    "consumes": [
      "CPU"
    ]
  },
  {
    "key": "LARP_PARACHUTE_GUARD",
    "group": "performance",
    "label": {
      "es": "Parachute guard (estabilidad)",
      "en": "Parachute guard"
    },
    "about": {
      "es": "Activa la protección de memoria/paracaídas del cargador en caso de fallo crítico.",
      "en": "Enables loader parachute guard protection."
    },
    "control": "toggle",
    "defaultVal": "0",
    "fpsImpact": "none",
    "consumes": [
      "CPU"
    ]
  },
  {
    "key": "LARP_PC_SCALE",
    "group": "performance",
    "label": {
      "es": "Escala nativa TAAU (sin DLSS)",
      "en": "Native TAAU scale (no DLSS)"
    },
    "about": {
      "es": "Escala de render (0.2 a 1.0) cuando DLSS está apagado. Por defecto el juego usa 0.667.",
      "en": "Internal render scale (0.2–1.0) when DLSS is off. Default is 0.667."
    },
    "control": "number",
    "min": 0.2,
    "max": 1.0,
    "step": 0.05,
    "defaultVal": "",
    "fpsImpact": "high",
    "consumes": [
      "GPU",
      "VRAM"
    ]
  },
  {
    "key": "LARP_WEATHER_FIX",
    "group": "world",
    "label": {
      "es": "Weather Fix (ciclos y estaciones)",
      "en": "Weather Fix (seasons & cycles)"
    },
    "about": {
      "es": "Corrige la progresión dinámica del clima y evita que el clima quede congelado tras misiones (sov87/larp-weather-fix).",
      "en": "Fixes dynamic weather progression and prevents stuck weather locks after missions."
    },
    "control": "toggle",
    "defaultVal": "0",
    "fpsImpact": "none",
    "consumes": [
      "CPU"
    ]
  },
  {
    "key": "LARP_RAIN_FIX",
    "group": "world",
    "label": {
      "es": "Rain Fix (lluvia en modo libre)",
      "en": "Rain Fix (free-roam rain)"
    },
    "about": {
      "es": "Restaura las gotas y presets de lluvia faltantes en modo libre y tormentas secas (build 1.0.2.1).",
      "en": "Restores missing free-roam rain and dry thunderstorms (build 1.0.2.1)."
    },
    "control": "toggle",
    "defaultVal": "0",
    "fpsImpact": "low",
    "consumes": [
      "GPU"
    ]
  },
  {
    "key": "LARP_DUALSENSE",
    "group": "dualsense",
    "label": {
      "es": "Soporte nativo DualSense / DS4",
      "en": "Native DualSense / DS4"
    },
    "about": {
      "es": "Lee mandos PlayStation directamente. Si usas DSX emulando Xbox 360 y notas doble entrada, ponlo en 0.",
      "en": "Reads PlayStation controllers directly. Set to 0 if using DSX Xbox emulation to avoid double input."
    },
    "control": "select",
    "defaultVal": "auto",
    "options": [
      {
        "value": "auto",
        "label": "Auto"
      },
      {
        "value": "1",
        "label": "Forzar ON"
      },
      {
        "value": "0",
        "label": "Desactivar (usar XInput/DSX)"
      }
    ],
    "fpsImpact": "none",
    "consumes": [
      "CPU"
    ]
  },
  {
    "key": "LARP_DS_HAPTICS",
    "group": "dualsense",
    "label": {
      "es": "Vibración háptica DualSense",
      "en": "DualSense haptics"
    },
    "about": {
      "es": "Envía el submix PadHaptics directamente a los actuadores del DualSense (mejor por cable USB).",
      "en": "Routes PadHaptics submix to DualSense actuators (best over USB)."
    },
    "control": "select",
    "defaultVal": "auto",
    "options": [
      {
        "value": "auto",
        "label": "Auto"
      },
      {
        "value": "1",
        "label": "Activado"
      },
      {
        "value": "0",
        "label": "Desactivado"
      }
    ],
    "fpsImpact": "none",
    "consumes": [
      "CPU"
    ]
  },
  {
    "key": "LARP_HAPTICS_GAIN_DB",
    "group": "dualsense",
    "label": {
      "es": "Ganancia háptica (dB)",
      "en": "Haptics gain (dB)"
    },
    "about": {
      "es": "Ajusta la intensidad de la háptica de -24 a +24 dB.",
      "en": "Adjusts haptics intensity from -24 to +24 dB."
    },
    "control": "number",
    "min": -24,
    "max": 24,
    "step": 1,
    "defaultVal": "",
    "fpsImpact": "none",
    "consumes": [
      "CPU"
    ]
  },
  {
    "key": "LARP_DS_TRIGGERS",
    "group": "dualsense",
    "label": {
      "es": "Gatillos adaptativos (L2/R2)",
      "en": "Adaptive triggers (L2/R2)"
    },
    "about": {
      "es": "Controla los efectos de resistencia de L2/R2, muesca de vehículo y curva de vibración PS5.",
      "en": "Controls L2/R2 resistance, vehicle notch, and PS5 rumble curve."
    },
    "control": "select",
    "defaultVal": "1",
    "options": [
      {
        "value": "0",
        "label": "0 — Apagados"
      },
      {
        "value": "1",
        "label": "1 — Nativos del juego (defecto)"
      },
      {
        "value": "2",
        "label": "2 — Test fuerte fijo"
      },
      {
        "value": "3",
        "label": "3 — Demo (freno izq / rifle der)"
      }
    ],
    "fpsImpact": "none",
    "consumes": [
      "CPU"
    ]
  },
  {
    "key": "LARP_DS_TRIGGER_STRENGTH",
    "group": "dualsense",
    "label": {
      "es": "Fuerza de gatillos",
      "en": "Trigger strength"
    },
    "about": {
      "es": "Escala la resistencia de los gatillos adaptativos.",
      "en": "Scales adaptive trigger resistance."
    },
    "control": "select",
    "defaultVal": "auto",
    "options": [
      {
        "value": "auto",
        "label": "Auto (Strong)"
      },
      {
        "value": "off",
        "label": "Off"
      },
      {
        "value": "weak",
        "label": "Weak / Suave"
      },
      {
        "value": "medium",
        "label": "Medium / Media"
      },
      {
        "value": "strong",
        "label": "Strong / Fuerte"
      }
    ],
    "fpsImpact": "none",
    "consumes": [
      "CPU"
    ]
  },
  {
    "key": "LARP_DS_LIGHTBAR",
    "group": "dualsense",
    "label": {
      "es": "Color barra de luz (Lightbar)",
      "en": "Lightbar override color"
    },
    "about": {
      "es": "Sobrescribe el color LED del DualSense (ej. #00F0B5). Déjalo vacío para que el juego lo controle.",
      "en": "Overrides DualSense LED bar color (e.g. #00F0B5). Leave empty for live game control."
    },
    "control": "color",
    "defaultVal": "",
    "fpsImpact": "none",
    "consumes": [
      "CPU"
    ]
  },
  {
    "key": "LARP_DS_TOUCHPAD",
    "group": "dualsense",
    "label": {
      "es": "Modo del panel táctil",
      "en": "Touchpad behavior"
    },
    "about": {
      "es": "Comportamiento del touchpad capacitivo del DualSense.",
      "en": "Capacitive touchpad behavior."
    },
    "control": "text",
    "defaultVal": "",
    "fpsImpact": "none",
    "consumes": [
      "CPU"
    ]
  },
  {
    "key": "LARP_PROMPTS",
    "group": "input",
    "label": {
      "es": "Iconos de botones (Prompts)",
      "en": "Button prompts"
    },
    "about": {
      "es": "Fuerza los iconos mostrados en pantalla o deja que cambien automáticamente según el dispositivo.",
      "en": "Forces on-screen button icons or auto-switches by active device."
    },
    "control": "select",
    "defaultVal": "auto",
    "options": [
      {
        "value": "auto",
        "label": "Auto"
      },
      {
        "value": "playstation",
        "label": "PlayStation (✕ ○ □ △)"
      },
      {
        "value": "xbox",
        "label": "Xbox (A B X Y)"
      },
      {
        "value": "keys",
        "label": "Teclado y Ratón"
      }
    ],
    "fpsImpact": "none",
    "consumes": [
      "CPU"
    ]
  },
  {
    "key": "LARP_MNK",
    "group": "input",
    "label": {
      "es": "Teclado y ratón nativos",
      "en": "Native mouse & keyboard"
    },
    "about": {
      "es": "Desactívalo (0) solo si juegas exclusivamente con mando y quieres aislar el ratón.",
      "en": "Set to 0 only if playing exclusively with gamepad and isolating mouse."
    },
    "control": "select",
    "defaultVal": "auto",
    "options": [
      {
        "value": "auto",
        "label": "Auto (ON)"
      },
      {
        "value": "1",
        "label": "ON"
      },
      {
        "value": "0",
        "label": "OFF"
      }
    ],
    "fpsImpact": "none",
    "consumes": [
      "CPU"
    ]
  },
  {
    "key": "LARP_MOUSE_RAW_THREAD",
    "group": "input",
    "label": {
      "es": "Hilo dedicado raw-input del ratón",
      "en": "Dedicated mouse raw-input thread"
    },
    "about": {
      "es": "Reduce la latencia del apuntado con ratón. Apágalo (0) si notas conflictos con el foco de ventana.",
      "en": "Lowers mouse aim latency. Turn off (0) if encountering window focus issues."
    },
    "control": "toggle",
    "defaultVal": "1",
    "fpsImpact": "none",
    "consumes": [
      "CPU"
    ]
  },
  {
    "key": "LARP_D3D12_DRED",
    "group": "debug",
    "label": {
      "es": "Diagnóstico de cuelgue GPU (DRED)",
      "en": "GPU crash breadcrumbs (DRED)"
    },
    "about": {
      "es": "Registra qué comando bloqueó la GPU si ocurre device lost. 'faults' tiene coste casi nulo; '1' es lento.",
      "en": "Records which GPU command caused a device lost. 'faults' is near-free; '1' is slow."
    },
    "control": "select",
    "defaultVal": "off",
    "options": [
      {
        "value": "off",
        "label": "Off"
      },
      {
        "value": "faults",
        "label": "Faults (solo dirección, ligero)"
      },
      {
        "value": "1",
        "label": "1 (completo, lento)"
      }
    ],
    "fpsImpact": "med",
    "consumes": [
      "GPU",
      "CPU"
    ]
  },
  {
    "key": "LARP_PC_RENDER_LOOKS",
    "group": "debug",
    "label": {
      "es": "Capturar pilas en frames largos",
      "en": "Capture stacks on long frames"
    },
    "about": {
      "es": "Guarda en el log qué estaba haciendo cada hilo durante un tirón fuerte.",
      "en": "Logs thread stacks during unusually long frames."
    },
    "control": "toggle",
    "defaultVal": "0",
    "fpsImpact": "low",
    "consumes": [
      "CPU"
    ]
  },
  {
    "key": "LARP_PC_RENDER_TIMES",
    "group": "debug",
    "label": {
      "es": "Tiempos GPU por pasada",
      "en": "Per-pass GPU timestamps"
    },
    "about": {
      "es": "Mide el tiempo de cada pasada gráfica en el log (1 = por programa, 2 = detallado).",
      "en": "Logs per-pass GPU timing (1 = summary, 2 = detailed)."
    },
    "control": "select",
    "defaultVal": "0",
    "options": [
      {
        "value": "0",
        "label": "Off"
      },
      {
        "value": "1",
        "label": "1 (resumen)"
      },
      {
        "value": "2",
        "label": "2 (detallado)"
      }
    ],
    "fpsImpact": "low",
    "consumes": [
      "GPU"
    ]
  },
  {
    "key": "LARP_PC_HEAP_CHECK",
    "group": "debug",
    "label": {
      "es": "Detector de corrupción de heap",
      "en": "Heap check / watch"
    },
    "about": {
      "es": "Herramienta de depuración (1 = trampa, 2 = vigilancia). Reduce velocidad.",
      "en": "Debugging tool (1 = trap, 2 = watch). Reduces speed."
    },
    "control": "select",
    "defaultVal": "off",
    "options": [
      {
        "value": "off",
        "label": "Off"
      },
      {
        "value": "1",
        "label": "1 (trap)"
      },
      {
        "value": "2",
        "label": "2 (watch)"
      }
    ],
    "fpsImpact": "high",
    "consumes": [
      "CPU",
      "RAM"
    ]
  },
  {
    "key": "LARP_D3D12_DEBUG",
    "group": "debug",
    "label": {
      "es": "Capa de depuración D3D12",
      "en": "D3D12 debug layer"
    },
    "about": {
      "es": "MUY LENTO. Solo para desarrollo y captura de errores de DirectX.",
      "en": "VERY SLOW. Development only."
    },
    "control": "toggle",
    "defaultVal": "0",
    "fpsImpact": "high",
    "consumes": [
      "CPU",
      "GPU"
    ]
  },
  {
    "key": "LARP_LOG",
    "group": "debug",
    "label": {
      "es": "Filtro de log (tracing)",
      "en": "Log filter (LARP_LOG)"
    },
    "about": {
      "es": "Filtro estilo RUST_LOG (ej. info, larp_loader=trace,info).",
      "en": "RUST_LOG style filter (e.g. info, larp_loader=trace,info)."
    },
    "control": "text",
    "defaultVal": "",
    "fpsImpact": "none",
    "consumes": [
      "SSD"
    ]
  }
];
