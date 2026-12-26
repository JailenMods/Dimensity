//! Dimensity Runtime v0.4 performance HUD (F9) — sleek, horizontal, non-boxy, translucent.
//! Modes: 0 = Apagado, 1 = Píldora, 2 = Cinta, 3 = Gráfica horizontal.
//! SPDX-License-Identifier: GPL-3.0-or-later (Dimensity UI module).
use super::page::*;

/// Keeps exact field names expected by `load.rs`.
#[derive(Clone, Default, Debug)]
pub(super) struct Figures {
    pub(super) frame: Option<f32>,
    pub(super) slow: Option<[f32; 3]>,
    pub(super) last: Vec<f32>,
    pub(super) card: Option<f32>,
    pub(super) card_memory: Option<[u64; 2]>,
    pub(super) processor: Option<[f32; 2]>,
    pub(super) memory: Option<[u64; 2]>,
    pub(super) waiting: u64,
}

const COLUMNS: usize = 120;

impl Figures {
    pub(super) fn of_frames(times: &[f32]) -> Figures {
        let mut second = 0.0;
        let recent: Vec<_> = times
            .iter()
            .rev()
            .take_while(|&&t| {
                let within = second < 1000.0;
                second += t;
                within
            })
            .copied()
            .collect();
        let mean = |of: &[f32]| of.iter().sum::<f32>() / of.len() as f32;
        let mut sorted = times.to_vec();
        sorted.sort_by(|a, b| b.total_cmp(a));
        let slowest = |part: usize| mean(&sorted[..sorted.len().div_ceil(part)]);
        Figures {
            frame: (!recent.is_empty()).then(|| mean(&recent)),
            slow: (!sorted.is_empty()).then(|| [slowest(100), slowest(1000), sorted[0]]),
            last: times[times.len().saturating_sub(COLUMNS)..].to_vec(),
            ..Figures::default()
        }
    }

    pub(super) fn page_mode(&self, mode: u8) -> Page {
        match mode {
            1 => self.pill(),
            2 => self.ribbon(),
            _ => self.dock(),
        }
    }

    /// Mode 1: Ultra-slim translucent micro pill (no inner boxes, no clipped edges).
    fn pill(&self) -> Page {
        let mut p = Page::sized(16.0, 2.25);
        p.covers = 0.78;
        let fc = self.frame.map_or(ACCENT, pace);

        // Glowing status dot + right-aligned FPS + tiny FPS label
        p.words([0.55, -0.04], [1.0, 2.25], "\u{25cf}", How::of(fc).em(0.72).at(Side::Middle));
        p.words([1.45, 0.0], [2.75, 2.25], rate_num(self.frame), How::of(TEXT).em(1.28).bold().at(Side::Right));
        p.words([4.42, 0.16], [2.1, 1.95], "FPS", How::of(fc).em(0.64).bold());

        p.words([6.55, 0.0], [0.7, 2.25], "\u{00b7}", How::of(MUTED).em(1.1).bold().at(Side::Middle));
        p.words([7.25, 0.0], [4.1, 2.25], time(self.frame), How::of(QUIET).em(0.84).at(Side::Middle));
        p.words([11.35, 0.0], [0.7, 2.25], "\u{00b7}", How::of(MUTED).em(1.1).bold().at(Side::Middle));

        let low = self.slow.map(|s| s[0]);
        p.words([12.0, 0.0], [3.2, 2.25], format!("1% {}", rate_num(low)), How::of(low.map_or(QUIET, pace)).em(0.78).bold().at(Side::Right));
        p
    }

    /// Mode 2: Sleek horizontal telemetry ribbon with stacked micro-labels and thin load hairlines.
    fn ribbon(&self) -> Page {
        const W: f32 = 39.2;
        const H: f32 = 2.95;
        let mut p = Page::sized(W, H);
        p.covers = 0.80;
        let fc = self.frame.map_or(ACCENT, pace);

        // Hero FPS block on left
        p.words([0.65, 0.35], [0.95, 1.4], "\u{25cf}", How::of(fc).em(0.7).at(Side::Middle));
        p.words([1.4, 0.08], [3.2, 2.15], rate_num(self.frame), How::of(TEXT).em(1.52).bold().at(Side::Right));
        p.words([4.88, 0.42], [3.0, 0.85], "FPS", How::of(fc).em(0.66).bold());
        p.words([4.88, 1.32], [4.1, 0.95], time(self.frame), How::of(QUIET).em(0.74));
        p.fill([0.95, 2.54], [7.6, 0.11], fc);

        // Subtle divider
        p.fill([9.4, 0.58], [0.06, 1.8], LINE);

        // Stacked stat columns
        let mut x = 10.1;
        let mut col = |label: &str, val: String, vc: Colour, w: f32, frac: Option<f32>| {
            p.words([x, 0.36], [w, 0.8], label, How::of(MUTED).em(0.6).bold().at(Side::Middle));
            p.words([x, 1.12], [w, 1.18], val, How::of(vc).em(0.9).bold().at(Side::Middle));
            if let Some(f) = frac {
                let bw = w - 0.8;
                let bx = x + 0.4;
                p.fill([bx, 2.54], [bw, 0.11], TRACK);
                p.fill([bx, 2.54], [bw * f.clamp(0.0, 1.0), 0.11], vc);
            }
            x += w + 0.8;
        };

        let low = self.slow.map(|s| s[0]);
        col("1% BAJO", format!("{} fps", rate_num(low)), low.map_or(QUIET, pace), 4.7, None);

        let gpu_f = self.card.map(|b| b / 100.0);
        col("GPU", self.card.map_or_else(|| "-".into(), |b| format!("{b:.0}%")), VALUE, 4.1, gpu_f);

        let (vram_s, vram_c, vram_f) = self.card_memory.map_or_else(
            || ("-".into(), QUIET, None),
            |[u, b]| {
                let f = u as f32 / b.max(1) as f32;
                (format!("{:.1}/{:.1}G", gb(u), gb(b)), full(f), Some(f))
            },
        );
        col("VRAM", vram_s, vram_c, 6.8, vram_f);

        let cpu_f = self.processor.map(|[g, _]| g / 100.0);
        col("CPU", self.processor.map_or_else(|| "-".into(), |[g, _]| format!("{g:.0}%")), TEXT, 4.1, cpu_f);

        let (ram_s, ram_f) = self.memory.map_or_else(
            || ("-".into(), None),
            |[u, free]| (format!("{:.1} GB", gb(u)), Some(u as f32 / (u + free).max(1) as f32)),
        );
        col("RAM", ram_s, TEXT, 4.9, ram_f);
        p
    }

    /// Mode 3: Wide, low-profile horizontal dock with live inline frametime graph (replaces tall square box).
    fn dock(&self) -> Page {
        const W: f32 = 51.0;
        const H: f32 = 3.85;
        let mut p = Page::sized(W, H);
        p.covers = 0.85;
        let fc = self.frame.map_or(ACCENT, pace);

        // Left hero FPS
        p.words([0.75, 0.55], [1.0, 1.5], "\u{25cf}", How::of(fc).em(0.76).at(Side::Middle));
        p.words([1.5, 0.16], [3.6, 2.25], rate_num(self.frame), How::of(TEXT).em(1.76).bold().at(Side::Right));
        p.words([5.4, 0.48], [3.5, 0.9], "FPS", How::of(fc).em(0.72).bold());
        p.words([5.4, 1.38], [4.5, 1.0], time(self.frame), How::of(QUIET).em(0.84));

        if let Some([p1, _, max]) = self.slow {
            p.words([1.05, 2.62], [4.2, 0.85], format!("1% {}", rate_num(Some(p1))), How::of(pace(p1)).em(0.68).bold());
            p.words([4.8, 2.62], [5.1, 0.85], format!("pico {max:.0}ms"), How::of(MUTED).em(0.64).at(Side::Right));
        }

        // Center inline frametime graph (soft dark well, no harsh border)
        let gx = 10.65;
        let gy = 0.52;
        let gw = 13.8;
        let gh = 2.8;
        p.fill([gx, gy], [gw, gh], WELL);
        let numbers = [vec![0.0; COLUMNS - self.last.len().min(COLUMNS)], self.last.clone()].concat();
        p.marks.push(Mark::Columns {
            at: [gx + 0.05, gy + 0.05],
            size: [gw - 0.1, gh - 0.1],
            numbers,
            top: 50.0,
            lines: vec![1000.0 / 60.0, 1000.0 / 30.0],
            colour: pace,
        });
        // Subtle 60 / 30 reference ticks
        p.words([gx + gw - 1.5, gy + 0.72], [1.35, 0.55], "30", How::of(MUTED).em(0.48).at(Side::Right));
        p.words([gx + gw - 1.5, gy + 1.64], [1.35, 0.55], "60", How::of(MUTED).em(0.48).at(Side::Right));
        if self.waiting > 0 {
            p.words([gx + 0.3, gy + 0.18], [gw - 0.6, 0.85], format!("SHADERS: {}", self.waiting), How::of(WARN).em(0.62).bold());
        }

        // Right 4 telemetry columns with sub-labels and thin bars
        let mut x = 25.4;
        let mut col = |label: &str, val: String, sub: String, vc: Colour, w: f32, frac: Option<f32>| {
            p.words([x, 0.38], [w, 0.78], label, How::of(MUTED).em(0.62).bold().at(Side::Middle));
            p.words([x, 1.12], [w, 1.18], val, How::of(vc).em(0.98).bold().at(Side::Middle));
            p.words([x, 2.28], [w, 0.78], sub, How::of(MUTED).em(0.58).at(Side::Middle));
            if let Some(f) = frac {
                let bw = w - 0.7;
                let bx = x + 0.35;
                p.fill([bx, 3.22], [bw, 0.14], TRACK);
                p.fill([bx, 3.22], [bw * f.clamp(0.0, 1.0), 0.14], vc);
            }
            x += w + 0.85;
        };

        let (gs, gsub, gf) = self.card.map_or_else(
            || ("-".into(), "esperando".into(), None),
            |b| (format!("{b:.0}%"), "uso".into(), Some(b / 100.0)),
        );
        col("GPU", gs, gsub, VALUE, 4.6, gf);

        let (vs, vsub, vc, vf) = self.card_memory.map_or_else(
            || ("-".into(), "esperando".into(), QUIET, None),
            |[u, b]| {
                let f = u as f32 / b.max(1) as f32;
                (format!("{:.1}/{:.1}G", gb(u), gb(b)), format!("{:.0}% usada", f * 100.0), full(f), Some(f))
            },
        );
        col("VRAM", vs, vsub, vc, 7.6, vf);

        let (cs, csub, cf) = self.processor.map_or_else(
            || ("-".into(), "esperando".into(), None),
            |[g, all]| (format!("{g:.0}%"), format!("tot {all:.0}%"), Some(g / 100.0)),
        );
        col("CPU", cs, csub, TEXT, 4.7, cf);

        let (rs, rsub, rc, rf) = self.memory.map_or_else(
            || ("-".into(), "esperando".into(), TEXT, None),
            |[u, free]| {
                let c = if free < 1 << 30 { WARN } else { TEXT };
                (format!("{:.1}G", gb(u)), format!("libre {:.1}G", gb(free)), c, Some(u as f32 / (u + free).max(1) as f32))
            },
        );
        col("RAM", rs, rsub, rc, 5.2, rf);
        p
    }
}

fn rate_num(ms: Option<f32>) -> String {
    ms.filter(|&ms| ms > 0.0).map_or("-".into(), |ms| format!("{:.0}", 1000.0 / ms))
}

fn time(ms: Option<f32>) -> String {
    ms.map_or("- ms".into(), |ms| format!("{ms:.1} ms"))
}

fn gb(bytes: u64) -> f64 {
    bytes as f64 / f64::from(1 << 30)
}

pub(super) fn pace(ms: f32) -> Colour {
    match ms {
        ..=17.5 => GOOD,
        ..=34.5 => WARN,
        _ => BAD,
    }
}

pub(super) fn full(part: f32) -> Colour {
    match part {
        ..=0.88 => ACCENT,
        ..=0.97 => WARN,
        _ => BAD,
    }
}
