//! Dimensity Runtime pipeline-preparation window (Spanish).
//! SPDX-License-Identifier: GPL-3.0-or-later — Derivado de Hustler (d137). Ver LICENSE y NOTICE.md.
use std::ptr::{null, null_mut};
use std::sync::atomic::Ordering::{Acquire, Release};
use std::sync::atomic::{AtomicBool, AtomicIsize, AtomicU8};
use std::sync::mpsc::channel;
use std::sync::{Mutex, MutexGuard, PoisonError};
use std::time::{Duration, Instant};

use windows_sys::Win32::Foundation::{HWND, LPARAM, LRESULT, POINT, RECT, SIZE, WPARAM};
use windows_sys::Win32::Graphics::Gdi::{
    AC_SRC_ALPHA, AC_SRC_OVER, BLENDFUNCTION, GetMonitorInfoW, MONITOR_DEFAULTTOPRIMARY, MONITORINFO, MonitorFromPoint, ScreenToClient,
};
use windows_sys::Win32::System::LibraryLoader::GetModuleHandleW;
use windows_sys::Win32::UI::HiDpi::GetDpiForWindow;
use windows_sys::Win32::UI::Input::KeyboardAndMouse::{TME_LEAVE, TRACKMOUSEEVENT, TrackMouseEvent, VK_RETURN, VK_SPACE};
use windows_sys::Win32::UI::WindowsAndMessaging::*;

use super::page::{ACCENT, CHOSEN, CORAL, EDGE, GROUND, How, LINE, Page, QUIET, Side, TEXT};
use super::paint::{Canvas, paint};

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
#[repr(u8)]
pub(crate) enum Wish {
    Wait,
    GoOn,
    End,
}

#[derive(Clone, Copy, Debug, Default, PartialEq)]
struct Now {
    part: f32,
    left: Option<Duration>,
    begins: bool,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
#[repr(u8)]
enum Spot {
    None,
    Button,
    Close,
}

static WINDOW: AtomicIsize = AtomicIsize::new(0);
static WISH: AtomicU8 = AtomicU8::new(Wish::Wait as u8);
static NOW: Mutex<(Now, Option<Instant>)> = Mutex::new((Now { part: 0.0, left: None, begins: false }, None));
static OVER: AtomicU8 = AtomicU8::new(Spot::None as u8);
static DOWN: AtomicU8 = AtomicU8::new(Spot::None as u8);
static STALE: AtomicBool = AtomicBool::new(false);

const NEW: u32 = WM_APP + 1;
const GOES: u32 = WM_APP + 2;
const WM_MOUSELEAVE: u32 = 0x02A3;

fn now() -> MutexGuard<'static, (Now, Option<Instant>)> {
    NOW.lock().unwrap_or_else(PoisonError::into_inner)
}

pub(crate) fn open() -> bool {
    *now() = Default::default();
    WISH.store(Wish::Wait as u8, Release);
    let (tell, there) = channel();
    let lives = move || {
        let window = make();
        let _ = tell.send(window.is_some());
        if window.is_some() {
            unsafe {
                let mut message: MSG = std::mem::zeroed();
                while GetMessageW(&mut message, null_mut(), 0, 0) > 0 {
                    TranslateMessage(&message);
                    DispatchMessageW(&message);
                }
            }
        }
    };
    std::thread::Builder::new().name("pc-waiting".into()).spawn(lives).is_ok() && there.recv() == Ok(true)
}

pub(crate) fn at(part: f32, left: Option<Duration>) {
    const STAYS: Duration = Duration::from_secs(3);
    let mut n = now();
    let (was, since) = *n;
    let left = if was.left.is_none() || since.is_none_or(|s| s.elapsed() >= STAYS) { left } else { was.left };
    let is = Now { part: part.clamp(0.0, 1.0), left, ..was };
    if is != was {
        *n = (is, if left == was.left { since } else { Some(Instant::now()) });
        drop(n);
        anew();
    }
}

pub(crate) fn wish() -> Wish {
    match WISH.load(Acquire) {
        1 => Wish::GoOn,
        2 => Wish::End,
        _ => Wish::Wait,
    }
}

pub(crate) fn begins() {
    now().0.begins = true;
    anew();
}

pub(crate) fn over() {
    post(GOES);
}

fn post(message: u32) {
    let window = WINDOW.load(Acquire);
    if window != 0 {
        unsafe { PostMessageW(window as HWND, message, 0, 0) };
    }
}

fn anew() {
    if !STALE.swap(true, Release) {
        post(NEW);
    }
}

const SIZE_OF: [f32; 2] = [36.0, 16.4];
const MARGIN: f32 = 2.2;
const BUTTON: [[f32; 2]; 2] = [[MARGIN, 12.2], [9.4, 2.5]];
const CLOSE: [[f32; 2]; 2] = [[SIZE_OF[0] - 3.4, 0.6], [2.8, 2.2]];
const EM: f32 = 16.0;

fn page(now: &Now, over: Spot) -> Page {
    const ROOM: f32 = SIZE_OF[0] - 2.0 * MARGIN;
    let mut page = Page::wide(SIZE_OF[0]);
    page.more(SIZE_OF[1]);
    page.covers = 1.0;
    page.fill([0.0, 0.0], [SIZE_OF[0], 0.14], ACCENT);
    page.fill([0.0, 0.0], [7.5, 0.14], CORAL);
    page.words([MARGIN, 1.0], [ROOM * 0.7, 1.4], "DIMENSITY RUNTIME", How::of(ACCENT).em(0.82).bold());
    let mark = How::of(if over == Spot::Close { CORAL } else { QUIET }).em(1.4).at(Side::Middle);
    page.words(CLOSE[0], CLOSE[1], "\u{d7}", mark);
    page.words([MARGIN, 2.7], [ROOM, 2.4], "Preparando shaders", How::of(TEXT).em(1.6).bold());
    let why = "Solo ocurre la primera vez, tras actualizar drivers o al cambiar la carpeta del juego. Evita tirones al jugar.";
    page.words([MARGIN, 5.3], [ROOM, 2.9], why, How::of(QUIET).wrap());
    let part = if now.begins { 1.0 } else { now.part };
    page.fill([MARGIN, 8.8], [ROOM, 0.5], LINE);
    if part > 0.0 {
        page.fill([MARGIN, 8.8], [ROOM * part, 0.5], ACCENT);
    }
    if now.begins {
        page.words([MARGIN, 9.7], [ROOM, 1.5], "Iniciando el juego\u{2026}", How::of(TEXT).bold());
        return page;
    }
    page.words([MARGIN, 9.7], [ROOM / 2.0, 1.5], format!("{} %", (part * 100.0) as u32), How::of(TEXT).bold());
    page.words([MARGIN + ROOM / 2.0, 9.7], [ROOM / 2.0, 1.5], how_long(now.left), How::of(QUIET).at(Side::Right));
    page.fill(BUTTON[0], BUTTON[1], if over == Spot::Button { ACCENT } else { EDGE });
    let [[x, y], [w, h]] = BUTTON;
    if over != Spot::Button {
        page.fill([x + 0.07, y + 0.07], [w - 0.14, h - 0.14], CHOSEN);
    }
    let btn_text = if over == Spot::Button { GROUND } else { TEXT };
    page.words([x, y], [w, h], "Jugar ahora", How::of(btn_text).bold().at(Side::Middle));
    let then = "Las zonas sin compilar pueden dar pequeños tirones. El resto se completará en el próximo inicio.";
    page.words([x + w + 1.2, y - 0.1], [ROOM - w - 1.2, h + 0.3], then, How::of(QUIET).em(0.88).wrap());
    page
}

fn how_long(left: Option<Duration>) -> String {
    match left.map(|l| l.as_secs()) {
        None => "calculando tiempo restante".into(),
        Some(0..60) => "menos de un minuto".into(),
        Some(seconds) => {
            let minutes = seconds.div_ceil(60);
            format!("aprox. {minutes} minuto{}", if minutes == 1 { "" } else { "s" })
        }
    }
}

fn spot(at: [f32; 2], em: f32, begins: bool) -> Spot {
    let on = |[[x, y], [w, h]]: [[f32; 2]; 2]| at[0] >= x * em && at[0] < (x + w) * em && at[1] >= y * em && at[1] < (y + h) * em;
    if on(CLOSE) {
        Spot::Close
    } else if on(BUTTON) && !begins {
        Spot::Button
    } else {
        Spot::None
    }
}

fn em(window: HWND) -> f32 {
    EM * unsafe { GetDpiForWindow(window) }.max(96) as f32 / 96.0
}

fn make() -> Option<HWND> {
    let wide = |text: &str| text.encode_utf16().chain([0]).collect::<Vec<u16>>();
    let (class, name) = (wide("dimensity-waiting"), wide("Dimensity Runtime"));
    unsafe {
        let module = GetModuleHandleW(null());
        let of = WNDCLASSEXW {
            cbSize: size_of::<WNDCLASSEXW>() as u32,
            lpfnWndProc: Some(procedure),
            hInstance: module,
            hCursor: LoadCursorW(null_mut(), IDC_ARROW),
            lpszClassName: class.as_ptr(),
            ..std::mem::zeroed()
        };
        RegisterClassExW(&of);
        let monitor = MonitorFromPoint(POINT { x: 0, y: 0 }, MONITOR_DEFAULTTOPRIMARY);
        let mut screen: MONITORINFO = std::mem::zeroed();
        screen.cbSize = size_of::<MONITORINFO>() as u32;
        GetMonitorInfoW(monitor, &mut screen);
        let r = screen.rcWork;
        let (more, style) = (WS_EX_LAYERED | WS_EX_APPWINDOW, WS_POPUP | WS_SYSMENU | WS_MINIMIZEBOX);
        let window = CreateWindowExW(more, class.as_ptr(), name.as_ptr(), style, r.left, r.top, 1, 1, null_mut(), null_mut(), module, null());
        if window.is_null() {
            return None;
        }
        let size = SIZE_OF.map(|n| (n * em(window)).ceil() as i32);
        let at = [(r.left + r.right - size[0]) / 2, (r.top + r.bottom - size[1]) / 2];
        SetWindowPos(window, null_mut(), at[0], at[1], 0, 0, SWP_NOSIZE | SWP_NOZORDER | SWP_NOACTIVATE);
        WINDOW.store(window as isize, Release);
        show(window);
        ShowWindow(window, SW_SHOW);
        SetForegroundWindow(window);
        Some(window)
    }
}

fn show(window: HWND) {
    STALE.store(false, Release);
    let is = now().0;
    let over = [Spot::None, Spot::Button, Spot::Close][usize::from(OVER.load(Acquire).min(2))];
    let painted = paint(&page(&is, over), em(window));
    let there = painted.and_then(|(size, texels)| {
        let mut canvas = Canvas::new(size.map(|n| n as usize))?;
        canvas.texels().copy_from_slice(&texels);
        Ok((size, canvas))
    });
    let Ok((size, canvas)) = there else { return };
    let size = SIZE { cx: size[0] as i32, cy: size[1] as i32 };
    let blend = BLENDFUNCTION { BlendOp: AC_SRC_OVER as u8, BlendFlags: 0, SourceConstantAlpha: 255, AlphaFormat: AC_SRC_ALPHA as u8 };
    unsafe { UpdateLayeredWindow(window, null_mut(), null(), &size, canvas.dc(), &POINT { x: 0, y: 0 }, 0, &blend, ULW_ALPHA) };
}

fn over_is(window: HWND, spot: Spot) {
    if OVER.swap(spot as u8, Release) != spot as u8 {
        show(window);
    }
}

fn wants(what: Wish) {
    WISH.store(what as u8, Release);
}

extern "system" fn procedure(window: HWND, message: u32, wparam: WPARAM, lparam: LPARAM) -> LRESULT {
    const STILL_DOWN: isize = 1 << 30;
    let place = |lparam: LPARAM| POINT { x: i32::from(lparam as i16), y: i32::from((lparam >> 16) as i16) };
    let on = |at: POINT| spot([at.x as f32, at.y as f32], em(window), now().0.begins);
    match message {
        NEW => show(window),
        GOES => _ = unsafe { DestroyWindow(window) },
        WM_DESTROY => {
            WINDOW.store(0, Release);
            unsafe { PostQuitMessage(0) };
        }
        WM_CLOSE => {
            wants(Wish::End);
            unsafe { ShowWindow(window, SW_HIDE) };
        }
        WM_NCHITTEST => {
            let mut at = place(lparam);
            unsafe { ScreenToClient(window, &mut at) };
            return if on(at) == Spot::None { HTCAPTION } else { HTCLIENT } as LRESULT;
        }
        WM_MOUSEMOVE => {
            let mut leaves = TRACKMOUSEEVENT { cbSize: size_of::<TRACKMOUSEEVENT>() as u32, dwFlags: TME_LEAVE, hwndTrack: window, dwHoverTime: 0 };
            unsafe { TrackMouseEvent(&mut leaves) };
            over_is(window, on(place(lparam)));
        }
        WM_MOUSELEAVE => over_is(window, Spot::None),
        WM_LBUTTONDOWN => DOWN.store(on(place(lparam)) as u8, Release),
        WM_LBUTTONUP => {
            let was = DOWN.swap(Spot::None as u8, Release);
            match on(place(lparam)) {
                Spot::Button if was == Spot::Button as u8 => wants(Wish::GoOn),
                Spot::Close if was == Spot::Close as u8 => _ = unsafe { PostMessageW(window, WM_CLOSE, 0, 0) },
                _ => {}
            }
        }
        WM_KEYDOWN if lparam & STILL_DOWN == 0 && [VK_RETURN, VK_SPACE].contains(&(wparam as u16)) && !now().0.begins => wants(Wish::GoOn),
        WM_DPICHANGED if lparam != 0 => {
            let r = unsafe { *(lparam as *const RECT) };
            unsafe { SetWindowPos(window, null_mut(), r.left, r.top, 0, 0, SWP_NOSIZE | SWP_NOZORDER | SWP_NOACTIVATE) };
            show(window);
        }
        _ => return unsafe { DefWindowProcW(window, message, wparam, lparam) },
    }
    0
}
