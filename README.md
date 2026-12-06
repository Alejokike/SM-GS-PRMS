# GS PRMS SM

Google Apps Script web app. Google Sheets is the data store for the pilot. The plan is to move to a dedicated backend later, so all Sheets access is isolated in `Db.js`.

- **Frontend:** vanilla JS + Tailwind v4 (browser CDN). Design system tokens live in `styles.html` (`@theme`).
- **Backend:** Apps Script (`*.js` files, uploaded as `.gs`).
- **Deploy tool:** [clasp](https://github.com/google/clasp), run with Node or through Docker.

## Project structure

| File | In Apps Script | Purpose |
|---|---|---|
| `appsscript.json` | Manifest | Time zone, runtime, web app access |
| `Code.js` | `Code.gs` | `doGet()` entry point and `include()` helper |
| `Config.js` | `Config.gs` | Spreadsheet ID, `SCHEMA` (tabs and columns), `setup()` |
| `Db.js` | `Db.gs` | Data access layer over Sheets (the only file that touches Sheets) |
| `Api.js` | `Api.gs` | `api*` functions the frontend calls, plus validation and business rules |
| `index.html` | `index` | Page shell |
| `styles.html` | `styles` | Design system tokens and components |
| `js-api.html` | `js-api` | Promise wrapper around `google.script.run` |
| `js-app.html` | `js-app` | Router and views |
| `dev/` | *(not uploaded)* | Local preview with a fake backend |

Files that are never uploaded are listed in `.claspignore`.

---

## First-time setup (on a machine with Node)

### 1. Create the Apps Script project and get the Script ID

1. Open Google Sheets with the Google account you develop with, and create a new spreadsheet (e.g. "GS PRMS SM – Data").
2. Open the spreadsheet menu **Extensions → Apps Script**. The editor opens with a project bound to that spreadsheet.
3. Rename the project (top left, "Untitled project") to "GS PRMS SM".
4. Click **⚙️ Project Settings** in the left sidebar.
5. Under **IDs**, copy the **Script ID**.
6. Paste it into `.clasp.json`, replacing `PASTE_SCRIPT_ID_HERE`.

> Create the project from the spreadsheet, not as a standalone script. That way `getActiveSpreadsheet()` works with no extra config.

### 2. Enable the Apps Script API (once per Google account)

Go to <https://script.google.com/home/usersettings> and turn on **Google Apps Script API**. Without it, clasp cannot push.

### 3. Install, log in and push

```bash
git clone <repo-url>
cd <repo-folder>
npm install          # installs clasp locally
npx clasp login      # opens the browser: sign in with your development account
npm run push         # uploads the code to Apps Script
```

### 4. Create the sheet tabs

1. In the Apps Script editor, select the `setup` function and click **Run**.
2. Accept the permissions prompt (first time only).
3. Check that the spreadsheet now has the tabs defined in `SCHEMA` (`Config.js`).

### 5. Open the app

1. In the Apps Script editor, open **Deploy → Test deployments → Web app**.
2. Open the URL ending in `/dev`. It always shows the latest pushed code.

---

## Daily workflow

| Task | How |
|---|---|
| Work on the frontend locally | Open `dev/index.html` with the VS Code **Live Server** extension (right click → *Open with Live Server*). It uses the fake backend in `dev/mock-backend.js`. Run `mockReset()` in the browser console to restore the seed data. |
| Push changes automatically on save | `npm run watch`, then reload the `/dev` URL |
| Push once | `npm run push` |
| Share a stable version | Apps Script editor → **Deploy → New deployment → Web app**. The `/exec` URL stays pinned to that version. |

### Rules

- **Edit locally only.** `clasp push` replaces the whole remote project, so any change made in the online editor is lost on the next push.
- **Use `npm run pull` with care.** It overwrites local files with what is in Apps Script.
- **Every new `api*` function in `Api.js` needs a mock** in `dev/mock-backend.js`, or the local preview shows an error.
- **Never pass `Date` objects through `google.script.run`.** Convert them to ISO strings (`Db.js` already does this).

---

## Using clasp with Docker (machine without Node)

1. Do the `npx clasp login` step on a machine with Node. It creates `.clasprc.json` in your user folder (Windows: `C:\Users\<user>\.clasprc.json`).
2. Copy that file to `.clasp-auth/.clasprc.json` in this project.
3. Run:

```bash
docker compose run --rm clasp push
docker compose run --rm clasp push --watch
```

> `.clasprc.json` gives access to your Google account. Never commit or share it. `.clasp-auth/` is already in `.gitignore`.

---

## Configuration to review

- `appsscript.json` → `timeZone` is `America/Caracas`. Change it if needed, because it affects stored dates.
- `appsscript.json` → `webapp.access` is `MYSELF` (only you can open the app). Use `ANYONE` to let any Google account in.
- `styles.html` → replace the placeholder tokens in `@theme` with the Figma design system values.
- `Config.js` → replace the example `Clients` entity in `SCHEMA` with the real data structure (and update `Api.js`, `js-api.html` and `dev/mock-backend.js`).
