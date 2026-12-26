use crate::models::{HardwareInfo, InstallStatus, LauncherConfig};
use std::fs;
use std::path::Path;
use std::process::Command;
use sysinfo::System;
use walkdir::WalkDir;

#[cfg(windows)]
use std::os::windows::process::CommandExt;
#[cfg(windows)]
const CREATE_NO_WINDOW: u32 = 0x0800_0000;

fn host_has_clzero() -> bool {
    #[cfg(any(target_arch = "x86_64", target_arch = "x86"))]
    {
        #[cfg(target_arch = "x86_64")]
        let max_ext = std::arch::x86_64::__cpuid(0x8000_0000).eax;
        #[cfg(target_arch = "x86")]
        let max_ext = std::arch::x86::__cpuid(0x8000_0000).eax;
        if max_ext < 0x8000_0008 {
            return false;
        }
        #[cfg(target_arch = "x86_64")]
        let ext = std::arch::x86_64::__cpuid(0x8000_0008);
        #[cfg(target_arch = "x86")]
        let ext = std::arch::x86::__cpuid(0x8000_0008);
        (ext.ebx & 1) != 0
    }
    #[cfg(not(any(target_arch = "x86_64", target_arch = "x86")))]
    {
        false
    }
}

fn host_has_avx2() -> bool {
    #[cfg(any(target_arch = "x86_64", target_arch = "x86"))]
    {
        std::arch::is_x86_feature_detected!("avx2")
    }
    #[cfg(not(any(target_arch = "x86_64", target_arch = "x86")))]
    {
        false
    }
}

pub fn probe_hardware() -> HardwareInfo {
    let mut sys = System::new();
    sys.refresh_cpu_all();
    sys.refresh_memory();

    let cpu_name = sys
        .cpus()
        .first()
        .map(|c| c.brand().trim().to_owned())
        .unwrap_or_else(|| "Unknown CPU".into());
    let cpu_cores_logical = sys.cpus().len();
    let ram_total_gb = (sys.total_memory() as f64) / (1024.0 * 1024.0 * 1024.0);
    let ram_available_gb = (sys.available_memory() as f64) / (1024.0 * 1024.0 * 1024.0);
    let os_name = System::long_os_version().unwrap_or_else(|| "Windows".into());

    let mut info = HardwareInfo {
        cpu_name,
        cpu_cores_logical,
        cpu_has_avx2: host_has_avx2(),
        cpu_has_clzero: host_has_clzero(),
        ram_total_gb: (ram_total_gb * 10.0).round() / 10.0,
        ram_available_gb: (ram_available_gb * 10.0).round() / 10.0,
        gpu_name: "Detectando...".into(),
        gpu_vram_mb: 8192,
        gpu_driver: String::new(),
        os_name,
        developer_mode_on: None,
        aslr_bottom_up: "UNKNOWN".into(),
        aslr_high_entropy: "UNKNOWN".into(),
        primary_res: "1920x1080".into(),
        primary_hz: 60,
    };

    #[cfg(windows)]
    {
        let script = r#"
$ErrorActionPreference = 'SilentlyContinue'
$gpus = @()
Get-ChildItem 'HKLM:\SYSTEM\ControlSet001\Control\Class\{4d36e968-e325-11ce-bfc1-08002be10318}' | Where-Object { $_.PSChildName -match '^\d{4}$' } | ForEach-Object {
  $p = Get-ItemProperty $_.PSPath
  $desc = $p.DriverDesc
  if ($desc) {
    $mem = 0
    if ($p.'HardwareInformation.qwMemorySize') {
      $raw = $p.'HardwareInformation.qwMemorySize'
      if ($raw -is [byte[]]) { $mem = [BitConverter]::ToUInt64($raw, 0) } else { $mem = [uint64]$raw }
    } elseif ($p.'HardwareInformation.MemorySize') {
      $raw = $p.'HardwareInformation.MemorySize'
      if ($raw -is [byte[]]) { $mem = [BitConverter]::ToUInt32($raw, 0) } else { $mem = [uint64]$raw }
    }
    $gpus += [pscustomobject]@{ Name=$desc; MemMB=[math]::Round($mem/1MB); Driver=[string]$p.DriverVersion }
  }
}
$best = $gpus | Sort-Object MemMB -Descending | Select-Object -First 1
$vc = Get-CimInstance Win32_VideoController | Where-Object { $_.CurrentHorizontalResolution -gt 0 } | Select-Object -First 1
$dev = (Get-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\AppModelUnlock' -Name AllowDevelopmentWithoutDevLicense).AllowDevelopmentWithoutDevLicense
$aslr = Get-ProcessMitigation -Name 'hustler.exe' | Select-Object -ExpandProperty Aslr
[pscustomobject]@{
  gpuName = if ($best) { $best.Name } elseif ($vc) { $vc.Name } else { 'Unknown GPU' }
  gpuVramMb = if ($best -and $best.MemMB -gt 0) { [int64]$best.MemMB } elseif ($vc) { [int64][math]::Round($vc.AdapterRAM/1MB) } else { 0 }
  gpuDriver = if ($best) { $best.Driver } elseif ($vc) { $vc.DriverVersion } else { '' }
  res = if ($vc) { "$($vc.CurrentHorizontalResolution)x$($vc.CurrentVerticalResolution)" } else { '1920x1080' }
  hz = if ($vc -and $vc.CurrentRefreshRate) { [int]$vc.CurrentRefreshRate } else { 60 }
  devMode = if ($null -ne $dev) { [bool]($dev -ne 0) } else { $null }
  bottomUp = if ($aslr -and $aslr.BottomUp) { $aslr.BottomUp.ToString() } else { 'NOTSET' }
  highEntropy = if ($aslr -and $aslr.HighEntropy) { $aslr.HighEntropy.ToString() } else { 'NOTSET' }
} | ConvertTo-Json -Compress
"#;
        let mut cmd = Command::new("powershell");
        cmd.args(["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", script])
            .creation_flags(CREATE_NO_WINDOW);
        if let Ok(out) = cmd.output() {
            if let Ok(text) = String::from_utf8(out.stdout) {
                if let Ok(val) = serde_json::from_str::<serde_json::Value>(text.trim()) {
                    if let Some(s) = val.get("gpuName").and_then(|v| v.as_str()) {
                        info.gpu_name = s.to_owned();
                    }
                    if let Some(n) = val.get("gpuVramMb").and_then(|v| v.as_u64()) {
                        if n > 0 {
                            info.gpu_vram_mb = n;
                        }
                    }
                    if let Some(s) = val.get("gpuDriver").and_then(|v| v.as_str()) {
                        info.gpu_driver = s.to_owned();
                    }
                    if let Some(s) = val.get("res").and_then(|v| v.as_str()) {
                        info.primary_res = s.to_owned();
                    }
                    if let Some(n) = val.get("hz").and_then(|v| v.as_u64()) {
                        info.primary_hz = n as u32;
                    }
                    info.developer_mode_on = val.get("devMode").and_then(|v| v.as_bool());
                    if let Some(s) = val.get("bottomUp").and_then(|v| v.as_str()) {
                        info.aslr_bottom_up = s.to_owned();
                    }
                    if let Some(s) = val.get("highEntropy").and_then(|v| v.as_str()) {
                        info.aslr_high_entropy = s.to_owned();
                    }
                }
            }
        }
    }

    info
}

fn dir_size_mb(path: &Path) -> f64 {
    if !path.is_dir() {
        return 0.0;
    }
    let total: u64 = WalkDir::new(path)
        .into_iter()
        .filter_map(|e| e.ok())
        .filter_map(|e| e.metadata().ok())
        .filter(|m| m.is_file())
        .map(|m| m.len())
        .sum();
    ((total as f64) / (1024.0 * 1024.0) * 10.0).round() / 10.0
}

pub fn check_install_status(cfg: &LauncherConfig) -> InstallStatus {
    let engine = Path::new(&cfg.engine_dir);
    let bin = engine.join("bin");
    let has_engine_dir = !cfg.engine_dir.is_empty() && engine.is_dir();

    let game_dir_txt = fs::read_to_string(engine.join("game-dir.txt"))
        .ok()
        .map(|s| s.trim().trim_matches('"').to_owned())
        .filter(|s| !s.is_empty());

    let effective_game = if !cfg.game_dir.is_empty() {
        Path::new(&cfg.game_dir).to_path_buf()
    } else if let Some(ref g) = game_dir_txt {
        Path::new(g).to_path_buf()
    } else {
        Path::new("").to_path_buf()
    };

    let ini_path = Path::new(&cfg.data_dir).join("7952987A").join("settings.ini");
    let cache_root = Path::new(&cfg.cache_dir);
    let pipelines_pc = cache_root.join("pipelines").join("pc");

    let mut has_ready_marker = false;
    let mut has_compiled_cache = false;
    if pipelines_pc.is_dir() {
        if let Ok(rd) = fs::read_dir(&pipelines_pc) {
            for entry in rd.flatten() {
                let name = entry.file_name().to_string_lossy().to_ascii_lowercase();
                if name.starts_with("ready-") && name.ends_with(".bin") {
                    has_ready_marker = true;
                }
                if name == "pipelines.bin" || name.starts_with("finished-") {
                    has_compiled_cache = true;
                }
            }
        }
    }

    let start_cmd_overrides = Vec::new();

    let d3ds = std::env::var("LOCALAPPDATA")
        .map(|l| Path::new(&l).join("D3DSCache"))
        .unwrap_or_default();

    InstallStatus {
        has_engine_dir,
        has_hustler_exe: has_engine_dir && bin.join("hustler.exe").is_file(),
        has_builder_exe: has_engine_dir && bin.join("hustler_builder.exe").is_file(),
        has_game_dll: has_engine_dir && bin.join("hustler_game.dll").is_file(),
        has_render_pack: has_engine_dir && bin.join("render.pack").is_file(),
        has_render_pipelines: has_engine_dir && bin.join("render.pipelines").is_file(),
        has_game_dump: !effective_game.as_os_str().is_empty()
            && effective_game.join("game_scarlett_master.exe").is_file(),
        has_settings_ini: ini_path.is_file(),
        has_compiled_cache,
        has_ready_marker,
        start_cmd_overrides,
        cache_pipelines_mb: dir_size_mb(&cache_root.join("pipelines")),
        cache_dstorage_mb: dir_size_mb(&cache_root.join("dstorage")),
        cache_images_mb: dir_size_mb(&cache_root.join("images")),
        d3ds_cache_mb: dir_size_mb(&d3ds),
        game_dir_txt,
    }
}

pub fn has_engine_bin(dir: &Path) -> bool {
    dir.join("bin").join("hustler_game.dll").is_file() || dir.join("bin").join("hustler.exe").is_file()
}

/// Returns the executable's own folder when Dimensity.exe sits right next to `bin/`.
pub fn exe_portable_engine_dir() -> Option<String> {
    let dir = std::env::current_exe().ok()?.parent()?.to_path_buf();
    has_engine_bin(&dir).then(|| dir.to_string_lossy().into_owned())
}

pub fn auto_detect_engine_dir() -> Option<String> {
    let candidates = [
        std::env::current_exe().ok().and_then(|p| p.parent().map(|d| d.to_path_buf())),
        std::env::current_exe().ok().and_then(|p| p.parent().and_then(|d| d.parent()).map(|d| d.to_path_buf())),
    ];
    for cand in candidates.into_iter().flatten() {
        if has_engine_bin(&cand) {
            return Some(cand.to_string_lossy().into_owned());
        }
    }
    None
}
