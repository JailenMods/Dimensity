use crate::models::{LauncherConfig, SaveBackup, SaveSlot, SavesOverview};
use chrono::{DateTime, Local};
use std::fs::{self, File};
use std::io;
use std::path::{Path, PathBuf};
use walkdir::WalkDir;
use zip::write::SimpleFileOptions;
use zip::{CompressionMethod, ZipArchive, ZipWriter};

fn fmt_time(meta: &fs::Metadata) -> String {
    meta.modified()
        .ok()
        .map(|t| {
            let dt: DateTime<Local> = t.into();
            dt.format("%Y-%m-%d %H:%M").to_string()
        })
        .unwrap_or_default()
}

fn dir_bytes(path: &Path) -> u64 {
    if !path.is_dir() {
        return 0;
    }
    WalkDir::new(path)
        .into_iter()
        .filter_map(|e| e.ok())
        .filter_map(|e| e.metadata().ok())
        .filter(|m| m.is_file())
        .map(|m| m.len())
        .sum()
}

pub fn title_root(cfg: &LauncherConfig) -> PathBuf {
    Path::new(&cfg.data_dir).join("7952987A")
}

pub fn list_saves(cfg: &LauncherConfig) -> SavesOverview {
    let root = title_root(cfg);
    let saves_dir = root.join("saves");
    let storage_dir = root.join("storage");
    let user_dir = saves_dir.join("0009000000000001");

    let mut slots = Vec::new();
    if user_dir.is_dir() {
        if let Ok(configs) = fs::read_dir(&user_dir) {
            for c_entry in configs.flatten() {
                let c_path = c_entry.path();
                if !c_path.is_dir() {
                    continue;
                }
                let config_name = c_entry.file_name().to_string_lossy().into_owned();
                if let Ok(s_entries) = fs::read_dir(&c_path) {
                    for s_entry in s_entries.flatten() {
                        let s_path = s_entry.path();
                        if !s_path.is_dir() {
                            continue;
                        }
                        let raw_slot = s_entry.file_name().to_string_lossy().into_owned();
                        let slot_name = raw_slot.split('~').next().unwrap_or(&raw_slot).to_owned();
                        let mut latest_version = 0u32;
                        let mut version_count = 0usize;
                        let mut broken_count = 0usize;
                        let mut latest_mod = String::new();
                        if let Ok(vers) = fs::read_dir(&s_path) {
                            for v_entry in vers.flatten() {
                                let vn = v_entry.file_name().to_string_lossy().into_owned();
                                if vn.ends_with(".broken") {
                                    broken_count += 1;
                                } else if let Some(num) = vn.strip_prefix('v').and_then(|s| s.parse::<u32>().ok()) {
                                    version_count += 1;
                                    if num >= latest_version {
                                        latest_version = num;
                                        if let Ok(m) = v_entry.metadata() {
                                            latest_mod = fmt_time(&m);
                                        }
                                    }
                                }
                            }
                        }
                        let size_kb = (dir_bytes(&s_path) as f64) / 1024.0;
                        slots.push(SaveSlot {
                            config_name: config_name.clone(),
                            slot_name,
                            latest_version,
                            version_count,
                            broken_count,
                            size_kb: (size_kb * 10.0).round() / 10.0,
                            modified: latest_mod,
                            path: s_path.to_string_lossy().into_owned(),
                        });
                    }
                }
            }
        }
    }
    slots.sort_by(|a, b| b.modified.cmp(&a.modified));

    let mut backups = Vec::new();
    let backups_dir = root.join("save-backups");
    if backups_dir.is_dir() {
        if let Ok(rd) = fs::read_dir(&backups_dir) {
            for e in rd.flatten() {
                let p = e.path();
                let name = e.file_name().to_string_lossy().into_owned();
                let meta = e.metadata().ok();
                let modified = meta.as_ref().map_or_else(String::new, fmt_time);
                if p.is_file() && name.to_ascii_lowercase().ends_with(".zip") {
                    let mb = meta.map_or(0.0, |m| (m.len() as f64) / (1024.0 * 1024.0));
                    backups.push(SaveBackup {
                        name,
                        kind: "zip".into(),
                        size_mb: (mb * 100.0).round() / 100.0,
                        modified,
                        path: p.to_string_lossy().into_owned(),
                    });
                } else if p.is_dir() {
                    let mb = (dir_bytes(&p) as f64) / (1024.0 * 1024.0);
                    backups.push(SaveBackup {
                        name,
                        kind: "folder".into(),
                        size_mb: (mb * 100.0).round() / 100.0,
                        modified,
                        path: p.to_string_lossy().into_owned(),
                    });
                }
            }
        }
    }
    // Also surface Hustler's own saves-backup-v1-* folders
    if root.is_dir() {
        if let Ok(rd) = fs::read_dir(&root) {
            for e in rd.flatten() {
                let p = e.path();
                let name = e.file_name().to_string_lossy().into_owned();
                if p.is_dir() && name.starts_with("saves-backup-") {
                    let modified = e.metadata().ok().map_or_else(String::new, |m| fmt_time(&m));
                    let mb = (dir_bytes(&p) as f64) / (1024.0 * 1024.0);
                    backups.push(SaveBackup {
                        name,
                        kind: "folder".into(),
                        size_mb: (mb * 100.0).round() / 100.0,
                        modified,
                        path: p.to_string_lossy().into_owned(),
                    });
                }
            }
        }
    }
    backups.sort_by(|a, b| b.modified.cmp(&a.modified));

    let total_saves_mb = ((dir_bytes(&saves_dir) + dir_bytes(&storage_dir)) as f64) / (1024.0 * 1024.0);

    SavesOverview {
        slots,
        backups,
        has_saves_dir: saves_dir.is_dir(),
        has_storage_dir: storage_dir.is_dir(),
        saves_root: root.to_string_lossy().into_owned(),
        total_saves_mb: (total_saves_mb * 100.0).round() / 100.0,
    }
}

fn add_dir_to_zip(zip: &mut ZipWriter<File>, base: &Path, prefix: &str) -> Result<(), String> {
    if !base.is_dir() {
        return Ok(());
    }
    let opts = SimpleFileOptions::default().compression_method(CompressionMethod::Deflated);
    for entry in WalkDir::new(base).into_iter().filter_map(|e| e.ok()) {
        let p = entry.path();
        if !p.is_file() {
            continue;
        }
        let rel = p.strip_prefix(base).map_err(|e| e.to_string())?;
        let zip_name = format!("{prefix}/{}", rel.to_string_lossy().replace('\\', "/"));
        zip.start_file(zip_name, opts).map_err(|e| e.to_string())?;
        let mut f = File::open(p).map_err(|e| e.to_string())?;
        io::copy(&mut f, zip).map_err(|e| e.to_string())?;
    }
    Ok(())
}

pub fn create_backup(cfg: &LauncherConfig, label: &str) -> Result<String, String> {
    let root = title_root(cfg);
    let backups_dir = root.join("save-backups");
    fs::create_dir_all(&backups_dir).map_err(|e| format!("No se pudo crear save-backups: {e}"))?;

    let clean: String = label
        .chars()
        .map(|c| if c.is_ascii_alphanumeric() || c == '-' || c == '_' { c } else { '-' })
        .collect();
    let tag = if clean.trim_matches('-').is_empty() { "manual" } else { clean.trim_matches('-') };
    let stamp = Local::now().format("%Y%m%d-%H%M%S");
    let zip_path = backups_dir.join(format!("dimensity-{tag}-{stamp}.zip"));

    let file = File::create(&zip_path).map_err(|e| format!("Error creando ZIP: {e}"))?;
    let mut zip = ZipWriter::new(file);
    add_dir_to_zip(&mut zip, &root.join("saves"), "saves")?;
    add_dir_to_zip(&mut zip, &root.join("storage"), "storage")?;
    zip.finish().map_err(|e| e.to_string())?;

    Ok(zip_path.to_string_lossy().into_owned())
}

fn copy_dir_recursive(src: &Path, dst: &Path) -> Result<usize, String> {
    if !src.is_dir() {
        return Ok(0);
    }
    let mut count = 0usize;
    for entry in WalkDir::new(src).into_iter().filter_map(|e| e.ok()) {
        let p = entry.path();
        let rel = p.strip_prefix(src).map_err(|e| e.to_string())?;
        let target = dst.join(rel);
        if p.is_dir() {
            fs::create_dir_all(&target).map_err(|e| e.to_string())?;
        } else if p.is_file() {
            if let Some(par) = target.parent() {
                fs::create_dir_all(par).map_err(|e| e.to_string())?;
            }
            fs::copy(p, &target).map_err(|e| e.to_string())?;
            count += 1;
        }
    }
    Ok(count)
}

pub fn restore_backup(cfg: &LauncherConfig, backup_path: &str) -> Result<String, String> {
    let bp = Path::new(backup_path);
    if !bp.exists() {
        return Err("El respaldo no existe.".into());
    }
    // Always take a safety snapshot first
    let _ = create_backup(cfg, "pre-restore");

    let root = title_root(cfg);
    if bp.is_file() && backup_path.to_ascii_lowercase().ends_with(".zip") {
        let f = File::open(bp).map_err(|e| e.to_string())?;
        let mut archive = ZipArchive::new(f).map_err(|e| e.to_string())?;
        let mut count = 0usize;
        for i in 0..archive.len() {
            let mut entry = archive.by_index(i).map_err(|e| e.to_string())?;
            let Some(enclosed) = entry.enclosed_name().map(|p| p.to_path_buf()) else { continue };
            let out = root.join(enclosed);
            if entry.is_dir() {
                fs::create_dir_all(&out).map_err(|e| e.to_string())?;
            } else {
                if let Some(par) = out.parent() {
                    fs::create_dir_all(par).map_err(|e| e.to_string())?;
                }
                let mut of = File::create(&out).map_err(|e| e.to_string())?;
                io::copy(&mut entry, &mut of).map_err(|e| e.to_string())?;
                count += 1;
            }
        }
        return Ok(format!("Restaurados {count} archivos (con respaldo previo automático)."));
    }

    // Folder backup (e.g. saves-backup-v1-*)
    let mut copied = 0usize;
    if bp.join("saves").is_dir() {
        copied += copy_dir_recursive(&bp.join("saves"), &root.join("saves"))?;
    }
    if bp.join("storage").is_dir() {
        copied += copy_dir_recursive(&bp.join("storage"), &root.join("storage"))?;
    }
    if copied == 0 {
        return Err("La carpeta seleccionada no contiene subcarpetas 'saves' ni 'storage'.".into());
    }
    Ok(format!("Restaurados {copied} archivos desde carpeta (con respaldo previo)."))
}

pub fn import_saves_from_folder(cfg: &LauncherConfig, source_folder: &str) -> Result<String, String> {
    let src = Path::new(source_folder);
    if !src.is_dir() {
        return Err("La carpeta origen no existe.".into());
    }
    let _ = create_backup(cfg, "pre-import");
    let root = title_root(cfg);

    let mut copied = 0usize;
    if src.join("saves").is_dir() {
        copied += copy_dir_recursive(&src.join("saves"), &root.join("saves"))?;
    } else if src.join("0009000000000001").is_dir() {
        copied += copy_dir_recursive(&src.join("0009000000000001"), &root.join("saves").join("0009000000000001"))?;
    }
    if src.join("storage").is_dir() {
        copied += copy_dir_recursive(&src.join("storage"), &root.join("storage"))?;
    }
    if copied == 0 {
        return Err("No se encontraron carpetas 'saves', '0009000000000001' ni 'storage' en el origen.".into());
    }
    Ok(format!("Importados {copied} archivos (copia segura; origen intacto)."))
}
