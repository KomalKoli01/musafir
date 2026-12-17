const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function browserContext(files, extras = {}) {
  const window = { MUSAFIR_CONFIG: { apiBaseUrl: 'https://api.example.test', seedData: { enabled: true }, timeoutMs: 100, endpoints: { vehicles: '/vehicles', bookings: '/bookings', login: '/auth/login', register: '/auth/register' } } };
  const context = vm.createContext({ window, Headers, AbortController, FormData, setTimeout, clearTimeout, crypto: { randomUUID: () => 'seed-id' }, ...extras });
  for (const file of files) vm.runInContext(fs.readFileSync(file, 'utf8'), context, { filename: file });
  return { context, window };
}

test('seed vehicle CRUD stays in memory and marks results as nonpersistent', async () => {
  const { window } = browserContext(['data/seed-vehicles.js', 'services/vehicle-service.js']);
  const initial = await window.MusafirVehicles.list();
  assert.equal(initial.source, 'seed');
  assert.equal(initial.persisted, false);
  assert.equal(initial.data.length, 6);
  await window.MusafirVehicles.create({ name: 'Local test car' });
  assert.equal((await window.MusafirVehicles.list()).data.length, 7);
});

test('backend vehicle service does not fall back to seed records', async () => {
  const { window } = browserContext(['data/seed-vehicles.js', 'services/api-client.js', 'services/vehicle-service.js'], {
    fetch: async url => ({ ok: true, headers: { get: () => 'application/json' }, json: async () => (url.endsWith('/vehicles') ? [] : {}) })
  });
  window.MUSAFIR_CONFIG.seedData.enabled = false;
  const result = await window.MusafirVehicles.list();
  assert.deepEqual(Array.from(result.data), []);
  assert.equal(result.source, 'api');
  assert.equal(result.persisted, true);
});

test('API client explains offline and HTTP errors', async () => {
  const { window } = browserContext(['services/api-client.js'], { fetch: async () => { throw new TypeError('offline'); } });
  await assert.rejects(window.MusafirApi.request('/vehicles'), /Could not reach the service/);
});
