import express from 'express';
import cors from 'cors';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readStore, writeStore } from './store.js';

const app = express();
const PORT = Number(process.env.PORT || 5000);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
app.use(cors());
app.use(express.json({ limit: '1mb' }));

const id = (prefix) => `${prefix}-${crypto.randomUUID()}`;
const str = (v) => String(v ?? '').trim();
const num = (v) => Number(v);
const bad = (res, message) => res.status(400).json({ error: message });

app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'Bike Maintenance API' }));
app.get('/api/dashboard', (_req, res) => {
  const db = readStore();
  const bikes = db.bikes.map(b => ({ ...b, nextServiceKm: Number(b.lastServiceKm) + Number(b.serviceInterval), kmUntilService: Number(b.lastServiceKm) + Number(b.serviceInterval) - Number(b.odometer) }));
  const due = bikes.filter(b => b.kmUntilService <= 500);
  res.json({ totalBikes: bikes.length, totalServices: db.maintenance.length, dueCount: due.length, totalSpend: db.maintenance.reduce((s, m) => s + Number(m.cost || 0), 0), dueBikes: due, recentServices: db.maintenance.slice().sort((a,b) => b.date.localeCompare(a.date)).slice(0,5), bikes });
});
app.get('/api/bikes', (_req, res) => res.json(readStore().bikes.map(b => ({ ...b, nextServiceKm: Number(b.lastServiceKm) + Number(b.serviceInterval), kmUntilService: Number(b.lastServiceKm) + Number(b.serviceInterval) - Number(b.odometer) }))));
app.post('/api/bikes', (req, res) => {
  const body = req.body || {};
  if (!str(body.name) || !str(body.brand) || !str(body.model) || !str(body.registration)) return bad(res, 'Name, brand, model and registration are required.');
  const db = readStore();
  if (db.bikes.some(b => b.registration.toLowerCase() === str(body.registration).toLowerCase())) return bad(res, 'A bike with this registration already exists.');
  const bike = { id: id('bike'), name: str(body.name), brand: str(body.brand), model: str(body.model), registration: str(body.registration).toUpperCase(), year: num(body.year) || new Date().getFullYear(), odometer: Math.max(0, num(body.odometer) || 0), serviceInterval: Math.max(100, num(body.serviceInterval) || 3000), lastServiceKm: Math.max(0, num(body.lastServiceKm) || 0), lastServiceDate: str(body.lastServiceDate) || '', notes: str(body.notes) };
  db.bikes.push(bike); writeStore(db); res.status(201).json(bike);
});
app.put('/api/bikes/:id', (req, res) => {
  const db = readStore(); const index = db.bikes.findIndex(b => b.id === req.params.id);
  if (index < 0) return res.status(404).json({ error: 'Bike not found.' });
  const body = req.body || {};
  const updated = { ...db.bikes[index], ...body, id: db.bikes[index].id };
  if (!str(updated.name) || !str(updated.registration)) return bad(res, 'Bike name and registration are required.');
  updated.registration = str(updated.registration).toUpperCase();
  for (const key of ['year','odometer','serviceInterval','lastServiceKm']) updated[key] = Math.max(0, num(updated[key]) || 0);
  db.bikes[index] = updated; writeStore(db); res.json(updated);
});
app.delete('/api/bikes/:id', (req, res) => {
  const db = readStore(); const found = db.bikes.some(b => b.id === req.params.id);
  if (!found) return res.status(404).json({ error: 'Bike not found.' });
  db.bikes = db.bikes.filter(b => b.id !== req.params.id);
  db.maintenance = db.maintenance.filter(m => m.bikeId !== req.params.id);
  writeStore(db); res.status(204).end();
});
app.get('/api/maintenance', (req, res) => {
  const db = readStore(); const rows = db.maintenance.slice().sort((a,b) => b.date.localeCompare(a.date));
  res.json(rows.map(m => ({ ...m, bike: db.bikes.find(b => b.id === m.bikeId) || null })));
});
app.post('/api/maintenance', (req, res) => {
  const body = req.body || {}; const db = readStore();
  const bike = db.bikes.find(b => b.id === str(body.bikeId));
  if (!bike) return bad(res, 'Choose a valid bike.');
  if (!str(body.date) || !str(body.type)) return bad(res, 'Service date and type are required.');
  const odometer = num(body.odometer);
  if (!Number.isFinite(odometer) || odometer < 0) return bad(res, 'Odometer must be a non-negative number.');
  const service = { id: id('service'), bikeId: bike.id, date: str(body.date), odometer, type: str(body.type), cost: Math.max(0, num(body.cost) || 0), workshop: str(body.workshop), notes: str(body.notes) };
  db.maintenance.push(service);
  bike.odometer = Math.max(Number(bike.odometer) || 0, odometer);
  bike.lastServiceKm = odometer; bike.lastServiceDate = service.date;
  writeStore(db); res.status(201).json(service);
});
app.delete('/api/maintenance/:id', (req, res) => {
  const db = readStore(); const before = db.maintenance.length;
  db.maintenance = db.maintenance.filter(m => m.id !== req.params.id);
  if (db.maintenance.length === before) return res.status(404).json({ error: 'Service record not found.' });
  writeStore(db); res.status(204).end();
});

const clientDist = path.resolve(__dirname, '../../client/dist');
app.use(express.static(clientDist));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(clientDist, 'index.html'), err => { if (err) res.status(404).send('Frontend not built. Run npm run build in the client folder.'); });
});
app.use((err, _req, res, _next) => { console.error(err); res.status(500).json({ error: 'Unexpected server error.' }); });
app.listen(PORT, () => console.log(`Bike Maintenance API running at http://localhost:${PORT}`));
