/**
 * Data access layer on top of Google Sheets.
 *
 * This is the only place in the project that knows data lives in a Sheet.
 * When a real backend exists, this file is replaced and the rest stays the same.
 *
 * Rules:
 *  - Read the whole tab at once (getValues) and filter in memory.
 *  - Every write runs inside a LockService lock to avoid collisions between users.
 *  - Dates are returned as ISO strings: google.script.run does not accept Date objects.
 */
const Db = (() => {
  function sheet_(name) {
    const sh = getSpreadsheet_().getSheetByName(name);
    if (!sh) throw new Error(`Tab "${name}" does not exist. Run setup().`);
    return sh;
  }

  function readAll_(name) {
    const sh = sheet_(name);
    const values = sh.getDataRange().getValues();
    const headers = values.shift() || [];
    return { sh, headers, rows: values };
  }

  function toObject_(headers, row) {
    const obj = {};
    headers.forEach((h, i) => {
      const v = row[i];
      obj[h] = v instanceof Date ? v.toISOString() : v;
    });
    return obj;
  }

  function withLock_(fn) {
    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      return fn();
    } finally {
      lock.releaseLock();
    }
  }

  function findIndex_(headers, rows, id) {
    const idCol = headers.indexOf('id');
    if (idCol === -1) throw new Error('The tab has no "id" column.');
    return rows.findIndex((r) => r[idCol] === id);
  }

  function list(name) {
    const { headers, rows } = readAll_(name);
    return rows.map((r) => toObject_(headers, r));
  }

  function get(name, id) {
    const { headers, rows } = readAll_(name);
    const idx = findIndex_(headers, rows, id);
    return idx === -1 ? null : toObject_(headers, rows[idx]);
  }

  function create(name, data) {
    return withLock_(() => {
      const sh = sheet_(name);
      const headers = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
      const now = new Date();
      const record = Object.assign({}, data, {
        id: Utilities.getUuid(),
        createdAt: now,
        updatedAt: now,
      });
      const row = headers.map((h) => (record[h] !== undefined ? record[h] : ''));
      sh.appendRow(row);
      return toObject_(headers, row);
    });
  }

  function update(name, id, data) {
    return withLock_(() => {
      const { sh, headers, rows } = readAll_(name);
      const idx = findIndex_(headers, rows, id);
      if (idx === -1) throw new Error(`Record ${id} not found in ${name}.`);
      const protectedFields = ['id', 'createdAt'];
      const row = headers.map((h, i) => {
        if (h === 'updatedAt') return new Date();
        if (protectedFields.includes(h) || data[h] === undefined) return rows[idx][i];
        return data[h];
      });
      sh.getRange(idx + 2, 1, 1, headers.length).setValues([row]);
      return toObject_(headers, row);
    });
  }

  function remove(name, id) {
    return withLock_(() => {
      const { sh, headers, rows } = readAll_(name);
      const idx = findIndex_(headers, rows, id);
      if (idx === -1) throw new Error(`Record ${id} not found in ${name}.`);
      sh.deleteRow(idx + 2);
      return true;
    });
  }

  return { list, get, create, update, remove };
})();
