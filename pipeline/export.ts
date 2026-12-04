// Scheduled job, step 2: turn the database into small static JSON files the website can load from GitHub Pages.
// The catalog is one file; prices and history are split into 100 shards by the last two digits of the barcode,
// so comparing a basket downloads only the shards of the products in it.
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CONFIG, CHAIN_COLORS } from './config.ts';
import { openDb, type DB } from './db.ts';

type Row = Record<string, unknown>;
export const shardOf = (code: string) => code.slice(-2).padStart(2, '0');

const sizeText = (q: number, unit: string) => {
  if (!q || !unit) return '';
  const u = unit.replace(/^(גרם|גר'?|ג)$/, 'גרם').replace(/^(קילוגרם|ק"ג|קג)$/, 'ק"ג').replace(/^(ליטר|ל'?)$/, 'ליטר').replace(/^(מיליליטר|מ"ל|מל)$/, 'מ"ל');
  return `${Number(q.toFixed(2))} ${u}`;
};

export function exportData(db: DB, outDir = CONFIG.outDir, opts: { demo?: boolean } = {}) {
  const all = <T = Row>(sql: string, ...p: (string | number)[]) => db.prepare(sql).all(...p) as T[];
  const chains = all<{ chain_id: string; name: string }>(`SELECT c.chain_id, c.name FROM chains c WHERE EXISTS (SELECT 1 FROM prices p WHERE p.chain_id = c.chain_id) ORDER BY c.name`);
  const minChains = Math.max(1, Math.min(CONFIG.minChains, chains.length));

  const stores = all<{ chain_id: string; store_id: string; name: string; address: string; city: string; lat: number; lng: number }>(
    `SELECT s.* FROM stores s WHERE EXISTS (SELECT 1 FROM prices p WHERE p.chain_id = s.chain_id AND p.store_id = s.store_id) ORDER BY s.chain_id, CAST(s.store_id AS INT)`);

  const products = all<{ code: string; name: string; manufacturer: string; quantity: number; unit: string; weighted: number; category: string; nc: number; ns: number; lo: number; hi: number }>(
    `SELECT p.code, p.name, p.manufacturer, p.quantity, p.unit, p.weighted, p.category, x.nc, x.ns, x.lo, x.hi FROM products p
     JOIN (SELECT code, COUNT(DISTINCT chain_id) nc, COUNT(*) ns, MIN(price) lo, MAX(price) hi FROM prices GROUP BY code) x ON x.code = p.code
     WHERE x.nc >= ? ORDER BY x.ns DESC, p.name LIMIT ?`, minChains, CONFIG.maxProducts);

  const days = all<{ day: string }>(`SELECT DISTINCT day FROM history ORDER BY day DESC LIMIT ?`, CONFIG.historyDays).map((r) => r.day).reverse();
  const dayIx = new Map(days.map((d, i) => [d, i]));

  // shards: { code: { s: { "chain:store": price }, h: { chain: [min price per day or null] } } }
  const shards = new Map<string, Record<string, { s: Record<string, number>; h: Record<string, (number | null)[]> }>>();
  const wanted = new Set(products.map((p) => p.code));
  const slot = (code: string) => {
    const k = shardOf(code);
    let m = shards.get(k);
    if (!m) shards.set(k, (m = {}));
    return (m[code] ??= { s: {}, h: {} });
  };
  for (const r of db.prepare(`SELECT chain_id, store_id, code, price FROM prices`).iterate() as Iterable<{ chain_id: string; store_id: string; code: string; price: number }>) {
    if (wanted.has(r.code)) slot(r.code).s[`${r.chain_id}:${r.store_id}`] = r.price;
  }
  if (days.length) {
    for (const r of db.prepare(`SELECT day, chain_id, code, min_price FROM history WHERE day >= ?`).iterate(days[0]) as Iterable<{ day: string; chain_id: string; code: string; min_price: number }>) {
      if (!wanted.has(r.code)) continue;
      const h = slot(r.code).h;
      (h[r.chain_id] ??= Array(days.length).fill(null))[dayIx.get(r.day)!] = r.min_price;
    }
  }

  // price drops: the lowest price across chains today against a week ago
  const drops = products.flatMap((p) => {
    const h = slot(p.code).h;
    const lowAt = (i: number) => Math.min(...Object.values(h).map((a) => a[i] ?? Infinity));
    const now = lowAt(days.length - 1), before = lowAt(Math.max(0, days.length - 8));
    return Number.isFinite(now) && Number.isFinite(before) && now < before * 0.97 ? [{ code: p.code, from: before, to: now }] : [];
  }).sort((a, b) => b.from / b.to - a.from / a.to).slice(0, 12);

  const run = all<Row>(`SELECT * FROM runs ORDER BY id DESC LIMIT 1`)[0];
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(join(outDir, 'p'), { recursive: true });
  const write = (name: string, data: unknown) => writeFileSync(join(outDir, name), JSON.stringify(data));

  write('meta.json', {
    generatedAt: new Date().toISOString(), demo: !!opts.demo, days,
    chains: chains.map((c, i) => ({ id: c.chain_id, name: c.name, color: CHAIN_COLORS[i % CHAIN_COLORS.length] })),
    counts: { chains: chains.length, stores: stores.length, products: products.length, prices: products.reduce((n, p) => n + p.ns, 0) },
    run: run ? { finished: run.finished, files: run.files, prices: run.prices, errors: JSON.parse(String(run.errors || '[]')).length } : null,
  });
  write('stores.json', stores.map((s) => ({ k: `${s.chain_id}:${s.store_id}`, c: s.chain_id, n: s.name, a: s.address ?? '', city: s.city ?? '', lat: s.lat, lng: s.lng })));
  write('catalog.json', products.map((p) => ({
    c: p.code, n: p.name, m: p.manufacturer ?? '', s: sizeText(p.quantity, p.unit), w: !!p.weighted, cat: p.category, lo: p.lo, hi: p.hi, nc: p.nc,
  })));
  write('drops.json', drops);
  for (const [k, v] of shards) write(`p/${k}.json`, v);
  return { chains: chains.length, stores: stores.length, products: products.length, shards: shards.size, drops: drops.length };
}

if (process.argv[1]?.replace(/\\/g, '/').endsWith('pipeline/export.ts')) {
  const db = openDb(CONFIG.dbPath);
  console.log('Sali export:', exportData(db, CONFIG.outDir, { demo: process.argv.includes('--demo') }));
  db.close();
}
