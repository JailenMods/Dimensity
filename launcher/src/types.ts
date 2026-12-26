export type Lang = "es" | "en";

export type NavTab =
  | "home"
  | "tuning"
  | "controls"
  | "mods"
  | "saves"
  | "system"
  | "settings";

export interface LauncherConfig {
  engineDir: string;
  gameDir: string;
  dataDir: string;
  cacheDir: string;
  customModsDir: string;
  language: Lang;
  activePreset: string;
  skipToIis: boolean;
  minimizeOnLaunch: boolean;
  autoBackupSavesOnModLaunch: boolean;
  animatedBg: boolean;
  updateFeedUrl: string;
  extraCliArgs: string;
  envVars: Record<string, string>;
  lastSessionSec: number;
  lastPlayedIso: string | null;
}

export interface HardwareInfo {
  cpuName: string;
  cpuCoresLogical: number;
  cpuHasAvx2: boolean;
  cpuHasClzero: boolean;
  ramTotalGb: number;
  ramAvailableGb: number;
  gpuName: string;
  gpuVramMb: number;
  gpuDriver: string;
  osName: string;
  developerModeOn: boolean | null;
  aslrBottomUp: string;
  aslrHighEntropy: string;
  primaryRes: string;
  primaryHz: number;
}

export interface InstallStatus {
  hasEngineDir: boolean;
  hasHustlerExe: boolean;
  hasBuilderExe: boolean;
  hasGameDll: boolean;
  hasRenderPack: boolean;
  hasRenderPipelines: boolean;
  hasGameDump: boolean;
  hasSettingsIni: boolean;
  hasCompiledCache: boolean;
  hasReadyMarker: boolean;
  startCmdOverrides: string[];
  cachePipelinesMb: number;
  cacheDstorageMb: number;
  cacheImagesMb: number;
  d3dsCacheMb: number;
  gameDirTxt: string | null;
}

export interface ModItem {
  name: string;
  fileName: string;
  layer: "native" | "vise_plugin" | "vise_script";
  enabled: boolean;
  sizeKb: number;
  path: string;
  extension: string;
  modified: string;
  isCoreHost: boolean;
}

export interface RuntimeDllStatus {
  name: string;
  present: boolean;
  sizeMb: number;
  role: string;
}

export interface ModsOverview {
  items: ModItem[];
  runtimes: RuntimeDllStatus[];
  modsDisabledByEnv: boolean;
  hasVise: boolean;
  hasVicehook: boolean;
  hasKerosene: boolean;
  hasWinmm: boolean;
}

export interface SaveSlot {
  configName: string;
  slotName: string;
  latestVersion: number;
  versionCount: number;
  brokenCount: number;
  sizeKb: number;
  modified: string;
  path: string;
}

export interface SaveBackup {
  name: string;
  kind: "zip" | "folder";
  sizeMb: number;
  modified: string;
  path: string;
}

export interface SavesOverview {
  slots: SaveSlot[];
  backups: SaveBackup[];
  hasSavesDir: boolean;
  hasStorageDir: boolean;
  savesRoot: string;
  totalSavesMb: number;
}

export interface TelemetryPoint {
  index: number;
  fps: number;
  frameMs: number;
  vramMb: number | null;
  draws: number | null;
}

export interface SessionTelemetry {
  hasLog: boolean;
  buildId: string;
  consoleMode: string;
  avgFps: number;
  minFps: number;
  maxFps: number;
  peakVramMb: number;
  sampleCount: number;
  errorCount: number;
  warnCount: number;
  slowFrames: string[];
  points: TelemetryPoint[];
  observedVramRaw: string | null;
  lastCrashLine: string | null;
}

export interface LogLine {
  id: number;
  stream: string;
  line: string;
  level: "info" | "warn" | "error";
  ts: string;
}

export type ImpactLevel = "none" | "low" | "med" | "high" | "boost";
export type ApplyWhen = "now" | "reset" | "start";

export interface SettingDef {
  key: string;
  section: "picture" | "untested";
  category:
    | "display"
    | "upscaling"
    | "framegen"
    | "world"
    | "postfx"
    | "camera"
    | "overlay"
    | "lighting"
    | "shadows"
    | "textures"
    | "water"
    | "foliage"
    | "raytracing"
    | "engine";
  label: { es: string; en: string };
  about: { es: string; en: string };
  tip?: { es: string; en: string };
  choices: string[];
  defaultVal: string;
  when: ApplyWhen;
  whenReason?: { es: string; en: string };
  env?: string;
  offset?: string;
  idleInD137?: boolean;
  noReader?: boolean;
  crashWarn?: boolean;
  fpsImpact: ImpactLevel;
  vramImpact: ImpactLevel;
  cpuImpact: ImpactLevel;
  gpuImpact: ImpactLevel;
  latencyImpact?: ImpactLevel;
  consumes: ("GPU" | "CPU" | "VRAM" | "RAM" | "SSD")[];
}

export interface EnvVarDef {
  key: string;
  group: "core" | "performance" | "sync" | "world" | "input" | "dualsense" | "debug";
  label: { es: string; en: string };
  about: { es: string; en: string };
  control: "select" | "toggle" | "number" | "text" | "color";
  options?: { value: string; label: string }[];
  min?: number;
  max?: number;
  step?: number;
  defaultVal: string;
  fpsImpact: ImpactLevel;
  ramNote?: { es: string; en: string };
  consumes: ("GPU" | "CPU" | "VRAM" | "RAM" | "SSD")[];
}

export interface Inspectable {
  kind: "setting" | "env";
  setting?: SettingDef;
  env?: EnvVarDef;
}

export interface PresetDef {
  id: string;
  name: { es: string; en: string };
  tagline: { es: string; en: string };
  targetVram: string;
  accent: string;
  ini: Record<string, string>;
  env: Record<string, string>;
}

export interface ToastMsg {
  id: number;
  kind: "ok" | "err" | "info" | "warn";
  text: string;
}
