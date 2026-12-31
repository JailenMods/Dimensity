# Dimensity (v0.9.0) - Discontinued

Lanzador nativo y *runtime* personalizado con interfaz moderna en español, navegación completa con ratón, cambios por lote y control avanzado de mando/DualSense dentro del juego.

> **Aviso:** Este paquete **no incluye archivos del juego**, claves ni contenido privativo. Debes aportar tu propia copia y seleccionarla la primera vez desde **Dimensity.exe**.

---
<a href="https://ko-fi.com/J7H12DIWX6" target="_blank"><img height="36" src="https://storage.ko-fi.com/cdn/kofi6.png?v=6" alt="Buy me a coffee on Ko-fi" /></a>

☕ [**Buy me a coffee**](https://ko-fi.com/jailenm)

---

## Instalación y uso (solo 1 clic)

1. Descarga **`Dimensity-v0.4-win64-avx2.zip`** desde **[Releases](https://github.com/JailenMods/Dimensity/releases)**.
2. Extráelo en una ruta corta sin espacios (por ejemplo `C:\Dimensity`).
3. Haz doble clic en **`Dimensity.exe`**.
4. La primera vez, pulsa **Seleccionar carpeta** y elige la carpeta de tu juego (la que contiene `game_scarlett_master.exe`).
5. Ajusta tus opciones o elige un perfil rápido y pulsa **Jugar**.

*(No requiere instalar Rust ni Node.js; usa Microsoft Edge WebView2, incluido en Windows 11 y Windows 10 actualizado.)*

---

## Características principales

- **Launcher nativo (`Dimensity.exe`):** detecta automáticamente su carpeta portable, limpia variables `LARP_*` heredadas, gestiona `settings.ini`, mods en 3 capas, copias de seguridad de partidas, telemetría de `play.log` y reparaciones de Windows (Modo Programador y ASLR) sin archivos `.cmd`.
- **Centro de control in-game `F10` (100 % español):** diseño a dos columnas interactivo con ratón (cursor nativo + puntero de respaldo), rueda de desplazamiento, teclado y mando, con cambios por lote (`Guardar` / `Descartar`), perfiles rápidos, reinicio y botón **Cerrar juego**.
- **Monitor `F9` horizontal:** 3 diseños ligeros y translúcidos (`Píldora`, `Cinta`, `Gráfica`) más apagado.
- **Mando y DualSense (`Mando`):** zonas muertas radiales, curvas de respuesta, sensibilidad, invertir eje Y, modo *Southpaw*, *hair-trigger*, vibración, barra LED, fuerza de gatillos adaptativos y modo de panel táctil en vivo.

Consulta el detalle técnico en [CHANGELOG.md](CHANGELOG.md).

---

## Controles dentro del juego

| Tecla / Botón | Acción |
| :--- | :--- |
| `F10` | Abrir / cerrar el centro de control |
| `F9` | Cambiar estilo del monitor de rendimiento |
| `Espacio` / `X` (mando) | Guardar cambios pendientes |
| `Tab` / `L1`·`R1` | Cambiar de sección |
| `Esc` / `B` (mando) | Cerrar menú sin guardar cambios pendientes |

---

## Compilar el runtime desde el código fuente

**Requisitos:** Windows 10/11 (x64 con AVX2), [Rust](https://rustup.rs/) (versión en `rust-toolchain.toml`) y *Visual Studio Build Tools* (C++).

Sistema operativo: Windows 10 (actualizado) o Windows 11 de 64 bits con `Microsoft Edge WebView2` (incluido por defecto en Windows 11).

Procesador: CPU `x64` con soporte AVX2 (Intel 4.ª generación, AMD Ryzen o superior).

Tarjeta gráfica: GPU compatible con `DirectX 12 Ultimate` (Shader Model 6.6, Mesh Shaders y Raytracing; se recomiendan 8 GB de VRAM o más para 1080p).

Librerías: `Visual C++ Redistributable 2015–2022 (x64)`. No hace falta instalar Rust ni Node.js.

Archivos del juego: tu propia copia (d137).

---

## Licencia y atribución

Distribuido bajo **GPL-3.0-or-later** ([LICENSE](LICENSE)). Basado en **Hustler** (`d137`); consulta los créditos *upstream* completos en [NOTICE.md](NOTICE.md) y las licencias de terceros en `third-party/`.
