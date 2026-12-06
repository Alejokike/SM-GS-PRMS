/**
 * General configuration.
 *
 * SPREADSHEET_ID:
 *  - Empty   -> uses the Google Sheet the script is bound to
 *               (project created from the Sheet via Extensions > Apps Script).
 *  - With ID -> opens that Sheet. It can also be set in
 *               Project Settings > Script Properties with the key SPREADSHEET_ID
 *               (takes precedence over this value).
 */
const CONFIG = {
  SPREADSHEET_ID: '',
};

/**
 * Data structure: one tab per entity, headers on row 1.
 * Every entity must have 'id'. 'createdAt' and 'updatedAt' are filled automatically.
 * EXAMPLE: replace with the project's real entities.
 */
const SCHEMA = {
  Clients: ['id', 'name', 'email', 'phone', 'createdAt', 'updatedAt'],
};

function getSpreadsheet_() {
  const id =
    PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID') ||
    CONFIG.SPREADSHEET_ID;
  return id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
}

/**
 * Creates the tabs and headers defined in SCHEMA.
 * Run manually from the editor (once, or whenever SCHEMA changes).
 */
function setup() {
  const ss = getSpreadsheet_();
  Object.keys(SCHEMA).forEach((name) => {
    const sh = ss.getSheetByName(name) || ss.insertSheet(name);
    const headers = SCHEMA[name];
    sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
    sh.setFrozenRows(1);
  });
}
