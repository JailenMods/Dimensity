export interface VramBreakdown {
  baseMb: number;
  resMb: number;
  texturesMb: number;
  fgMb: number;
  worldMb: number;
  extraMb: number;
  totalMb: number;
  budgetMb: number;
  gpuTotalMb: number;
  pct: number;
  status: "safe" | "warn" | "danger";
  cpuScore: number; // 0..100
  gpuScore: number; // 0..100
  ramPipelinesGb: number;
}

export function estimateLoad(
  ini: Record<string, string>,
  env: Record<string, string>,
  gpuVramMb: number,
  ramTotalGb: number
): VramBreakdown {
  const safeGpu = Math.max(4096, gpuVramMb || 8192);
  const budgetMb = Math.round(safeGpu * 0.875); // ~7.0 GB usable on 8 GB card

  const isSeriesX = (env.LARP_CONSOLE || "series-s").toLowerCase() === "series-x";
  const baseMb = isSeriesX ? 5200 : 3950;

  const res = ini.resolution || "1920x1080";
  const resMap: Record<string, number> = {
    "1280x720": 260,
    "1664x936": 420,
    "1920x1080": 620,
    "2560x1440": 1350,
    "3840x2160": 2550,
  };
  let resMb = resMap[res] ?? 620;

  const upscaler = ini.upscaler || "off";
  const mode = ini.upscaler_mode || "quality";
  if (upscaler === "dlss") {
    const modeDelta: Record<string, number> = {
      native: 220,
      "ultra quality": 40,
      quality: -140,
      balanced: -240,
      performance: -340,
      "ultra performance": -420,
    };
    resMb = Math.max(200, resMb + (modeDelta[mode] ?? -140));
  }

  const tex = ini.texture_detail || "full";
  const texturesMb = tex === "2 levels down" ? -1650 : tex === "1 level down" ? -980 : 380;

  const fg = ini.frame_generation || "off";
  const fgMb = fg === "4x" ? 780 : fg === "3x" ? 620 : fg === "2x" ? 460 : 0;

  const parsePct = (s: string | undefined, def: number) => {
    if (!s || s === "default") return def;
    const n = parseFloat(s.replace("%", ""));
    return Number.isFinite(n) ? n : def;
  };
  const draw = parsePct(ini.draw_scale, 100);
  const crowd = parsePct(ini.crowd_density, 100);
  const traffic = parsePct(ini.traffic_density, 100);
  const worldMb = Math.round(((draw - 60) * 5.2) + ((crowd - 50) * 1.8) + ((traffic - 50) * 2.1));

  let extraMb = 0;
  if (ini.hdr === "on") extraMb += 180;
  if (env.LARP_PC_RENDER_RAYS === "0") extraMb -= 850;
  if (ini.reflection_quality === "ultra") extraMb += 420;
  else if (ini.reflection_quality === "low") extraMb -= 240;
  if (ini.global_illumination_quality === "ultra") extraMb += 380;
  if (ini.directional_shadow_quality === "ultra") extraMb += 320;
  else if (ini.directional_shadow_quality === "low") extraMb -= 180;
  if (ini.volumetrics_raymarch_resolution_unclamped === "on") extraMb += 450;
  if (ini.particle_quality === "low") extraMb -= 120;

  const totalMb = Math.max(2400, Math.round(baseMb + resMb + texturesMb + fgMb + Math.max(-250, worldMb) + extraMb));
  const pct = Math.min(100, Math.round((totalMb / budgetMb) * 100));
  const status = totalMb > budgetMb ? "danger" : pct >= 86 ? "warn" : "safe";

  const cap = parseInt(ini.frame_rate || "60", 10) || 60;
  const cpuScore = Math.min(100, Math.max(20, Math.round(
    32 + (draw - 40) * 0.22 + (crowd * 0.14) + (traffic * 0.14) + Math.min(cap, 120) * 0.15
  )));
  const resFactor = res === "3840x2160" ? 88 : res === "2560x1440" ? 68 : res === "1920x1080" ? 48 : 34;
  const dlssSave = upscaler === "dlss" ? (mode === "performance" ? -18 : mode === "balanced" ? -14 : mode === "quality" ? -10 : 6) : 0;
  const gpuScore = Math.min(100, Math.max(18, Math.round(
    resFactor + dlssSave + (isSeriesX ? 14 : 0) + (fg !== "off" ? 10 : 0) + (env.LARP_PC_RENDER_RAYS === "0" ? -18 : 0)
  )));

  const pipeStr = env.LARP_PC_RENDER_PIPELINES || "auto";
  let pipes = ramTotalGb > 32 ? 16384 : ramTotalGb >= 28 ? 8192 : 4096;
  if (pipeStr !== "auto" && parseInt(pipeStr, 10) > 0) pipes = parseInt(pipeStr, 10);
  const ramPipelinesGb = Math.round(pipes * 0.0004 * 10) / 10;

  return {
    baseMb,
    resMb,
    texturesMb: Math.max(0, texturesMb),
    fgMb,
    worldMb: Math.max(0, worldMb),
    extraMb: Math.max(0, extraMb),
    totalMb,
    budgetMb,
    gpuTotalMb: safeGpu,
    pct,
    status,
    cpuScore,
    gpuScore,
    ramPipelinesGb,
  };
}
