# Dimensity (v0.4.0)

*Runtime* personalizado con interfaz moderna en español, navegación completa con ratón, cambios por lote y control avanzado de mando/DualSense dentro del juego.

> **Aviso:** Este repositorio **no incluye archivos del juego**, claves ni contenido privativo. Debes aportar tu propia copia y los archivos base indicados en `bin/README.md`.

---

## Características principales

- **Centro de control `F10` (100 % español):** diseño a dos columnas interactivo con ratón (cursor nativo + puntero de respaldo), rueda de desplazamiento, teclado y mando.
- **Cambios por lote (`Guardar` / `Descartar`):** revisa y ajusta varias opciones sin disparar recargas en cada clic.
- **Perfiles rápidos en `Inicio`:** *Nítido* (sin FG), *Fluido* (2x FG) y *Calidad* (Series X), junto a los botones **Guardar y reiniciar juego** y **Cerrar juego** (con confirmación).
- **Monitor `F9` horizontal:** 3 diseños ligeros y translúcidos (`Píldora`, `Cinta`, `Gráfica`) más apagado.
- **Mando y DualSense (`Mando`):** zonas muertas radiales, curvas de respuesta, sensibilidad, invertir eje Y, modo *Southpaw*, *hair-trigger*, vibración, barra LED, fuerza de gatillos adaptativos y modo de panel táctil en vivo.
- **Sistema:** selector de consola (`Series S` / `Series X`), hilos de grabación CPU (`Auto (8)` recomendado) y sincronización vertical (`sync_interval`) en vivo. La pestaña `Avanzado` permanece oculta por defecto.

Consulta el detalle técnico en [CHANGELOG.md](CHANGELOG.md).

---

## Controles rápidos

| Tecla / Botón | Acción |
| :--- | :--- |
| `F10` | Abrir / cerrar el centro de control |
| `F9` | Cambiar estilo del monitor de rendimiento |
| Ratón / Rueda | Navegar, hacer clic y desplazar listas |
| `Espacio` / `X` (mando) | Guardar cambios pendientes |
| `Tab` / `L1`·`R1` | Cambiar de sección |
| `Esc` / `B` (mando) | Cerrar menú sin guardar cambios pendientes |

---

## Instalación

### Opción A — Solo actualización de DLL (recomendada)
1. Ten lista una instalación base compatible (`d137`).
2. Descarga `Dimensity-v0.4-dll-only.zip` desde **Releases** y copia `bin\hustler_game.dll` (haciendo copia previa de la anterior).
3. Inicia con `START.cmd` y pulsa `F10`.

### Opción B — Paquete portable completo
1. Descarga `Dimensity-v0.4-win64-avx2.zip` desde **Releases** y extráelo en una ruta corta sin espacios (ej. `C:\Dimensity`).
2. Ejecuta `START.cmd` y selecciona la carpeta con los archivos del juego cuando se solicite.
3. Pulsa `F10` para elegir tu perfil.

*(Los ejecutables internos `bin\hustler.exe` y `bin\hustler_game.dll` mantienen su nombre para conservar el perfil del driver NVIDIA y evitar recompilar la caché de shaders.)*

---

## Compilar desde el código fuente

**Requisitos:** Windows 10/11 (x64 con AVX2), [Rust](https://rustup.rs/) (la versión exacta la define `rust-toolchain.toml`) y *Visual Studio Build Tools* (C++).

1. Coloca los archivos base en `bin/` (ver `bin/README.md`).
2. Ejecuta `BUILD.cmd`.
3. Al finalizar, encontrarás la DLL compilada en `bin\hustler_game.dll`.

---

## Licencia y atribución

Distribuido bajo **GPL-3.0-or-later** ([LICENSE](LICENSE)). Basado en **Hustler** (`d137`); consulta los créditos *upstream* completos en [NOTICE.md](NOTICE.md) y las licencias de terceros en `third-party/`.
