//! Dimensity Runtime v0.4 — Interactive Control Center (F10).
//! Staged changes (Guardar / Descartar), mouse hover + click + wheel + scrollbar track,
//! software cursor fallback when the OS cursor is hidden, exit-game button with confirm.
//! SPDX-License-Identifier: GPL-3.0-or-later (Dimensity UI module).
use std::collections::BTreeMap;
use std::time::{Duration, Instant};

use super::hud::{full, pace};
use super::i18n;
use super::page::*;

const W: f32 = 66.0;
const H: f32 = 39.0;
const SIDE_W: f32 = 15.2;
const MAIN_X: f32 = SIDE_W;
const MAIN_W: f32 = W - SIDE_W;
const HEAD_H: f32 = 3.9;
const FOOT_H: f32 = 2.65;
const PAD: f32 = 1.5;
const ROWS: usize = 9;
const ROW_H: f32 = 3.05;
const ROW_GAP: f32 = 0.34;

const ESCAPE: u8 = 0x1b;
const DELETE: u8 = 0x2e;

/// UI-only toggles that apply immediately without staging.
fn is_instant_key(key: &str) -> bool {
    matches!(key, "dim_overlay" | "dim_expert")
}

#[derive(Clone, PartialEq, Debug)]
pub(super) enum Is {
    One { of: Vec<String>, at: usize },
    Key(String),
    Does,
    Fixed { value: String, by: &'static str },
}

#[derive(Clone, PartialEq, Debug)]
pub(super) struct Item {
    pub(super) key: &'static str,
    pub(super) label: &'static str,
    pub(super) about: String,
    pub(super) when: Option<&'static str>,
    pub(super) is: Is,
}

#[derive(Clone, PartialEq, Debug)]
pub(super) struct Leaf {
    pub(super) name: &'static str,
    pub(super) items: Vec<Item>,
}

#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub(super) enum Do {
    Up,
    Down,
    Left,
    Right,
    Enter,
    Back,
    Apply,
    LeafBefore,
    LeafAfter,
}

#[derive(Clone, PartialEq, Eq, Debug)]
pub(super) enum Act {
    Set { key: &'static str, to: usize },
    Bind { key: &'static str, to: Option<u8> },
    Told(&'static str),
    Listen(bool),
    Close,
}

#[derive(Clone, Debug, Default)]
pub(super) struct Telemetry {
    pub(super) frame_ms: Option<f32>,
    pub(super) vram: Option<[u64; 2]>,
    #[allow(dead_code)]
    pub(super) gpu: Option<f32>,
    pub(super) pipes: u64,
    pub(super) console: &'static str,
}

#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub(super) enum HitAct {
    Tab(usize),
    Close,
    Restart,
    ExitGame,
    ApplyPending,
    DiscardPending,
    Preset(&'static str),
    QuickCycle { key: &'static str, delta: i32 },
    HomeAction(&'static str),
    RowSelect(usize),
    RowSet { index: usize, to: usize },
    RowStep { index: usize, delta: i32 },
    RowEnter(usize),
    Scroll(i32),
    ScrollTo(usize),
}

#[derive(Clone, Copy, Debug)]
pub(super) struct Hit {
    pub(super) rect: [f32; 4], // [x, y, w, h]
    pub(super) act: HitAct,
}

pub(super) struct Ui {
    leaves: Vec<Leaf>,
    leaf: usize,
    places: Vec<(usize, usize)>,
    home_focus: usize,
    /// Staged setting edits waiting for the user to click "Guardar cambios".
    pending: BTreeMap<&'static str, usize>,
    listening: Option<(usize, usize)>,
    needs_restart: bool,
    confirm_exit_until: Option<Instant>,
    said: Option<(String, bool)>,
    telemetry: Telemetry,
    hover: Option<HitAct>,
    cursor: Option<[f32; 2]>,
    soft_cursor: bool,
    hits: Vec<Hit>,
}

impl Ui {
    pub(super) fn new(leaves: Vec<Leaf>) -> Ui {
        let places = vec![(0, 0); leaves.len()];
        Ui {
            leaves,
            leaf: 0,
            places,
            home_focus: 0,
            pending: BTreeMap::new(),
            listening: None,
            needs_restart: false,
            confirm_exit_until: None,
            said: None,
            telemetry: Telemetry::default(),
            hover: None,
            cursor: None,
            soft_cursor: false,
            hits: Vec::new(),
        }
    }

    pub(super) fn set_needs_restart(&mut self, yes: bool) {
        self.needs_restart = yes;
    }

    pub(super) fn set_telemetry(&mut self, t: Telemetry) {
        self.telemetry = t;
    }

    pub(super) fn set_soft_cursor(&mut self, on: bool) -> bool {
        let changed = self.soft_cursor != on;
        self.soft_cursor = on;
        changed
    }

    pub(super) fn renew(&mut self, leaves: Vec<Leaf>) {
        self.places.resize(leaves.len(), (0, 0));
        self.leaves = leaves;
        self.leaf = self.leaf.min(self.leaves.len().saturating_sub(1));
        for (leaf, place) in self.leaves.iter().zip(&mut self.places) {
            place.0 = place.0.min(leaf.items.len().saturating_sub(1));
            place.1 = place.1.clamp((place.0 + 1).saturating_sub(ROWS), place.0);
        }
        // Drop any pending entry that now matches the saved value.
        self.pending.retain(|&key, &mut staged| {
            self.leaves
                .iter()
                .flat_map(|l| &l.items)
                .find(|i| i.key == key)
                .is_some_and(|i| !matches!(i.is, Is::One { at, .. } if at == staged))
        });
    }

    pub(super) fn batch_went(&mut self, applied: usize, first_err: Option<(String, String)>) {
        self.said = match first_err {
            Some((label, why)) => Some((format!("{label}: {why}"), true)),
            None if applied > 0 && self.needs_restart => Some((
                format!(
                    "{applied} {} guardado{}. Pulsa 'REINICIAR AHORA' para aplicar los de inicio.",
                    if applied == 1 { "cambio" } else { "cambios" },
                    if applied == 1 { "" } else { "s" }
                ),
                false,
            )),
            None if applied > 0 => Some((
                format!(
                    "{applied} {} aplicado{} correctamente.",
                    if applied == 1 { "cambio" } else { "cambios" },
                    if applied == 1 { "" } else { "s" }
                ),
                false,
            )),
            None => None,
        };
    }

    pub(super) fn tells(&mut self, wrong: String) {
        self.said = Some((wrong, true));
    }

    pub(super) fn note(&mut self, ok: String) {
        self.said = Some((ok, false));
    }

    pub(super) fn listens(&self) -> bool {
        self.listening.is_some()
    }

    /// Expires exit confirmation after 3 seconds. Returns true if visual state changed.
    pub(super) fn tick(&mut self, now: Instant) -> bool {
        if let Some(until) = self.confirm_exit_until {
            if now >= until {
                self.confirm_exit_until = None;
                return true;
            }
        }
        false
    }

    fn is_home(&self) -> bool {
        self.leaves.get(self.leaf).is_some_and(|l| l.name == "Inicio")
    }

    fn find_item(&self, key: &str) -> Option<&Item> {
        self.leaves.iter().flat_map(|l| &l.items).find(|i| i.key == key)
    }

    fn effective_at(&self, key: &str, saved_at: usize) -> usize {
        self.pending.get(key).copied().unwrap_or(saved_at)
    }

    fn stage_or_send(&mut self, key: &'static str, saved_at: usize, to: usize) -> Option<Act> {
        if is_instant_key(key) {
            return Some(Act::Set { key, to });
        }
        if to == saved_at {
            self.pending.remove(key);
        } else {
            self.pending.insert(key, to);
        }
        None
    }

    fn cycle_key(&mut self, key: &'static str, delta: i32) -> Option<Act> {
        let (n, saved_at) = self.find_item(key).and_then(|item| {
            if let Is::One { of, at } = &item.is {
                Some((of.len().max(1), *at))
            } else {
                None
            }
        })?;
        let cur = self.effective_at(key, saved_at);
        let next = if delta < 0 { (cur + n - 1) % n } else { (cur + 1) % n };
        self.stage_or_send(key, saved_at, next)
    }

    fn flush_pending(&mut self) -> Vec<Act> {
        let mut acts = Vec::with_capacity(self.pending.len());
        let drained = std::mem::take(&mut self.pending);
        for (key, to) in drained {
            acts.push(Act::Set { key, to });
        }
        acts
    }

    fn scroll_by(&mut self, delta_rows: i32) -> bool {
        if self.is_home() {
            return false;
        }
        let Some(leaf) = self.leaves.get(self.leaf) else { return false };
        let Some(place) = self.places.get_mut(self.leaf) else { return false };
        let max_top = leaf.items.len().saturating_sub(ROWS);
        let before = place.1;
        if delta_rows < 0 {
            place.1 = place.1.saturating_sub((-delta_rows) as usize);
        } else {
            place.1 = (place.1 + delta_rows as usize).min(max_top);
        }
        place.1 != before
    }

    /// Handles mouse wheel delta (120 = one notch up, -120 = one notch down).
    pub(super) fn pointer_wheel(&mut self, delta: i32) -> bool {
        if self.listens() || delta == 0 {
            return false;
        }
        let steps = (delta.abs() / 120).max(1) * 2;
        self.scroll_by(if delta > 0 { -steps } else { steps })
    }

    /// Updates pointer position in logical page coordinates. Returns true if repaint needed.
    pub(super) fn pointer_move(&mut self, pos: Option<[f32; 2]>) -> bool {
        let hit = pos.and_then(|[x, y]| {
            self.hits.iter().rev().find_map(|h| {
                let [rx, ry, rw, rh] = h.rect;
                (x >= rx && x < rx + rw && y >= ry && y < ry + rh).then_some(h.act)
            })
        });
        let moved_enough = match (self.cursor, pos) {
            (Some([ax, ay]), Some([bx, by])) => (ax - bx).abs() >= 0.1 || (ay - by).abs() >= 0.1,
            (None, None) => false,
            _ => true,
        };
        let hover_changed = hit != self.hover;
        self.hover = hit;
        self.cursor = pos;
        hover_changed || (self.soft_cursor && moved_enough)
    }

    pub(super) fn pointer_click(&mut self, now: Instant) -> Vec<Act> {
        if self.listens() {
            return Vec::new();
        }
        let Some(hit) = self.hover else { return Vec::new() };
        if hit != HitAct::ExitGame {
            self.confirm_exit_until = None;
        }
        let mut acts = Vec::new();
        self.said = None;
        match hit {
            HitAct::Tab(i) => {
                if i < self.leaves.len() {
                    self.leaf = i;
                }
            }
            HitAct::Close => {
                self.pending.clear();
                acts.push(Act::Close);
            }
            HitAct::Restart => {
                acts.extend(self.flush_pending());
                acts.push(Act::Told("dim_restart"));
            }
            HitAct::ExitGame => {
                if self.confirm_exit_until.is_some_and(|u| now < u) {
                    self.confirm_exit_until = None;
                    acts.push(Act::Told("dim_exit"));
                } else {
                    self.confirm_exit_until = Some(now + Duration::from_secs(3));
                }
            }
            HitAct::ApplyPending => {
                acts.extend(self.flush_pending());
            }
            HitAct::DiscardPending => {
                self.pending.clear();
                self.said = Some(("Cambios descartados.".into(), false));
            }
            HitAct::Preset(key) => {
                self.pending.clear();
                acts.push(Act::Told(key));
            }
            HitAct::QuickCycle { key, delta } => {
                acts.extend(self.cycle_key(key, delta));
            }
            HitAct::HomeAction(key) => {
                if key == "dim_restart" {
                    acts.extend(self.flush_pending());
                } else if key == "dim_reset_safe" {
                    self.pending.clear();
                }
                acts.push(Act::Told(key));
            }
            HitAct::RowSelect(index) => {
                if let Some(place) = self.places.get_mut(self.leaf) {
                    place.0 = index;
                }
            }
            HitAct::RowSet { index, to } => {
                if let Some(place) = self.places.get_mut(self.leaf) {
                    place.0 = index;
                }
                let info = self.leaves.get(self.leaf).and_then(|l| l.items.get(index)).and_then(|item| {
                    if let Is::One { of, at } = &item.is {
                        (to < of.len()).then_some((item.key, *at))
                    } else {
                        None
                    }
                });
                if let Some((key, saved_at)) = info {
                    acts.extend(self.stage_or_send(key, saved_at, to));
                }
            }
            HitAct::RowStep { index, delta } => {
                if let Some(place) = self.places.get_mut(self.leaf) {
                    place.0 = index;
                }
                let info = self.leaves.get(self.leaf).and_then(|l| l.items.get(index)).map(|item| {
                    (item.key, item.is.clone())
                });
                if let Some((key, is)) = info {
                    match is {
                        Is::One { of, at: saved_at } => {
                            let n = of.len().max(1);
                            let cur = self.effective_at(key, saved_at);
                            let next = if delta < 0 { (cur + n - 1) % n } else { (cur + 1) % n };
                            acts.extend(self.stage_or_send(key, saved_at, next));
                        }
                        Is::Fixed { by, .. } => self.explain_fixed(by),
                        _ => {}
                    }
                }
            }
            HitAct::RowEnter(index) => {
                if let Some(place) = self.places.get_mut(self.leaf) {
                    place.0 = index;
                }
                acts.extend(self.activate_current_row());
            }
            HitAct::Scroll(delta) => {
                self.scroll_by(delta);
            }
            HitAct::ScrollTo(new_top) => {
                if let (Some(leaf), Some(place)) = (self.leaves.get(self.leaf), self.places.get_mut(self.leaf)) {
                    let max_top = leaf.items.len().saturating_sub(ROWS);
                    place.1 = new_top.min(max_top);
                }
            }
        }
        acts
    }

    fn explain_fixed(&mut self, by: &'static str) {
        let msg = if matches!(by, "RUNTIME" | "BOOT" | "DXGI" | "RENDER") {
            format!("Dato en vivo solo lectura ({by}).")
        } else {
            format!("Bloqueado por la variable de entorno {by}.")
        };
        self.said = Some((msg, true));
    }

    fn activate_current_row(&mut self) -> Vec<Act> {
        let leaf_idx = self.leaf;
        let Some(at_idx) = self.places.get(leaf_idx).map(|p| p.0) else { return Vec::new() };
        let Some(info) = self.leaves.get(leaf_idx).and_then(|l| l.items.get(at_idx)).map(|i| (i.key, i.is.clone())) else {
            return Vec::new();
        };
        let (key, is) = info;
        match is {
            Is::Key(_) => {
                self.listening = Some((leaf_idx, at_idx));
                vec![Act::Listen(true)]
            }
            Is::Does => {
                let mut acts = Vec::new();
                if key == "dim_restart" {
                    acts.extend(self.flush_pending());
                } else if matches!(key, "dim_reset_safe" | "dim_reset_pic" | "dim_reset_eng") {
                    self.pending.clear();
                }
                acts.push(Act::Told(key));
                acts
            }
            Is::One { of, at: saved_at } => {
                let cur = self.effective_at(key, saved_at);
                let next = if let Some((off_i, on_i)) = i18n::as_toggle(&of) {
                    if cur == on_i { off_i } else { on_i }
                } else {
                    (cur + 1) % of.len().max(1)
                };
                self.stage_or_send(key, saved_at, next).into_iter().collect()
            }
            Is::Fixed { by, .. } => {
                self.explain_fixed(by);
                Vec::new()
            }
        }
    }

    pub(super) fn act(&mut self, what: Do) -> Vec<Act> {
        self.confirm_exit_until = None;
        self.said = None;
        match what {
            Do::Back => {
                self.pending.clear();
                return vec![Act::Close];
            }
            Do::Apply => {
                return self.flush_pending();
            }
            Do::LeafBefore | Do::LeafAfter => {
                let n = self.leaves.len().max(1);
                self.leaf = (self.leaf + if what == Do::LeafAfter { 1 } else { n - 1 }) % n;
                return Vec::new();
            }
            _ => {}
        }
        if self.is_home() {
            return self.act_home(what);
        }
        match what {
            Do::Up | Do::Down => {
                if let (Some(leaf), Some((at, top))) = (self.leaves.get(self.leaf), self.places.get_mut(self.leaf)) {
                    let n = leaf.items.len().max(1);
                    *at = (*at + if what == Do::Down { 1 } else { n - 1 }) % n;
                    *top = (*top).clamp((*at + 1).saturating_sub(ROWS), *at);
                }
                Vec::new()
            }
            Do::Left | Do::Right => {
                let at_idx = self.places.get(self.leaf).map_or(0, |p| p.0);
                let info = self.leaves.get(self.leaf).and_then(|l| l.items.get(at_idx)).map(|i| (i.key, i.is.clone()));
                if let Some((key, is)) = info {
                    match is {
                        Is::One { of, at: saved_at } => {
                            let n = of.len().max(1);
                            let cur = self.effective_at(key, saved_at);
                            let next = if what == Do::Left { (cur + n - 1) % n } else { (cur + 1) % n };
                            self.stage_or_send(key, saved_at, next).into_iter().collect()
                        }
                        Is::Fixed { by, .. } => {
                            self.explain_fixed(by);
                            Vec::new()
                        }
                        _ => Vec::new(),
                    }
                } else {
                    Vec::new()
                }
            }
            Do::Enter => self.activate_current_row(),
            _ => Vec::new(),
        }
    }

    fn act_home(&mut self, what: Do) -> Vec<Act> {
        match what {
            Do::Left => {
                self.home_focus = match self.home_focus {
                    0 => 2,
                    1 | 2 => self.home_focus - 1,
                    3 => 4,
                    4 => 3,
                    5 => 6,
                    6 => 5,
                    7 => 8,
                    _ => 7,
                };
            }
            Do::Right => {
                self.home_focus = match self.home_focus {
                    2 => 0,
                    0 | 1 => self.home_focus + 1,
                    3 => 4,
                    4 => 3,
                    5 => 6,
                    6 => 5,
                    7 => 8,
                    _ => 7,
                };
            }
            Do::Down => {
                self.home_focus = match self.home_focus {
                    0 => 3,
                    1 | 2 => 4,
                    3 => 5,
                    4 => 6,
                    5 => 7,
                    6 => 8,
                    7 => 0,
                    _ => 2,
                };
            }
            Do::Up => {
                self.home_focus = match self.home_focus {
                    0 | 1 => 7,
                    2 => 8,
                    3 => 0,
                    4 => 2,
                    5 => 3,
                    6 => 4,
                    7 => 5,
                    _ => 6,
                };
            }
            Do::Enter => {
                return match self.home_focus {
                    0 => {
                        self.pending.clear();
                        vec![Act::Told("dim_preset_crisp")]
                    }
                    1 => {
                        self.pending.clear();
                        vec![Act::Told("dim_preset_bal")]
                    }
                    2 => {
                        self.pending.clear();
                        vec![Act::Told("dim_preset_qual")]
                    }
                    3 => self.cycle_key("console_profile", 1).into_iter().collect(),
                    4 => self.cycle_key("dim_overlay", 1).into_iter().collect(),
                    5 => self.cycle_key("frame_generation", 1).into_iter().collect(),
                    6 => self.cycle_key("subrender_workers", 1).into_iter().collect(),
                    7 => {
                        let mut a = self.flush_pending();
                        a.push(Act::Told("dim_restart"));
                        a
                    }
                    _ => {
                        self.pending.clear();
                        vec![Act::Told("dim_reset_safe")]
                    }
                };
            }
            _ => {}
        }
        Vec::new()
    }

    pub(super) fn heard(&mut self, vk: u8) -> Vec<Act> {
        let target = self.listening.take();
        let mut acts = vec![Act::Listen(false)];
        let key = target.and_then(|(li, ii)| self.leaves.get(li)?.items.get(ii).map(|i| i.key));
        match (key, vk) {
            (_, ESCAPE) => self.said = Some(("Sin cambios.".into(), false)),
            (Some(key), DELETE) => acts.push(Act::Bind { key, to: None }),
            (Some(key), vk) => acts.push(Act::Bind { key, to: Some(vk) }),
            (None, _) => {}
        }
        acts
    }

    pub(super) fn render(&mut self) -> Page {
        self.hits.clear();
        let mut p = Page::sized(W, H);

        p.fill([0.0, 0.0], [W, H], GROUND);
        p.fill([0.0, 0.0], [SIDE_W, H], SIDEBAR);
        p.fill([SIDE_W, 0.0], [0.08, H], LINE);
        p.fill([0.0, 0.0], [W, 0.16], ACCENT);
        p.fill([0.0, 0.0], [SIDE_W, 0.16], CORAL);

        self.draw_sidebar(&mut p);
        self.draw_header(&mut p);
        if self.is_home() {
            self.draw_home(&mut p);
        } else {
            self.draw_list(&mut p);
        }
        self.draw_footer(&mut p);

        // Draw crisp software pointer on top of all text if the OS cursor is hidden.
        if self.soft_cursor {
            if let Some([cx, cy]) = self.cursor {
                let x = cx.clamp(0.0, W - 0.5);
                let y = cy.clamp(0.0, H - 0.5);
                // Shadow triangle + crisp bright arrow + tiny teal core
                p.words([x - 0.12, y - 0.18], [1.6, 1.6], "\u{25e4}", How::of(SIDEBAR).em(1.28).bold());
                p.words([x - 0.18, y - 0.24], [1.6, 1.6], "\u{25e4}", How::of(TEXT).em(1.2).bold());
                p.words([x - 0.1, y - 0.14], [1.2, 1.2], "\u{25e4}", How::of(ACCENT).em(0.68).bold());
            }
        }
        p
    }

    fn add_hit(&mut self, rect: [f32; 4], act: HitAct) {
        self.hits.push(Hit { rect, act });
    }

    fn is_hover(&self, act: HitAct) -> bool {
        self.hover == Some(act)
    }

    fn draw_sidebar(&mut self, p: &mut Page) {
        // Brand block
        p.fill([1.3, 1.35], [0.42, 1.5], ACCENT);
        p.fill([1.82, 1.74], [0.22, 0.72], CORAL);
        p.words([2.4, 1.0], [11.5, 1.45], "DIMENSITY", How::of(TEXT).em(1.22).bold());
        p.words([2.4, 2.42], [11.5, 0.9], "CONTROL v0.4", How::of(ACCENT).em(0.68).bold());

        // Compact live card
        let cx = 1.05;
        let cw = SIDE_W - 2.1;
        p.frame([cx, 3.85], [cw, 4.15], SURFACE, LINE, 0.06);
        let fps_str = self.telemetry.frame_ms.filter(|&m| m > 0.0).map_or_else(|| "- FPS".into(), |m| format!("{:.0} FPS", 1000.0 / m));
        let fc = self.telemetry.frame_ms.map_or(ACCENT, pace);
        p.words([cx + 0.65, 4.1], [6.5, 1.35], fps_str, How::of(fc).em(1.05).bold());
        let short_con = if self.telemetry.console.contains("Series S") {
            "Series S"
        } else if self.telemetry.console.contains("Series X") {
            "Series X"
        } else {
            "Consola"
        };
        p.words([cx + 0.65, 4.2], [cw - 1.3, 1.15], short_con, How::of(QUIET).em(0.74).at(Side::Right));

        if let Some([used, budget]) = self.telemetry.vram {
            let frac = used as f32 / budget.max(1) as f32;
            let vc = full(frac);
            p.words(
                [cx + 0.65, 5.5],
                [cw - 1.3, 0.95],
                format!("VRAM {:.1}/{:.1} GB", used as f64 / 1073741824.0, budget as f64 / 1073741824.0),
                How::of(QUIET).em(0.72),
            );
            p.fill([cx + 0.65, 6.65], [cw - 1.3, 0.28], TRACK);
            p.fill([cx + 0.65, 6.65], [(cw - 1.3) * frac.clamp(0.0, 1.0), 0.28], vc);
        } else {
            p.words([cx + 0.65, 5.8], [cw - 1.3, 1.0], "VRAM: leyendo...", How::of(MUTED).em(0.72));
        }

        let pipe_txt = if self.telemetry.pipes > 0 {
            format!("Shaders: {}", self.telemetry.pipes)
        } else {
            "Shaders listos".into()
        };
        let pipe_c = if self.telemetry.pipes > 0 { WARN } else { MUTED };
        p.words([cx + 0.65, 7.05], [cw - 1.3, 0.85], pipe_txt, How::of(pipe_c).em(0.66));

        // Section label
        p.words([1.2, 8.8], [cw, 0.9], "SECCIONES", How::of(MUTED).em(0.68).bold());

        // Navigation buttons
        let nav_names: Vec<&'static str> = self.leaves.iter().map(|l| l.name).collect();
        for (i, name) in nav_names.into_iter().enumerate() {
            let ny = 9.95 + i as f32 * 2.7;
            let active = i == self.leaf;
            let act = HitAct::Tab(i);
            let hovered = self.is_hover(act);
            let bg = if active {
                CHOSEN
            } else if hovered {
                HOVER
            } else {
                SIDEBAR
            };
            let rect = [0.85, ny, SIDE_W - 1.7, 2.35];
            p.fill([rect[0], rect[1]], [rect[2], rect[3]], bg);
            if active {
                p.fill([rect[0], rect[1] + 0.24], [0.24, rect[3] - 0.48], ACCENT);
            }
            let glyph = match name {
                "Inicio" => "\u{25a0}",
                "Gráficos" => "\u{25c6}",
                "Calidad" => "\u{25d0}",
                "Mando" => "\u{25cf}",
                "Teclado" => "\u{25a3}",
                "Sistema" => "\u{2699}",
                _ => "\u{25b8}",
            };
            let tc = if active || hovered { TEXT } else { QUIET };
            let gc = if active { ACCENT } else { MUTED };
            p.words([1.55, ny], [1.4, 2.35], glyph, How::of(gc).em(0.88));
            p.words([2.95, ny], [SIDE_W - 5.2, 2.35], name, if active { How::of(tc).em(0.95).bold() } else { How::of(tc).em(0.94) });

            // Tiny amber dot if this tab has pending unsaved changes
            let has_dirty = self.leaves.get(i).is_some_and(|l| l.items.iter().any(|it| self.pending.contains_key(it.key)));
            if has_dirty && name != "Inicio" {
                p.words([SIDE_W - 2.3, ny], [1.0, 2.35], "\u{25cf}", How::of(WARN).em(0.62).at(Side::Middle));
            }
            self.add_hit(rect, act);
        }

        // Exit game button at bottom of sidebar (with 2-click confirmation)
        let ex = [1.05, H - 5.95, cw, 2.35];
        let confirming = self.confirm_exit_until.is_some();
        let ex_hov = self.is_hover(HitAct::ExitGame);
        let ex_bg = if confirming || ex_hov { CORAL } else { CORAL_BG };
        let ex_tc = if confirming || ex_hov { SIDEBAR } else { CORAL };
        let ex_lbl = if confirming { "¿Confirmar salida?" } else { "Cerrar juego" };
        p.frame([ex[0], ex[1]], [ex[2], ex[3]], ex_bg, CORAL, 0.06);
        p.words([ex[0], ex[1]], [ex[2], ex[3]], ex_lbl, How::of(ex_tc).em(0.86).bold().at(Side::Middle));
        self.add_hit(ex, HitAct::ExitGame);

        // Bottom tip
        p.words([1.15, H - 3.1], [SIDE_W - 2.3, 2.2], "F9: monitor\nF10: abrir / cerrar", How::of(MUTED).em(0.7).wrap());
    }

    fn draw_header(&mut self, p: &mut Page) {
        p.fill([MAIN_X + 0.08, 0.16], [MAIN_W - 0.08, HEAD_H - 0.16], HEAD);
        p.fill([MAIN_X + 0.08, HEAD_H], [MAIN_W - 0.08, 0.07], LINE);

        let name = self.leaves.get(self.leaf).map_or("Inicio", |l| l.name);
        let (title, sub) = match name {
            "Inicio" => ("Inicio rápido", "Elige un perfil listo o cambia las opciones principales."),
            "Gráficos" => ("Gráficos y DLSS", "Los cambios se guardan al pulsar 'Guardar cambios'."),
            "Calidad" => ("Calidad visual y mundo", "Los cambios se guardan al pulsar 'Guardar cambios'."),
            "Mando" => ("Mando y DualSense", "Zonas muertas, curvas, vibración, LED y gatillos."),
            "Teclado" => ("Teclado y ratón", "Clic o Enter en una tecla para reasignarla."),
            "Sistema" => ("Sistema y motor", "Consola, hilos de CPU, datos en vivo y salidas."),
            _ => ("Ajustes avanzados (experto)", "Opciones internas del motor. Cambiarlas puede causar fallos."),
        };
        p.words([MAIN_X + PAD, 0.65], [30.0, 1.7], title, How::of(TEXT).em(1.38).bold());
        p.words([MAIN_X + PAD, 2.35], [33.0, 1.15], sub, How::of(QUIET).em(0.8));

        // Close button
        let mut right_x = W - PAD;
        let close_rect = [right_x - 2.3, 0.85, 2.3, 2.2];
        let close_hov = self.is_hover(HitAct::Close);
        p.frame([close_rect[0], close_rect[1]], [close_rect[2], close_rect[3]], if close_hov { CORAL_BG } else { SURFACE }, if close_hov { CORAL } else { LINE }, 0.06);
        p.words([close_rect[0], close_rect[1]], [close_rect[2], close_rect[3]], "\u{d7}", How::of(if close_hov { CORAL } else { QUIET }).em(1.35).at(Side::Middle));
        self.add_hit(close_rect, HitAct::Close);
        right_x -= 3.0;

        // Restart badge button (when needed)
        if self.needs_restart {
            let rr = [right_x - 10.6, 0.9, 10.6, 2.1];
            let hov = self.is_hover(HitAct::Restart);
            p.frame([rr[0], rr[1]], [rr[2], rr[3]], if hov { CORAL } else { CORAL_BG }, CORAL, 0.07);
            p.words([rr[0], rr[1]], [rr[2], rr[3]], "REINICIAR AHORA", How::of(if hov { SIDEBAR } else { CORAL }).em(0.76).bold().at(Side::Middle));
            self.add_hit(rr, HitAct::Restart);
        }
    }

    fn draw_home(&mut self, p: &mut Page) {
        let x0 = MAIN_X + PAD;
        let iw = MAIN_W - 2.0 * PAD;
        let mut y = HEAD_H + 1.1;

        // 1. Presets section
        p.words([x0, y], [iw, 1.1], "PERFILES RÁPIDOS (1 CLIC)", How::of(ACCENT).em(0.78).bold());
        y += 1.4;
        let gap = 1.0;
        let cw = (iw - 2.0 * gap) / 3.0;
        let ch = 12.1;
        let presets = [
            (
                "dim_preset_crisp",
                "Nítido",
                "SIN FG",
                ACCENT,
                ACCENT_SOFT,
                "Imagen limpia en 1080p, texturas completas y sin parpadeos. Mínima latencia de respuesta.",
                "Series S · 1080p · DLSS Calidad\nDistancia 60% · Texturas full",
            ),
            (
                "dim_preset_bal",
                "Fluido",
                "2x FG",
                VALUE,
                INFO_BG,
                "El mejor equilibrio para RTX 4060 (8 GB). Base 40 FPS multiplicados a 80 FPS visuales.",
                "Series S · 1080p · Skodar 2x FG\nDLSS Calidad · Texturas full",
            ),
            (
                "dim_preset_qual",
                "Calidad",
                "12 GB+",
                WARN,
                WARN_BG,
                "Máxima nitidez en perfil Series X y 1440p al 100%. Recomendado para GPUs con más VRAM.",
                "Series X · 1440p · DLSS Calidad\nDistancia 100% · Densidad 100%",
            ),
        ];

        for (i, (key, title, badge, col, bbg, desc, specs)) in presets.into_iter().enumerate() {
            let cx = x0 + i as f32 * (cw + gap);
            let act = HitAct::Preset(key);
            let focused = self.home_focus == i || self.is_hover(act);
            p.frame([cx, y], [cw, ch], if focused { SURFACE_HI } else { SURFACE }, if focused { col } else { LINE }, if focused { 0.09 } else { 0.06 });
            p.fill([cx, y], [cw, 0.2], col);
            p.words([cx + 1.0, y + 0.85], [cw - 6.0, 1.6], title, How::of(TEXT).em(1.28).bold());
            p.frame([cx + cw - 4.9, y + 0.98], [4.0, 1.25], bbg, col, 0.05);
            p.words([cx + cw - 4.9, y + 0.98], [4.0, 1.25], badge, How::of(col).em(0.68).bold().at(Side::Middle));
            p.words([cx + 1.0, y + 2.7], [cw - 2.0, 3.8], desc, How::of(QUIET).em(0.84).wrap());
            p.fill([cx + 1.0, y + 6.65], [cw - 2.0, 0.05], LINE);
            p.words([cx + 1.0, y + 7.0], [cw - 2.0, 2.05], specs, How::of(TEXT).em(0.76).wrap());
            let btn_bg = if focused { col } else { BADGE_BG };
            let btn_tc = if focused { SIDEBAR } else { TEXT };
            p.frame([cx + 1.0, y + ch - 2.7], [cw - 2.0, 1.9], btn_bg, col, 0.05);
            p.words([cx + 1.0, y + ch - 2.7], [cw - 2.0, 1.9], "Aplicar perfil", How::of(btn_tc).em(0.86).bold().at(Side::Middle));
            self.add_hit([cx, y, cw, ch], act);
        }

        // 2. Quick toggles (2x2 grid)
        y += ch + 1.55;
        p.words([x0, y], [iw, 1.1], "AJUSTES DIRECTOS", How::of(ACCENT).em(0.78).bold());
        y += 1.4;
        let qw = (iw - gap) / 2.0;
        let qh = 4.15;
        let quicks = [
            ("console_profile", "Perfil de consola", "Requiere reiniciar"),
            ("dim_overlay", "Monitor FPS (F9)", "En vivo · 4 modos"),
            ("frame_generation", "Generar fotogramas (FG)", "Duplica fluidez visual"),
            ("subrender_workers", "Hilos de CPU", "Auto (8) recomendado"),
        ];
        for (i, (key, label, sub)) in quicks.into_iter().enumerate() {
            let col_i = i % 2;
            let row_i = i / 2;
            let qx = x0 + col_i as f32 * (qw + gap);
            let qy = y + row_i as f32 * (qh + 0.72);
            let dirty = self.pending.contains_key(key);
            let val_str = self
                .find_item(key)
                .map(|it| match &it.is {
                    Is::One { of, at } => {
                        let cur = self.effective_at(key, *at);
                        i18n::value(of.get(cur).map_or("Auto", String::as_str))
                    }
                    Is::Fixed { value, .. } => i18n::value(value),
                    _ => "-".into(),
                })
                .unwrap_or_else(|| "Auto".into());
            let act_prev = HitAct::QuickCycle { key, delta: -1 };
            let act_next = HitAct::QuickCycle { key, delta: 1 };
            let focused = self.home_focus == 3 + i || self.is_hover(act_prev) || self.is_hover(act_next);
            let bd = if dirty { WARN } else if focused { ACCENT } else { LINE };
            p.frame([qx, qy], [qw, qh], if focused { SURFACE_HI } else { SURFACE }, bd, if dirty || focused { 0.08 } else { 0.06 });
            p.words([qx + 1.0, qy + 0.62], [qw - 11.2, 1.4], label, How::of(TEXT).em(0.98).bold());
            p.words([qx + 1.0, qy + 2.1], [qw - 11.2, 1.1], if dirty { "Pendiente de guardar" } else { sub }, How::of(if dirty { WARN } else { MUTED }).em(0.74));

            let sx = qx + qw - 10.1;
            let sy = qy + 0.95;
            let sw = 9.2;
            let sh = 2.25;
            p.frame([sx, sy], [sw, sh], SIDEBAR, if dirty { WARN } else { BORDER_HI }, 0.05);
            p.words([sx, sy], [1.8, sh], "\u{2039}", How::of(if self.is_hover(act_prev) { ACCENT } else { QUIET }).em(1.3).bold().at(Side::Middle));
            p.words([sx + 1.6, sy], [sw - 3.2, sh], val_str, How::of(if dirty { WARN } else { VALUE }).em(0.86).bold().at(Side::Middle));
            p.words([sx + sw - 1.8, sy], [1.8, sh], "\u{203a}", How::of(if self.is_hover(act_next) { ACCENT } else { QUIET }).em(1.3).bold().at(Side::Middle));
            self.add_hit([sx, sy, 2.2, sh], act_prev);
            self.add_hit([sx + 2.2, sy, sw - 2.2, sh], act_next);
            self.add_hit([qx, qy, qw - sw - 0.9, qh], act_next);
        }

        // 3. Bottom action bar (2 wide buttons)
        y += 2.0 * qh + 2.0;
        let aw = (iw - gap) / 2.0;
        let ah = 2.85;
        let restart_act = HitAct::HomeAction("dim_restart");
        let r_foc = self.home_focus == 7 || self.is_hover(restart_act);
        let r_col = if self.needs_restart { CORAL } else { ACCENT };
        let r_bg = if r_foc { r_col } else if self.needs_restart { CORAL_BG } else { ACCENT_SOFT };
        let r_tc = if r_foc { SIDEBAR } else { TEXT };
        p.frame([x0, y], [aw, ah], r_bg, r_col, 0.07);
        p.words([x0, y], [aw, ah], "Guardar y reiniciar juego", How::of(r_tc).em(0.96).bold().at(Side::Middle));
        self.add_hit([x0, y, aw, ah], restart_act);

        let safe_act = HitAct::HomeAction("dim_reset_safe");
        let s_foc = self.home_focus == 8 || self.is_hover(safe_act);
        p.frame([x0 + aw + gap, y], [aw, ah], if s_foc { SURFACE_HI } else { SURFACE }, if s_foc { VALUE } else { BORDER_HI }, 0.07);
        p.words([x0 + aw + gap, y], [aw, ah], "Restaurar gráficos seguros", How::of(TEXT).em(0.95).bold().at(Side::Middle));
        self.add_hit([x0 + aw + gap, y, aw, ah], safe_act);
    }

    fn draw_list(&mut self, p: &mut Page) {
        let leaf_idx = self.leaf;
        let Some((at, top)) = self.places.get(leaf_idx).copied() else { return };
        let total = self.leaves.get(leaf_idx).map_or(0, |l| l.items.len());
        let has_scroll = total > ROWS;

        let x0 = MAIN_X + PAD;
        let rw = MAIN_W - 2.0 * PAD - if has_scroll { 1.4 } else { 0.0 };
        let y0 = HEAD_H + 0.9;

        let visible: Vec<Item> = self
            .leaves
            .get(leaf_idx)
            .map(|l| l.items.iter().skip(top).take(ROWS).cloned().collect())
            .unwrap_or_default();

        for (slot, item) in visible.into_iter().enumerate() {
            let idx = top + slot;
            let ry = y0 + slot as f32 * (ROW_H + ROW_GAP);
            let selected = idx == at;
            let is_listening = self.listening == Some((leaf_idx, idx));
            let dirty = self.pending.contains_key(item.key);
            let row_hov = matches!(
                self.hover,
                Some(HitAct::RowSelect(i) | HitAct::RowEnter(i) | HitAct::RowStep { index: i, .. } | HitAct::RowSet { index: i, .. }) if i == idx
            );

            let bg = if selected {
                CHOSEN
            } else if row_hov {
                HOVER
            } else {
                SURFACE
            };
            let border = if dirty { WARN } else if selected { ACCENT } else if row_hov { BORDER_HI } else { LINE };
            p.frame([x0, ry], [rw, ROW_H], bg, border, if dirty || selected { 0.08 } else { 0.05 });
            if dirty {
                p.fill([x0, ry + 0.25], [0.22, ROW_H - 0.5], WARN);
            } else if selected {
                p.fill([x0, ry + 0.25], [0.22, ROW_H - 0.5], ACCENT);
            }

            let (label_str, hint_str) = match i18n::setting(item.key) {
                Some((l, h)) => (l.to_owned(), h.to_owned()),
                None => (item.label.replace('_', " "), item.about.clone()),
            };

            let label_w = rw - 17.5;
            p.words([x0 + 0.9, ry + 0.34], [label_w, 1.32], label_str, How::of(TEXT).em(0.97).bold());
            p.words([x0 + 0.9, ry + 1.64], [label_w + 1.2, 1.02], hint_str, How::of(QUIET).em(0.74));

            // Optional timing / pending badge
            let bx = x0 + rw - 16.5;
            if dirty {
                p.frame([bx, ry + 0.36], [4.2, 0.92], WARN_BG, WARN, 0.04);
                p.words([bx, ry + 0.36], [4.2, 0.92], "PENDIENTE", How::of(WARN).em(0.54).bold().at(Side::Middle));
            } else if let Some(when) = item.when {
                if when.contains("reinicio") || when.contains("next start") || when.contains("restart") {
                    p.frame([bx, ry + 0.36], [4.2, 0.92], BADGE_BG, WARN, 0.04);
                    p.words([bx, ry + 0.36], [4.2, 0.92], "REINICIO", How::of(WARN).em(0.56).bold().at(Side::Middle));
                }
            }

            let wx = x0 + rw - 12.1;
            let ww = 11.2;
            let wy = ry + 0.44;
            let wh = ROW_H - 0.88;

            match &item.is {
                Is::One { of, at: saved_at } => {
                    let cur = self.effective_at(item.key, *saved_at);
                    if let Some((off_i, on_i)) = i18n::as_toggle(of) {
                        let is_on = cur == on_i;
                        let is_auto = cur == 0 && of.len() == 3;
                        let pill_bg = if is_on { PILL_ON } else { PILL_OFF };
                        let pill_bd = if dirty { WARN } else if is_on { ACCENT } else { BORDER_HI };
                        let px = wx + ww - 6.8;
                        let pw = 6.8;
                        p.frame([px, wy + 0.14], [pw, wh - 0.28], pill_bg, pill_bd, 0.06);
                        let txt = if is_auto { "Auto" } else if is_on { "ON" } else { "OFF" };
                        p.words(
                            [px + 0.4, wy + 0.14],
                            [pw - 0.8, wh - 0.28],
                            txt,
                            How::of(if dirty { WARN } else if is_on { ACCENT } else { QUIET }).em(0.84).bold().at(if is_on { Side::Left } else { Side::Right }),
                        );
                        let knob_x = if is_on { px + pw - 1.75 } else { px + 0.3 };
                        p.fill([knob_x, wy + 0.4], [1.45, wh - 0.8], if dirty { WARN } else if is_on { ACCENT } else { QUIET });
                        let next = if is_on { off_i } else { on_i };
                        self.add_hit([px, wy, pw, wh], HitAct::RowSet { index: idx, to: next });
                        self.add_hit([x0, ry, px - x0, ROW_H], HitAct::RowEnter(idx));
                    } else {
                        let raw_val = of.get(cur).map_or("Auto", String::as_str);
                        let shown = i18n::value(raw_val);
                        let n = of.len().max(1);
                        let frac = if n <= 1 { 0.0 } else { cur as f32 / (n - 1) as f32 };
                        let act_l = HitAct::RowStep { index: idx, delta: -1 };
                        let act_r = HitAct::RowStep { index: idx, delta: 1 };

                        p.frame([wx, wy], [ww, wh], SIDEBAR, if dirty { WARN } else { BORDER_HI }, 0.05);
                        p.words([wx, wy], [2.0, wh], "\u{2212}", How::of(if self.is_hover(act_l) { ACCENT } else { QUIET }).em(1.25).bold().at(Side::Middle));
                        p.words([wx + ww - 2.0, wy], [2.0, wh], "+", How::of(if self.is_hover(act_r) { ACCENT } else { QUIET }).em(1.2).bold().at(Side::Middle));

                        if item.key == "pad_lightbar" {
                            if let Some(rgb) = i18n::lightbar_swatch(raw_val) {
                                p.frame([wx + 2.05, wy + 0.58], [0.95, 0.95], rgb, TEXT, 0.04);
                            }
                        }

                        let vc = if dirty { WARN } else if cur == 0 { QUIET } else { VALUE };
                        p.words([wx + 1.8, wy - 0.1], [ww - 3.6, wh - 0.25], shown, How::of(vc).em(0.84).bold().at(Side::Middle));
                        p.fill([wx + 2.0, wy + wh - 0.28], [ww - 4.0, 0.15], TRACK);
                        p.fill([wx + 2.0, wy + wh - 0.28], [(ww - 4.0) * frac.clamp(0.0, 1.0), 0.15], if dirty { WARN } else if cur == 0 { MUTED } else { ACCENT });

                        self.add_hit([wx, wy, 2.2, wh], act_l);
                        self.add_hit([wx + ww - 2.2, wy, 2.2, wh], act_r);
                        self.add_hit([wx + 2.2, wy, ww - 4.4, wh], act_r);
                        self.add_hit([x0, ry, wx - x0, ROW_H], HitAct::RowSelect(idx));
                    }
                }
                Is::Key(k) => {
                    let px = wx + ww - 8.6;
                    let pw = 8.6;
                    let (txt, bg_c, bd_c, tc) = if is_listening {
                        ("Pulsa una tecla...".into(), WARN_BG, WARN, WARN)
                    } else {
                        (i18n::value(k), SIDEBAR, if selected { ACCENT } else { BORDER_HI }, VALUE)
                    };
                    p.frame([px, wy + 0.1], [pw, wh - 0.2], bg_c, bd_c, 0.06);
                    p.words([px + 0.3, wy + 0.1], [pw - 0.6, wh - 0.2], txt, How::of(tc).em(0.84).bold().at(Side::Middle));
                    self.add_hit([x0, ry, rw, ROW_H], HitAct::RowEnter(idx));
                }
                Is::Does => {
                    let px = wx + ww - 7.8;
                    let pw = 7.8;
                    let is_danger = matches!(item.key, "dim_restart" | "dim_exit");
                    let col = if is_danger { CORAL } else { ACCENT };
                    let bbg = if selected || row_hov { col } else if is_danger { CORAL_BG } else { ACCENT_SOFT };
                    let btc = if selected || row_hov { SIDEBAR } else { TEXT };
                    let txt = match item.key {
                        "dim_restart" => "Reiniciar",
                        "dim_exit" => "Cerrar",
                        _ => "Ejecutar",
                    };
                    p.frame([px, wy + 0.12], [pw, wh - 0.24], bbg, col, 0.06);
                    p.words([px, wy + 0.12], [pw, wh - 0.24], txt, How::of(btc).em(0.84).bold().at(Side::Middle));
                    self.add_hit([x0, ry, rw, ROW_H], HitAct::RowEnter(idx));
                }
                Is::Fixed { value, by } => {
                    let locked_env = !matches!(*by, "RUNTIME" | "BOOT" | "DXGI" | "RENDER");
                    let tc = if locked_env { WARN } else { TEXT };
                    let bg_c = if locked_env { WARN_BG } else { BADGE_BG };
                    p.frame([wx + 0.8, wy + 0.15], [ww - 0.8, wh - 0.3], bg_c, if locked_env { WARN } else { LINE }, 0.05);
                    p.words([wx + 1.1, wy + 0.15], [ww - 1.4, wh - 0.3], i18n::value(value), How::of(tc).em(0.82).bold().at(Side::Middle));
                    self.add_hit([x0, ry, rw, ROW_H], HitAct::RowSelect(idx));
                }
            }
        }

        // Scrollbar + clickable track segments + arrows
        if has_scroll {
            let sx = W - PAD - 0.95;
            let list_h = ROWS as f32 * ROW_H + (ROWS - 1) as f32 * ROW_GAP;
            let up_r = [sx - 0.15, y0, 1.05, 1.35];
            let dn_r = [sx - 0.15, y0 + list_h - 1.35, 1.05, 1.35];
            let track_y = y0 + 1.65;
            let track_h = list_h - 3.3;

            p.frame([up_r[0], up_r[1]], [up_r[2], up_r[3]], if self.is_hover(HitAct::Scroll(-3)) { HOVER } else { SURFACE }, LINE, 0.04);
            p.words([up_r[0], up_r[1]], [up_r[2], up_r[3]], "\u{25b2}", How::of(QUIET).em(0.62).at(Side::Middle));
            self.add_hit(up_r, HitAct::Scroll(-3));

            p.frame([dn_r[0], dn_r[1]], [dn_r[2], dn_r[3]], if self.is_hover(HitAct::Scroll(3)) { HOVER } else { SURFACE }, LINE, 0.04);
            p.words([dn_r[0], dn_r[1]], [dn_r[2], dn_r[3]], "\u{25bc}", How::of(QUIET).em(0.62).at(Side::Middle));
            self.add_hit(dn_r, HitAct::Scroll(3));

            p.fill([sx + 0.25, track_y], [0.28, track_h], TRACK);
            let max_top = (total - ROWS).max(1);
            let thumb_h = (track_h * ROWS as f32 / total as f32).max(1.2);
            let thumb_y = track_y + (track_h - thumb_h) * (top as f32 / max_top as f32);
            p.fill([sx + 0.25, thumb_y], [0.28, thumb_h], ACCENT);

            // Split track into 12 clickable jump bands
            let bands = 12usize;
            let bh = track_h / bands as f32;
            for b in 0..bands {
                let target = b * max_top / (bands - 1);
                self.add_hit([sx - 0.15, track_y + b as f32 * bh, 1.05, bh], HitAct::ScrollTo(target));
            }
        }
    }

    fn draw_footer(&mut self, p: &mut Page) {
        let fy = H - FOOT_H;
        let pending_n = self.pending.len();
        let bg = if pending_n > 0 { WARN_BG } else { HEAD };
        let bd = if pending_n > 0 { WARN } else { LINE };
        p.fill([MAIN_X + 0.08, fy], [MAIN_W - 0.08, FOOT_H], bg);
        p.fill([MAIN_X + 0.08, fy], [MAIN_W - 0.08, 0.06], bd);

        if pending_n > 0 {
            let msg = format!(
                "\u{25cf}  {pending_n} {} sin guardar   ·   Espacio / X: guardar   ·   Esc: salir sin guardar",
                if pending_n == 1 { "cambio" } else { "cambios" }
            );
            p.words([MAIN_X + PAD, fy], [MAIN_W - 22.0, FOOT_H], msg, How::of(WARN).em(0.82).bold());

            let apply_r = [W - PAD - 11.2, fy + 0.4, 11.2, FOOT_H - 0.8];
            let a_hov = self.is_hover(HitAct::ApplyPending);
            p.frame([apply_r[0], apply_r[1]], [apply_r[2], apply_r[3]], if a_hov { TEXT } else { ACCENT }, ACCENT, 0.06);
            p.words([apply_r[0], apply_r[1]], [apply_r[2], apply_r[3]], format!("Guardar ({pending_n})"), How::of(SIDEBAR).em(0.84).bold().at(Side::Middle));
            self.add_hit(apply_r, HitAct::ApplyPending);

            let disc_r = [apply_r[0] - 0.65 - 7.8, fy + 0.4, 7.8, FOOT_H - 0.8];
            let d_hov = self.is_hover(HitAct::DiscardPending);
            p.frame([disc_r[0], disc_r[1]], [disc_r[2], disc_r[3]], if d_hov { SURFACE_HI } else { SURFACE }, if d_hov { CORAL } else { BORDER_HI }, 0.06);
            p.words([disc_r[0], disc_r[1]], [disc_r[2], disc_r[3]], "Descartar", How::of(if d_hov { CORAL } else { TEXT }).em(0.82).bold().at(Side::Middle));
            self.add_hit(disc_r, HitAct::DiscardPending);
            return;
        }

        if let Some((msg, wrong)) = &self.said {
            p.words([MAIN_X + PAD, fy], [MAIN_W - 8.0, FOOT_H], msg, How::of(if *wrong { BAD } else { GOOD }).em(0.84).bold());
        } else {
            let hint = if self.listens() {
                "Esc: cancelar   ·   Supr: quitar tecla"
            } else {
                "Ratón: clic y rueda   ·   Flechas / Mando: mover   ·   Tab / L1·R1: sección   ·   Esc / B: cerrar"
            };
            p.words([MAIN_X + PAD, fy], [MAIN_W - 8.0, FOOT_H], hint, How::of(MUTED).em(0.76));
        }

        if !self.is_home() {
            if let (Some(leaf), Some((at, _))) = (self.leaves.get(self.leaf), self.places.get(self.leaf)) {
                if !leaf.items.is_empty() {
                    p.words([MAIN_X + PAD, fy], [MAIN_W - 2.0 * PAD, FOOT_H], format!("{} / {}", at + 1, leaf.items.len()), How::of(ACCENT).em(0.8).bold().at(Side::Right));
                }
            }
        }
    }
}
