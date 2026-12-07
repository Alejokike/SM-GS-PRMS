# Errores comunes

## `Command "clasp" not found` / `'clasp' is not recognized` (pnpm)

```
[ERR_PNPM_RECURSIVE_EXEC_FIRST_FAIL] Command "clasp" not found
```

**Causa.** clasp no está instalado en el proyecto. Aunque hayas ejecutado `pnpm install`, puede haber dicho "Already up to date" sin instalar nada (ver el error siguiente).

**Solución.** Usa Docker (`docker compose run --rm clasp push`), que no necesita instalar nada. O resuelve el workspace como se explica abajo.

## `pnpm install` dice "Already up to date" pero no crea `node_modules`

**Causa.** Hay un `pnpm-workspace.yaml` en una carpeta superior (por ejemplo `C:\Users\<usuario>`). pnpm lo toma como raíz del workspace, y como el proyecto no figura como paquete, no instala nada.

**Cómo comprobarlo.**

```powershell
Get-ChildItem C:\Users\<usuario> -Force | Where-Object Name -match 'pnpm|package.json|node_modules'
```

**Solución.**
- Usar Docker. El contenedor solo ve la carpeta del proyecto.
- O crear en la raíz del proyecto un `pnpm-workspace.yaml` con este contenido, para que pnpm deje de buscar hacia arriba:
  ```yaml
  packages: []
  ```

## `Cannot find package ... @inquirer/core` al ejecutar `npx @google/clasp@3 login`

```
Error [ERR_MODULE_NOT_FOUND]: Cannot find package '...\_npx\...\@inquirer\core\index.js'
```

**Causa.** La caché de npx quedó corrupta, normalmente porque se interrumpió la primera instalación con Ctrl+C.

**Solución.**

```powershell
Remove-Item -Recurse -Force "$env:LOCALAPPDATA\npm-cache\_npx"
cd $HOME
npx @google/clasp@3 login
```

Espera sin pulsar Ctrl+C. La primera instalación puede tardar. El aviso `npm warn deprecated node-domexception` es inofensivo.

Alternativa: `pnpm dlx @google/clasp@3 login`.

## `Copy-Item : Cannot find path '...\.clasprc.json'`

**Causa.** Todavía no se hizo el login. El archivo lo crea `clasp login`.

**Solución.** Haz el login (ver [01-setup-nueva-pc.md](01-setup-nueva-pc.md), paso 2) y comprueba:

```powershell
Test-Path $HOME\.clasprc.json
```

Si da `True`, repite el `Copy-Item`.

## `failed to connect to the docker API ... dockerDesktopLinuxEngine`

**Causa.** Docker Desktop no está abierto o su motor no ha arrancado.

**Solución.** Abre Docker Desktop y espera a que indique que el motor está corriendo. Comprueba con `docker info`.

## El login no abre el navegador

**Solución.** Usa `npx @google/clasp@3 login --no-localhost`. Muestra un enlace para abrir a mano y pegar el código de vuelta.

## clasp rechaza el push: `User has not enabled the Apps Script API`

**Causa.** La Apps Script API no está activada en la cuenta.

**Solución.** Actívala en <https://script.google.com/home/usersettings>. Es una vez por cuenta de Google. Puede tardar unos minutos en aplicar.

## Error de autenticación con Docker (token vencido o inválido)

**Causa posible.** El token de `.clasp-auth/.clasprc.json` caducó, se revocó o clasp no pudo renovarlo. El compose monta ese archivo directamente dentro del contenedor, y puede que clasp no consiga reescribirlo al renovar el token. Esto no se ha probado.

**Solución.** Repite el login en una máquina con Node y vuelve a copiar el archivo a `.clasp-auth/`.

## La carpeta `.clasp-auth` se creó como directorio vacío o Docker se queja del montaje

**Causa.** El compose monta `./.clasp-auth/.clasprc.json`. Si ese archivo no existe cuando arranca el contenedor, Docker puede crear un directorio con ese nombre en su lugar.

**Solución.** Borra ese directorio (`Remove-Item -Recurse -Force .clasp-auth\.clasprc.json`) y copia el archivo real antes de ejecutar `docker compose`.

## La app muestra un error en local (`dev/index.html`)

**Causa habitual.** Se añadió una función `api*` en `Api.js` sin su mock en `dev/mock-backend.js`.

**Solución.** Añade el mock. Puedes restaurar los datos de prueba ejecutando `mockReset()` en la consola del navegador.

## Mis cambios hechos en el editor online desaparecieron

**Causa.** `clasp push` reemplaza todo el proyecto remoto con lo local.

**Solución.** Edita siempre en local. Si necesitas recuperar algo, el historial de versiones del editor de Apps Script puede ayudar.

## `Tab "X" does not exist. Run setup().`

**Causa.** La pestaña no existe en la hoja.

**Solución.** Ejecuta `setup` desde el editor de Apps Script. Si añadiste una entidad a `SCHEMA`, ejecútalo de nuevo.

## Error al devolver fechas desde el servidor

**Causa.** `google.script.run` no admite objetos `Date`.

**Solución.** Conviértelos a texto ISO (`toISOString()`). `Db.js` ya lo hace al leer.
