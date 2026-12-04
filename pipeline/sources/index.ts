// Where the files come from. Each chain publishes on one of a few portals; an adapter knows how to list and download them.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { CONFIG } from '../config.ts';
import { shufersal } from './shufersal.ts';
import { cerberus } from './cerberus.ts';

export interface RemoteFile { name: string; kind: 'stores' | 'prices'; storeId: string; fetch: () => Promise<Buffer> }
export interface Source { id: string; label: string; list: () => Promise<RemoteFile[]> }

export const LIVE_SOURCES: Record<string, () => Source> = {
  shufersal: () => shufersal(),
  // chains on the Cerberus portal (url.publishedprices.co.il) log in with a public user name and no password
  ramilevy: () => cerberus('ramilevy', 'רמי לוי', 'RamiLevi'),
  osherad: () => cerberus('osherad', 'אושר עד', 'osherad'),
  yohananof: () => cerberus('yohananof', 'יוחננוף', 'yohananof'),
  tivtaam: () => cerberus('tivtaam', 'טיב טעם', 'TivTaam'),
  doralon: () => cerberus('doralon', 'דור אלון', 'doralon'),
  keshet: () => cerberus('keshet', 'קשת טעמים', 'Keshet'),
};

export const kindOf = (name: string): RemoteFile['kind'] | null =>
  /^stores/i.test(name) ? 'stores' : /^pricefull/i.test(name) ? 'prices' : null;

/** PriceFull7290027600007-001-202612030200.gz → "1" */
export const storeOf = (name: string) => (name.match(/^\D+\d{13}-(?:\d{3}-)?0*(\d+)-\d{8,14}/) ?? [])[1] ?? '';

const chainOf = (name: string) => (name.match(/\d{13}/) ?? [''])[0];

/** keeps the newest file per chain, store and kind, and at most maxStores price files per chain */
export function newest(files: RemoteFile[], maxStores = CONFIG.maxStores): RemoteFile[] {
  const best = new Map<string, RemoteFile>();
  for (const f of [...files].sort((a, b) => a.name.localeCompare(b.name))) best.set(`${f.kind}:${chainOf(f.name)}:${f.storeId}`, f);
  const all = [...best.values()];
  const byChain = new Map<string, RemoteFile[]>();
  for (const f of all.filter((f) => f.kind === 'prices')) byChain.set(chainOf(f.name), [...(byChain.get(chainOf(f.name)) ?? []), f]);
  const prices = [...byChain.values()].flatMap((list) => {
    const sorted = list.sort((a, b) => Number(a.storeId) - Number(b.storeId));
    return maxStores > 0 ? sorted.slice(0, maxStores) : sorted;
  });
  return [...all.filter((f) => f.kind === 'stores'), ...prices];
}

/** a folder of already downloaded files (the demo generator writes one per day) */
export function folder(dir: string): Source {
  return {
    id: 'folder', label: dir,
    list: async () => readdirSync(dir).filter((n) => statSync(join(dir, n)).isFile() && kindOf(n))
      .map((name) => ({ name, kind: kindOf(name)!, storeId: storeOf(name), fetch: async () => readFileSync(join(dir, name)) })),
  };
}

export async function http(url: string, init: RequestInit = {}, tries = 3): Promise<Response> {
  let last: unknown;
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, { ...init, signal: AbortSignal.timeout(CONFIG.timeoutMs), headers: { 'user-agent': 'Sali price comparison (github.com/NoyaAdivi/sali)', ...init.headers } });
      if (res.ok) return res;
      last = new Error(`${res.status} ${res.statusText} for ${url}`);
    } catch (e) { last = e; }
    await new Promise((r) => setTimeout(r, 1500 * (i + 1)));
  }
  throw last;
}
