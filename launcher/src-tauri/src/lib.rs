mod hardware;
mod ini;
mod models;
mod mods;
mod runner;
mod saves;
mod telemetry;

use models::{
    HardwareInfo, InstallStatus, LauncherConfig, ModsOverview, ProfileExport, SavesOverview,
    SessionTelemetry,
};
use runner::ProcessManager;
use std::collections::BTreeMap;
use std::fs;
use std::path::{Path, PathBuf};
use tauri::{AppHandle, Manager, State};

fn config_file_path(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app.path().app_config_dir().map_err(|e| e.to_string())?;
    fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    Ok(dir.join("launcher-config.json"))
}

#[tauri::command]
fn load_launcher_config(app: AppHandle) -> Result<LauncherConfig, String> {
    let path = config_file_path(&app)?;
    let mut cfg = if path.is_file() {
        let raw = fs::read_to_string(&path).map_err(|e| e.to_string())?;
        serde_json::from_str::<LauncherConfig>(&raw).unwrap_or_default()
    } else {
        LauncherConfig::default()
    };

    // En modo portable (Dimensity.exe junto a bin/), siempre priorizar la carpeta actual.
    if let Some(portable) = hardware::exe_portable_engine_dir() {
        cfg.engine_dir = portable;
    } else if cfg.engine_dir.is_empty() || !hardware::has_engine_bin(Path::new(&cfg.engine_dir)) {
        if let Some(found) = hardware::auto_detect_engine_dir() {
            cfg.engine_dir = found;
        }
    }
    let game_valid = !cfg.game_dir.is_empty()
        && Path::new(&cfg.game_dir).join("game_scarlett_master.exe").is_file();
    if !game_valid && !cfg.engine_dir.is_empty() {
        if let Ok(gd) = fs::read_to_string(Path::new(&cfg.engine_dir).join("game-dir.txt")) {
            let trimmed = gd.trim().trim_matches('"');
            if !trimmed.is_empty() && Path::new(trimmed).join("game_scarlett_master.exe").is_file() {
                cfg.game_dir = trimmed.to_owned();
            }
        }
    }
    Ok(cfg)
}

#[tauri::command]
fn save_launcher_config(app: AppHandle, cfg: LauncherConfig) -> Result<(), String> {
    let path = config_file_path(&app)?;
    let json = serde_json::to_string_pretty(&cfg).map_err(|e| e.to_string())?;
    fs::write(&path, json).map_err(|e| e.to_string())?;
    if !cfg.engine_dir.is_empty() && !cfg.game_dir.is_empty() {
        let _ = fs::write(
            Path::new(&cfg.engine_dir).join("game-dir.txt"),
            format!("{}\r\n", cfg.game_dir),
        );
    }
    Ok(())
}

#[tauri::command]
async fn get_hardware_info() -> Result<HardwareInfo, String> {
    Ok(hardware::probe_hardware())
}

#[tauri::command]
async fn get_install_status(cfg: LauncherConfig) -> Result<InstallStatus, String> {
    Ok(hardware::check_install_status(&cfg))
}

#[tauri::command]
fn read_settings_ini(data_dir: String) -> Result<BTreeMap<String, String>, String> {
    let path = Path::new(&data_dir).join("7952987A").join("settings.ini");
    ini::read_ini_map(&path)
}

#[tauri::command]
fn save_settings_ini(
    data_dir: String,
    updates: BTreeMap<String, (String, String)>,
) -> Result<(), String> {
    let path = Path::new(&data_dir).join("7952987A").join("settings.ini");
    ini::write_ini_updates(&path, &updates)
}

#[tauri::command]
fn read_bindings_ini(engine_dir: String) -> Result<String, String> {
    let p = Path::new(&engine_dir).join("bin").join("bindings.ini");
    if !p.is_file() {
        return Ok(String::new());
    }
    fs::read_to_string(&p).map_err(|e| e.to_string())
}

#[tauri::command]
fn save_bindings_ini(engine_dir: String, content: String) -> Result<(), String> {
    let p = Path::new(&engine_dir).join("bin").join("bindings.ini");
    if let Some(par) = p.parent() {
        fs::create_dir_all(par).map_err(|e| e.to_string())?;
    }
    fs::write(&p, content).map_err(|e| e.to_string())
}

#[tauri::command]
fn get_mods(cfg: LauncherConfig) -> ModsOverview {
    mods::list_mods(&cfg)
}

#[tauri::command]
fn toggle_mod_item(path: String) -> Result<bool, String> {
    mods::toggle_mod(&path)
}

#[tauri::command]
fn delete_mod_item(path: String) -> Result<(), String> {
    mods::delete_mod(&path)
}

#[tauri::command]
fn install_mod(cfg: LauncherConfig, source_path: String, layer: String) -> Result<String, String> {
    mods::install_mod_file(&cfg, &source_path, &layer)
}

#[tauri::command]
fn get_saves(cfg: LauncherConfig) -> SavesOverview {
    saves::list_saves(&cfg)
}

#[tauri::command]
fn create_save_backup(cfg: LauncherConfig, label: String) -> Result<String, String> {
    saves::create_backup(&cfg, &label)
}

#[tauri::command]
fn restore_save_backup(cfg: LauncherConfig, backup_path: String) -> Result<String, String> {
    saves::restore_backup(&cfg, &backup_path)
}

#[tauri::command]
fn import_saves(cfg: LauncherConfig, source_folder: String) -> Result<String, String> {
    saves::import_saves_from_folder(&cfg, &source_folder)
}

#[tauri::command]
async fn get_session_telemetry(cfg: LauncherConfig) -> Result<SessionTelemetry, String> {
    Ok(telemetry::parse_telemetry(&cfg))
}

#[tauri::command]
fn read_log(cfg: LauncherConfig, which: String, max_lines: usize) -> Result<String, String> {
    let engine = Path::new(&cfg.engine_dir);
    let title = Path::new(&cfg.data_dir).join("7952987A");
    let path = match which.as_str() {
        "compile" => engine.join("logs").join("compile.log"),
        "vise" => engine.join("bin").join("vise.log"),
        "crashes" => title.join("crashes.log"),
        _ => engine.join("logs").join("play.log"),
    };
    telemetry::read_log_tail(&path, max_lines)
}

#[tauri::command]
fn launch_game(
    app: AppHandle,
    pm: State<'_, ProcessManager>,
    cfg: LauncherConfig,
    resolution: Option<String>,
) -> Result<(), String> {
    if cfg.auto_backup_saves_on_mod_launch {
        let mods_on = cfg.env_vars.get("LARP_NO_MODS").map(|v| v != "1").unwrap_or(true);
        if mods_on {
            let _ = saves::create_backup(&cfg, "auto-prelaunch");
        }
    }
    runner::launch_game(app, &pm, &cfg, resolution.as_deref())
}

#[tauri::command]
fn stop_game(pm: State<'_, ProcessManager>) -> Result<(), String> {
    runner::stop_game(&pm)
}

#[tauri::command]
fn compile_pipelines(
    app: AppHandle,
    pm: State<'_, ProcessManager>,
    cfg: LauncherConfig,
    threads: usize,
) -> Result<(), String> {
    runner::run_compile_pipelines(app, &pm, &cfg, threads)
}

#[tauri::command]
fn build_hustler_exe(
    app: AppHandle,
    pm: State<'_, ProcessManager>,
    cfg: LauncherConfig,
) -> Result<(), String> {
    runner::run_build_program(app, &pm, &cfg)
}

#[tauri::command]
fn run_admin_script(engine_dir: String, script_name: String) -> Result<(), String> {
    if !matches!(script_name.as_str(), "FIX-STUTTER.cmd" | "NO-LOW-ADDRESSES-FIX.cmd") {
        return Err("Script no permitido.".into());
    }
    runner::run_elevated_script(&engine_dir, &script_name)
}

#[tauri::command]
fn open_path(path: String) -> Result<(), String> {
    runner::open_in_explorer(&path)
}

#[tauri::command]
fn export_profile(dest_path: String, profile: ProfileExport) -> Result<(), String> {
    let json = serde_json::to_string_pretty(&profile).map_err(|e| e.to_string())?;
    fs::write(&dest_path, json).map_err(|e| e.to_string())
}

#[tauri::command]
fn import_profile(src_path: String) -> Result<ProfileExport, String> {
    let raw = fs::read_to_string(&src_path).map_err(|e| e.to_string())?;
    serde_json::from_str::<ProfileExport>(&raw).map_err(|e| format!("Perfil JSON inválido: {e}"))
}

#[tauri::command]
fn clear_dstorage_cache(cache_dir: String) -> Result<String, String> {
    let ds = Path::new(&cache_dir).join("dstorage");
    if !ds.is_dir() {
        return Ok("No había caché de DirectStorage.".into());
    }
    fs::remove_dir_all(&ds).map_err(|e| format!("Error limpiando dstorage: {e}"))?;
    fs::create_dir_all(&ds).map_err(|e| e.to_string())?;
    Ok("Caché DirectStorage limpiada (pipelines intactos).".into())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .manage(ProcessManager::default())
        .invoke_handler(tauri::generate_handler![
            load_launcher_config,
            save_launcher_config,
            get_hardware_info,
            get_install_status,
            read_settings_ini,
            save_settings_ini,
            read_bindings_ini,
            save_bindings_ini,
            get_mods,
            toggle_mod_item,
            delete_mod_item,
            install_mod,
            get_saves,
            create_save_backup,
            restore_save_backup,
            import_saves,
            get_session_telemetry,
            read_log,
            launch_game,
            stop_game,
            compile_pipelines,
            build_hustler_exe,
            run_admin_script,
            open_path,
            export_profile,
            import_profile,
            clear_dstorage_cache,
        ])
        .run(tauri::generate_context!())
        .expect("error while running Dimensity");
}
