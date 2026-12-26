use crate::models::{LauncherConfig, ModItem, ModsOverview, RuntimeDllStatus};
use chrono::{DateTime, Local};
use std::fs::{self, File};
use std::io;
use std::path::{Path, PathBuf};

fn fmt_time(meta: &fs::Metadata) -> String {
    meta.modified()
        .ok()
        .map(|t| {
            let dt: DateTime<Local> = t.into();
            dt.format("%Y-%m-%d %H:%M").to_string()
        })
        .unwrap_or_default()
}

fn scan_dir(dir: &Path, layer: &str, enabled: bool, exts: &[&str], out: &mut Vec<ModItem>) {
    if !dir.is_dir() {
        return;
    }
    if let Ok(rd) = fs::read_dir(dir) {
        for entry in rd.flatten() {
            let p = entry.path();
            if !p.is_file() {
                continue;
            }
            let file_name = entry.file_name().to_string_lossy().into_owned();
            let ext = p
                .extension()
                .map(|e| e.to_string_lossy().to_ascii_lowercase())
                .unwrap_or_default();
            if !exts.contains(&ext.as_str()) {
                continue;
            }
            let lower = file_name.to_ascii_lowercase();
            let is_core_host = matches!(
                lower.as_str(),
                "vicehook.dll" | "vise-luau.asi" | "vise-vfs.asi" | "vise-textures.asi" | "vise-mnk.asi"
            );
            let meta = entry.metadata().ok();
            let size_kb = meta.as_ref().map_or(0.0, |m| (m.len() as f64) / 1024.0);
            let modified = meta.as_ref().map_or_else(String::new, fmt_time);
            let stem = p.file_stem().map_or_else(|| file_name.clone(), |s| s.to_string_lossy().into_owned());
            out.push(ModItem {
                name: stem,
                file_name,
                layer: layer.to_owned(),
                enabled,
                size_kb: (size_kb * 10.0).round() / 10.0,
                path: p.to_string_lossy().into_owned(),
                extension: ext,
                modified,
                is_core_host,
            });
        }
    }
}

pub fn list_mods(cfg: &LauncherConfig) -> ModsOverview {
    let bin = Path::new(&cfg.engine_dir).join("bin");
    let native_dir = if !cfg.custom_mods_dir.is_empty() {
        PathBuf::from(&cfg.custom_mods_dir)
    } else {
        bin.join("mods")
    };
    let plugins_dir = bin.join("plugins");
    let scripts_dir = bin.join("scripts");

    let mut items = Vec::new();
    scan_dir(&native_dir, "native", true, &["dll", "asi"], &mut items);
    scan_dir(&native_dir.join(".disabled"), "native", false, &["dll", "asi"], &mut items);
    scan_dir(&plugins_dir, "vise_plugin", true, &["asi", "dll"], &mut items);
    scan_dir(&plugins_dir.join(".disabled"), "vise_plugin", false, &["asi", "dll"], &mut items);
    scan_dir(&scripts_dir, "vise_script", true, &["luau", "lua"], &mut items);
    scan_dir(&scripts_dir.join(".disabled"), "vise_script", false, &["luau", "lua"], &mut items);

    items.sort_by(|a, b| a.layer.cmp(&b.layer).then(a.name.to_lowercase().cmp(&b.name.to_lowercase())));

    let checks = [
        ("hustler.exe", bin.join("hustler.exe"), "Ejecutable compilado del motor"),
        ("hustler_game.dll", bin.join("hustler_game.dll"), "Núcleo Rust (AVX2/Zen4/Zen5)"),
        ("D3D12Core.dll", bin.join("D3D12").join("D3D12Core.dll"), "Agility SDK DirectX 12"),
        ("winmm.dll", bin.join("winmm.dll"), "MFG Unlocker / Proxy DLL"),
        ("vise_core.dll", bin.join("vise_core.dll"), "VI Script Extender (VISE)"),
        ("ViceHook.dll", bin.join("ViceHook.dll"), "ASI Plugin Host"),
        ("xinput1_4.dll", bin.join("xinput1_4.dll"), "Proxy XInput / VISE"),
        ("nvngx_dlss.dll", bin.join("dlss").join("nvngx_dlss.dll"), "DLSS Super Resolution"),
        ("nvngx_dlssd.dll", bin.join("dlss").join("nvngx_dlssd.dll"), "DLSS Ray Reconstruction"),
        ("nvngx_dlssg.dll", bin.join("streamline").join("nvngx_dlssg.dll"), "DLSS Frame Generation"),
        ("sl.interposer.dll", bin.join("streamline").join("sl.interposer.dll"), "NVIDIA Streamline"),
    ];

    let runtimes: Vec<RuntimeDllStatus> = checks
        .iter()
        .map(|(name, path, role)| {
            let meta = fs::metadata(path).ok();
            RuntimeDllStatus {
                name: (*name).to_owned(),
                present: meta.as_ref().is_some_and(|m| m.is_file()),
                size_mb: meta.map_or(0.0, |m| ((m.len() as f64) / (1024.0 * 1024.0) * 100.0).round() / 100.0),
                role: (*role).to_owned(),
            }
        })
        .collect();

    let mods_disabled_by_env = cfg.env_vars.get("LARP_NO_MODS").is_some_and(|v| v.trim() == "1");
    let has_vise = bin.join("vise_core.dll").is_file();
    let has_vicehook = bin.join("ViceHook.dll").is_file();
    let has_kerosene = plugins_dir.join("Kerosene.asi").is_file() || plugins_dir.join(".disabled").join("Kerosene.asi").is_file();
    let has_winmm = bin.join("winmm.dll").is_file();

    ModsOverview {
        items,
        runtimes,
        mods_disabled_by_env,
        has_vise,
        has_vicehook,
        has_kerosene,
        has_winmm,
    }
}

pub fn toggle_mod(mod_path: &str) -> Result<bool, String> {
    let src = PathBuf::from(mod_path);
    if !src.is_file() {
        return Err("El archivo de mod no existe.".into());
    }
    let parent = src.parent().ok_or("Ruta inválida")?;
    let file_name = src.file_name().ok_or("Nombre inválido")?;
    let parent_name = parent.file_name().map(|s| s.to_string_lossy().to_ascii_lowercase()).unwrap_or_default();

    let (dest, now_enabled) = if parent_name == ".disabled" {
        let base = parent.parent().ok_or("Carpeta padre inválida")?;
        (base.join(file_name), true)
    } else {
        let disabled = parent.join(".disabled");
        fs::create_dir_all(&disabled).map_err(|e| format!("No se pudo crear .disabled: {e}"))?;
        (disabled.join(file_name), false)
    };

    if dest.exists() {
        return Err(format!("Ya existe un archivo en {}", dest.display()));
    }
    fs::rename(&src, &dest).map_err(|e| format!("Error moviendo mod: {e}"))?;
    Ok(now_enabled)
}

pub fn delete_mod(mod_path: &str) -> Result<(), String> {
    let src = Path::new(mod_path);
    if !src.is_file() {
        return Err("El archivo no existe.".into());
    }
    fs::remove_file(src).map_err(|e| format!("No se pudo eliminar: {e}"))
}

pub fn install_mod_file(cfg: &LauncherConfig, source_path: &str, target_layer: &str) -> Result<String, String> {
    let src = Path::new(source_path);
    if !src.is_file() {
        return Err("Archivo origen no encontrado.".into());
    }
    let bin = Path::new(&cfg.engine_dir).join("bin");
    let dest_dir = match target_layer {
        "vise_plugin" => bin.join("plugins"),
        "vise_script" => bin.join("scripts"),
        _ => {
            if !cfg.custom_mods_dir.is_empty() {
                PathBuf::from(&cfg.custom_mods_dir)
            } else {
                bin.join("mods")
            }
        }
    };
    fs::create_dir_all(&dest_dir).map_err(|e| format!("No se pudo crear carpeta destino: {e}"))?;

    let ext = src.extension().map(|e| e.to_string_lossy().to_ascii_lowercase()).unwrap_or_default();
    if ext == "zip" {
        let file = File::open(src).map_err(|e| format!("No se pudo abrir ZIP: {e}"))?;
        let mut archive = zip::ZipArchive::new(file).map_err(|e| format!("ZIP inválido: {e}"))?;
        let mut count = 0usize;
        for i in 0..archive.len() {
            let mut entry = archive.by_index(i).map_err(|e| e.to_string())?;
            let Some(enclosed) = entry.enclosed_name().map(|p| p.to_path_buf()) else { continue };
            let out_path = dest_dir.join(&enclosed);
            if entry.is_dir() {
                fs::create_dir_all(&out_path).map_err(|e| e.to_string())?;
            } else {
                if let Some(p) = out_path.parent() {
                    fs::create_dir_all(p).map_err(|e| e.to_string())?;
                }
                let mut outfile = File::create(&out_path).map_err(|e| e.to_string())?;
                io::copy(&mut entry, &mut outfile).map_err(|e| e.to_string())?;
                count += 1;
            }
        }
        return Ok(format!("Extraídos {count} archivos en {}", dest_dir.display()));
    }

    let fname = src.file_name().ok_or("Nombre inválido")?;
    let dest = dest_dir.join(fname);
    fs::copy(src, &dest).map_err(|e| format!("Error copiando archivo: {e}"))?;
    Ok(format!("Instalado en {}", dest.display()))
}
