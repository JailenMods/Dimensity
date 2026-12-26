# Historial de cambios — Dimensity

## [v0.4.0] — Lanzamiento inicial público

### Creado
- **Dimensity Launcher (`launcher/`):** interfaz nativa de escritorio (Tauri v2 · React · TypeScript · Rust) para configurar e iniciar el *runtime* directamente con `Dimensity.exe`, sin archivos `.cmd`.
- Detección automática de carpeta portable y configuración guiada de primera vez (selector nativo para ubicar `game_scarlett_master.exe`).
- Acciones de sistema integradas con elevación directa en PowerShell (desactivar Modo Programador y activar ASLR para `hustler.exe`).
- Centro de control in-game `F10` en español (`panels/ui.rs`, `panels/i18n.rs`), con barra lateral fija, tarjetas de perfiles rápidos y controles interactivos.
- Monitor de rendimiento `F9` horizontal (`panels/hud.rs`) con 3 modos visuales (`Píldora`, `Cinta`, `Gráfica`) más apagado.
- Ajuste de mando y DualSense en vivo (`hustler-input/src/tuning.rs`): zonas muertas radiales, curvas, sensibilidad, inversión Y, modo *Southpaw*, *hair-trigger*, vibración, barra LED, gatillos adaptativos y panel táctil.
- Selector de consola (`console_profile`: `Series S` / `Series X`), hilos de grabación (`subrender_workers`) y botones `Cerrar juego` (doble clic) y `Guardar y reiniciar juego` con cierre limpio (`WM_CLOSE`).
- Script unificado `BUILD.cmd` y documentación propia (`README.md`, `NOTICE.md`, `CHANGELOG.md`, `bin/README.md`, `launcher/README.md`).

### Actualizado
- Ventana de preparación de shaders (`panels/waiting.rs`) traducida al español con identidad visual Dimensity.
- `sync_interval` (`Sincronización vertical`) conectado en vivo al presentador DX12 (`render/screen.rs`).
- Perfiles rápidos de `F10` (*Nítido*, *Fluido 2x FG*, *Calidad*) ajustados a `draw_scale = 60%`, `texture_detail = full` y `vrs_enabled = off` para evitar parpadeos de sombras/RT.
- Versiones del *runtime* y del launcher alineadas en `0.4.0`.

### Optimizado y Eficiencia
- Cambios por lote (`Guardar` / `Descartar`) en `F10` para evitar recargas repetidas al explorar opciones.
- `BUILD.cmd` compila únicamente `hustler-game` (`-C target-cpu=x86-64-v3`, AVX2) y actualiza solo `bin/hustler_game.dll`, preservando `bin/hustler.exe` y la caché compilada de shaders.
- Empaquetado por lista blanca estricta en `bin/` para excluir mods externos, DLLs proxy y registros locales.
- `Auto (8)` fijado como recomendación en `subrender_workers` tras verificar menor tiempo de grabación en ciudad frente a 5 hilos.

### Mejoras
- Cursor visible al abrir `F10` (`WM_SETCURSOR` + `ShowCursor`) con puntero por software automático si el cursor nativo permanece oculto.
- Desplazamiento con rueda del ratón (`WM_MOUSEWHEEL`), clic directo en la pista de la barra de desplazamiento y bloqueo de clics hacia el juego de fondo mientras el menú está abierto.
- Pestaña `Avanzado` (81 ajustes internos del motor) oculta por defecto y activable desde `Sistema`.

### Eliminado
- Antigua interfaz en inglés de lista única en `F10` y caja cuadrada vertical en `F9`.
- Scripts `.cmd` de uso diario y compilación duplicados (`START.cmd`, `SETUP.cmd`, `MAKE.cmd`, `COMPILE-ALL.cmd`, `FIX-STUTTER.cmd`, `NO-LOW-ADDRESSES-FIX.cmd`, `BUILD-DIMENSITY.cmd`).
- Respaldos temporales (`_backups_*`), exportaciones (`_export_*`), logs y referencias de marca antiguas fuera de los avisos legales requeridos por GPL-3.0.
