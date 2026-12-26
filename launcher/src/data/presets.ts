import type { HardwareInfo, PresetDef } from "../types";

export const PRESETS: PresetDef[] = [
  {
    id: "max_fps",
    name: { es: "Máx. FPS", en: "Max FPS" },
    tagline: {
      es: "Prioriza fluidez y 1% lows en CPU/GPU de 8 GB",
      en: "Prioritizes framerate and 1% lows on 8 GB GPUs",
    },
    targetVram: "~4.7 GB",
    accent: "#00F0B5",
    ini: {
      resolution: "1920x1080",
      display_mode: "borderless",
      upscaler: "dlss",
      upscaler_mode: "balanced",
      frame_generation: "2x",
      frame_generator: "skodar",
      reflex: "on",
      frame_rate: "40",
      texture_detail: "1 level down",
      draw_scale: "50%",
      crowd_density: "25%",
      traffic_density: "25%",
      depth_of_field: "off",
      motion_blur: "off",
      heat_haze: "off",
      taa: "0",
      particle_quality: "low",
      vehicle_lod_bias: "-0.5",
      volumetrics_quality: "low",
      vrs_enabled: "on",
      async_compute_enabled: "on",
    },
    env: {
      LARP_CONSOLE: "series-s",
      LARP_NO_TEARING: "1",
      LARP_VSYNC: "0",
      LARP_ANISO: "16",
    },
  },
  {
    id: "balanced",
    name: { es: "Equilibrado", en: "Balanced" },
    tagline: {
      es: "Punto dulce 1080p DLSS Quality + Skodar 2x",
      en: "Sweet spot 1080p DLSS Quality + Skodar 2x",
    },
    targetVram: "~5.7 GB",
    accent: "#38BDF8",
    ini: {
      resolution: "1920x1080",
      display_mode: "borderless",
      upscaler: "dlss",
      upscaler_mode: "quality",
      frame_generation: "2x",
      frame_generator: "skodar",
      reflex: "on",
      frame_rate: "40",
      texture_detail: "full",
      draw_scale: "70%",
      crowd_density: "50%",
      traffic_density: "50%",
      depth_of_field: "off",
      motion_blur: "off",
      heat_haze: "off",
      taa: "0",
      particle_quality: "medium",
      vehicle_lod_bias: "0",
      volumetrics_quality: "medium",
      vrs_enabled: "on",
      async_compute_enabled: "on",
    },
    env: {
      LARP_CONSOLE: "series-s",
      LARP_NO_TEARING: "1",
      LARP_VSYNC: "0",
      LARP_ANISO: "16",
    },
  },
  {
    id: "quality",
    name: { es: "Calidad", en: "Quality" },
    tagline: {
      es: "Fidelidad Series X para 12 GB+ de VRAM",
      en: "Series X fidelity for 12 GB+ VRAM GPUs",
    },
    targetVram: "~8.4 GB",
    accent: "#8B5CF6",
    ini: {
      resolution: "2560x1440",
      display_mode: "borderless",
      upscaler: "dlss",
      upscaler_mode: "quality",
      frame_generation: "2x",
      frame_generator: "skodar",
      reflex: "on",
      frame_rate: "60",
      texture_detail: "full",
      draw_scale: "100%",
      crowd_density: "100%",
      traffic_density: "100%",
      depth_of_field: "on",
      motion_blur: "off",
      heat_haze: "on",
      taa: "0",
      particle_quality: "high",
      vehicle_lod_bias: "0",
      volumetrics_quality: "high",
      async_compute_enabled: "on",
    },
    env: {
      LARP_CONSOLE: "series-x",
      LARP_NO_TEARING: "1",
      LARP_VSYNC: "0",
      LARP_ANISO: "16",
    },
  },
  {
    id: "cinema_4k",
    name: { es: "4K Cine", en: "4K Cinema" },
    tagline: {
      es: "Máxima nitidez para 16 GB+ VRAM y HDR",
      en: "Maximum sharpness for 16 GB+ VRAM & HDR",
    },
    targetVram: "~11.2 GB",
    accent: "#FF4D6D",
    ini: {
      resolution: "3840x2160",
      display_mode: "borderless",
      upscaler: "dlss",
      upscaler_mode: "quality",
      frame_generation: "2x",
      frame_generator: "skodar",
      reflex: "on",
      frame_rate: "60",
      texture_detail: "full",
      draw_scale: "125%",
      crowd_density: "125%",
      traffic_density: "100%",
      depth_of_field: "on",
      heat_haze: "on",
      taa: "0",
      particle_quality: "ultra",
      volumetrics_quality: "ultra",
      async_compute_enabled: "on",
    },
    env: {
      LARP_CONSOLE: "series-x",
      LARP_NO_TEARING: "1",
      LARP_VSYNC: "0",
      LARP_ANISO: "16",
    },
  },
];

export interface SyncProfile {
  id: string;
  name: { es: string; en: string };
  desc: { es: string; en: string };
  env: Record<string, string>;
  ini?: Record<string, string>;
}

export const SYNC_PROFILES: SyncProfile[] = [
  {
    id: "vrr_fg",
    name: { es: "G-SYNC / VRR + Frame Gen", en: "G-SYNC / VRR + Frame Gen" },
    desc: {
      es: "Sin cortes ni tirones con FG 2x. Activa Sincronización vertical solo en la App de NVIDIA.",
      en: "Tear-free and smooth with FG 2x. Enable VSync only in NVIDIA App.",
    },
    env: { LARP_NO_TEARING: "1", LARP_VSYNC: "0" },
    ini: { reflex: "on" },
  },
  {
    id: "tv_fixed",
    name: { es: "TV fija 60/120 Hz + FG 2x", en: "Fixed 60/120 Hz TV + FG 2x" },
    desc: {
      es: "Clava 30 FPS base (60 visuales) con tearing bloqueado. Ideal si el VRR del TV produce judder.",
      en: "Locks 30 base FPS (60 output) with tearing blocked. Best if TV VRR judders.",
    },
    env: { LARP_NO_TEARING: "1", LARP_VSYNC: "0" },
    ini: { frame_rate: "30", frame_generation: "2x", reflex: "on" },
  },
  {
    id: "low_lat",
    name: { es: "Baja latencia (sin FG)", en: "Low latency (no FG)" },
    desc: {
      es: "Permite tearing para mínima latencia de entrada con Reflex Boost.",
      en: "Allows tearing for minimum input latency with Reflex Boost.",
    },
    env: { LARP_NO_TEARING: "0", LARP_VSYNC: "0" },
    ini: { frame_generation: "off", reflex: "boost" },
  },
  {
    id: "vsync_classic",
    name: { es: "VSync clásico del motor", en: "Classic engine VSync" },
    desc: {
      es: "Sincronización estricta dentro del motor (recomendado solo sin Frame Gen).",
      en: "Strict in-engine VSync (recommended only without Frame Gen).",
    },
    env: { LARP_NO_TEARING: "1", LARP_VSYNC: "1" },
  },
];

export function buildAutoTune(hw: HardwareInfo): {
  ini: Record<string, string>;
  env: Record<string, string>;
  summaryEs: string;
  summaryEn: string;
} {
  const vramGb = hw.gpuVramMb / 1024;
  const isNvidia = hw.gpuName.toLowerCase().includes("nvidia") || hw.gpuName.toLowerCase().includes("rtx");
  const pipelines = hw.ramTotalGb >= 56 ? "32768" : hw.ramTotalGb >= 40 ? "24576" : hw.ramTotalGb >= 28 ? "16384" : "8192";
  const workers = hw.cpuCoresLogical >= 12 ? "8" : hw.cpuCoresLogical >= 8 ? "6" : "5";

  if (vramGb <= 9.5) {
    return {
      ini: {
        resolution: "1920x1080",
        display_mode: "borderless",
        upscaler: isNvidia ? "dlss" : "off",
        upscaler_mode: "quality",
        frame_generation: isNvidia ? "2x" : "off",
        frame_generator: "skodar",
        reflex: isNvidia ? "on" : "off",
        frame_rate: "40",
        texture_detail: "full",
        draw_scale: "60%",
        crowd_density: "40%",
        traffic_density: "40%",
        depth_of_field: "off",
        motion_blur: "off",
        heat_haze: "off",
        taa: "0",
        particle_quality: "low",
        vehicle_lod_bias: "-0.5",
        vrs_enabled: "on",
        async_compute_enabled: "on",
      },
      env: {
        LARP_CONSOLE: "series-s",
        LARP_NO_TEARING: "1",
        LARP_VSYNC: "0",
        LARP_ANISO: "16",
        LARP_PC_RENDER_PIPELINES: pipelines,
        LARP_SUBRENDER_WORKERS: workers,
        LARP_DSTORAGE_CACHE_GB: "20",
      },
      summaryEs: `Detectados ${vramGb.toFixed(0)} GB VRAM y ${hw.ramTotalGb.toFixed(0)} GB RAM: Series S · 1080p · ${isNvidia ? "DLSS Quality + Skodar 2x" : "TAAU"} · ${pipelines} pipelines en RAM · ${workers} hilos subrender.`,
      summaryEn: `Detected ${vramGb.toFixed(0)} GB VRAM & ${hw.ramTotalGb.toFixed(0)} GB RAM: Series S · 1080p · ${isNvidia ? "DLSS Quality + Skodar 2x" : "TAAU"} · ${pipelines} resident pipelines · ${workers} subrender workers.`,
    };
  }

  return {
    ini: {
      resolution: vramGb >= 15 ? "3840x2160" : "2560x1440",
      display_mode: "borderless",
      upscaler: isNvidia ? "dlss" : "off",
      upscaler_mode: "quality",
      frame_generation: isNvidia ? "2x" : "off",
      frame_generator: "skodar",
      reflex: isNvidia ? "on" : "off",
      frame_rate: "60",
      texture_detail: "full",
      draw_scale: "100%",
      crowd_density: "85%",
      traffic_density: "85%",
      taa: "0",
      async_compute_enabled: "on",
    },
    env: {
      LARP_CONSOLE: "series-x",
      LARP_NO_TEARING: "1",
      LARP_VSYNC: "0",
      LARP_ANISO: "16",
      LARP_PC_RENDER_PIPELINES: pipelines,
      LARP_SUBRENDER_WORKERS: workers,
      LARP_DSTORAGE_CACHE_GB: "20",
    },
    summaryEs: `Detectados ${vramGb.toFixed(0)} GB VRAM y ${hw.ramTotalGb.toFixed(0)} GB RAM: Series X · ${vramGb >= 15 ? "4K" : "1440p"} · ${pipelines} pipelines en RAM · ${workers} hilos.`,
    summaryEn: `Detected ${vramGb.toFixed(0)} GB VRAM & ${hw.ramTotalGb.toFixed(0)} GB RAM: Series X · ${vramGb >= 15 ? "4K" : "1440p"} · ${pipelines} resident pipelines · ${workers} workers.`,
  };
}
