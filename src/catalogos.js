// TODO: este catálogo hoy es fijo (sin base de datos). Cuando el
// proyecto tenga persistencia real, esta función/estos arrays deben
// reemplazarse por una consulta a la tabla correspondiente
// (Categoría, Prioridad, Área). Ningún otro archivo debe declarar
// estos valores por su cuenta: todos deben importarlos desde aquí.

/**
 * Categorías de incidencias urbanas permitidas.
 * @type {string[]}
 */
const CATEGORIAS = [
  "ILUMINACION",
  "LIMPIEZA",
  "VIAS_PISTAS",
  "PARQUES_AREAS_VERDES",
  "INFRAESTRUCTURA_SERVICIOS",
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
  "SERVICIOS_AMBIENTALES",
  "MANTENIMIENTO",
  "AREAS_VERDES",
  "VIAS_OBRAS",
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
  VIAS_PISTAS: "MANTENIMIENTO",
  PARQUES_AREAS_VERDES: "AREAS_VERDES",
  // INFRAESTRUCTURA_SERVICIOS puede recaer en VIAS_OBRAS o MANTENIMIENTO
  // según el caso concreto; se deja VIAS_OBRAS como valor por defecto.
  INFRAESTRUCTURA_SERVICIOS: "VIAS_OBRAS",
};

module.exports = {
  CATEGORIAS,
  PRIORIDADES,
  AREAS,
  MAPEO_CATEGORIA_AREA,
};
