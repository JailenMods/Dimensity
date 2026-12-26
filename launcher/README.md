# Dimensity Launcher (v1.0.0)

Launcher nativo de escritorio (Tauri v2 · React · TypeScript · Rust) diseñado desde cero para **Hustler by CoinToss (d137)**.

## Qué hace diferente a Dimensity

- **Sin conflictos con `START.cmd`:** limpia todas las variables `LARP_*` heredadas antes de arrancar `hustler.exe`, evitando que un `LARP_FRAME_RATE=120` oculto pise tu `frame_rate` de `settings.ini`.
- **117 ajustes reales de `larp-game/src/settings.rs`:** los 36 de `[picture]` y los 81 de `[untested]`, con opciones exactas, impacto estimado (`FPS`, `VRAM`, `CPU`, `GPU`, `Latencia`), y etiquetas honestas **`NO CONECTADO EN d137`** para las 8 claves marcadas en `idle()` y **`SIN LECTOR`** para las 4 sin uso en el motor.
- **Matriz completa de variables `LARP_*`:** ajuste de `LARP_SUBRENDER_WORKERS`, `LARP_PC_RENDER_PIPELINES`, `LARP_DSTORAGE_CACHE_GB`, `LARP_STREAM_BUDGET_MB`, `LARP_PC_RENDER_LEARN`, `LARP_NO_TEARING`, `LARP_VSYNC`, `LARP_WEATHER_FIX`, `LARP_RAIN_FIX`, `LARP_ANISO`, idioma, diagnósticos y más.
- **Sync Doctor & Smart Auto-Tune:** lee tu GPU y VRAM real desde el registro de Windows (sin límite de 4 GB), CPU, RAM, AVX2/CLZERO, Modo para programadores y ASLR, y aplica perfiles calibrados con un clic.
- **DualSense & Input Studio:** háptica, ganancia en dB, gatillos adaptativos, selector visual de barra de luz (`LARP_DS_LIGHTBAR`), touchpad, prompts y editor rápido de `bindings.ini`.
- **Gestor de mods en 3 capas:** nativos (`bin/mods`), plugins VISE (`bin/plugins` ↔ `.disabled`) y scripts Luau (`bin/scripts`), con instalación desde `.zip`/`.asi`/`.dll`/`.luau` y monitor de DLLs proxy (`winmm.dll`, `vise_core.dll`, `ViceHook.dll`, `nvngx_dlss*.dll`).
- **Bóveda de partidas real:** respalda y restaura tanto `saves/0009000000000001` (con sus versiones `v<n>`) como `storage/`, con copia de seguridad automática antes de restaurar e importación segura (siempre copia, nunca corta).
- **Telemetría de sesión y consola en vivo:** analiza `logs/play.log` (`larp_gpu::host`) para graficar FPS/frametime/VRAM, ejecuta `hustler_builder.exe`, `COMPILE-ALL`, `FIX-STUTTER.cmd` y `NO-LOW-ADDRESSES-FIX.cmd`.
- **Escritura atómica de `settings.ini`:** preserva comentarios, BOM, saltos de línea y secciones desconocidas (como `[controller]`).

## Requisitos para compilar

1. **Rust** (ya instalado) y **Visual Studio C++ Build Tools** (ya instalado).
2. **Node.js LTS** (`https://nodejs.org/` o `winget install OpenJS.NodeJS.LTS`).
3. **WebView2** (incluido por defecto en Windows 11).

## Compilar en Windows

> **Importante:** extrae esta carpeta **fuera** de `hustler-by-cointoss-avx2` (por ejemplo `C:\Proyectos\dimensity` o `J:\dimensity`) para que no herede el `rust-toolchain.toml` ni el workspace de Hustler.

```powershell
cd C:\Proyectos\dimensity
npm install
npm run tauri dev      # Modo desarrollo (prueba rápida)
npm run tauri build    # Genera el .exe en src-tauri\target\release\dimensity.exe
```

Luego puedes copiar `dimensity.exe` a la raíz de tu carpeta de Hustler (junto a `START.cmd`) o abrirlo desde cualquier lugar y elegir la carpeta en **Ajustes del launcher**.

## Licencia y créditos

Licenciado bajo **GPL-3.0-or-later** para mantenerse compatible con la base de **Hustler** (CoinTosser) y **Hustler by CoinToss** (CoinToss). No incluye archivos propietarios del juego ni funciones de desbloqueo de contenido de pago.
