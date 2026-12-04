// Scheduled job, step 1: download the newest store and price files, parse them and load them into SQLite.
// Usage: tsx pipeline/ingest.ts --source=live            (chains from SALI_CHAINS)
//        tsx pipeline/ingest.ts --source=folder --dir=… --date=2026-12-03
import { mkdirSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CONFIG } from './config.ts';
import { openDb, upsertChain, upsertStores, writePrices, snapshotHistory, type DB } from './db.ts';
import { decode, parsePrices, parseStores, unpack } from './parse.ts';
import { LIVE_SOURCES, folder, newest, type Source } from './sources/index.ts';

export interface RunStats { files: number; prices: number; skipped: number; errors: string[] }

export async function ingestSource(db: DB, src: Source, day: string, opts: { cache?: boolean; maxStores?: number; log?: boolean } = {}): Promise<RunStats> {
  const stats: RunStats = { files: 0, prices: 0, skipped: 0, errors: [] };
  const files = newest(await src.list(), opts.maxStores);
  const say = (s: string) => opts.log !== false && console.log(`  ${src.label}: ${s}`);
  say(`${files.length} files`);
  let chainId = '';
  // the stores file comes first so prices can be matched to a chain and a city
  for (const f of files) {
    try {
      const cached = join(CONFIG.rawDir, src.id, f.name);
      const buf = opts.cache && existsSync(cached) ? readFileSync(cached) : await f.fetch();
      if (opts.cache) { mkdirSync(join(CONFIG.rawDir, src.id), { recursive: true }); writeFileSync(cached, buf); }
      const xml = decode(unpack(buf));
      if (f.kind === 'stores') {
        const p = parseStores(xml);
        chainId = p.chainId || chainId;
        upsertChain(db, chainId, src.id === 'folder' ? p.chainName : src.label);
        upsertStores(db, chainId, p.records);
        say(`${p.records.length} stores`);
      } else {
        const p = parsePrices(xml);
        const cid = p.chainId || chainId;
        if (!cid) throw new Error('no chain id in file');
        if (!chainId) { chainId = cid; upsertChain(db, cid, src.id === 'folder' ? p.chainName : src.label); }
        writePrices(db, cid, p.storeId || f.storeId, day, p.records);
        stats.prices += p.records.length; stats.skipped += p.skipped;
      }
      stats.files++;
    } catch (e) {
      stats.errors.push(`${src.id}/${f.name}: ${(e as Error).message}`);
      say(`skipped ${f.name} (${(e as Error).message})`);
    }
  }
  return stats;
}

export async function ingest(db: DB, sources: Source[], day: string, label: string, opts: { cache?: boolean; log?: boolean; maxStores?: number } = {}) {
  const started = new Date().toISOString();
  const total: RunStats = { files: 0, prices: 0, skipped: 0, errors: [] };
  for (const src of sources) {
    try {
      const s = await ingestSource(db, src, day, opts);
      total.files += s.files; total.prices += s.prices; total.skipped += s.skipped; total.errors.push(...s.errors);
    } catch (e) {
      total.errors.push(`${src.id}: ${(e as Error).message}`);
      if (opts.log !== false) console.warn(`  ${src.label}: failed (${(e as Error).message})`);
    }
  }
  snapshotHistory(db, day);
  db.prepare('INSERT INTO runs (started, finished, source, files, prices, skipped, errors) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .run(started, new Date().toISOString(), label, total.files, total.prices, total.skipped, JSON.stringify(total.errors.slice(0, 50)));
  return total;
}

const arg = (k: string) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=').slice(1).join('=');

if (process.argv[1]?.replace(/\\/g, '/').endsWith('pipeline/ingest.ts')) {
  const day = arg('date') ?? new Date().toISOString().slice(0, 10);
  const kind = arg('source') ?? 'live';
  const sources = kind === 'folder'
    ? [folder(arg('dir') ?? CONFIG.rawDir)]
    : CONFIG.liveChains.filter((id) => LIVE_SOURCES[id]).map((id) => LIVE_SOURCES[id]());
  const db = openDb(CONFIG.dbPath);
  console.log(`Sali ingest ${day}: ${sources.map((s) => s.label).join(', ')}`);
  const t = await ingest(db, sources, day, kind, { cache: kind === 'live' });
  console.log(`done: ${t.files} files, ${t.prices.toLocaleString()} prices, ${t.errors.length} errors`);
  db.close();
  if (!t.prices) process.exit(1);
}
