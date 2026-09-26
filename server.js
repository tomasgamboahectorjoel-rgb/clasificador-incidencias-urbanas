/**
 * Servidor Express mínimo, opcional, para correr y probar el endpoint
 * de clasificación localmente o dentro de un contenedor Docker sin
 * depender de que Vercel esté disponible. Reutiliza el mismo adaptador
 * que usa la función serverless de Vercel (api/clasificar.js), que a su
 * vez reutiliza la misma lógica de negocio (src/clasificarIncidencia.js).
 */
// Carga las variables de .env solo en local (Vercel las inyecta solo).
require("dotenv").config();

const path = require("path");
const express = require("express");
const clasificarHandler = require("./api/clasificar");

const app = express();

// Límite elevado porque el body incluye una imagen en base64 (hasta ~4MB
// decodificados, algo más en base64 crudo).
app.use(express.json({ limit: "10mb" }));

app.post("/clasificar", clasificarHandler);
// El navegador manda un preflight OPTIONS antes del POST cuando se llama
// desde otro origen (ej. probando contra la URL de producción en Vercel
// desde este servidor local); lo enruta al mismo handler, que responde
// los headers CORS y un 204.
app.options("/clasificar", clasificarHandler);

// Página HTML temporal para probar el endpoint a mano desde el navegador
// (formulario con título/descripción/imagen). Sirve desde el mismo
// origen que la API, así el fetch del formulario no necesita CORS.
// Es solo una herramienta de desarrollo local: no se despliega a Vercel.
app.use(express.static(path.join(__dirname, "test-local")));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor local escuchando en http://localhost:${PORT}`);
  console.log(`Prueba con: POST http://localhost:${PORT}/clasificar`);
  console.log(`Formulario de prueba: http://localhost:${PORT}/index.html`);
});
