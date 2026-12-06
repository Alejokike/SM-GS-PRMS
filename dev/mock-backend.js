/**
 * LOCAL DEVELOPMENT ONLY. Do not copy this file to Apps Script.
 *
 * Fake implementation of google.script.run so the frontend can run locally.
 * - MOCK_API mirrors the functions in Api.js (same names, same validations).
 *   Every time a new api* function is added to Api.js, add its mock here.
 * - Data is stored in the browser's localStorage. Run mockReset() in the
 *   browser console to go back to the seed data.
 * - Arguments and results go through JSON, like the real google.script.run,
 *   so Date objects and functions break here too.
 */
(() => {
  const LATENCY_MS = 300; // Simulates the delay of a real server call
  const STORAGE_PREFIX = 'mock-db:';

  // --- Seed data (one array per tab, same columns as SCHEMA in Config.js) ---
  const SEED = {
    Clients: [
      { id: 'c-1', name: 'Acme Corp', email: 'contact@acme.test', phone: '555-0100', createdAt: '2026-01-10T12:00:00.000Z', updatedAt: '2026-01-10T12:00:00.000Z' },
      { id: 'c-2', name: 'Globex', email: 'hello@globex.test', phone: '555-0101', createdAt: '2026-02-03T15:30:00.000Z', updatedAt: '2026-02-03T15:30:00.000Z' },
    ],
  };

  // --- Fake Db (same operations as Db.js) ----------------------------------
  const MockDb = {
    load(name) {
      const stored = localStorage.getItem(STORAGE_PREFIX + name);
      return stored ? JSON.parse(stored) : structuredClone(SEED[name] || []);
    },
    save(name, rows) {
      localStorage.setItem(STORAGE_PREFIX + name, JSON.stringify(rows));
    },
    list(name) {
      return this.load(name);
    },
    get(name, id) {
      return this.load(name).find((r) => r.id === id) || null;
    },
    create(name, data) {
      const rows = this.load(name);
      const now = new Date().toISOString();
      const record = { ...data, id: crypto.randomUUID(), createdAt: now, updatedAt: now };
      rows.push(record);
      this.save(name, rows);
      return record;
    },
    update(name, id, data) {
      const rows = this.load(name);
      const idx = rows.findIndex((r) => r.id === id);
      if (idx === -1) throw new Error(`Record ${id} not found in ${name}.`);
      const { id: _id, createdAt: _createdAt, ...changes } = data;
      rows[idx] = { ...rows[idx], ...changes, updatedAt: new Date().toISOString() };
      this.save(name, rows);
      return rows[idx];
    },
    remove(name, id) {
      const rows = this.load(name);
      const idx = rows.findIndex((r) => r.id === id);
      if (idx === -1) throw new Error(`Record ${id} not found in ${name}.`);
      rows.splice(idx, 1);
      this.save(name, rows);
      return true;
    },
  };

  function pick(obj, fields) {
    const out = {};
    fields.forEach((f) => {
      if (obj && obj[f] !== undefined) out[f] = String(obj[f]).trim();
    });
    return out;
  }

  // --- Mirror of Api.js -----------------------------------------------------
  const CLIENT_FIELDS = ['name', 'email', 'phone'];

  const MOCK_API = {
    apiListClients: () => MockDb.list('Clients'),
    apiCreateClient: (data) => {
      const client = pick(data, CLIENT_FIELDS);
      if (!client.name) throw new Error('Name is required.');
      return MockDb.create('Clients', client);
    },
    apiUpdateClient: (id, data) => MockDb.update('Clients', id, pick(data, CLIENT_FIELDS)),
    apiDeleteClient: (id) => MockDb.remove('Clients', id),
  };

  // --- Fake google.script.run -----------------------------------------------
  const roundTrip = (value) => (value === undefined ? undefined : JSON.parse(JSON.stringify(value)));

  function createRunner(onSuccess, onFailure) {
    return new Proxy({}, {
      get(_, prop) {
        if (prop === 'withSuccessHandler') return (fn) => createRunner(fn, onFailure);
        if (prop === 'withFailureHandler') return (fn) => createRunner(onSuccess, fn);
        if (prop === 'withUserObject') return () => createRunner(onSuccess, onFailure);
        return (...args) => {
          setTimeout(() => {
            try {
              const handler = MOCK_API[prop];
              if (!handler) throw new Error(`Mock: "${String(prop)}" is not implemented in dev/mock-backend.js`);
              const result = handler(...roundTrip(args));
              if (onSuccess) onSuccess(roundTrip(result));
            } catch (err) {
              if (onFailure) onFailure(err);
              else console.error(err);
            }
          }, LATENCY_MS);
        };
      },
    });
  }

  window.google = { script: { run: createRunner(null, null) } };

  window.mockReset = () => {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(STORAGE_PREFIX))
      .forEach((k) => localStorage.removeItem(k));
    location.reload();
  };

  console.info('%c[mock backend]%c google.script.run is simulated. Run mockReset() to restore seed data.', 'color:#2563eb;font-weight:bold', '');
})();
