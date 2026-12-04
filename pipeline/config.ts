// Every setting can be overridden with an environment variable, so the GitHub Action and a laptop share one code path.
import { resolve } from 'node:path';

const env = (k: string, d: string) => process.env[k] ?? d;

export const ROOT = resolve(import.meta.dirname, '..');
export const CONFIG = {
  dbPath: resolve(ROOT, env('SALI_DB', '.cache/sali.db')),
  rawDir: resolve(ROOT, env('SALI_RAW', '.cache/raw')),
  outDir: resolve(ROOT, env('SALI_OUT', 'public/data')),
  /** stores per chain to download on a live run (prices files are big; 0 means all) */
  maxStores: Number(env('SALI_MAX_STORES', '30')),
  /** a product is exported when at least this many chains sell it */
  minChains: Number(env('SALI_MIN_CHAINS', '2')),
  /** cap on exported products, the most widely sold first */
  maxProducts: Number(env('SALI_MAX_PRODUCTS', '4000')),
  /** days of price history kept in the export */
  historyDays: Number(env('SALI_HISTORY_DAYS', '30')),
  /** which live chains to fetch, comma separated ids from pipeline/sources/index.ts */
  liveChains: env('SALI_CHAINS', 'shufersal,ramilevy,osherad,yohananof,tivtaam').split(',').map((s) => s.trim()).filter(Boolean),
  timeoutMs: Number(env('SALI_TIMEOUT_MS', '60000')),
};

/** pastel colors handed to chains in the order they are first seen */
export const CHAIN_COLORS = ['#FF9E87', '#8B7BFF', '#3FB984', '#E9A92B', '#4C9EE3', '#F27BA6', '#7AC7C4', '#B68CF0'];
