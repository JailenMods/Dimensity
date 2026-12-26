# Carpeta `bin/`

Este repositorio de código fuente **no incluye binarios ni DLLs pesadas** (Git limita el tamaño de archivo en `git push` y varias librerías pertenecen a terceros).

## Archivos base requeridos para ejecutar Dimensity

Coloca aquí los archivos de tu instalación base compatible (`d137`) y luego compila con `BUILD.cmd` (o descarga la DLL desde *Releases*):

- `hustler.exe` *(no se renombra para conservar el perfil del driver y la caché de shaders)*
- `hustler_game.dll` *(generada por `BUILD.cmd`)*
- `hustler_builder.exe` *(opcional, compilador de pipelines)*
- `render.pack` y `render.pipelines`
- `D3D12/` *(Agility SDK)*
- `dlss/` y `streamline/` *(DLLs de NVIDIA DLSS / Streamline 2.14.16+)*
- `bindings.ini` *(opcional, se crea o conserva tu asignación de teclado)*

No subas carpetas de mods (`mods/`, `plugins/`, `scripts/`, `profiles/`), DLLs proxy (`xinput1_4.dll`, `winmm.dll`, `ViceHook.dll`, `vise_core.dll`), logs ni archivos `.bak` / `.prev`.
