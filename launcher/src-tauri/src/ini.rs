use std::collections::BTreeMap;
use std::fs::{self, OpenOptions};
use std::io::Write;
use std::path::Path;
use std::sync::atomic::{AtomicU64, Ordering};

/// Line-preserving INI document modeled directly after `hustler-pc/src/settings/file.rs`.
/// Keeps BOM, CRLF/LF, comments, blank lines, and unknown keys/sections untouched.
pub struct IniFile {
    bom: bool,
    newline: &'static str,
    lines: Vec<String>,
}

fn parse_entry(line: &str) -> Option<(&str, &str)> {
    let t = line.trim();
    if t.is_empty() || t.starts_with([';', '#', '[']) {
        return None;
    }
    let (key, value) = t.split_once('=')?;
    let value = value.split([';', '#']).next().unwrap_or("");
    Some((key.trim(), value.trim()))
}

impl IniFile {
    pub fn parse(text: &str) -> Self {
        let bom = text.starts_with('\u{feff}');
        let body = text.strip_prefix('\u{feff}').unwrap_or(text);
        let newline = if body.contains("\r\n") { "\r\n" } else { "\n" };
        let lines = body.lines().map(str::to_owned).collect();
        Self { bom, newline, lines }
    }

    pub fn to_map(&self) -> BTreeMap<String, String> {
        let mut map = BTreeMap::new();
        for l in &self.lines {
            if let Some((k, v)) = parse_entry(l) {
                map.insert(k.to_owned(), v.to_owned());
            }
        }
        map
    }

    pub fn set(&mut self, key: &str, value: &str, section: &str) {
        let formatted = format!("{key} = {value}");
        if let Some(idx) = self
            .lines
            .iter()
            .rposition(|l| parse_entry(l).is_some_and(|(k, _)| k == key))
        {
            self.lines[idx] = formatted;
            return;
        }
        let header = format!("[{section}]");
        if let Some(start) = self.lines.iter().position(|l| l.trim().eq_ignore_ascii_case(&header)) {
            let end = self.lines[start + 1..]
                .iter()
                .position(|l| l.trim().starts_with('['))
                .map_or(self.lines.len(), |n| start + 1 + n);
            let after = (start + 1..end)
                .rev()
                .find(|&i| parse_entry(&self.lines[i]).is_some())
                .unwrap_or(start);
            self.lines.insert(after + 1, formatted);
        } else {
            if !self.lines.is_empty() && !self.lines.last().unwrap().trim().is_empty() {
                self.lines.push(String::new());
            }
            self.lines.push(header);
            self.lines.push(formatted);
        }
    }

    pub fn render(&self) -> String {
        let mut out = String::new();
        if self.bom {
            out.push('\u{feff}');
        }
        out.push_str(&self.lines.join(self.newline));
        if !out.ends_with(self.newline) {
            out.push_str(self.newline);
        }
        out
    }
}

pub fn read_ini_map(path: &Path) -> Result<BTreeMap<String, String>, String> {
    if !path.exists() {
        return Ok(BTreeMap::new());
    }
    let bytes = fs::read(path).map_err(|e| format!("No se pudo leer {}: {e}", path.display()))?;
    let text = decode_text(&bytes);
    Ok(IniFile::parse(&text).to_map())
}

pub fn write_ini_updates(
    path: &Path,
    updates: &BTreeMap<String, (String, String)>, // key -> (value, section)
) -> Result<(), String> {
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent).map_err(|e| format!("Error creando carpeta: {e}"))?;
    }
    let existing = if path.exists() {
        let bytes = fs::read(path).map_err(|e| format!("Error leyendo INI: {e}"))?;
        decode_text(&bytes)
    } else {
        "; Settings managed by Dimensity Launcher (Hustler d137)\r\n; Unknown keys and comments are preserved.\r\n\r\n[picture]\r\n\r\n[untested]\r\n".to_owned()
    };

    let mut ini = IniFile::parse(&existing);
    for (k, (v, section)) in updates {
        ini.set(k, v, section);
    }

    let rendered = ini.render();
    static SEQ: AtomicU64 = AtomicU64::new(0);
    let tmp = path.with_extension(format!(
        "ini.dimensity.{}.{}.tmp",
        std::process::id(),
        SEQ.fetch_add(1, Ordering::Relaxed)
    ));
    let mut f = OpenOptions::new()
        .write(true)
        .create_new(true)
        .open(&tmp)
        .map_err(|e| format!("Error creando archivo temporal: {e}"))?;
    if let Err(e) = f.write_all(rendered.as_bytes()).and_then(|_| f.sync_all()) {
        let _ = fs::remove_file(&tmp);
        return Err(format!("Error escribiendo INI: {e}"));
    }
    drop(f);
    if let Err(e) = fs::rename(&tmp, path) {
        let _ = fs::remove_file(&tmp);
        return Err(format!("Error reemplazando settings.ini: {e}"));
    }
    Ok(())
}

fn decode_text(bytes: &[u8]) -> String {
    if bytes.starts_with(&[0xFF, 0xFE]) {
        let u16s: Vec<u16> = bytes[2..]
            .chunks_exact(2)
            .map(|c| u16::from_le_bytes([c[0], c[1]]))
            .collect();
        String::from_utf16_lossy(&u16s)
    } else if bytes.starts_with(&[0xFE, 0xFF]) {
        let u16s: Vec<u16> = bytes[2..]
            .chunks_exact(2)
            .map(|c| u16::from_be_bytes([c[0], c[1]]))
            .collect();
        String::from_utf16_lossy(&u16s)
    } else {
        String::from_utf8_lossy(bytes).into_owned()
    }
}
