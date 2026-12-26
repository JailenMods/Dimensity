# Dimensity (v0.4.0)

Lanzador nativo y *runtime* personalizado con interfaz moderna en español, navegación completa con ratón, cambios por lote y control avanzado de mando/DualSense dentro del juego.

> **Aviso:** Este paquete **no incluye archivos del juego**, claves ni contenido privativo. Debes aportar tu propia copia y seleccionarla la primera vez desde **Dimensity.exe**.

---

## Instalación y uso (solo 1 clic)

1. Descarga **`Dimensity-v0.4-win64-avx2.zip`** desde **[Releases](https://github.com/JailenMods/Dimensity/releases)**.
2. Extráelo en una ruta corta sin espacios (por ejemplo `C:\Dimensity`).
3. Haz doble clic en **`Dimensity.exe`**.
4. La primera vez, pulsa **Seleccionar carpeta** y elige la carpeta de tu juego (la que contiene `game_scarlett_master.exe`).
5. Ajusta tus opciones o elige un perfil rápido y pulsa **Jugar**.

*(No requiere instalar Rust ni Node.js; usa Microsoft Edge WebView2, incluido en Windows 11 y Windows 10 actualizado. Los archivos internos `bin\hustler.exe` y `bin\hustler_game.dll` mantienen su nombre para conservar el perfil del driver NVIDIA y evitar recompilar la caché de shaders.)*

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
| Ratón / Rueda | Navegar, hacer clic y desplazar listas |
| `Espacio` / `X` (mando) | Guardar cambios pendientes |
| `Tab` / `L1`·`R1` | Cambiar de sección |
| `Esc` / `B` (mando) | Cerrar menú sin guardar cambios pendientes |

---

## Compilar el runtime desde el código fuente

**Requisitos:** Windows 10/11 (x64 con AVX2), [Rust](https://rustup.rs/) (versión en `rust-toolchain.toml`) y *Visual Studio Build Tools* (C++).

1. Coloca los archivos base en `bin/` (ver `bin/README.md`).
2. Ejecuta **`BUILD.cmd`**.
3. Al finalizar, encontrarás la DLL compilada en `bin\hustler_game.dll`.

---

## Licencia y atribución

Distribuido bajo **GPL-3.0-or-later** ([LICENSE](LICENSE)). Basado en **Hustler** (`d137`); consulta los créditos *upstream* completos en [NOTICE.md](NOTICE.md) y las licencias de terceros en `third-party/`.
