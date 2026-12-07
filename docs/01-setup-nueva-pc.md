# Setup en una PC nueva (con Docker)

Este método no instala nada de Node en la PC. clasp corre dentro de un contenedor, así que no le afectan los `package.json` ni los `pnpm-workspace.yaml` de otras carpetas.

## Qué necesitas

- Git
- Docker Desktop, abierto y con el motor corriendo
- Acceso a la cuenta de Google con la que se desarrolla
- El **Script ID** del proyecto de Apps Script (ya está en `.clasp.json`, viene en el repo)

> El proyecto de Apps Script y la hoja **ya existen**. En una PC nueva no se vuelven a crear. Solo se crean desde cero la primera vez (ver README, paso 1).

## Pasos

### 1. Clonar el repo

```powershell
git clone <repo-url>
cd SM-GS-PRMS
```

### 2. Obtener las credenciales de Google (login)

El login produce un archivo `.clasprc.json`: un token que da acceso a tu cuenta de Google. Hay dos formas de tenerlo en la PC nueva.

**Opción A. Hacer login de nuevo (recomendada).** Es más segura que copiar el token.

El login necesita Node. Si la PC no lo tiene, usa la opción B o instala Node solo para este paso. Ejecútalo desde tu carpeta de usuario, no desde `C:\Windows\system32` ni desde una carpeta con `pnpm-workspace.yaml`:

```powershell
cd $HOME
npx @google/clasp@3 login
```

Se abre el navegador. Inicia sesión con la cuenta de desarrollo y acepta los permisos. Se crea `C:\Users\<usuario>\.clasprc.json`.

Si no se abre el navegador, prueba `npx @google/clasp@3 login --no-localhost`.

**Opción B. Copiar el archivo desde otra PC.** Copia `.clasprc.json` por un medio seguro (USB, gestor de contraseñas). Nunca por correo, chat ni repositorio.

### 3. Dejar las credenciales dentro del proyecto

```powershell
cd <ruta-del-proyecto>
New-Item -ItemType Directory -Force .clasp-auth
Copy-Item $HOME\.clasprc.json .clasp-auth\.clasprc.json
```

La carpeta `.clasp-auth/` está en `.gitignore`. No la subas nunca al repo.

### 4. Subir el código

Con Docker Desktop abierto:

```powershell
docker compose run --rm clasp push
```

La primera vez descarga la imagen `node:22-alpine` y clasp, así que tarda más. Si pregunta por sobrescribir el manifiesto remoto, responde que sí.

### 5. Crear las pestañas de la hoja (solo si es una hoja nueva)

1. Abre el proyecto en <https://script.google.com>.
2. Selecciona la función `setup` y pulsa **Run**.
3. Acepta los permisos (solo la primera vez).
4. Comprueba que la hoja tiene las pestañas de `SCHEMA` (en `Config.js`).

Si la hoja ya tiene las pestañas, no hace falta repetirlo.

### 6. Abrir la app

En el editor de Apps Script: **Deploy → Test deployments → Web app**. Abre la URL que termina en `/dev`. Siempre muestra el último código subido.

## Uso diario

| Tarea | Comando |
|---|---|
| Subir los cambios una vez | `docker compose run --rm clasp push` |
| Subir automáticamente al guardar | `docker compose run --rm clasp push --watch` |
| Bajar el código remoto (sobrescribe el local) | `docker compose run --rm clasp pull` |
| Trabajar el frontend sin subir nada | Abrir `dev/index.html` con Live Server (usa un backend falso) |

Una vez hecho el login y copiado el archivo, en esa PC **no hace falta volver a iniciar sesión**. Solo abre Docker Desktop y ejecuta los comandos de arriba. Si algún día falla por autenticación, repite los pasos 2 y 3 (ver [03-errores-comunes.md](03-errores-comunes.md)).

## Alternativa sin Docker (con pnpm)

Si la PC tiene Node y pnpm:

```powershell
pnpm install
pnpm exec clasp login
pnpm push
```

Ojo con el error de workspace descrito en [03-errores-comunes.md](03-errores-comunes.md).

## Qué NO se debe versionar ni compartir

- `.clasprc.json` y la carpeta `.clasp-auth/`: dan acceso a la cuenta de Google.
- Cualquier clave o ID sensible. Para valores variables en Apps Script se usan **Script Properties** (Project Settings → Script Properties), no un `.env`.
