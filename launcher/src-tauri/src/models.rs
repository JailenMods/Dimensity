use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LauncherConfig {
    pub engine_dir: String,
    pub game_dir: String,
    pub data_dir: String,
    pub cache_dir: String,
    pub custom_mods_dir: String,
    pub language: String,
    pub active_preset: String,
    pub skip_to_iis: bool,
    pub minimize_on_launch: bool,
    pub auto_backup_saves_on_mod_launch: bool,
    pub animated_bg: bool,
    pub update_feed_url: String,
    pub extra_cli_args: String,
    pub env_vars: BTreeMap<String, String>,
    pub last_session_sec: u64,
    pub last_played_iso: Option<String>,
}

impl Default for LauncherConfig {
    fn default() -> Self {
        let local_app = std::env::var("LOCALAPPDATA").unwrap_or_default();
        let data_dir = if local_app.is_empty() {
            String::new()
        } else {
            format!("{local_app}\\Hustler\\data")
        };
        let cache_dir = if local_app.is_empty() {
            String::new()
        } else {
            format!("{local_app}\\Hustler\\cache")
        };
        let mut env_vars = BTreeMap::new();
        env_vars.insert("LARP_CONSOLE".into(), "series-s".into());
        env_vars.insert("LARP_DSTORAGE_CACHE_GB".into(), "15".into());
        env_vars.insert("LARP_NO_MODS".into(), "0".into());
        env_vars.insert("LARP_NO_TEARING".into(), "1".into());
        env_vars.insert("LARP_VSYNC".into(), "0".into());
        env_vars.insert("LARP_ANISO".into(), "16".into());
        env_vars.insert("LARP_PROMPTS".into(), "auto".into());

        Self {
            engine_dir: String::new(),
            game_dir: String::new(),
            data_dir,
            cache_dir,
            custom_mods_dir: String::new(),
            language: "es".into(),
            active_preset: "custom".into(),
            skip_to_iis: true,
            minimize_on_launch: true,
            auto_backup_saves_on_mod_launch: false,
            animated_bg: true,
            update_feed_url: String::new(),
            extra_cli_args: String::new(),
            env_vars,
            last_session_sec: 0,
            last_played_iso: None,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, Default)]
#[serde(rename_all = "camelCase")]
pub struct HardwareInfo {
    pub cpu_name: String,
    pub cpu_cores_logical: usize,
    pub cpu_has_avx2: bool,
    pub cpu_has_clzero: bool,
    pub ram_total_gb: f64,
    pub ram_available_gb: f64,
    pub gpu_name: String,
    pub gpu_vram_mb: u64,
    pub gpu_driver: String,
    pub os_name: String,
    pub developer_mode_on: Option<bool>,
    pub aslr_bottom_up: String,
    pub aslr_high_entropy: String,
    pub primary_res: String,
    pub primary_hz: u32,
}

#[derive(Debug, Clone, Serialize, Deserialize, Default)]
#[serde(rename_all = "camelCase")]
pub struct InstallStatus {
    pub has_engine_dir: bool,
    pub has_hustler_exe: bool,
    pub has_builder_exe: bool,
    pub has_game_dll: bool,
    pub has_render_pack: bool,
    pub has_render_pipelines: bool,
    pub has_game_dump: bool,
    pub has_settings_ini: bool,
    pub has_compiled_cache: bool,
    pub has_ready_marker: bool,
    pub start_cmd_overrides: Vec<String>,
    pub cache_pipelines_mb: f64,
    pub cache_dstorage_mb: f64,
    pub cache_images_mb: f64,
    pub d3ds_cache_mb: f64,
    pub game_dir_txt: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ModItem {
    pub name: String,
    pub file_name: String,
    pub layer: String, // "native" | "vise_plugin" | "vise_script"
    pub enabled: bool,
    pub size_kb: f64,
    pub path: String,
    pub extension: String,
    pub modified: String,
    pub is_core_host: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RuntimeDllStatus {
    pub name: String,
    pub present: bool,
    pub size_mb: f64,
    pub role: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ModsOverview {
    pub items: Vec<ModItem>,
    pub runtimes: Vec<RuntimeDllStatus>,
    pub mods_disabled_by_env: bool,
    pub has_vise: bool,
    pub has_vicehook: bool,
    pub has_kerosene: bool,
    pub has_winmm: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SaveSlot {
    pub config_name: String,
    pub slot_name: String,
    pub latest_version: u32,
    pub version_count: usize,
    pub broken_count: usize,
    pub size_kb: f64,
    pub modified: String,
    pub path: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SaveBackup {
    pub name: String,
    pub kind: String, // "zip" | "folder"
    pub size_mb: f64,
    pub modified: String,
    pub path: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SavesOverview {
    pub slots: Vec<SaveSlot>,
    pub backups: Vec<SaveBackup>,
    pub has_saves_dir: bool,
    pub has_storage_dir: bool,
    pub saves_root: String,
    pub total_saves_mb: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct TelemetryPoint {
    pub index: usize,
    pub fps: f64,
    pub frame_ms: f64,
    pub vram_mb: Option<f64>,
    pub draws: Option<u64>,
}

#[derive(Debug, Clone, Serialize, Deserialize, Default)]
#[serde(rename_all = "camelCase")]
pub struct SessionTelemetry {
    pub has_log: bool,
    pub build_id: String,
    pub console_mode: String,
    pub avg_fps: f64,
    pub min_fps: f64,
    pub max_fps: f64,
    pub peak_vram_mb: f64,
    pub sample_count: usize,
    pub error_count: usize,
    pub warn_count: usize,
    pub slow_frames: Vec<String>,
    pub points: Vec<TelemetryPoint>,
    pub observed_vram_raw: Option<String>,
    pub last_crash_line: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LogEventPayload {
    pub stream: String, // "game" | "compile" | "build" | "system"
    pub line: String,
    pub level: String,  // "info" | "warn" | "error"
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ProcessStatePayload {
    pub kind: String, // "game" | "compile" | "build"
    pub running: bool,
    pub exit_code: Option<i32>,
    pub duration_sec: Option<u64>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ProfileExport {
    pub format: String,
    pub name: String,
    pub exported_at: String,
    pub ini_values: BTreeMap<String, String>,
    pub env_vars: BTreeMap<String, String>,
}
