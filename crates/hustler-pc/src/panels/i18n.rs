//! Spanish labels, plain-language hints, and friendly value formatting for Dimensity UI.

use super::page::Colour;

/// Returns `(label_es, short_hint_es)` for a setting key, if known.
pub(super) fn setting(key: &str) -> Option<(&'static str, &'static str)> {
    Some(match key {
        // Dimensity / Sistema
        "console_profile" => ("Perfil de consola", "Series S usa menos VRAM (ideal 8 GB). Series X sube la calidad."),
        "subrender_workers" => ("Hilos de grabación CPU", "Auto (8) recomendado en Ryzen 8 núcleos. 5 activa async compute pero suele ir más lento."),
        "panel_scale" => ("Tamaño del monitor F9", "Escala el tamaño del contador de FPS y estadísticas."),
        "panel_side" => ("Posición del monitor F9", "Esquina superior izquierda o derecha de la pantalla."),

        // Gráficos y pantalla
        "resolution" => ("Resolución", "Tamaño de salida de la imagen. 1920x1080 recomendado en 8 GB."),
        "display_mode" => ("Modo de pantalla", "Sin bordes permite cambiar de ventana rápido y usar overlay."),
        "hdr" => ("Alto rango dinámico (HDR)", "Solo activar si tu monitor o TV tiene HDR encendido en Windows."),
        "frame_rate" => ("Límite de FPS", "Topa los fotogramas por segundo. Con FG 2x, 40 base = 80 reales."),
        "sync_interval" => ("Sincronización vertical", "Apagado con Frame Gen. 1 = Hz nativos, 2 = mitad de Hz."),
        "upscaler" => ("Reescalado", "DLSS ofrece la mejor nitidez y rendimiento en tarjetas NVIDIA."),
        "upscaler_mode" => ("Modo DLSS", "Calidad (720p→1080p) evita que las texturas se vean borrosas."),
        "dlss_preset" => ("Perfil de modelo DLSS", "E es muy nítido y estable; K es el modelo más reciente."),
        "frame_generation" => ("Generar fotogramas (FG)", "Multiplica la fluidez visual (2x). Sube un poco la latencia."),
        "frame_generator" => ("Motor de Frame Gen", "Skodar suele ir más fluido en 2x; DLSS es el nativo de NVIDIA."),
        "reflex" => ("NVIDIA Reflex", "Reduce el retraso de respuesta del mando y el ratón."),
        "gamma" => ("Brillo / Gamma", "Ajusta la luminosidad general de la imagen."),

        // Calidad y mundo
        "texture_detail" => ("Detalle de texturas", "Completo evita el aspecto de cartón. 1 nivel menos ahorra VRAM."),
        "draw_scale" => ("Distancia de dibujo", "Qué tan lejos aparecen edificios y objetos detallados."),
        "crowd_density" => ("Densidad de peatones", "Cantidad de personas en la calle. Bajarlo alivia la CPU."),
        "traffic_density" => ("Densidad de tráfico", "Cantidad de autos circulando. Menos tráfico = menos tirones."),
        "depth_of_field" => ("Profundidad de campo", "Desenfoque de fondo en cámaras y cinemáticas."),
        "motion_blur" => ("Desenfoque de movimiento", "Difuminado al girar la cámara o conducir rápido."),
        "heat_haze" => ("Distorsión de calor", "Efecto ondulado del aire caliente sobre el asfalto."),
        "taa" => ("Suavizado interno (TAA)", "Déjalo en 0 cuando uses DLSS para evitar doble borrosidad."),
        "vrs_enabled" => ("Sombreado variable (VRS)", "Déjalo apagado para evitar parpadeos en texturas y bordes."),
        "particle_quality" => ("Calidad de partículas", "Humo, chispas, explosiones y polvo en pantalla."),
        "vehicle_lod_bias" => ("Detalle de vehículos lejanos", "0 mantiene el aspecto normal; valores negativos bajan detalle."),
        "vehicle_hd_count" => ("Autos en alta definición", "Cuántos vehículos cercanos cargan su modelo más detallado."),
        "anisotropy" => ("Filtrado anisotrópico", "Mejora la nitidez del suelo visto en ángulo."),
        "sharpening" => ("Nitidez de imagen", "Realza los bordes tras el reescalado."),
        "chromatic_aberration" => ("Aberración cromática", "Efecto de separación de colores en los bordes de pantalla."),
        "film_grain" => ("Grano cinematográfico", "Ruido visual sutil estilo película."),
        "bloom" => ("Resplandor (Bloom)", "Brillo suave alrededor de luces intensas."),
        "lens_flare" => ("Destellos de lente", "Reflejos de luz al mirar al sol o faros."),
        "lod_scale" => ("Escala de detalle (LOD)", "Controla a qué distancia los modelos pierden polígonos."),
        "grass_lod" => ("Detalle de vegetación", "Distancia y densidad con la que se dibuja el césped."),
        "fov" => ("Campo de visión (FOV)", "Amplitud de la cámara."),

        // Mando y DualSense
        "pad_left_deadzone" => ("Zona muerta stick izquierdo", "Ignora pequeños movimientos involuntarios al caminar/conducir."),
        "pad_right_deadzone" => ("Zona muerta stick derecho", "Evita que la cámara se mueva sola si tu stick tiene drift."),
        "left_stick_curve" => ("Curva stick izquierdo", "Controla qué tan suave o rápido responde al moverte."),
        "right_stick_curve" => ("Curva stick derecho", "Valores más altos dan mayor precisión al apuntar."),
        "pad_right_sens" => ("Sensibilidad de cámara", "Multiplicador de velocidad del stick derecho."),
        "pad_invert_y" => ("Invertir eje Y", "Invierte mirar arriba y abajo con el stick derecho."),
        "pad_trigger_deadzone" => ("Gatillos L2 / R2", "Zona muerta o 'Gatillo corto' (dispara al 8% de recorrido)."),
        "pad_swap_sticks" => ("Intercambiar sticks", "Cambia el stick izquierdo por el derecho (modo zurdo)."),
        "pad_rumble_scale" => ("Fuerza de vibración", "Intensidad general de los motores del mando (0% a 150%)."),
        "pad_lightbar" => ("Barra de luz DualSense", "Cambia el color del LED en vivo. Auto usa efectos del juego."),
        "pad_trigger_strength" => ("Fuerza gatillos adaptativos", "Resistencia de L2 y R2 en DualSense."),
        "pad_touchpad" => ("Modo panel táctil", "Deslizar 4 direcciones o dividir clic izquierdo/derecho."),

        // Avanzado (motor)
        "lighting_quality" => ("Calidad de iluminación", "Aviso: cambiarlo puede causar fallos visuales."),
        "global_illumination_quality" => ("Iluminación global", "Luz rebotada en tiempo real (muy pesada)."),
        "directional_shadow_quality" => ("Sombras del sol", "Resolución de las sombras principales."),
        "local_shadow_quality" => ("Sombras de luces locales", "Farolas, autos y focos cercanos."),
        "shadow_soft_shadows" => ("Suavizado de sombras", "Qué tan difuminados se ven los bordes de sombra."),
        "shadow_long_shadows" => ("Sombras largas", "Proyección de sombras al amanecer y atardecer."),
        "shadow_grass_shadows" => ("Sombras en vegetación", "Sombras proyectadas por el césped."),
        "reflection_quality" => ("Calidad de reflejos", "Reflejos en cristales, charcos y carrocerías."),
        "volumetrics_quality" => ("Niebla volumétrica", "Déjalo en Auto para evitar parpadeos de cielo."),
        "volumetrics_lighting_quality" => ("Luz en niebla", "Rayos de luz atravesando la neblina."),
        "water_quality" => ("Calidad del agua", "Déjalo en Auto para mantener el valor nativo de consola."),
        "water_simulation_quality" => ("Simulación de olas", "Física y movimiento de la superficie del agua."),
        "water_reflection_res_x" => ("Reflejo agua (ancho)", "Resolución horizontal del reflejo en el agua."),
        "water_reflection_res_y" => ("Reflejo agua (alto)", "Resolución vertical del reflejo en el agua."),
        "async_compute_enabled" => ("Cómputo asíncrono", "Solo se activa si Hilos de grabación está en 5."),
        "bvh_quality" => ("Estructura BVH (RT)", "Geometría usada para cálculos de rayos."),
        "rt_directional_shadows" => ("Sombras RT del sol", "Sombras trazadas por rayos."),
        "rt_local_shadows" => ("Sombras RT locales", "Sombras RT para luces artificiales."),
        "rt_lod_light_shadows" => ("Sombras RT lejanas", "Sombras RT en objetos distantes."),
        "rt_dynamic_shadows" => ("Sombras RT dinámicas", "Apagarlo puede provocar parpadeos en escenas RT."),
        "small_cull_threshold" => ("Ocultar objetos pequeños", "Tamaño mínimo para dibujar detalles diminutos."),

        // Teclado / ratón (claves comunes de controls.rs)
        "sensitivity" | "mouse_sensitivity" => ("Sensibilidad del ratón", "Velocidad al mover la cámara con el ratón."),
        "invert_y" | "mouse_invert_y" => ("Invertir eje Y del ratón", "Invierte el movimiento vertical del ratón."),
        "sprint" | "sprint_mode" => ("Modo de correr", "Mantener o pulsar para esprintar."),
        "prompts" | "prompt_style" => ("Iconos de botones", "Estilo de botones mostrados en pantalla."),
        "Jump" => ("Saltar / Trepar", "Pulsa Enter o haz clic para cambiar la tecla."),
        "Sprint" => ("Correr / Acelerar", "Pulsa Enter o haz clic para cambiar la tecla."),
        "Crouch" => ("Agacharse / Claxon", "Pulsa Enter o haz clic para cambiar la tecla."),
        "Reload" => ("Recargar", "Pulsa Enter o haz clic para cambiar la tecla."),
        "EnterVehicle" => ("Entrar / Salir vehículo", "Pulsa Enter o haz clic para cambiar la tecla."),
        "Interact" => ("Interactuar", "Pulsa Enter o haz clic para cambiar la tecla."),
        "Aim" => ("Apuntar", "Pulsa Enter o haz clic para cambiar la tecla."),
        "Shoot" => ("Disparar", "Pulsa Enter o haz clic para cambiar la tecla."),
        "Cover" => ("Cubrirse", "Pulsa Enter o haz clic para cambiar la tecla."),
        "Melee" => ("Golpe cuerpo a cuerpo", "Pulsa Enter o haz clic para cambiar la tecla."),
        "WeaponWheel" => ("Rueda de armas", "Pulsa Enter o haz clic para cambiar la tecla."),
        "Pause" => ("Pausa / Menú", "Pulsa Enter o haz clic para cambiar la tecla."),
        "Map" => ("Mapa", "Pulsa Enter o haz clic para cambiar la tecla."),
        "Camera" => ("Cambiar cámara", "Pulsa Enter o haz clic para cambiar la tecla."),
        "LookBehind" => ("Mirar atrás", "Pulsa Enter o haz clic para cambiar la tecla."),
        "Handbrake" => ("Freno de mano", "Pulsa Enter o haz clic para cambiar la tecla."),
        _ => return None,
    })
}

/// Formats a choice value into clean, short Spanish.
pub(super) fn value(raw: &str) -> String {
    let trimmed = raw.trim();
    if let Some(inner) = trimmed.strip_prefix("default (").and_then(|s| s.strip_suffix(')')) {
        return format!("Auto ({})", short_token(inner));
    }
    short_token(trimmed)
}

fn short_token(s: &str) -> String {
    match s.to_ascii_lowercase().as_str() {
        "default" => "Auto".into(),
        "env" => "Entorno".into(),
        "auto" => "Auto".into(),
        "off" => "Apagado".into(),
        "on" => "Encendido".into(),
        "none" => "Ninguno".into(),
        "series-s" => "Series S".into(),
        "series-x" => "Series X".into(),
        "borderless" => "Sin bordes".into(),
        "fullscreen" => "Completa".into(),
        "windowed" => "Ventana".into(),
        "ultra performance" | "ultra_performance" => "Ultra rend.".into(),
        "performance" => "Rendimiento".into(),
        "balanced" => "Equilibrado".into(),
        "quality" => "Calidad".into(),
        "dlaa" => "DLAA".into(),
        "boost" => "Boost".into(),
        "low" => "Bajo".into(),
        "medium" => "Medio".into(),
        "high" => "Alto".into(),
        "ultra" => "Ultra".into(),
        "very high" | "very_high" => "Muy alto".into(),
        "full" => "Completo".into(),
        "1 level down" => "1 nivel menos".into(),
        "2 levels down" => "2 niveles menos".into(),
        "3 levels down" => "3 niveles menos".into(),
        "left" => "Izquierda".into(),
        "right" => "Derecha".into(),
        "linear" => "Lineal".into(),
        "responsive" => "Rápida".into(),
        "precise" => "Precisa".into(),
        "smooth" => "Suave".into(),
        "dynamic" => "Dinámica".into(),
        "classic" => "Clásica".into(),
        "strong" => "Fuerte".into(),
        "weak" => "Débil".into(),
        "split" => "Dividido".into(),
        "hair" => "Gatillo corto".into(),
        "teal" => "Turquesa".into(),
        "coral" => "Coral".into(),
        "blue" => "Azul".into(),
        "red" => "Rojo".into(),
        "amber" => "Ámbar".into(),
        "magenta" => "Magenta".into(),
        "white" => "Blanco".into(),
        "green" => "Verde".into(),
        "purple" => "Morado".into(),
        "dlss" => "DLSS".into(),
        "skodar" => "Skodar".into(),
        "fsr" | "fsr3" => "FSR".into(),
        "taa" => "TAA".into(),
        "5" => "5 (Async)".into(),
        "compact" => "Mini".into(),
        "bar" => "Barra".into(),
        "unbound" => "Sin asignar".into(),
        _ => s.to_owned(),
    }
}

/// Returns an RGB swatch when showing a DualSense lightbar choice.
pub(super) fn lightbar_swatch(raw: &str) -> Option<Colour> {
    let lower = raw.trim().to_ascii_lowercase();
    let token = lower.strip_prefix("default (").and_then(|s| s.strip_suffix(')')).unwrap_or(&lower);
    Some(match token {
        "off" => [0x22, 0x26, 0x30],
        "teal" => [0x00, 0xf0, 0xb5],
        "coral" => [0xff, 0x4d, 0x6d],
        "blue" => [0x00, 0x48, 0xff],
        "red" => [0xff, 0x18, 0x18],
        "amber" => [0xff, 0xa0, 0x00],
        "magenta" => [0xff, 0x00, 0xb4],
        "white" => [0xff, 0xff, 0xff],
        "green" => [0x10, 0xe0, 0x50],
        "purple" => [0x8b, 0x5c, 0xf6],
        _ => return None,
    })
}

/// Converts a raw choice string into a boolean toggle if it is clearly on/off.
pub(super) fn as_toggle(of: &[String]) -> Option<(usize, usize)> {
    // Handles both ["off", "on"] and ["default (...)", "off", "on"]
    let is_off = |s: &str| s.eq_ignore_ascii_case("off") || s.eq_ignore_ascii_case("apagado");
    let is_on = |s: &str| s.eq_ignore_ascii_case("on") || s.eq_ignore_ascii_case("encendido");
    if of.len() == 2 && is_off(&of[0]) && is_on(&of[1]) {
        return Some((0, 1));
    }
    if of.len() == 3 && of[0].starts_with("default") && is_off(&of[1]) && is_on(&of[2]) {
        return Some((1, 2));
    }
    None
}
