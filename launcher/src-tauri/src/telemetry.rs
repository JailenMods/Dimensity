use crate::models::{LauncherConfig, SessionTelemetry, TelemetryPoint};
use std::fs;
use std::path::Path;

fn extract_number_before(text: &str, suffix: &str) -> Option<f64> {
    let idx = text.find(suffix)?;
    let before = text[..idx].trim_end();
    let token = before
        .rsplit(|c: char| !(c.is_ascii_digit() || c == '.'))
        .next()?;
    token.parse::<f64>().ok()
}

pub fn parse_telemetry(cfg: &LauncherConfig) -> SessionTelemetry {
    let mut t = SessionTelemetry::default();
    let title_root = Path::new(&cfg.data_dir).join("7952987A");

    let obs = title_root.join("vram-observed.json");
    if let Ok(raw) = fs::read_to_string(&obs) {
        t.observed_vram_raw = Some(raw);
    }

    let crash_log = title_root.join("crashes.log");
    if let Ok(raw) = fs::read_to_string(&crash_log) {
        t.last_crash_line = raw
            .lines()
            .rev()
            .find(|l| !l.trim().is_empty())
            .map(|s| s.trim().to_owned());
    }

    let play_log = Path::new(&cfg.engine_dir).join("logs").join("play.log");
    let Ok(content) = fs::read_to_string(&play_log) else {
        return t;
    };
    t.has_log = true;

    let mut fps_sum = 0.0f64;
    let mut min_fps = f64::MAX;
    let mut max_fps = 0.0f64;
    let mut peak_vram = 0.0f64;

    for line in content.lines() {
        let l = line.trim();
        if t.build_id.is_empty() && l.contains("the game's PC version, build ") {
            if let Some(rest) = l.split("build ").nth(1) {
                t.build_id = rest.trim().to_owned();
            }
        }
        if t.console_mode.is_empty() && l.starts_with("console") {
            t.console_mode = l.trim_start_matches("console").trim().to_owned();
        }
        if l.contains(" ERROR ") || l.contains("ERROR ") {
            t.error_count += 1;
        } else if l.contains(" WARN ") || l.contains("WARN ") {
            t.warn_count += 1;
        }
        if l.contains("longest") || l.contains("slow frame") || l.contains("waited ") && l.contains("ms") {
            if t.slow_frames.len() < 12 {
                t.slow_frames.push(l.chars().take(180).collect());
            }
        }
        if l.contains("larp_gpu::host") || (l.contains("fps") && l.contains("ms")) {
            let lower = l.to_ascii_lowercase();
            let fps_opt = extract_number_before(&lower, " fps")
                .or_else(|| extract_number_before(&lower, "fps"));
            let ms_opt = extract_number_before(&lower, " ms")
                .or_else(|| extract_number_before(&lower, "ms"));
            let vram_mb = extract_number_before(&lower, " mib")
                .or_else(|| extract_number_before(&lower, " mb"))
                .or_else(|| extract_number_before(&lower, " gib").map(|g| g * 1024.0))
                .or_else(|| extract_number_before(&lower, " gb").map(|g| g * 1024.0));
            let draws = extract_number_before(&lower, " draws").map(|d| d as u64);

            let (fps, frame_ms) = match (fps_opt, ms_opt) {
                (Some(f), Some(m)) => (f, m),
                (Some(f), None) if f > 0.1 => (f, 1000.0 / f),
                (None, Some(m)) if m > 0.1 => (1000.0 / m, m),
                _ => continue,
            };
            if fps < 1.0 || fps > 1000.0 {
                continue;
            }
            if let Some(v) = vram_mb {
                if v > peak_vram {
                    peak_vram = v;
                }
            }
            fps_sum += fps;
            if fps < min_fps { min_fps = fps; }
            if fps > max_fps { max_fps = fps; }
            t.sample_count += 1;
            t.points.push(TelemetryPoint {
                index: t.sample_count,
                fps: (fps * 10.0).round() / 10.0,
                frame_ms: (frame_ms * 100.0).round() / 100.0,
                vram_mb: vram_mb.map(|v| v.round()),
                draws,
            });
        }
    }

    if t.sample_count > 0 {
        t.avg_fps = ((fps_sum / t.sample_count as f64) * 10.0).round() / 10.0;
        t.min_fps = (min_fps * 10.0).round() / 10.0;
        t.max_fps = (max_fps * 10.0).round() / 10.0;
    }
    t.peak_vram_mb = peak_vram.round();
    if t.points.len() > 160 {
        t.points = t.points.split_off(t.points.len() - 160);
    }
    t
}

pub fn read_log_tail(path: &Path, max_lines: usize) -> Result<String, String> {
    if !path.is_file() {
        return Ok(String::new());
    }
    let bytes = fs::read(path).map_err(|e| e.to_string())?;
    let text = String::from_utf8_lossy(&bytes);
    let lines: Vec<&str> = text.lines().collect();
    let start = lines.len().saturating_sub(max_lines);
    Ok(lines[start..].join("\n"))
}
