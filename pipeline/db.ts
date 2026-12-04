// SQLite through Node's built-in driver (node:sqlite), so the pipeline has no native dependencies.
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import type { RawPrice, RawStore } from './parse.ts';
import { categorize } from './categories.ts';
import { cityCoords, normalizeCity } from './geo.ts';

const SCHEMA = `
PRAGMA journal_mode = WAL;
CREATE TABLE IF NOT EXISTS chains (chain_id TEXT PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS stores (
  chain_id TEXT NOT NULL, store_id TEXT NOT NULL, name TEXT, address TEXT, city TEXT, lat REAL, lng REAL,
  PRIMARY KEY (chain_id, store_id));
CREATE TABLE IF NOT EXISTS products (
  code TEXT PRIMARY KEY, name TEXT NOT NULL, manufacturer TEXT, quantity REAL, unit TEXT, weighted INTEGER, category TEXT);
CREATE TABLE IF NOT EXISTS prices (
  chain_id TEXT NOT NULL, store_id TEXT NOT NULL, code TEXT NOT NULL, price REAL NOT NULL, unit_price REAL, updated TEXT, day TEXT NOT NULL,
  PRIMARY KEY (chain_id, store_id, code));
CREATE INDEX IF NOT EXISTS prices_code ON prices (code);
CREATE TABLE IF NOT EXISTS history (
  day TEXT NOT NULL, chain_id TEXT NOT NULL, code TEXT NOT NULL, min_price REAL NOT NULL, avg_price REAL NOT NULL, stores INTEGER NOT NULL,
  PRIMARY KEY (day, chain_id, code));
CREATE TABLE IF NOT EXISTS runs (
  id INTEGER PRIMARY KEY AUTOINCREMENT, started TEXT, finished TEXT, source TEXT, files INTEGER, prices INTEGER, skipped INTEGER, errors TEXT);
`;

export type DB = DatabaseSync;

export function openDb(path: string): DB {
  mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec(SCHEMA);
  return db;
}

export function upsertChain(db: DB, chainId: string, name: string) {
  db.prepare(`INSERT INTO chains (chain_id, name) VALUES (?, ?)
    ON CONFLICT (chain_id) DO UPDATE SET name = CASE WHEN excluded.name <> '' THEN excluded.name ELSE chains.name END`).run(chainId, name);
}

export function upsertStores(db: DB, chainId: string, stores: RawStore[]) {
  const st = db.prepare(`INSERT INTO stores (chain_id, store_id, name, address, city, lat, lng) VALUES (?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT (chain_id, store_id) DO UPDATE SET name = excluded.name, address = excluded.address, city = excluded.city, lat = excluded.lat, lng = excluded.lng`);
  tx(db, () => {
    for (const s of stores) {
      const ll = cityCoords(s.city);
      st.run(chainId, s.storeId, s.name, s.address, normalizeCity(s.city), ll?.[0] ?? null, ll?.[1] ?? null);
    }
  });
}

/** writes one store's full price list for a day; products are upserted on the way */
export function writePrices(db: DB, chainId: string, storeId: string, day: string, rows: RawPrice[]) {
  const prod = db.prepare(`INSERT INTO products (code, name, manufacturer, quantity, unit, weighted, category) VALUES (?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT (code) DO UPDATE SET name = CASE WHEN length(excluded.name) > length(products.name) THEN excluded.name ELSE products.name END`);
  const price = db.prepare(`INSERT INTO prices (chain_id, store_id, code, price, unit_price, updated, day) VALUES (?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT (chain_id, store_id, code) DO UPDATE SET price = excluded.price, unit_price = excluded.unit_price, updated = excluded.updated, day = excluded.day`);
  db.prepare(`INSERT OR IGNORE INTO stores (chain_id, store_id, name) VALUES (?, ?, ?)`).run(chainId, storeId, `#${storeId}`);
  tx(db, () => {
    for (const r of rows) {
      prod.run(r.code, r.name || r.code, r.manufacturer, r.quantity, r.unit, r.weighted ? 1 : 0, categorize(r.name));
      price.run(chainId, storeId, r.code, r.price, r.unitPrice, r.updated, day);
    }
  });
}

/** daily aggregate per chain and product, the source of every price chart and price-drop alert */
export function snapshotHistory(db: DB, day: string) {
  db.prepare(`INSERT OR REPLACE INTO history (day, chain_id, code, min_price, avg_price, stores)
    SELECT ?, chain_id, code, MIN(price), ROUND(AVG(price), 2), COUNT(*) FROM prices WHERE day = ? GROUP BY chain_id, code`).run(day, day);
}

export function tx(db: DB, fn: () => void) {
  db.exec('BEGIN');
  try { fn(); db.exec('COMMIT'); } catch (e) { db.exec('ROLLBACK'); throw e; }
}
