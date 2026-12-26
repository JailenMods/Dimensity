//! Dimensity Runtime v0.4 overlays: F9 sleek horizontal HUD and F10 Control Center.
//! SPDX-License-Identifier: GPL-3.0-or-later — Derivado de Hustler (d137). Ver LICENSE y NOTICE.md.
mod controls;
mod figures;
mod hud;
mod i18n;
mod load;
mod menu;
mod page;
mod paint;
mod ui;
pub(crate) mod waiting;

use std::ptr::null_mut;
use std::sync::atomic::{AtomicBool, AtomicI32, AtomicU8, AtomicU64, Ordering::*};
use std::sync::mpsc::{Receiver, RecvTimeoutError, Sender, channel};
use std::sync::{Arc, Mutex, MutexGuard, OnceLock, PoisonError};
use std::time::{Duration, Instant};

use hustler_input::{mnk, pad};
use windows_sys::Win32::Foundation::{HWND, LPARAM, POINT, RECT};
use windows_sys::Win32::Graphics::Gdi::ScreenToClient;
use windows_sys::Win32::System::Threading::GetCurrentProcessId;
use windows_sys::Win32::UI::Input::KeyboardAndMouse::{GetAsyncKeyState, MAPVK_VSC_TO_VK_EX, MapVirtualKeyW};
use windows_sys::Win32::UI::WindowsAndMessaging::{
    CURSORINFO, EnumWindows, GetClientRect, GetCursorInfo, GetCursorPos, GetForegroundWindow, GetWindowThreadProcessId, IDC_ARROW, IsWindowVisible,
    LoadCursorW, PostMessageW, SetCursor, ShowCursor, WM_CHAR, WM_CLOSE, WM_KEYDOWN, WM_KEYUP, WM_SYSCHAR, WM_SYSKEYDOWN, WM_SYSKEYUP,
};

use crate::{render, settings};
use hud::Figures;
use load::Load;
use page::Page;
use ui::{Act, Do, Is, Item, Leaf, Telemetry, Ui};

const WM_SETCURSOR_MSG: u32 = 0x0020;
const WM_MOUSEMOVE_MSG: u32 = 0x0200;
const WM_LBUTTONDOWN_MSG: u32 = 0x0201;
const WM_LBUTTONUP_MSG: u32 = 0x0202;
const WM_RBUTTONDOWN_MSG: u32 = 0x0204;
const WM_RBUTTONUP_MSG: u32 = 0x0205;
const WM_MOUSEWHEEL_MSG: u32 = 0x020A;

/// A panel as it lies over a picture.
pub(crate) struct Pane {
    pub(crate) at: [u32; 2],
    pub(crate) size: [u32; 2],
    pub(crate) texels: Vec<u32>,
}

static OPEN: AtomicBool = AtomicBool::new(false);
static LISTENING: AtomicBool = AtomicBool::new(false);
static CURSOR_DELTA: AtomicI32 = AtomicI32::new(0);
static FIGURES: AtomicU8 = AtomicU8::new(0);
static PICTURE: AtomicU64 = AtomicU64::new(0);
static ANY: AtomicBool = AtomicBool::new(false);
static NEEDS_RESTART: AtomicBool = AtomicBool::new(false);
static SHOW_EXPERT: AtomicBool = AtomicBool::new(false);
static PANES: Mutex<Vec<Arc<Pane>>> = Mutex::new(Vec::new());
static THREAD: OnceLock<Sender<Event>> = OnceLock::new();

const KEY_OVERLAY: &str = "dim_overlay";
const KEY_EXPERT: &str = "dim_expert";
const KEY_RESTART: &str = "dim_restart";
const KEY_EXIT: &str = "dim_exit";
const KEY_PRESET_CRISP: &str = "dim_preset_crisp";
const KEY_PRESET_BAL: &str = "dim_preset_bal";
const KEY_PRESET_QUAL: &str = "dim_preset_qual";
const KEY_RESET_SAFE: &str = "dim_reset_safe";
const KEY_RESET_PIC: &str = "dim_reset_pic";
const KEY_RESET_ENG: &str = "dim_reset_eng";

const SYSTEM_KEYS: &[&str] = &["console_profile", "subrender_workers", "panel_scale", "panel_side"];
const DISPLAY_KEYS: &[&str] = &[
    "resolution",
    "display_mode",
    "hdr",
    "frame_rate",
    "sync_interval",
    "upscaler",
    "upscaler_mode",
    "dlss_preset",
    "frame_generation",
    "frame_generator",
    "reflex",
    "gamma",
];
const PAD_KEYS: &[&str] = &[
    "pad_left_deadzone",
    "pad_right_deadzone",
    "left_stick_curve",
    "right_stick_curve",
    "pad_right_sens",
    "pad_invert_y",
    "pad_trigger_deadzone",
    "pad_swap_sticks",
    "pad_rumble_scale",
    "pad_lightbar",
    "pad_trigger_strength",
    "pad_touchpad",
];

enum Event {
    Changed,
    Key { vk: u8, again: bool },
    Wheel(i32),
}

fn lock<T>(of: &Mutex<T>) -> MutexGuard<'_, T> {
    of.lock().unwrap_or_else(PoisonError::into_inner)
}

fn tell(event: Event) {
    if let Some(thread) = THREAD.get() {
        let _ = thread.send(event);
    }
}

fn os_cursor_visible() -> bool {
    unsafe {
        let mut ci: CURSORINFO = std::mem::zeroed();
        ci.cbSize = size_of::<CURSORINFO>() as u32;
        GetCursorInfo(&mut ci) != 0 && (ci.flags & 1) != 0
    }
}

/// Must be called on the window thread (inside `message()`).
fn ensure_os_cursor_shown() {
    unsafe {
        if !os_cursor_visible() {
            let mut guard = 0;
            while !os_cursor_visible() && guard < 12 && CURSOR_DELTA.load(Relaxed) < 16 {
                ShowCursor(1);
                CURSOR_DELTA.fetch_add(1, Relaxed);
                guard += 1;
            }
        }
        SetCursor(LoadCursorW(null_mut(), IDC_ARROW));
    }
}

/// Restores whatever `ShowCursor(1)` count we added on the window thread.
fn restore_os_cursor() {
    let added = CURSOR_DELTA.swap(0, Relaxed);
    if added > 0 {
        unsafe {
            for _ in 0..added {
                ShowCursor(0);
            }
        }
    }
}

pub fn install() {
    let (say, heard) = channel();
    match std::thread::Builder::new().name("pc-panels".into()).spawn(move || Panels::default().run(&heard)) {
        Ok(_) => _ = THREAD.set(say),
        Err(e) => tracing::warn!("panels: there are none: {e}"),
    }
    let begins = std::env::var("LARP_PERF_OVERLAY").unwrap_or_default();
    let figures = match begins.trim().to_ascii_lowercase().as_str() {
        "" | "0" | "off" => 0,
        "mini" | "small" | "simple" | "compact" | "pill" => 1,
        "bar" | "barra" | "cinta" => 2,
        _ => 3,
    };
    FIGURES.store(figures, Relaxed);
    if figures > 0 {
        tell(Event::Changed);
    }
}

pub fn open() -> bool {
    OPEN.load(Relaxed)
}

pub(crate) fn over(size: [u32; 2]) -> Vec<Arc<Pane>> {
    let picture = u64::from(size[0]) << 32 | u64::from(size[1]);
    if PICTURE.load(Relaxed) != picture {
        PICTURE.store(picture, Relaxed);
        tell(Event::Changed);
    }
    if ANY.load(Acquire) { lock(&PANES).clone() } else { Vec::new() }
}

pub(crate) fn message(message: u32, wparam: usize, lparam: isize) -> bool {
    const F9: usize = 0x78;
    const F10: usize = 0x79;
    const STILL_DOWN: isize = 1 << 30;
    if THREAD.get().is_none() {
        return false;
    }

    // If menu was closed from Esc/B/Close button on the background thread, restore OS cursor count here.
    if !open() && CURSOR_DELTA.load(Relaxed) > 0 && matches!(message, WM_SETCURSOR_MSG | WM_MOUSEMOVE_MSG | WM_KEYDOWN) {
        restore_os_cursor();
    }

    let down = matches!(message, WM_KEYDOWN | WM_SYSKEYDOWN);
    let again = lparam & STILL_DOWN != 0;
    match (wparam, message) {
        (F9 | F10, WM_KEYUP | WM_SYSKEYUP) => true,
        (F9, _) if down => {
            if !again {
                FIGURES.store((FIGURES.load(Relaxed) + 1) % 4, Relaxed);
                tell(Event::Changed);
            }
            true
        }
        (F10, _) if down => {
            if !again {
                let now_open = !OPEN.fetch_xor(true, Relaxed);
                if now_open {
                    ensure_os_cursor_shown();
                } else {
                    restore_os_cursor();
                }
                tell(Event::Changed);
            }
            true
        }
        (_, WM_SETCURSOR_MSG) if open() => {
            ensure_os_cursor_shown();
            true
        }
        (_, WM_MOUSEWHEEL_MSG) if open() => {
            let delta = ((wparam >> 16) as i16) as i32;
            tell(Event::Wheel(delta));
            true
        }
        (_, WM_MOUSEMOVE_MSG | WM_LBUTTONDOWN_MSG | WM_LBUTTONUP_MSG | WM_RBUTTONDOWN_MSG | WM_RBUTTONUP_MSG) if open() && !LISTENING.load(Relaxed) => true,
        (_, WM_KEYUP | WM_SYSKEYUP | WM_CHAR | WM_SYSCHAR) => open(),
        _ if down && open() => {
            tell(Event::Key { vk: which(wparam, lparam), again });
            true
        }
        _ => false,
    }
}

fn which(wparam: usize, lparam: isize) -> u8 {
    const EXTENDED: isize = 1 << 24;
    const SHIFT: usize = 0x10;
    const CONTROL: usize = 0x11;
    const ALT: usize = 0x12;
    let right = lparam & EXTENDED != 0;
    match wparam {
        SHIFT => match unsafe { MapVirtualKeyW((lparam >> 16 & 0xff) as u32, MAPVK_VSC_TO_VK_EX) } {
            0xa1 => 0xa1,
            _ => 0xa0,
        },
        CONTROL => 0xa2 + u8::from(right),
        ALT => 0xa4 + u8::from(right),
        other => other as u8,
    }
}

fn wanted(vk: u8, again: bool) -> Option<Do> {
    let what = match vk {
        0x26 => Do::Up,
        0x28 => Do::Down,
        0x25 => Do::Left,
        0x27 => Do::Right,
        0x0d => Do::Enter,
        0x1b => Do::Back,
        0x20 => Do::Apply,
        0x21 => Do::LeafBefore,
        0x22 | 0x09 => Do::LeafAfter,
        _ => return None,
    };
    (!again || matches!(what, Do::Up | Do::Down | Do::Left | Do::Right)).then_some(what)
}

#[derive(Default)]
struct Pads {
    held: Option<u32>,
    again: Option<(u32, Instant)>,
}

impl Pads {
    const DIRECTIONS: u32 = pad::UP | pad::DOWN | pad::LEFT | pad::RIGHT;
    const FIRST: Duration = Duration::from_millis(350);
    const EVERY: Duration = Duration::from_millis(90);

    fn buttons(now: &pad::PadState) -> u32 {
        let far = |v: f32, less: u32, more: u32| match v {
            ..=-0.6 => less,
            0.6.. => more,
            _ => 0,
        };
        now.buttons | far(now.left_y, pad::DOWN, pad::UP) | far(now.left_x, pad::LEFT, pad::RIGHT)
    }

    fn read(&mut self, buttons: u32, now: Instant) -> Option<Do> {
        let before = self.held.replace(buttons).unwrap_or(buttons);
        let new = buttons & !before;
        let mut what = new;
        if new & Self::DIRECTIONS != 0 {
            self.again = Some((new & Self::DIRECTIONS, now + Self::FIRST));
        } else if let Some((which, at)) = self.again {
            if buttons & which == 0 {
                self.again = None;
            } else if now >= at {
                self.again = Some((which, now + Self::EVERY));
                what |= which;
            }
        }
        let all = [
            (pad::UP, Do::Up),
            (pad::DOWN, Do::Down),
            (pad::LEFT, Do::Left),
            (pad::RIGHT, Do::Right),
            (pad::A, Do::Enter),
            (pad::B, Do::Back),
            (pad::X, Do::Apply),
            (pad::LEFT_SHOULDER, Do::LeafBefore),
            (pad::RIGHT_SHOULDER, Do::LeafAfter),
        ];
        all.iter().find(|(button, _)| what & button != 0).map(|&(_, what)| what)
    }
}

fn leaves() -> Vec<Leaf> {
    use larp_game::settings::Page as SettingPage;
    let all = settings::shown();
    let find_item = |key: &str| all.iter().find(|o| o.def.key == key).map(item);

    let ov_at = usize::from(FIGURES.load(Relaxed).min(3));
    let expert_at = usize::from(SHOW_EXPERT.load(Relaxed));

    // 1. Inicio
    let home = vec![Item {
        key: KEY_OVERLAY,
        label: "Monitor FPS (F9)",
        about: "Alterna entre Apagado, Píldora, Cinta horizontal y Gráfica horizontal.".into(),
        when: None,
        is: Is::One {
            of: vec!["off".into(), "Píldora".into(), "Cinta".into(), "Gráfica".into()],
            at: ov_at,
        },
    }];

    // 2. Gráficos
    let display: Vec<Item> = DISPLAY_KEYS.iter().filter_map(|k| find_item(k)).collect();

    // 3. Calidad
    let world: Vec<Item> = all
        .iter()
        .filter(|o| {
            o.def.page == SettingPage::Picture
                && !SYSTEM_KEYS.contains(&o.def.key)
                && !DISPLAY_KEYS.contains(&o.def.key)
                && !PAD_KEYS.contains(&o.def.key)
        })
        .map(item)
        .collect();

    // 4. Mando
    let pad_items: Vec<Item> = PAD_KEYS.iter().filter_map(|k| find_item(k)).collect();

    // 5. Teclado
    let mut kbm = controls::leaf();
    kbm.name = "Teclado";

    // 6. Sistema
    let vram_str = render::card_memory_used().map_or_else(
        || "n/a".into(),
        |[used, budget]| {
            let pct = (used as f64 / budget.max(1) as f64 * 100.0).round() as u32;
            format!("{:.1} / {:.1} GB ({pct}%)", used as f64 / 1073741824.0, budget as f64 / 1073741824.0)
        },
    );
    let gpu_str = render::card_busy().map_or_else(|| "n/a".into(), |b| format!("{b:.0}%"));
    let pipes_str = render::pipelines_waiting().to_string();

    let mut system = Vec::new();
    for key in ["console_profile", "subrender_workers", "panel_scale", "panel_side"] {
        if let Some(it) = find_item(key) {
            system.push(it);
        }
    }
    system.push(Item {
        key: KEY_EXPERT,
        label: "Mostrar pestaña Avanzado",
        about: "Activa el acceso a las 81 opciones internas del motor (solo expertos).".into(),
        when: None,
        is: Is::One { of: vec!["off".into(), "on".into()], at: expert_at },
    });
    system.push(Item {
        key: "sys_runtime",
        label: "Versión del runtime",
        about: "Fork Dimensity Runtime (GPL-3.0-or-later) sobre el núcleo Hustler d137.".into(),
        when: None,
        is: Is::Fixed { value: format!("v0.4 ({})", option_env!("HUSTLER_BUILD_ID").unwrap_or("d137")), by: "RUNTIME" },
    });
    system.push(Item {
        key: "sys_console",
        label: "Consola activa ahora",
        about: "Perfil de consola cargado en esta sesión.".into(),
        when: None,
        is: Is::Fixed { value: crate::start::active_console().into(), by: "BOOT" },
    });
    system.push(Item {
        key: "sys_vram",
        label: "Uso de VRAM",
        about: "Memoria de video ocupada frente al límite asignado por Windows.".into(),
        when: None,
        is: Is::Fixed { value: vram_str, by: "DXGI" },
    });
    system.push(Item {
        key: "sys_gpu",
        label: "Carga de GPU",
        about: "Porcentaje de uso actual de la tarjeta gráfica.".into(),
        when: None,
        is: Is::Fixed { value: gpu_str, by: "DXGI" },
    });
    system.push(Item {
        key: "sys_pipes",
        label: "Shaders compilando",
        about: "Cantidad de pipelines esperando compilación en segundo plano.".into(),
        when: None,
        is: Is::Fixed { value: pipes_str, by: "RENDER" },
    });
    system.push(Item {
        key: KEY_RESET_SAFE,
        label: "Restaurar gráficos seguros",
        about: "Vuelve el motor a valores nativos y aplica el perfil Nítido (1080p, DLSS Calidad, texturas completas).".into(),
        when: Some("Requiere reinicio."),
        is: Is::Does,
    });
    system.push(Item {
        key: KEY_RESET_PIC,
        label: "Restablecer Gráficos y Calidad",
        about: "Borra los ajustes de Gráficos y Calidad en settings.ini (mantiene mando y teclas).".into(),
        when: Some("Requiere reinicio."),
        is: Is::Does,
    });
    system.push(Item {
        key: KEY_RESET_ENG,
        label: "Restablecer motor (avanzado)",
        about: "Devuelve los 81 ajustes internos del motor a su valor nativo.".into(),
        when: Some("Requiere reinicio."),
        is: Is::Does,
    });
    system.push(Item {
        key: KEY_RESTART,
        label: "Guardar y reiniciar juego",
        about: "Cierra el juego de forma limpia para guardar y lo vuelve a abrir automáticamente.".into(),
        when: None,
        is: Is::Does,
    });
    system.push(Item {
        key: KEY_EXIT,
        label: "Cerrar juego",
        about: "Cierra la ventana de forma limpia para guardar partidas y salir al escritorio.".into(),
        when: None,
        is: Is::Does,
    });

    let mut out = vec![
        Leaf { name: "Inicio", items: home },
        Leaf { name: "Gráficos", items: display },
        Leaf { name: "Calidad", items: world },
        Leaf { name: "Mando", items: pad_items },
        kbm,
        Leaf { name: "Sistema", items: system },
    ];

    if SHOW_EXPERT.load(Relaxed) {
        let engine: Vec<Item> = all.iter().filter(|o| o.def.page == SettingPage::Untested).map(item).collect();
        out.push(Leaf { name: "Avanzado", items: engine });
    }
    out
}

fn item(o: &settings::Shown) -> Item {
    use larp_game::settings::When;
    let is = match &o.fixed {
        Some((value, by)) => Is::Fixed { value: value.clone(), by },
        None => {
            let usual = if o.usual.is_empty() { "default".into() } else { format!("default ({})", o.usual) };
            let of = std::iter::once(usual).chain(o.def.choices.iter().map(|c| c.text.to_owned())).collect();
            Is::One { of, at: o.pick.map_or(0, |pick| pick + 1) }
        }
    };
    let when = match o.def.when {
        When::Now => None,
        When::Reset => Some("Recarga la imagen un instante."),
        When::Start(_) => Some("Se aplica tras reiniciar (usa 'Reiniciar')."),
    };
    Item { key: o.def.key, label: o.def.label, about: o.def.about.into(), when, is }
}

fn is_start_only(key: &str) -> bool {
    larp_game::settings::SETTINGS
        .iter()
        .find(|s| s.key == key)
        .is_some_and(|s| matches!(s.when, larp_game::settings::When::Start(_)))
}

fn apply_preset(pairs: &[(&str, &str)], reset_untested: bool) -> Result<(), String> {
    use larp_game::settings::Page as SettingPage;
    let mut restart = false;
    if reset_untested {
        for s in larp_game::settings::SETTINGS.iter().filter(|s| s.page == SettingPage::Untested) {
            if settings::choose(s.key, None).is_ok() {
                restart |= is_start_only(s.key);
            }
        }
    }
    for &(key, val) in pairs {
        if let Ok(pick) = settings::named(key, val) {
            match settings::choose(key, pick) {
                Ok(()) => restart |= is_start_only(key),
                Err(why) => tracing::warn!("panels: preset {key}={val}: {why}"),
            }
        } else {
            tracing::warn!("panels: preset unknown value {key}={val}");
        }
    }
    if restart {
        NEEDS_RESTART.store(true, Relaxed);
    }
    Ok(())
}

fn preset_crisp() -> Result<(), String> {
    apply_preset(
        &[
            ("console_profile", "series-s"),
            ("resolution", "1920x1080"),
            ("display_mode", "borderless"),
            ("frame_rate", "60"),
            ("sync_interval", "off"),
            ("upscaler", "dlss"),
            ("upscaler_mode", "quality"),
            ("dlss_preset", "E"),
            ("frame_generation", "off"),
            ("frame_generator", "dlss"),
            ("reflex", "boost"),
            ("texture_detail", "full"),
            ("draw_scale", "60%"),
            ("crowd_density", "25%"),
            ("traffic_density", "25%"),
            ("depth_of_field", "off"),
            ("motion_blur", "off"),
            ("heat_haze", "off"),
            ("taa", "0"),
            ("vrs_enabled", "off"),
            ("particle_quality", "low"),
            ("vehicle_lod_bias", "0"),
        ],
        true,
    )
}

fn reset_picture_defaults() -> Result<(), String> {
    use larp_game::settings::Page as SettingPage;
    for s in larp_game::settings::SETTINGS.iter().filter(|s| {
        s.page == SettingPage::Picture
            && !matches!(s.key, "console_profile" | "subrender_workers")
            && !PAD_KEYS.contains(&s.key)
    }) {
        let _ = settings::choose(s.key, None);
    }
    NEEDS_RESTART.store(true, Relaxed);
    Ok(())
}

fn reset_engine_defaults() -> Result<(), String> {
    use larp_game::settings::Page as SettingPage;
    for s in larp_game::settings::SETTINGS.iter().filter(|s| s.page == SettingPage::Untested) {
        let _ = settings::choose(s.key, None);
    }
    NEEDS_RESTART.store(true, Relaxed);
    Ok(())
}

fn close_own_windows(pid: u32) {
    unsafe extern "system" fn close_own(hwnd: HWND, pid: LPARAM) -> i32 {
        let mut owner = 0u32;
        unsafe {
            let _ = GetWindowThreadProcessId(hwnd, &mut owner);
            if owner == pid as u32 && IsWindowVisible(hwnd) != 0 {
                let _ = PostMessageW(hwnd, WM_CLOSE, 0, 0);
            }
        }
        1
    }
    unsafe {
        let _ = EnumWindows(Some(close_own), pid as LPARAM);
    }
}

fn exit_game() -> Result<(), String> {
    let pid = unsafe { GetCurrentProcessId() };
    close_own_windows(pid);
    Ok(())
}

fn restart_game() -> Result<(), String> {
    use std::os::windows::process::CommandExt;
    let exe = std::env::current_exe().map_err(|e| format!("current_exe: {e}"))?;
    let cwd = std::env::current_dir().unwrap_or_else(|_| {
        exe.parent().map_or_else(std::path::PathBuf::new, std::path::Path::to_path_buf)
    });
    let pid = unsafe { GetCurrentProcessId() };
    let esc = |s: &str| s.replace('\'', "''");
    let exe_s = esc(&exe.to_string_lossy());
    let cwd_s = esc(&cwd.to_string_lossy());
    let args: Vec<String> = std::env::args_os()
        .skip(1)
        .map(|a| format!("'{}'", esc(&a.to_string_lossy())))
        .collect();
    let arg_part = if args.is_empty() {
        String::new()
    } else {
        format!(" -ArgumentList @({})", args.join(","))
    };
    let script = format!(
        "try {{ Wait-Process -Id {pid} -Timeout 15 -ErrorAction SilentlyContinue }} catch {{}}; \
         Start-Sleep -Milliseconds 350; \
         Start-Process -FilePath '{exe_s}' -WorkingDirectory '{cwd_s}'{arg_part}"
    );
    const FLAGS: u32 = 0x0800_0000 | 0x0000_0200 | 0x0000_0008;
    std::process::Command::new("powershell")
        .args(["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", &script])
        .creation_flags(FLAGS)
        .spawn()
        .map_err(|e| format!("no se pudo iniciar el asistente de reinicio: {e}"))?;

    close_own_windows(pid);
    Ok(())
}

fn poll_mouse(picture: [u32; 2]) -> Option<([f32; 2], bool)> {
    if picture[0] == 0 || picture[1] == 0 {
        return None;
    }
    unsafe {
        let fg = GetForegroundWindow();
        if fg.is_null() {
            return None;
        }
        let mut owner = 0u32;
        let _ = GetWindowThreadProcessId(fg, &mut owner);
        if owner != GetCurrentProcessId() {
            return None;
        }
        let mut pt = POINT { x: 0, y: 0 };
        if GetCursorPos(&mut pt) == 0 || ScreenToClient(fg, &mut pt) == 0 {
            return None;
        }
        let mut rc = RECT { left: 0, top: 0, right: 0, bottom: 0 };
        if GetClientRect(fg, &mut rc) == 0 {
            return None;
        }
        let cw = (rc.right - rc.left).max(1) as f32;
        let ch = (rc.bottom - rc.top).max(1) as f32;
        let px = pt.x as f32 * picture[0] as f32 / cw;
        let py = pt.y as f32 * picture[1] as f32 / ch;
        let down = GetAsyncKeyState(0x01) < 0;
        Some(([px, py], down))
    }
}

fn snapshot_telemetry() -> Telemetry {
    let f = Figures::of_frames(&render::frames::last_minute());
    Telemetry {
        frame_ms: f.frame,
        vram: render::card_memory_used(),
        gpu: render::card_busy(),
        pipes: render::pipelines_waiting(),
        console: crate::start::active_console(),
    }
}

#[derive(Default)]
struct Panels {
    menu: Option<Ui>,
    pads: Pads,
    figures: u8,
    load: Option<Load>,
    next: Option<Instant>,
    next_tele: Option<Instant>,
    painted: [Option<Arc<Pane>>; 2],
    menu_logical: [f32; 2],
    mouse_was_down: bool,
    picture: [u32; 2],
    failed: bool,
}

impl Panels {
    const PADS: Duration = Duration::from_millis(12);
    const FIGURES: Duration = Duration::from_millis(250);
    const TELE: Duration = Duration::from_millis(500);

    fn run(mut self, heard: &Receiver<Event>) {
        loop {
            let event = if self.menu.is_some() {
                heard.recv_timeout(Self::PADS)
            } else if let Some(next) = self.next {
                heard.recv_timeout(next.saturating_duration_since(Instant::now()))
            } else {
                heard.recv().map_err(|_| RecvTimeoutError::Disconnected)
            };
            let event = match event {
                Ok(event) => Some(event),
                Err(RecvTimeoutError::Timeout) => None,
                Err(RecvTimeoutError::Disconnected) => return,
            };
            self.turn(event, Instant::now());
        }
    }

    fn turn(&mut self, event: Option<Event>, now: Instant) {
        let packed = PICTURE.load(Relaxed);
        let picture = [(packed >> 32) as u32, packed as u32];
        let another = std::mem::replace(&mut self.picture, picture) != picture;
        let mut menu_changed = another;

        if open() && self.menu.is_none() {
            let mut menu = Ui::new(leaves());
            menu.set_needs_restart(NEEDS_RESTART.load(Relaxed));
            menu.set_telemetry(snapshot_telemetry());
            menu.set_soft_cursor(!os_cursor_visible());
            if let Some(first) = settings::trouble().or_else(|| mnk::trouble().into_iter().next()) {
                menu.tells(first);
            }
            self.menu = Some(menu);
            self.pads = Pads::default();
            self.mouse_was_down = unsafe { GetAsyncKeyState(0x01) < 0 };
            self.next_tele = Some(now + Self::TELE);
            menu_changed = true;
        }

        if let Some(menu) = &mut self.menu {
            if menu.tick(now) {
                menu_changed = true;
            }
            if self.next_tele.is_none_or(|t| now >= t) {
                menu.set_telemetry(snapshot_telemetry());
                self.next_tele = Some(now + Self::TELE);
                menu_changed = true;
            }

            let mut acts = Vec::new();
            if !open() {
                acts.push(Act::Close);
            }
            match event {
                Some(Event::Key { vk, again }) if menu.listens() => {
                    if !again {
                        acts.extend(menu.heard(vk));
                    }
                }
                Some(Event::Key { vk, again }) => {
                    if let Some(what) = wanted(vk, again) {
                        acts.extend(menu.act(what));
                        menu_changed = true;
                    }
                }
                Some(Event::Wheel(delta)) => {
                    if menu.pointer_wheel(delta) {
                        menu_changed = true;
                    }
                }
                _ => {}
            }
            if menu.listens() {
                acts.extend(mnk::take_rebind_mouse_vk().map(|vk| menu.heard(vk)).unwrap_or_default());
            } else if let Some(([mx, my], down)) = poll_mouse(picture) {
                if menu.set_soft_cursor(!os_cursor_visible()) {
                    menu_changed = true;
                }
                let logical = self.painted[0].as_ref().and_then(|pane| {
                    if pane.size[0] == 0 || pane.size[1] == 0 || self.menu_logical[0] <= 0.0 {
                        return None;
                    }
                    let lx = (mx - pane.at[0] as f32) * self.menu_logical[0] / pane.size[0] as f32;
                    let ly = (my - pane.at[1] as f32) * self.menu_logical[1] / pane.size[1] as f32;
                    (lx >= 0.0 && lx <= self.menu_logical[0] && ly >= 0.0 && ly <= self.menu_logical[1]).then_some([lx, ly])
                });
                if menu.pointer_move(logical) {
                    menu_changed = true;
                }
                let clicked = down && !self.mouse_was_down;
                self.mouse_was_down = down;
                if clicked && logical.is_some() {
                    acts.extend(menu.pointer_click(now));
                    menu_changed = true;
                }
            }

            if let Some(what) = self.pads.read(Pads::buttons(&hustler_input::pads_now()), now) {
                let what = if menu.listens() { menu.heard(0x1b) } else { menu.act(what) };
                acts.extend(what);
                menu_changed = true;
            }
            menu_changed |= !acts.is_empty();
            let closes = acts.contains(&Act::Close);
            if !acts.is_empty() {
                done_batch(menu, acts);
            }
            LISTENING.store(menu.listens(), Relaxed);
            if closes {
                mnk::set_capturing_rebind(false);
                LISTENING.store(false, Relaxed);
                OPEN.store(false, Relaxed);
                self.menu = None;
                self.painted[0] = None;
            }
        }

        let figures = FIGURES.load(Relaxed);
        let figures_due = figures > 0 && (another || figures != self.figures || self.next.is_none_or(|next| now >= next));
        if !menu_changed && !figures_due && figures == self.figures {
            return;
        }
        self.figures = figures;
        if picture[0] == 0 {
            return;
        }
        if menu_changed {
            let page = self.menu.as_mut().map(Ui::render);
            self.painted[0] = page.and_then(|page| {
                self.menu_logical = page.size;
                self.paint(&page, 1.0, Place::Middle)
            });
        }
        if figures == 0 {
            (self.painted[1], self.next, self.load) = (None, None, None);
        } else if figures_due {
            self.next = Some(now + Self::FIGURES);
            let need_hw = figures >= 2;
            let load = self.load.get_or_insert_with(Load::default);
            let mut numbers = Figures::of_frames(&render::frames::last_minute());
            if need_hw {
                load.fill(&mut numbers, now);
            }
            let place = if settings::panel_left() { Place::Left } else { Place::Right };
            self.painted[1] = self.paint(&numbers.page_mode(figures), settings::panel_scale(), place);
        }
        let panes: Vec<_> = self.painted.iter().rev().flatten().cloned().collect();
        let any = !panes.is_empty();
        *lock(&PANES) = panes;
        ANY.store(any, Release);
    }

    fn paint(&mut self, page: &Page, scale: f32, place: Place) -> Option<Arc<Pane>> {
        let [width, height] = self.picture.map(|n| n as f32);
        let em = (height / 54.0 * scale).min(0.92 * width / page.size[0]).min(0.90 * height / page.size[1]).max(6.0);
        match paint::paint(page, em) {
            Ok((size, texels)) => {
                let free = [0, 1].map(|i| self.picture[i].saturating_sub(size[i]));
                let margin = em.round() as u32;
                let at = match place {
                    Place::Middle => free.map(|n| n / 2),
                    Place::Left => free.map(|n| margin.min(n)),
                    Place::Right => [free[0].saturating_sub(margin), margin.min(free[1])],
                };
                Some(Arc::new(Pane { at, size, texels }))
            }
            Err(why) => {
                if !std::mem::replace(&mut self.failed, true) {
                    tracing::warn!("panels: {why}");
                }
                None
            }
        }
    }
}

#[derive(Clone, Copy)]
enum Place {
    Middle,
    Left,
    Right,
}

fn done_batch(menu: &mut Ui, acts: Vec<Act>) {
    let mut applied = 0usize;
    let mut first_err: Option<(String, String)> = None;
    let mut need_renew = false;
    let mut custom_msg: Option<&'static str> = None;

    for act in acts {
        let (key, went): (&str, Result<(), String>) = match act {
            Act::Close => continue,
            Act::Listen(on) => {
                mnk::set_capturing_rebind(on);
                continue;
            }
            Act::Set { key: KEY_OVERLAY, to } => {
                FIGURES.store((to as u8).min(3), Relaxed);
                need_renew = true;
                (KEY_OVERLAY, Ok(()))
            }
            Act::Set { key: KEY_EXPERT, to } => {
                SHOW_EXPERT.store(to != 0, Relaxed);
                need_renew = true;
                (KEY_EXPERT, Ok(()))
            }
            Act::Set { key, to } if controls::has(key) => {
                need_renew = true;
                applied += 1;
                (key, controls::set(key, to))
            }
            Act::Set { key, to } => {
                need_renew = true;
                applied += 1;
                let res = settings::choose(key, to.checked_sub(1));
                if res.is_ok() && is_start_only(key) {
                    NEEDS_RESTART.store(true, Relaxed);
                }
                (key, res)
            }
            Act::Bind { key, to } => {
                need_renew = true;
                custom_msg = Some("Tecla actualizada.");
                (key, controls::bind(key, to))
            }
            Act::Told(KEY_RESTART) => {
                custom_msg = Some("Reiniciando juego...");
                (KEY_RESTART, restart_game())
            }
            Act::Told(KEY_EXIT) => {
                custom_msg = Some("Cerrando juego...");
                (KEY_EXIT, exit_game())
            }
            Act::Told(KEY_RESET_SAFE) => {
                need_renew = true;
                custom_msg = Some("Gráficos seguros aplicados. Reinicia para completar.");
                (KEY_RESET_SAFE, preset_crisp())
            }
            Act::Told(KEY_RESET_PIC) => {
                need_renew = true;
                custom_msg = Some("Gráficos y Calidad restablecidos.");
                (KEY_RESET_PIC, reset_picture_defaults())
            }
            Act::Told(KEY_RESET_ENG) => {
                need_renew = true;
                custom_msg = Some("Motor avanzado restablecido a valores nativos.");
                (KEY_RESET_ENG, reset_engine_defaults())
            }
            Act::Told(KEY_PRESET_CRISP) => {
                need_renew = true;
                custom_msg = Some("Perfil Nítido aplicado.");
                (KEY_PRESET_CRISP, preset_crisp())
            }
            Act::Told(KEY_PRESET_BAL) => {
                need_renew = true;
                custom_msg = Some("Perfil Fluido (2x FG) aplicado.");
                (
                    KEY_PRESET_BAL,
                    apply_preset(
                        &[
                            ("console_profile", "series-s"),
                            ("resolution", "1920x1080"),
                            ("display_mode", "borderless"),
                            ("frame_rate", "40"),
                            ("sync_interval", "off"),
                            ("upscaler", "dlss"),
                            ("upscaler_mode", "quality"),
                            ("dlss_preset", "E"),
                            ("frame_generation", "2x"),
                            ("frame_generator", "skodar"),
                            ("reflex", "on"),
                            ("texture_detail", "full"),
                            ("draw_scale", "60%"),
                            ("crowd_density", "40%"),
                            ("traffic_density", "40%"),
                            ("depth_of_field", "off"),
                            ("motion_blur", "off"),
                            ("heat_haze", "off"),
                            ("taa", "0"),
                            ("vrs_enabled", "off"),
                            ("particle_quality", "low"),
                            ("vehicle_lod_bias", "0"),
                        ],
                        true,
                    ),
                )
            }
            Act::Told(KEY_PRESET_QUAL) => {
                need_renew = true;
                custom_msg = Some("Perfil Calidad (Series X) aplicado.");
                (
                    KEY_PRESET_QUAL,
                    apply_preset(
                        &[
                            ("console_profile", "series-x"),
                            ("resolution", "2560x1440"),
                            ("display_mode", "borderless"),
                            ("frame_rate", "60"),
                            ("sync_interval", "off"),
                            ("upscaler", "dlss"),
                            ("upscaler_mode", "quality"),
                            ("dlss_preset", "E"),
                            ("frame_generation", "off"),
                            ("reflex", "on"),
                            ("texture_detail", "full"),
                            ("draw_scale", "100%"),
                            ("crowd_density", "100%"),
                            ("traffic_density", "100%"),
                            ("taa", "0"),
                            ("vrs_enabled", "off"),
                        ],
                        true,
                    ),
                )
            }
            Act::Told(key) => {
                need_renew = true;
                (key, controls::told(key))
            }
        };
        if let Err(why) = went {
            tracing::warn!("panels: {key}: {why}");
            if first_err.is_none() {
                let lbl = i18n::setting(key).map_or(key, |(l, _)| l).to_owned();
                first_err = Some((lbl, why));
            }
        }
    }

    if need_renew {
        menu.renew(leaves());
    }
    menu.set_needs_restart(NEEDS_RESTART.load(Relaxed));
    if first_err.is_some() || applied > 0 {
        menu.batch_went(applied, first_err);
    } else if let Some(msg) = custom_msg {
        let full_msg = if NEEDS_RESTART.load(Relaxed) && msg.starts_with("Perfil ") {
            format!("{msg} Pulsa 'REINICIAR AHORA' si cambiaste consola/resolución.")
        } else {
            msg.to_owned()
        };
        menu.note(full_msg);
    }
}
