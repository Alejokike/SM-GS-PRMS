/**
 * Functions the frontend can call through google.script.run.
 *
 * Convention: "api" prefix. Functions ending in "_" are private:
 * Apps Script does not allow calling them from the browser.
 * Validation and business rules go here; data access goes in Db.
 */

function pick_(obj, fields) {
  const out = {};
  fields.forEach((f) => {
    if (obj && obj[f] !== undefined) out[f] = String(obj[f]).trim();
  });
  return out;
}

// --- Clients (example entity) ---------------------------------------------

const CLIENT_FIELDS = ['name', 'email', 'phone'];

function apiListClients() {
  return Db.list('Clients');
}

function apiCreateClient(data) {
  const client = pick_(data, CLIENT_FIELDS);
  if (!client.name) throw new Error('Name is required.');
  return Db.create('Clients', client);
}

function apiUpdateClient(id, data) {
  return Db.update('Clients', id, pick_(data, CLIENT_FIELDS));
}

function apiDeleteClient(id) {
  return Db.remove('Clients', id);
}
