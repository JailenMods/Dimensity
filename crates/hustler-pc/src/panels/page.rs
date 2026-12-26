//! Dimensity Runtime v0.4 layout primitives measured in text-height (em) units.
//! Compatible with `paint.rs` and `waiting.rs`.
//! SPDX-License-Identifier: GPL-3.0-or-later — Derivado de Hustler (d137). Ver LICENSE y NOTICE.md.
#![allow(dead_code)]

/// Red, green, blue.
pub(super) type Colour = [u8; 3];

// Core palette (used by paint.rs & waiting.rs)
pub(super) const GROUND: Colour = [0x09, 0x0c, 0x12];
pub(super) const HEAD: Colour = [0x0e, 0x13, 0x1e];
pub(super) const CARD: Colour = [0x12, 0x18, 0x26];
pub(super) const CHOSEN: Colour = [0x11, 0x2a, 0x30];
pub(super) const LINE: Colour = [0x1f, 0x29, 0x3d];
pub(super) const EDGE: Colour = [0x00, 0xc8, 0x9e];
pub(super) const TEXT: Colour = [0xf1, 0xf5, 0xf9];
pub(super) const QUIET: Colour = [0x94, 0xa3, 0xb8];
pub(super) const ACCENT: Colour = [0x00, 0xf0, 0xb5];
pub(super) const CORAL: Colour = [0xff, 0x4d, 0x6d];
pub(super) const VALUE: Colour = [0x7d, 0xd3, 0xfc];
pub(super) const GOOD: Colour = [0x10, 0xb9, 0x81];
pub(super) const WARN: Colour = [0xf5, 0x9e, 0x0b];
pub(super) const BAD: Colour = [0xf4, 0x3f, 0x5e];

// Extended dashboard palette
pub(super) const SIDEBAR: Colour = [0x06, 0x08, 0x0d];
pub(super) const SURFACE: Colour = [0x0f, 0x15, 0x21];
pub(super) const SURFACE_HI: Colour = [0x16, 0x20, 0x32];
pub(super) const HOVER: Colour = [0x18, 0x24, 0x38];
pub(super) const BORDER_HI: Colour = [0x2a, 0x3a, 0x55];
pub(super) const MUTED: Colour = [0x64, 0x74, 0x8b];
pub(super) const PILL_OFF: Colour = [0x1c, 0x25, 0x36];
pub(super) const PILL_ON: Colour = [0x0d, 0x4a, 0x3e];
pub(super) const BADGE_BG: Colour = [0x1a, 0x23, 0x34];
pub(super) const WARN_BG: Colour = [0x33, 0x24, 0x09];
pub(super) const CORAL_BG: Colour = [0x38, 0x13, 0x1c];
pub(super) const INFO_BG: Colour = [0x0e, 0x28, 0x3a];
pub(super) const ACCENT_SOFT: Colour = [0x0c, 0x35, 0x30];
pub(super) const TRACK: Colour = [0x1d, 0x27, 0x3a];
pub(super) const WELL: Colour = [0x05, 0x07, 0x0b];

/// Where words stand in the room they have.
#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub(super) enum Side {
    Left,
    Middle,
    Right,
}

/// How words look.
#[derive(Clone, Copy, PartialEq, Debug)]
pub(super) struct How {
    pub(super) colour: Colour,
    pub(super) em: f32,
    pub(super) bold: bool,
    pub(super) side: Side,
    pub(super) wrap: bool,
}

impl How {
    pub(super) const fn of(colour: Colour) -> How {
        How { colour, em: 1.0, bold: false, side: Side::Left, wrap: false }
    }

    pub(super) const fn em(self, em: f32) -> How {
        How { em, ..self }
    }

    pub(super) const fn bold(self) -> How {
        How { bold: true, ..self }
    }

    pub(super) const fn at(self, side: Side) -> How {
        How { side, ..self }
    }

    pub(super) const fn wrap(self) -> How {
        How { wrap: true, ..self }
    }
}

#[derive(Clone, Debug)]
pub(super) enum Mark {
    Box { at: [f32; 2], size: [f32; 2], colour: Colour },
    Words { at: [f32; 2], size: [f32; 2], text: String, how: How },
    Columns { at: [f32; 2], size: [f32; 2], numbers: Vec<f32>, top: f32, lines: Vec<f32>, colour: fn(f32) -> Colour },
}

const COVERS: f32 = 0.96;

/// A panel. (Boxes and columns lie in the order they were put there; words lie over all of them.)
#[derive(Clone, Debug, Default)]
pub(super) struct Page {
    pub(super) size: [f32; 2],
    pub(super) covers: f32,
    pub(super) marks: Vec<Mark>,
}

impl Page {
    pub(super) fn wide(width: f32) -> Page {
        Page { size: [width, 0.0], covers: COVERS, marks: Vec::new() }
    }

    pub(super) fn sized(width: f32, height: f32) -> Page {
        Page { size: [width, height], covers: COVERS, marks: Vec::new() }
    }

    pub(super) fn more(&mut self, height: f32) -> f32 {
        let y = self.size[1];
        self.size[1] += height;
        y
    }

    pub(super) fn fill(&mut self, at: [f32; 2], size: [f32; 2], colour: Colour) {
        if size[0] > 0.0 && size[1] > 0.0 {
            self.marks.push(Mark::Box { at, size, colour });
        }
    }

    /// Filled rectangle with a crisp thin outline.
    pub(super) fn frame(&mut self, at: [f32; 2], size: [f32; 2], bg: Colour, border: Colour, t: f32) {
        self.fill(at, size, border);
        self.fill([at[0] + t, at[1] + t], [size[0] - 2.0 * t, size[1] - 2.0 * t], bg);
    }

    pub(super) fn words(&mut self, at: [f32; 2], size: [f32; 2], text: impl Into<String>, how: How) {
        self.marks.push(Mark::Words { at, size, text: text.into(), how });
    }

    pub(super) fn rule(&mut self, margin: f32) {
        let y = self.more(0.06);
        self.fill([margin, y], [self.size[0] - 2.0 * margin, 0.06], LINE);
    }
}
