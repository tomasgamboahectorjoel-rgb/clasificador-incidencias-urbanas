const { clasificarIncidencia, ClasificacionError } = require("../src/clasificarIncidencia");

/**
 * Adaptador delgado de Vercel para POST /api/clasificar.
 * Solo se encarga de: leer/parsear el body, validar el header de
 * seguridad interno, invocar la lógica de negocio y traducir el
 * resultado (o el error) a una respuesta HTTP.
 *
 * @param {import("http").IncomingMessage} req
 * @param {import("http").ServerResponse} res
 */
module.exports = async function handler(req, res) {
  // CORS: permite llamar al endpoint desde un navegador en otro origen
  // (ej. la pagina de prueba local test-local/index.html apuntando a la
  // URL de produccion, o un futuro frontend). No afecta llamadas
  // servidor-a-servidor, que ignoran CORS por completo.
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, x-urbancloud-key");

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST, OPTIONS");
    return res.status(405).json({ error: "Método no permitido. Usa POST." });
  }

  // Seguridad básica: solo el backend de UrbanCloud AI debería llamar
  // este endpoint, identificándose con un header propio.
  // Si INTERNAL_API_KEY no está configurada, el chequeo se omite por
  // completo (útil para pruebas locales rápidas). En cualquier entorno
  // expuesto públicamente, configúrala siempre: dejarla vacía deja el
  // endpoint abierto a que cualquiera lo llame y consuma tu cuota de Gemini.
  const internalKeyEsperada = process.env.INTERNAL_API_KEY;
  if (internalKeyEsperada) {
    const internalKeyRecibida = req.headers["x-urbancloud-key"];
    if (internalKeyRecibida !== internalKeyEsperada) {
      return res.status(401).json({ error: "No autorizado." });
    }
  }

  let body = req.body;
  if (!body || typeof body === "string") {
    try {
      body = JSON.parse(body || "{}");
    } catch (err) {
      return res.status(400).json({ error: "El body debe ser JSON válido." });
    }
  }

  const { imagen, titulo, descripcion, nivel } = body || {};

  try {
    const resultado = await clasificarIncidencia({ imagen, titulo, descripcion, nivel });
    return res.status(200).json(resultado);
  } catch (err) {
    if (err instanceof ClasificacionError) {
      const status = err.tipo === "VALIDACION" ? 400 : 502;
      return res.status(status).json({ error: err.message });
    }

    // Error no anticipado: se loguea completo pero no se expone al cliente.
    console.error("Error inesperado en /api/clasificar:", err);
    return res.status(502).json({ error: "No se pudo completar la clasificación en este momento." });
  }
};
