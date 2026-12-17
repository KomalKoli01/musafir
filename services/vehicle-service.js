(function () {
  const endpoint = window.MUSAFIR_CONFIG.endpoints.vehicles;
  const seedMode = () => window.MUSAFIR_CONFIG.seedData.enabled;
  let records = (window.MUSAFIR_SEED_VEHICLES || []).map(item => ({ ...item }));
  const result = data => ({ data, source: seedMode() ? 'seed' : 'api', persisted: !seedMode() });
  const safeText = value => String(value ?? '').replace(/[<>"'&]/g, '').slice(0, 120);
  const normalize = rows => rows.map(row => ({
    ...row, brand: safeText(row.brand), name: safeText(row.name), category: safeText(row.category),
    gear: safeText(row.gear), fuel: safeText(row.fuel), alt: safeText(row.alt),
    image: /^https:\/\//i.test(row.image || '') ? row.image : '/assets/black-sedan.svg',
    price: Number.isFinite(Number(row.price)) ? Number(row.price) : 0,
    seats: Number.isFinite(Number(row.seats)) ? Number(row.seats) : 0
  }));
  window.MusafirVehicles = {
    async list() { if (seedMode()) return result(records.map(item => ({ ...item }))); const data = await window.MusafirApi.request(endpoint); return result(normalize(Array.isArray(data) ? data : data.data || [])); },
    async get(id) { if (seedMode()) return result(records.find(item => String(item.id || item.name) === String(id)) || null); return result(await window.MusafirApi.request(`${endpoint}/${encodeURIComponent(id)}`)); },
    async create(item) { if (seedMode()) { const created = { ...item, id: crypto.randomUUID() }; records.push(created); return result({ ...created }); } return result(await window.MusafirApi.request(endpoint, { method: 'POST', body: item })); },
    async update(id, item) { if (seedMode()) { const i = records.findIndex(row => String(row.id || row.name) === String(id)); if (i < 0) return result(null); records[i] = { ...records[i], ...item }; return result({ ...records[i] }); } return result(await window.MusafirApi.request(`${endpoint}/${encodeURIComponent(id)}`, { method: 'PATCH', body: item })); },
    async remove(id) { if (seedMode()) { records = records.filter(row => String(row.id || row.name) !== String(id)); return result(true); } await window.MusafirApi.request(`${endpoint}/${encodeURIComponent(id)}`, { method: 'DELETE' }); return result(true); }
  };
})();
