import { invoke } from "@tauri-apps/api/core";
import { listen, type UnlistenFn } from "@tauri-apps/api/event";
import { open, save } from "@tauri-apps/plugin-dialog";
import { getCurrentWindow } from "@tauri-apps/api/window";
import type {
  HardwareInfo,
  InstallStatus,
  LauncherConfig,
  ModsOverview,
  SavesOverview,
  SessionTelemetry,
} from "../types";

export const isTauri = () => typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;

export async function winMinimize() {
  if (isTauri()) await getCurrentWindow().minimize();
}
export async function winToggleMax() {
  if (isTauri()) await getCurrentWindow().toggleMaximize();
}
export async function winClose() {
  if (isTauri()) await getCurrentWindow().close();
}

export async function pickFolder(title: string): Promise<string | null> {
  if (!isTauri()) return null;
  const res = await open({ directory: true, multiple: false, title });
  return typeof res === "string" ? res : null;
}

export async function pickFile(
  title: string,
  filters: { name: string; extensions: string[] }[]
): Promise<string | null> {
  if (!isTauri()) return null;
  const res = await open({ directory: false, multiple: false, title, filters });
  return typeof res === "string" ? res : null;
}

export async function pickSaveFile(
  title: string,
  defaultPath: string,
  filters: { name: string; extensions: string[] }[]
): Promise<string | null> {
  if (!isTauri()) return null;
  const res = await save({ title, defaultPath, filters });
  return typeof res === "string" ? res : null;
}

export const api = {
  loadConfig: () => invoke<LauncherConfig>("load_launcher_config"),
  saveConfig: (cfg: LauncherConfig) => invoke<void>("save_launcher_config", { cfg }),
  getHardware: () => invoke<HardwareInfo>("get_hardware_info"),
  getStatus: (cfg: LauncherConfig) => invoke<InstallStatus>("get_install_status", { cfg }),
  readIni: (dataDir: string) => invoke<Record<string, string>>("read_settings_ini", { dataDir }),
  saveIni: (dataDir: string, updates: Record<string, [string, string]>) =>
    invoke<void>("save_settings_ini", { dataDir, updates }),
  readBindings: (engineDir: string) => invoke<string>("read_bindings_ini", { engineDir }),
  saveBindings: (engineDir: string, content: string) =>
    invoke<void>("save_bindings_ini", { engineDir, content }),
  getMods: (cfg: LauncherConfig) => invoke<ModsOverview>("get_mods", { cfg }),
  toggleMod: (path: string) => invoke<boolean>("toggle_mod_item", { path }),
  deleteMod: (path: string) => invoke<void>("delete_mod_item", { path }),
  installMod: (cfg: LauncherConfig, sourcePath: string, layer: string) =>
    invoke<string>("install_mod", { cfg, sourcePath, layer }),
  getSaves: (cfg: LauncherConfig) => invoke<SavesOverview>("get_saves", { cfg }),
  createBackup: (cfg: LauncherConfig, label: string) =>
    invoke<string>("create_save_backup", { cfg, label }),
  restoreBackup: (cfg: LauncherConfig, backupPath: string) =>
    invoke<string>("restore_save_backup", { cfg, backupPath }),
  importSaves: (cfg: LauncherConfig, sourceFolder: string) =>
    invoke<string>("import_saves", { cfg, sourceFolder }),
  getTelemetry: (cfg: LauncherConfig) => invoke<SessionTelemetry>("get_session_telemetry", { cfg }),
  readLog: (cfg: LauncherConfig, which: string, maxLines = 400) =>
    invoke<string>("read_log", { cfg, which, maxLines }),
  launchGame: (cfg: LauncherConfig, resolution?: string) =>
    invoke<void>("launch_game", { cfg, resolution: resolution || null }),
  stopGame: () => invoke<void>("stop_game"),
  compilePipelines: (cfg: LauncherConfig, threads: number) =>
    invoke<void>("compile_pipelines", { cfg, threads }),
  buildExe: (cfg: LauncherConfig) => invoke<void>("build_hustler_exe", { cfg }),
  runAdminScript: (engineDir: string, scriptName: string) =>
    invoke<void>("run_admin_script", { engineDir, scriptName }),
  openPath: (path: string) => invoke<void>("open_path", { path }),
  exportProfile: (destPath: string, profile: unknown) =>
    invoke<void>("export_profile", { destPath, profile }),
  importProfile: (srcPath: string) =>
    invoke<{ name: string; iniValues: Record<string, string>; envVars: Record<string, string> }>(
      "import_profile",
      { srcPath }
    ),
  clearDstorageCache: (cacheDir: string) =>
    invoke<string>("clear_dstorage_cache", { cacheDir }),
  onLog: (cb: (p: { stream: string; line: string; level: "info" | "warn" | "error" }) => void): Promise<UnlistenFn> =>
    listen("dimensity://log", (e) => cb(e.payload as never)),
  onProcess: (cb: (p: { kind: string; running: boolean; exitCode?: number; durationSec?: number }) => void): Promise<UnlistenFn> =>
    listen("dimensity://process", (e) => cb(e.payload as never)),
};
