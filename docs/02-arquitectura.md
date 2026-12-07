# Arquitectura

Aplicación web en Google Apps Script. Google Sheets hace de base de datos durante el piloto. Más adelante se pasará a un backend propio, por eso todo el acceso a la hoja está aislado en `Db.js`.

```
Tu PC (código)  --clasp push-->  Google Apps Script  --lee/escribe-->  Google Sheets
```

## Piezas

| Pieza | Qué es | Dónde está |
|---|---|---|
| Apps Script | Ejecuta el código del servidor sin que tengas un servidor | Nube de Google |
| Google Sheets | Guarda los datos, una pestaña por entidad | Drive |
| clasp | Sube y baja código entre la PC y Apps Script | Se ejecuta en Docker (o con pnpm) |
| Script ID | A qué proyecto subir | `.clasp.json` |
| Credenciales | Quién sube (token de Google) | `.clasprc.json` / `.clasp-auth/` |

El **Script ID** dice *a dónde* se sube. Las **credenciales** dicen *quién* sube. Hacen falta las dos.

## Archivos

| Archivo | En Apps Script | Propósito |
|---|---|---|
| `appsscript.json` | Manifiesto | Zona horaria, runtime, acceso a la web app |
| `Code.js` | `Code.gs` | `doGet()` (punto de entrada) e `include()` |
| `Config.js` | `Config.gs` | ID de la hoja, `SCHEMA` (pestañas y columnas), `setup()` |
| `Db.js` | `Db.gs` | Acceso a datos. Es el único que toca Sheets |
| `Api.js` | `Api.gs` | Funciones `api*` que llama el frontend, con validación y reglas de negocio |
| `index.html` | `index` | Estructura de la página |
| `styles.html` | `styles` | Tokens y componentes del design system |
| `js-api.html` | `js-api` | Envuelve `google.script.run` en Promises |
| `js-app.html` | `js-app` | Router y vistas |
| `dev/` | No se sube | Vista previa local con backend falso |

Los archivos que no se suben están en `.claspignore`.

## Flujo de una petición

```
Navegador                              Apps Script
js-app.html  (vistas)
    |  llama a api.listClients()
js-api.html  (callServer)  ---------->  Api.js   apiListClients()
                                           |  valida y aplica reglas
                                        Db.js    Db.list('Clients')
                                           |  usa getSpreadsheet_() y SCHEMA
                                        Config.js  -->  Hoja
```

1. Alguien abre la URL de la app. Apps Script ejecuta `doGet()` y devuelve `index.html`, que incluye `styles`, `js-api` y `js-app` con `include()`.
2. Las vistas de `js-app.html` solo usan `api.*`. Nunca llaman a `google.script.run` directamente.
3. `js-api.html` convierte la llamada en una Promise y llama a la función `api*` del servidor.
4. `Api.js` valida los datos y llama a `Db`.
5. `Db.js` lee o escribe en la hoja y devuelve objetos.

## Cómo se elige la hoja

`getSpreadsheet_()` en `Config.js` busca en este orden:

1. Script Property `SPREADSHEET_ID` (Project Settings → Script Properties).
2. `CONFIG.SPREADSHEET_ID` en el código.
3. Si ambas están vacías, la hoja a la que está vinculado el proyecto (`getActiveSpreadsheet()`).

Como el proyecto se creó desde la hoja (Extensions → Apps Script), basta con dejarlo vacío. Apps Script no puede leer un `.env` de tu PC, porque el código corre en Google.

## Reglas del proyecto

- **Edita solo en local.** `clasp push` reemplaza todo el proyecto remoto. Lo que cambies en el editor online se pierde en el siguiente push.
- **`clasp pull` sobrescribe** los archivos locales con lo que hay en Apps Script. Úsalo con cuidado.
- **Cada función `api*` nueva en `Api.js` necesita su mock** en `dev/mock-backend.js`. Si no, la vista previa local da error.
- **Nunca pases objetos `Date`** por `google.script.run`. Conviértelos a texto ISO (`Db.js` ya lo hace).
- **Las funciones que terminan en `_` son privadas.** Apps Script no permite llamarlas desde el navegador.
- **Cada escritura va dentro de un lock** (`LockService`) para evitar choques entre usuarios.
- **Lee la pestaña completa** con `getValues` y filtra en memoria.

## Despliegues

- **Test deployment (`/dev`):** muestra siempre el último código subido. Solo para desarrollo.
- **Deployment (`/exec`):** queda fijado a una versión. Se crea en Deploy → New deployment → Web app. Para actualizarlo hay que crear una versión nueva del deployment.

## Configuración pendiente de revisar

- `appsscript.json` → `timeZone` es `America/Caracas`. Afecta a las fechas guardadas.
- `appsscript.json` → `webapp.access` es `MYSELF` (solo el dueño). Usa `ANYONE` para abrirlo a cualquier cuenta de Google.
- `styles.html` → reemplazar los tokens de `@theme` por los del design system de Figma.
- `Config.js` → reemplazar la entidad de ejemplo `Clients` en `SCHEMA` por el modelo real. Hay que actualizar también `Api.js`, `js-api.html` y `dev/mock-backend.js`.
