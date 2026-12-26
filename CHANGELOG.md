# Historial de cambios — Dimensity

## [v0.4.0] — Lanzamiento inicial público

### Creado
- Centro de control `F10` completamente nuevo en español (`panels/ui.rs`, `panels/i18n.rs`), con barra lateral fija, tarjetas de perfiles rápidos y controles interactivos.
- Monitor de rendimiento `F9` horizontal (`panels/hud.rs`) con 3 modos visuales (`Píldora`, `Cinta`, `Gráfica`) más apagado.
- Módulo de ajuste de mando en vivo sin bloqueos (`hustler-input/src/tuning.rs`) con soporte de zonas muertas radiales, curvas de respuesta, sensibilidad del stick derecho, invertir eje Y, modo *Southpaw*, *hair-trigger* y escala de vibración.
- Controles en vivo para DualSense: color de barra LED (con muestra de color), fuerza de gatillos adaptativos y modo de panel táctil.
- Selector de perfil de consola (`console_profile`: `Series S` / `Series X`) con prioridad sobre `LARP_CONSOLE`.
- Selector de hilos de grabación (`subrender_workers`: `Auto (8)` o `5` con *async compute* nativo).
- Botón `Cerrar juego` (con confirmación en doble clic) y `Guardar y reiniciar juego` con cierre limpio (`WM_CLOSE`).
- Script unificado `BUILD.cmd` y documentación propia (`README.md`, `NOTICE.md`, `CHANGELOG.md`, `bin/README.md`).

### Actualizado
- Ventana de preparación de shaders (`panels/waiting.rs`) traducida al español con identidad visual Dimensity.
- `sync_interval` (`Sincronización vertical`) conectado en vivo al presentador DX12 (`render/screen.rs`).
- Perfiles rápidos (*Nítido*, *Fluido 2x FG*, *Calidad*) ajustados para conservar los valores nativos del motor (`draw_scale = 60%`, `texture_detail = full`, `vrs_enabled = off`) y evitar parpadeos de sombras/RT.
- Scripts de arranque y utilidades (`START.cmd` y opcionales) actualizados con títulos y mensajes de **Dimensity**.

### Optimizado y Eficiencia
- Cambios por lote (`Guardar` / `Descartar`) en `F10` para evitar recargas repetidas de *render targets* o *swap chain* al explorar opciones.
- `BUILD.cmd` compila únicamente `hustler-game` (`-C target-cpu=x86-64-v3`, AVX2) y actualiza solo `bin/hustler_game.dll`, preservando `bin/hustler.exe` y la caché compilada de shaders.
- Empaquetado por lista blanca estricta en `bin/` para reducir el peso del *release* y excluir mods externos, DLLs proxy y registros locales.
- Configurado `Auto (8)` como recomendación en `subrender_workers` tras verificar menor tiempo de grabación en ciudad frente a 5 hilos.

### Mejoras
- Cursor visible al abrir `F10` (`WM_SETCURSOR` + `ShowCursor`) con puntero por software automático si el sistema mantiene oculto el cursor nativo.
- Desplazamiento con rueda del ratón (`WM_MOUSEWHEEL`), clic directo en la pista de la barra de desplazamiento y bloqueo de clics hacia el juego de fondo mientras el menú está abierto.
- Pestaña `Avanzado` (81 ajustes internos del motor) oculta por defecto y activable desde `Sistema`.

### Eliminado
- Antigua interfaz en inglés de lista única en `F10` y caja cuadrada vertical en `F9` (reemplazadas por `ui.rs` y `hud.rs`).
- Scripts de compilación duplicados (`COMPILE-ALL.cmd`, `MAKE.cmd`, `BUILD-DIMENSITY.cmd`).
- Respaldos temporales (`_backups_*`), exportaciones (`_export_*`), logs y referencias de marca antiguas fuera de los avisos legales requeridos por GPL-3.0.
