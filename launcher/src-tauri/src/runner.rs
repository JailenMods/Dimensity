use crate::models::{LauncherConfig, LogEventPayload, ProcessStatePayload};
use std::fs::{self, File};
use std::io::{BufRead, BufReader, Write};
use std::path::Path;
use std::process::{Child, Command, Stdio};
use std::sync::{Arc, Mutex};
use std::time::Instant;
use tauri::{AppHandle, Emitter, Manager};

#[cfg(windows)]
use std::os::windows::process::CommandExt;
#[cfg(windows)]
const CREATE_NO_WINDOW: u32 = 0x0800_0000;

/// Explicitly disallowed entitlement override variables.
const BLOCKED_ENV_VARS: &[&str] = &["LARP_OWNED", "LARP_XSTORE_LOCAL_DURABLE_IDS"];

#[derive(Default)]
pub struct ProcessManager {
    pub game: Arc<Mutex<Option<Child>>>,
    pub task: Arc<Mutex<Option<Child>>>,
}

fn classify_level(line: &str) -> &'static str {
    if line.contains("ERROR") || line.contains("error:") || line.contains("panic") || line.contains("failed") {
        "error"
    } else if line.contains("WARN") || line.contains("warn:") || line.contains("warning") {
        "warn"
    } else {
        "info"
    }
}

fn emit_log(app: &AppHandle, stream: &str, line: impl Into<String>) {
    let s = line.into();
    let level = classify_level(&s).to_owned();
    let _ = app.emit(
        "dimensity://log",
        LogEventPayload {
            stream: stream.to_owned(),
            line: s,
            level,
        },
    );
}

fn clear_larp_env(cmd: &mut Command) {
    for (k, _) in std::env::vars() {
        let up = k.to_ascii_uppercase();
        if up.starts_with("LARP_") || up.starts_with("HUSTLER_") {
            cmd.env_remove(k);
        }
    }
}

pub fn launch_game(
    app: AppHandle,
    pm: &ProcessManager,
    cfg: &LauncherConfig,
    resolution: Option<&str>,
) -> Result<(), String> {
    {
        let guard = pm.game.lock().map_err(|_| "Lock error")?;
        if guard.is_some() {
            return Err("El juego ya está en ejecución.".into());
        }
    }

    let engine = Path::new(&cfg.engine_dir);
    let exe = engine.join("bin").join("hustler.exe");
    if !exe.is_file() {
        return Err(format!("No se encontró {}. Ejecuta la construcción en Sistema.", exe.display()));
    }
    let game_dir = if !cfg.game_dir.is_empty() {
        cfg.game_dir.clone()
    } else {
        fs::read_to_string(engine.join("game-dir.txt"))
            .map_err(|_| "No está configurada la carpeta del juego (game-dir.txt).".to_owned())?
            .trim()
            .to_owned()
    };
    if !Path::new(&game_dir).join("game_scarlett_master.exe").is_file() {
        return Err(format!("No se encontró game_scarlett_master.exe en {game_dir}"));
    }

    let logs_dir = engine.join("logs");
    fs::create_dir_all(&logs_dir).map_err(|e| e.to_string())?;
    fs::create_dir_all(&cfg.data_dir).map_err(|e| e.to_string())?;
    fs::create_dir_all(&cfg.cache_dir).map_err(|e| e.to_string())?;

    let mut cmd = Command::new(&exe);
    clear_larp_env(&mut cmd);
    cmd.current_dir(engine);
    cmd.env("LARP_GAME_DIR", &game_dir);
    cmd.env("LARP_DATA_DIR", &cfg.data_dir);
    cmd.env("LARP_CACHE_DIR", &cfg.cache_dir);

    if !cfg.custom_mods_dir.is_empty() {
        cmd.env("LARP_MODS_DIR", &cfg.custom_mods_dir);
    }

    // Launch-only resolution (from settings.rs: `at_launch()`)
    if let Some(res) = resolution {
        if !res.is_empty() && res != "default" {
            cmd.env("LARP_RESOLUTION", res);
        }
    }

    for (k, v) in &cfg.env_vars {
        let up = k.trim().to_ascii_uppercase();
        if BLOCKED_ENV_VARS.contains(&up.as_str()) {
            continue;
        }
        let val = v.trim();
        if val.is_empty() || val.eq_ignore_ascii_case("default") || val.eq_ignore_ascii_case("auto") {
            continue;
        }
        // Only pass LARP_VSYNC / LARP_NO_TEARING / etc. when explicitly enabled or numeric
        if (up == "LARP_VSYNC"
            || up == "LARP_NO_TEARING"
            || up == "LARP_WEATHER_FIX"
            || up == "LARP_RAIN_FIX"
            || up == "LARP_ANISO_ALL"
            || up == "LARP_PARACHUTE_GUARD"
            || up == "LARP_D3D12_DEBUG"
            || up == "LARP_PC_RENDER_LOOKS"
            || up == "LARP_CLZERO_STATS")
            && val == "0"
        {
            continue;
        }
        if up == "LARP_NO_MODS" && val == "0" {
            continue;
        }
        if (up == "LARP_D3D12_DRED" || up == "LARP_PERF_OVERLAY" || up == "LARP_PC_HEAP_CHECK" || up == "LARP_PC_RENDER_TIMES")
            && (val == "off" || val == "0")
        {
            continue;
        }
        if (up == "LARP_PC_RENDER_PREPARE"
            || up == "LARP_PC_RENDER_LEARN"
            || up == "LARP_PC_RENDER_WAIT"
            || up == "LARP_PC_RENDER_RAYS"
            || up == "LARP_PC_JOB_ORDER"
            || up == "LARP_PATCH_CLZERO"
            || up == "LARP_TITLE_DENOISERS"
            || up == "LARP_MOUSE_RAW_THREAD")
            && val == "1"
        {
            continue;
        }
        cmd.env(&up, val);
    }

    if cfg.skip_to_iis {
        cmd.arg("-skipToIIS");
    }
    for tok in cfg.extra_cli_args.split_whitespace() {
        cmd.arg(tok);
    }

    let log_path = logs_dir.join("play.log");
    let out_file = File::create(&log_path).map_err(|e| format!("No se pudo crear play.log: {e}"))?;
    let err_file = out_file.try_clone().map_err(|e| format!("No se pudo clonar play.log: {e}"))?;
    cmd.stdout(Stdio::from(out_file)).stderr(Stdio::from(err_file));
    #[cfg(windows)]
    cmd.creation_flags(0x0000_0200 | 0x0000_0008); // CREATE_NEW_PROCESS_GROUP | DETACHED_PROCESS

    let child = cmd.spawn().map_err(|e| format!("No se pudo iniciar hustler.exe: {e}"))?;
    let stdout: Option<std::process::ChildStdout> = None;
    let stderr: Option<std::process::ChildStderr> = None;
    let log_writer: Arc<Mutex<Option<File>>> = Arc::new(Mutex::new(None));

    emit_log(&app, "game", ">>> Dimensity: iniciando hustler.exe (entorno LARP_* limpio)");
    let _ = app.emit(
        "dimensity://process",
        ProcessStatePayload {
            kind: "game".into(),
            running: true,
            exit_code: None,
            duration_sec: None,
        },
    );

    if cfg.minimize_on_launch {
        if let Some(w) = app.get_webview_window("main") {
            let _ = w.minimize();
        }
    }

    if let Some(out) = stdout {
        let a = app.clone();
        let lw = log_writer.clone();
        std::thread::spawn(move || {
            for line in BufReader::new(out).lines().map_while(Result::ok) {
                if let Ok(mut g) = lw.lock() {
                    if let Some(ref mut f) = *g {
                        let _ = writeln!(f, "{line}");
                    }
                }
                emit_log(&a, "game", line);
            }
        });
    }
    if let Some(err) = stderr {
        let a = app.clone();
        let lw = log_writer.clone();
        std::thread::spawn(move || {
            for line in BufReader::new(err).lines().map_while(Result::ok) {
                if let Ok(mut g) = lw.lock() {
                    if let Some(ref mut f) = *g {
                        let _ = writeln!(f, "{line}");
                    }
                }
                emit_log(&a, "game", line);
            }
        });
    }

    {
        let mut guard = pm.game.lock().map_err(|_| "Lock error")?;
        *guard = Some(child);
    }

    let slot = pm.game.clone();
    let started = Instant::now();
    std::thread::spawn(move || {
        loop {
            std::thread::sleep(std::time::Duration::from_millis(500));
            let done = {
                let mut g = match slot.lock() {
                    Ok(g) => g,
                    Err(_) => break,
                };
                match g.as_mut() {
                    Some(c) => match c.try_wait() {
                        Ok(Some(st)) => {
                            *g = None;
                            Some(st.code())
                        }
                        Ok(None) => None,
                        Err(_) => {
                            *g = None;
                            Some(None)
                        }
                    },
                    None => break,
                }
            };
            if let Some(code) = done {
                let dur = started.elapsed().as_secs();
                emit_log(&app, "game", format!(">>> hustler.exe finalizó con código {:?} ({dur}s)", code));
                let _ = app.emit(
                    "dimensity://process",
                    ProcessStatePayload {
                        kind: "game".into(),
                        running: false,
                        exit_code: code,
                        duration_sec: Some(dur),
                    },
                );
                if let Some(w) = app.get_webview_window("main") {
                    let _ = w.unminimize();
                }
                break;
            }
        }
    });

    Ok(())
}

pub fn stop_game(pm: &ProcessManager) -> Result<(), String> {
    let mut g = pm.game.lock().map_err(|_| "Lock error")?;
    if let Some(ref mut child) = *g {
        child.kill().map_err(|e| format!("No se pudo cerrar el proceso: {e}"))?;
        let _ = child.wait();
        *g = None;
    }
    Ok(())
}

pub fn run_compile_pipelines(
    app: AppHandle,
    pm: &ProcessManager,
    cfg: &LauncherConfig,
    threads: usize,
) -> Result<(), String> {
    {
        if pm.task.lock().map_err(|_| "Lock")?.is_some() || pm.game.lock().map_err(|_| "Lock")?.is_some() {
            return Err("Ya hay una tarea o el juego en ejecución.".into());
        }
    }
    let engine = Path::new(&cfg.engine_dir);
    let exe = engine.join("bin").join("hustler.exe");
    if !exe.is_file() {
        return Err("No existe bin/hustler.exe.".into());
    }
    let logs_dir = engine.join("logs");
    fs::create_dir_all(&logs_dir).map_err(|e| e.to_string())?;

    let mut cmd = Command::new(&exe);
    clear_larp_env(&mut cmd);
    cmd.current_dir(engine)
        .env("LARP_GAME_DIR", &cfg.game_dir)
        .env("LARP_DATA_DIR", &cfg.data_dir)
        .env("LARP_CACHE_DIR", &cfg.cache_dir)
        .env("LARP_NO_MODS", "1")
        .env("LARP_PC_RENDER_COMPILE", threads.max(1).to_string())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped());
    #[cfg(windows)]
    cmd.creation_flags(CREATE_NO_WINDOW);

    spawn_task_stream(app, pm, cmd, "compile", Some(logs_dir.join("compile.log")))
}

pub fn run_build_program(
    app: AppHandle,
    pm: &ProcessManager,
    cfg: &LauncherConfig,
) -> Result<(), String> {
    let engine = Path::new(&cfg.engine_dir);
    let builder = engine.join("bin").join("hustler_builder.exe");
    let src_exe = Path::new(&cfg.game_dir).join("game_scarlett_master.exe");
    let out_exe = engine.join("bin").join("hustler.exe");
    if !builder.is_file() {
        return Err("No se encontró bin/hustler_builder.exe.".into());
    }
    if !src_exe.is_file() {
        return Err("No se encontró game_scarlett_master.exe en la carpeta del juego.".into());
    }
    let _ = fs::write(engine.join("game-dir.txt"), format!("{}\r\n", cfg.game_dir));

    let mut cmd = Command::new(&builder);
    cmd.current_dir(engine)
        .args(["pc-program"])
        .arg(&src_exe)
        .arg(&out_exe)
        .arg("d137")
        .stdout(Stdio::piped())
        .stderr(Stdio::piped());
    #[cfg(windows)]
    cmd.creation_flags(CREATE_NO_WINDOW);

    spawn_task_stream(app, pm, cmd, "build", None)
}

fn spawn_task_stream(
    app: AppHandle,
    pm: &ProcessManager,
    mut cmd: Command,
    kind: &'static str,
    log_path: Option<std::path::PathBuf>,
) -> Result<(), String> {
    let mut child = cmd.spawn().map_err(|e| format!("Error iniciando tarea {kind}: {e}"))?;
    let stdout = child.stdout.take();
    let stderr = child.stderr.take();
    let log_file = log_path.and_then(|p| File::create(p).ok());
    let lw = Arc::new(Mutex::new(log_file));

    emit_log(&app, kind, format!(">>> Dimensity: iniciando tarea '{kind}'..."));
    let _ = app.emit(
        "dimensity://process",
        ProcessStatePayload {
            kind: kind.into(),
            running: true,
            exit_code: None,
            duration_sec: None,
        },
    );

    for stream in [stdout.map(|s| Box::new(BufReader::new(s)) as Box<dyn BufRead + Send>), stderr.map(|s| Box::new(BufReader::new(s)) as Box<dyn BufRead + Send>)].into_iter().flatten() {
        let a = app.clone();
        let lwc = lw.clone();
        std::thread::spawn(move || {
            for line in stream.lines().map_while(Result::ok) {
                if let Ok(mut g) = lwc.lock() {
                    if let Some(ref mut f) = *g {
                        let _ = writeln!(f, "{line}");
                    }
                }
                emit_log(&a, kind, line);
            }
        });
    }

    *pm.task.lock().map_err(|_| "Lock")? = Some(child);
    let slot = pm.task.clone();
    let started = Instant::now();
    std::thread::spawn(move || {
        loop {
            std::thread::sleep(std::time::Duration::from_millis(400));
            let done = {
                let mut g = match slot.lock() { Ok(g) => g, Err(_) => break };
                match g.as_mut() {
                    Some(c) => match c.try_wait() {
                        Ok(Some(st)) => { *g = None; Some(st.code()) }
                        Ok(None) => None,
                        Err(_) => { *g = None; Some(None) }
                    },
                    None => break,
                }
            };
            if let Some(code) = done {
                let dur = started.elapsed().as_secs();
                emit_log(&app, kind, format!(">>> Tarea '{kind}' finalizó con código {:?} ({dur}s)", code));
                let _ = app.emit(
                    "dimensity://process",
                    ProcessStatePayload {
                        kind: kind.into(),
                        running: false,
                        exit_code: code,
                        duration_sec: Some(dur),
                    },
                );
                break;
            }
        }
    });
    Ok(())
}

pub fn run_elevated_script(_engine_dir: &str, script_name: &str) -> Result<(), String> {
    #[cfg(windows)]
    {
        let action = match script_name {
            "FIX-STUTTER.cmd" => {
                r"New-Item -Path ''HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\AppModelUnlock'' -Force | Out-Null; Set-ItemProperty -Path ''HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\AppModelUnlock'' -Name ''AllowDevelopmentWithoutDevLicense'' -Value 0 -Type DWord -Force"
            }
            "NO-LOW-ADDRESSES-FIX.cmd" => {
                "Set-ProcessMitigation -Name ''hustler.exe'' -Enable BottomUp,HighEntropy"
            }
            _ => return Err("Acción de sistema no permitida.".into()),
        };
        let ps = format!(
            "Start-Process -FilePath 'powershell.exe' -Verb RunAs -WindowStyle Hidden -ArgumentList '-NoProfile -ExecutionPolicy Bypass -Command {action}'"
        );
        let mut cmd = Command::new("powershell");
        cmd.args(["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", &ps])
            .creation_flags(CREATE_NO_WINDOW);
        cmd.spawn().map_err(|e| format!("No se pudo ejecutar con permisos de administrador: {e}"))?;
        Ok(())
    }
    #[cfg(not(windows))]
    {
        let _ = script_name;
        Err("Solo disponible en Windows.".into())
    }
}

pub fn open_in_explorer(path: &str) -> Result<(), String> {
    let p = Path::new(path);
    if !p.exists() {
        return Err(format!("La ruta no existe: {path}"));
    }
    #[cfg(windows)]
    {
        let mut cmd = Command::new("explorer");
        if p.is_file() {
            cmd.arg(format!("/select,{}", p.display()));
        } else {
            cmd.arg(p);
        }
        cmd.spawn().map_err(|e| e.to_string())?;
        Ok(())
    }
    #[cfg(not(windows))]
    {
        Err("Solo disponible en Windows.".into())
    }
}
