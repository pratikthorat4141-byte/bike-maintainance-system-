import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(here, '../data');
const dataFile = path.join(dataDir, 'db.json');

const initialData = {
  bikes: [
    { id: 'bike-1', name: 'City Commuter', brand: 'Honda', model: 'Shine 125', registration: 'MH12AB1234', year: 2023, odometer: 8420, serviceInterval: 3000, lastServiceKm: 6500, lastServiceDate: '2026-07-15', notes: 'Daily commute' },
    { id: 'bike-2', name: 'Weekend Rider', brand: 'Royal Enfield', model: 'Classic 350', registration: 'MH12CD5678', year: 2022, odometer: 12100, serviceInterval: 4000, lastServiceKm: 9000, lastServiceDate: '2026-05-20', notes: '' }
  ],
  maintenance: [
    { id: 'service-1', bikeId: 'bike-1', date: '2026-07-15', odometer: 6500, type: 'Periodic service', cost: 1800, workshop: 'City Motors', notes: 'Engine oil and filter changed' },
    { id: 'service-2', bikeId: 'bike-2', date: '2026-05-20', odometer: 9000, type: 'Periodic service', cost: 3200, workshop: 'Royal Service Centre', notes: 'Oil, chain clean and brake inspection' }
  ]
};

export function readStore() {
  fs.mkdirSync(dataDir, { recursive: true });
  if (!fs.existsSync(dataFile)) fs.writeFileSync(dataFile, JSON.stringify(initialData, null, 2));
  try { return JSON.parse(fs.readFileSync(dataFile, 'utf8')); }
  catch { fs.writeFileSync(dataFile, JSON.stringify(initialData, null, 2)); return structuredClone(initialData); }
}

export function writeStore(data) {
  fs.mkdirSync(dataDir, { recursive: true });
  const temp = `${dataFile}.tmp`;
  fs.writeFileSync(temp, JSON.stringify(data, null, 2));
  fs.renameSync(temp, dataFile);
}
