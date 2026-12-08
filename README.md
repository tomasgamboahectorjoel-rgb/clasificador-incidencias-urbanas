# Clasificador de Incidencias Urbanas (Gemini + Vercel)

Endpoint serverless que recibe una foto + título + descripción de un
reporte ciudadano y usa Gemini (Google AI Studio) para decidir si
corresponde a una incidencia urbana real y, de ser así, clasificarla
(categoría, prioridad, área responsable).

## Estructura

```
/src/catalogos.js            Catálogo único de categorías/prioridades/áreas
                              (hoy fijo; a futuro vendrá de la base de datos)
/src/clasificarIncidencia.js Lógica de negocio pura (sin Vercel, sin req/res)
/api/clasificar.js           Adaptador serverless de Vercel (POST /api/clasificar)
/server.js                   Servidor Express opcional (POST /clasificar) para
                              correr local o en Docker sin depender de Vercel
/test-local/index.html       Formulario HTML de prueba manual (solo local,
                              no se despliega a Vercel)
```

> **Nota:** las categorías, prioridades y áreas se definen en un único
> lugar: [`src/catalogos.js`](src/catalogos.js). Ningún otro archivo las
> escribe como texto literal; el prompt y el schema que se le mandan a
> Gemini se arman dinámicamente a partir de ese catálogo. Cuando el
> proyecto tenga base de datos, solo hay que cambiar ese archivo.

## 1. Instalar dependencias

```bash
npm install
```

## 2. Configurar variables de entorno

Copia `.env.example` a `.env` y completa los valores (`server.js` carga
este archivo automáticamente con `dotenv`; `vercel dev` lo hace por su
cuenta; en producción, Vercel usa las variables del dashboard, no este
archivo):

```bash
cp .env.example .env
```

- `GEMINI_API_KEY`: generá una API key gratuita en
  https://aistudio.google.com/apikey
- `GEMINI_MODEL`: opcional, por defecto `gemini-3.5-flash-lite` (verificar
  en AI Studio que siga vigente en el tier gratuito con soporte de imagen
  + salida estructurada; `gemini-2.5-flash` quedó restringido solo a
  cuentas que ya lo usaban antes, Google recomienda `gemini-3.5-flash-lite`
  o `gemini-3.8-flash` para proyectos nuevos).
- `GEMINI_MODEL_BASICO`, `GEMINI_MODEL_INTERMEDIO`, `GEMINI_MODEL_AVANZADO`:
  opcionales, modelo que se usa cuando el backend envía `nivel` en el body
  (`basico`, `intermedio` o `avanzado`, según el plan de la institución).
  Un nivel desconocido o sin variable usa `GEMINI_MODEL`. La respuesta
  incluye el campo `modelo` con el modelo que respondió.
- `INTERNAL_API_KEY`: un valor secreto propio (ej. `openssl rand -hex 32`)
  que el backend de UrbanCloud AI debe enviar en el header
  `x-urbancloud-key` para poder llamar al endpoint. Si se deja vacía,
  el chequeo se omite y el endpoint queda abierto sin autenticación
  (solo recomendado para pruebas locales, nunca en un entorno público).

## 3. Correr local

**Opción A — servidor Express (`server.js`)**, útil también dentro de Docker:

```bash
node server.js
# Escucha en http://localhost:3000, ruta POST /clasificar
```

### Probar desde el navegador (sin Postman ni curl)

Con `node server.js` corriendo, abre en el navegador:

```
http://localhost:3000/index.html
```

Es un formulario simple (título, descripción, imagen) que arma el
request y muestra la respuesta JSON tal cual la devuelve el endpoint.
Vive en [`test-local/index.html`](test-local/index.html), lo sirve el
mismo `server.js` como archivo estático, y es solo una herramienta de
desarrollo: [`.vercelignore`](.vercelignore) excluye esta carpeta (y
`server.js`) del deployment de Vercel, así que nunca queda pública en
producción. Puedes borrar `test-local/` en cualquier momento sin
afectar el endpoint.

Si dejaste `INTERNAL_API_KEY` configurada en tu `.env`, pega ese mismo
valor en el campo "Clave interna" del formulario; si la dejaste vacía,
deja ese campo también vacío.

**Opción B — simulando Vercel (`vercel dev`)**:

```bash
npx vercel dev
# Ruta POST /api/clasificar
```

`vercel dev` lee las variables de entorno del archivo `.env` local
automáticamente (o pedirá vincular el proyecto la primera vez).

## 4. Desplegar en Vercel

```bash
npx vercel
```

Luego, en el dashboard de Vercel del proyecto: **Settings → Environment
Variables**, agrega `GEMINI_API_KEY`, `GEMINI_MODEL` e
`INTERNAL_API_KEY` con sus valores reales (para Production y Preview),
y vuelve a desplegar (`npx vercel --prod`) para que tomen efecto.

## 5. Probar con curl

Primero convierte una foto de prueba a base64 y armá el JSON del body
en un archivo (más práctico que meter el base64 inline en el comando).

**Linux / macOS / Git Bash:**

```bash
node -e "
const fs = require('fs');
const img = fs.readFileSync('foto.jpg').toString('base64');
fs.writeFileSync('body.json', JSON.stringify({
  imagen: img,
  titulo: 'Poste de luz apagado',
  descripcion: 'El poste de la esquina lleva 3 noches sin encender.'
}));
"
```

**PowerShell (Windows):**

```powershell
$img = [Convert]::ToBase64String([IO.File]::ReadAllBytes("foto.jpg"))
@{
  imagen      = $img
  titulo      = "Poste de luz apagado"
  descripcion = "El poste de la esquina lleva 3 noches sin encender."
} | ConvertTo-Json | Set-Content -Encoding utf8 body.json
```

### Local (server.js, puerto 3000)

```bash
curl -X POST http://localhost:3000/clasificar \
  -H "Content-Type: application/json" \
  -H "x-urbancloud-key: TU_INTERNAL_API_KEY" \
  --data @body.json
```

### Local (vercel dev)

```bash
curl -X POST http://localhost:3000/api/clasificar \
  -H "Content-Type: application/json" \
  -H "x-urbancloud-key: TU_INTERNAL_API_KEY" \
  --data @body.json
```

### Ya desplegado en Vercel

```bash
curl -X POST https://TU-PROYECTO.vercel.app/api/clasificar \
  -H "Content-Type: application/json" \
  -H "x-urbancloud-key: TU_INTERNAL_API_KEY" \
  --data @body.json
```

### Respuestas esperadas

Incidencia válida:

```json
{
  "valido": true,
  "categoria": "ILUMINACION",
  "prioridad": "MEDIA",
  "areaResponsable": "ALUMBRADO_PUBLICO",
  "confianza": 0.92
}
```

Si la foto no encaja claramente en ninguna categoría, la respuesta sigue
siendo `200` con `"categoria": "OTRO"` y `"confianza"` baja (~0.2). El
endpoint nunca devuelve valores fuera de `src/catalogos.js`: si el modelo
se sale del contrato, se corrige con un fallback y queda registrado en
los logs de Vercel.

Incidencia no válida (foto irrelevante, borrosa, selfie, meme, etc.):

```json
{
  "valido": false,
  "motivo": "La imagen no evidencia una incidencia urbana"
}
```

Errores:

- `400` — falta un campo, o el base64 de la imagen es inválido/excede ~3MB
  decodificados (~4MB en base64; se deja margen porque Vercel rechaza con
  un 413 genérico, antes de llegar a nuestro código, cualquier request
  cuyo body completo supere ~4.5MB — límite fijo de la plataforma, no
  configurable).
- `401` — falta o no coincide el header `x-urbancloud-key`.
- `502` — error al comunicarse con Gemini o respuesta inesperada del modelo.
