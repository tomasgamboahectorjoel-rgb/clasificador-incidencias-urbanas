// TODO: este catálogo hoy es fijo (sin base de datos). Cuando el
// proyecto tenga persistencia real, esta función/estos arrays deben
// reemplazarse por una consulta a la tabla correspondiente
// (Categoría, Prioridad, Área). Ningún otro archivo debe declarar
// estos valores por su cuenta: todos deben importarlos desde aquí.

/**
 * Categorías de incidencias urbanas permitidas.
 * Los valores de categoría siguen el contrato acordado con la app
 * (equivalen a las categorías activas de la tabla Categoría en Supabase).
 * @type {string[]}
 */
const CATEGORIAS = [
  "ILUMINACION",
  "LIMPIEZA",
  "VIAS_Y_PISTAS",
  "PARQUES",
  "SERVICIOS",
  "OTRO",
];

/**
 * Niveles de prioridad permitidos.
 * @type {string[]}
 */
const PRIORIDADES = ["ALTA", "MEDIA", "BAJA"];

/**
 * Áreas responsables permitidas.
 * @type {string[]}
 */
const AREAS = [
  "ALUMBRADO_PUBLICO",
  "MANTENIMIENTO",
  "SERVICIOS_AMBIENTALES",
  "AREAS_VERDES",
  "VIAS_Y_OBRAS",
];

/**
 * Mapeo por defecto de categoría -> área sugerida.
 * Es solo una guía para el modelo, no una regla rígida: el modelo puede
 * elegir otra área de AREAS si el caso concreto lo amerita.
 * @type {Record<string, string>}
 */
const MAPEO_CATEGORIA_AREA = {
  ILUMINACION: "ALUMBRADO_PUBLICO",
  LIMPIEZA: "SERVICIOS_AMBIENTALES",
  VIAS_Y_PISTAS: "MANTENIMIENTO",
  PARQUES: "AREAS_VERDES",
  SERVICIOS: "VIAS_Y_OBRAS",
  OTRO: "MANTENIMIENTO",
};

/**
 * Valores de respaldo cuando la foto no encaja bien en ninguna categoría
 * o el modelo devuelve algo fuera de catálogo. Nunca se inventa un valor nuevo.
 */
const CATEGORIA_FALLBACK = "OTRO";
const PRIORIDAD_FALLBACK = "MEDIA";
const AREA_FALLBACK = "MANTENIMIENTO";
const CONFIANZA_FALLBACK = 0.2;

module.exports = {
  CATEGORIAS,
  PRIORIDADES,
  AREAS,
  MAPEO_CATEGORIA_AREA,
  CATEGORIA_FALLBACK,
  PRIORIDAD_FALLBACK,
  AREA_FALLBACK,
  CONFIANZA_FALLBACK,
};
