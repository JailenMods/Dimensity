# Aviso de licencia y atribución (GPL-3.0-or-later)

**Dimensity** (incluyendo el *runtime* y el lanzador en `launcher/`) es un proyecto derivado distribuido bajo la licencia **GNU General Public License v3.0 o posterior** (`GPL-3.0-or-later`). Consulta el texto completo en `LICENSE`.

## Origen y créditos

- Basado en el núcleo **Hustler** (`d137`) y el ecosistema **larp** creados por **CoinTosser** y sus colaboradores *upstream*.
- Las licencias y avisos de librerías de terceros se conservan intactos dentro de `third-party/`.

## Principales modificaciones en Dimensity

- **Dimensity Launcher (`launcher/`):** aplicación nativa de escritorio (Tauri v2, React, TypeScript y Rust) con modo portable automático, selector de carpeta del juego, arranque directo de `bin/hustler.exe` sin scripts `.cmd`, gestión de `settings.ini`, mods, respaldos de partidas, telemetría de `play.log` y ajustes elevados de Windows (Modo Programador y ASLR).
- **Centro de control `F10`:** rediseño completo en español a dos columnas, con soporte de ratón, rueda de desplazamiento, cambios por lote (`Guardar` / `Descartar`), perfiles rápidos y cierre/reinicio limpio.
- **Monitor de rendimiento `F9`:** rediseño horizontal y translúcido con 3 estilos (`Píldora`, `Cinta`, `Gráfica`).
- **Mando y DualSense:** controles en vivo de zonas muertas, curvas, sensibilidad, inversión Y, intercambio de sticks, *hair-trigger*, vibración, barra LED, gatillos adaptativos y modo de panel táctil.
- **Sistema:** integración de `console_profile` (`Series S` / `Series X`), `subrender_workers` y `sync_interval` en vivo desde `settings.ini` y `F10`.
- **Compilación:** script unificado `BUILD.cmd` para generar `bin/hustler_game.dll`.
