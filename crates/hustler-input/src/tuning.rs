//! Dimensity Runtime live gamepad tuning: radial deadzones, response curves,
//! right-stick sensitivity, Y-axis inversion, trigger deadzone / hair-trigger,
//! stick swap (Southpaw), and rumble scaling.
//! Lock-free atomics updated directly from `settings.ini` and the F10 Pad tab.

use std::sync::atomic::{AtomicBool, AtomicU32, Ordering::Relaxed};

use crate::pad::PadState;

static LEFT_DEADZONE: AtomicU32 = AtomicU32::new(0);
static RIGHT_DEADZONE: AtomicU32 = AtomicU32::new(0);
static LEFT_CURVE: AtomicU32 = AtomicU32::new(0x3F80_0000); // 1.0
static RIGHT_CURVE: AtomicU32 = AtomicU32::new(0x3F80_0000); // 1.0
static RIGHT_SENS: AtomicU32 = AtomicU32::new(0x3F80_0000); // 1.0
static TRIGGER_DEADZONE: AtomicU32 = AtomicU32::new(0); // negative = hair trigger
static RUMBLE_SCALE: AtomicU32 = AtomicU32::new(0x3F80_0000); // 1.0
static INVERT_Y: AtomicBool = AtomicBool::new(false);
static SWAP_STICKS: AtomicBool = AtomicBool::new(false);

fn load_f32(a: &AtomicU32) -> f32 {
    f32::from_bits(a.load(Relaxed))
}

fn store_f32(a: &AtomicU32, v: f32) {
    a.store(v.to_bits(), Relaxed);
}

pub fn set_left_deadzone(v: f32) {
    store_f32(&LEFT_DEADZONE, v.clamp(0.0, 0.5));
}

pub fn set_right_deadzone(v: f32) {
    store_f32(&RIGHT_DEADZONE, v.clamp(0.0, 0.5));
}

pub fn set_left_curve(exp: f32) {
    store_f32(&LEFT_CURVE, exp.clamp(0.4, 3.5));
}

pub fn set_right_curve(exp: f32) {
    store_f32(&RIGHT_CURVE, exp.clamp(0.4, 3.5));
}

pub fn set_right_sens(mult: f32) {
    store_f32(&RIGHT_SENS, mult.clamp(0.25, 2.5));
}

/// `0.0..=0.5`: linear deadzone; negative (e.g. `-1.0`): hair-trigger mode (instant full press past 8%).
pub fn set_trigger_deadzone(v: f32) {
    let clamped = if v < 0.0 { -1.0 } else { v.clamp(0.0, 0.5) };
    store_f32(&TRIGGER_DEADZONE, clamped);
}

pub fn set_invert_y(on: bool) {
    INVERT_Y.store(on, Relaxed);
}

pub fn set_swap_sticks(on: bool) {
    SWAP_STICKS.store(on, Relaxed);
}

pub fn set_rumble_scale(scale: f32) {
    store_f32(&RUMBLE_SCALE, scale.clamp(0.0, 1.5));
}

pub(crate) fn rumble_scale() -> f32 {
    load_f32(&RUMBLE_SCALE)
}

fn shape_stick(x: f32, y: f32, deadzone: f32, curve: f32, sens: f32) -> (f32, f32) {
    let mag = x.hypot(y);
    if mag <= deadzone || mag == 0.0 {
        return (0.0, 0.0);
    }
    let norm = ((mag - deadzone) / (1.0 - deadzone).max(1e-4)).clamp(0.0, 1.0);
    let curved = if (curve - 1.0).abs() < 1e-4 { norm } else { norm.powf(curve) };
    let out = (curved * sens).clamp(0.0, 1.0);
    let scale = out / mag;
    ((x * scale).clamp(-1.0, 1.0), (y * scale).clamp(-1.0, 1.0))
}

fn shape_trigger(v: f32, deadzone: f32) -> f32 {
    if deadzone < 0.0 {
        return if v >= 0.08 { 1.0 } else { 0.0 };
    }
    if v <= deadzone {
        return 0.0;
    }
    ((v - deadzone) / (1.0 - deadzone).max(1e-4)).clamp(0.0, 1.0)
}

/// Applies the player's live tuning to the physical gamepad state before merging keyboard/mouse.
pub(crate) fn apply(mut pad: PadState) -> PadState {
    if SWAP_STICKS.load(Relaxed) {
        std::mem::swap(&mut pad.left_x, &mut pad.right_x);
        std::mem::swap(&mut pad.left_y, &mut pad.right_y);
    }
    let (ldz, rdz) = (load_f32(&LEFT_DEADZONE), load_f32(&RIGHT_DEADZONE));
    let (lc, rc) = (load_f32(&LEFT_CURVE), load_f32(&RIGHT_CURVE));
    let rs = load_f32(&RIGHT_SENS);
    if ldz > 0.0 || (lc - 1.0).abs() >= 1e-4 {
        (pad.left_x, pad.left_y) = shape_stick(pad.left_x, pad.left_y, ldz, lc, 1.0);
    }
    if rdz > 0.0 || (rc - 1.0).abs() >= 1e-4 || (rs - 1.0).abs() >= 1e-4 {
        (pad.right_x, pad.right_y) = shape_stick(pad.right_x, pad.right_y, rdz, rc, rs);
    }
    if INVERT_Y.load(Relaxed) {
        pad.right_y = -pad.right_y;
    }
    let tdz = load_f32(&TRIGGER_DEADZONE);
    if tdz != 0.0 {
        pad.left_trigger = shape_trigger(pad.left_trigger, tdz);
        pad.right_trigger = shape_trigger(pad.right_trigger, tdz);
    }
    pad
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn deadzone_curve_and_hair_trigger() {
        assert_eq!(shape_stick(0.05, 0.0, 0.1, 1.0, 1.0), (0.0, 0.0));
        let (x, y) = shape_stick(0.55, 0.0, 0.1, 1.0, 1.0);
        assert!((x - 0.5).abs() < 1e-4 && y == 0.0);
        assert_eq!(shape_trigger(0.05, -1.0), 0.0);
        assert_eq!(shape_trigger(0.10, -1.0), 1.0);
    }
}
