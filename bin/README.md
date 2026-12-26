# Carpeta `bin/`

Este repositorio de código fuente **no incluye binarios ni DLLs pesadas** (Git limita el tamaño de archivo en `git push` y varias librerías pertenecen a terceros).

## Archivos base requeridos

Coloca aquí los archivos de tu instalación base compatible (`d137`) y abre **`Dimensity.exe`** desde la raíz del proyecto:

- `hustler_game.dll` *(generada al compilar con `BUILD.cmd`)*
- `hustler_builder.exe` *(usado desde **Sistema → Construir EXE** para generar `hustler.exe` a partir de tu copia)*
- `hustler.exe` *(no se renombra para conservar el perfil del driver y la caché de shaders)*
- `render.pack` y `render.pipelines`
- `D3D12/` *(Agility SDK)*
- `dlss/` y `streamline/` *(DLLs de NVIDIA DLSS / Streamline 2.14.16+)*
- `bindings.ini` *(opcional, tu asignación de teclado y ratón)*

No subas carpetas de mods (`mods/`, `plugins/`, `scripts/`, `profiles/`), DLLs proxy (`xinput1_4.dll`, `winmm.dll`, `ViceHook.dll`, `vise_core.dll`), logs ni archivos `.bak` / `.prev`.
