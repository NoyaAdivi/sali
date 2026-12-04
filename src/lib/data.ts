// Loads the static JSON the daily job publishes. Shards are fetched once and kept in memory.
import type { PriceMap, Store } from './compare.ts';

export interface Chain { id: string; name: string; color: string }
export interface Meta {
  generatedAt: string; demo: boolean; days: string[]; chains: Chain[];
  counts: { chains: number; stores: number; products: number; prices: number };
  run: { finished: string; files: number; prices: number; errors: number } | null;
}
export interface Product { c: string; n: string; m: string; s: string; w: boolean; cat: string; lo: number; hi: number; nc: number }
export interface Drop { code: string; from: number; to: number }
export interface ShardEntry { s: Record<string, number>; h: Record<string, (number | null)[]> }

export const BASE = import.meta.env.BASE_URL;
const get = async <T,>(path: string): Promise<T> => {
  const res = await fetch(`${BASE}data/${path}`);
  if (!res.ok) throw new Error(`${path}: ${res.status}`);
  return res.json() as Promise<T>;
};

export const loadAll = () => Promise.all([get<Meta>('meta.json'), get<Store[]>('stores.json'), get<Product[]>('catalog.json'), get<Drop[]>('drops.json')]);

const shards = new Map<string, Promise<Record<string, ShardEntry>>>();
const shard = (k: string) => {
  if (!shards.has(k)) shards.set(k, get<Record<string, ShardEntry>>(`p/${k}.json`).catch(() => ({})));
  return shards.get(k)!;
};

/** prices and history for the given products, fetching only the shards they live in */
export async function entries(codes: string[]): Promise<Record<string, ShardEntry>> {
  const keys = [...new Set(codes.map((c) => c.slice(-2).padStart(2, '0')))];
  const loaded = await Promise.all(keys.map(shard));
  const out: Record<string, ShardEntry> = {};
  for (const sh of loaded) for (const c of codes) if (sh[c]) out[c] = sh[c];
  return out;
}

export const priceMap = (e: Record<string, ShardEntry>): PriceMap => Object.fromEntries(Object.entries(e).map(([c, v]) => [c, v.s]));

export const nis = (n: number, lang: 'he' | 'en' = 'he') =>
  new Intl.NumberFormat(lang === 'he' ? 'he-IL' : 'en-IL', { style: 'currency', currency: 'ILS', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);

export const CATS: Record<string, { icon: string; he: string; en: string }> = {
  dairy: { icon: '🥛', he: 'חלב וביצים', en: 'Dairy & eggs' },
  bakery: { icon: '🍞', he: 'לחם ומאפים', en: 'Bakery' },
  produce: { icon: '🥬', he: 'פירות וירקות', en: 'Fruit & veg' },
  meat: { icon: '🍗', he: 'בשר ודגים', en: 'Meat & fish' },
  pantry: { icon: '🍝', he: 'מזווה', en: 'Pantry' },
  drinks: { icon: '🥤', he: 'משקאות', en: 'Drinks' },
  snacks: { icon: '🍫', he: 'חטיפים ומתוקים', en: 'Snacks' },
  frozen: { icon: '🧊', he: 'קפואים', en: 'Frozen' },
  baby: { icon: '🍼', he: 'תינוקות', en: 'Baby' },
  home: { icon: '🧴', he: 'ניקיון וטיפוח', en: 'Home & care' },
  other: { icon: '🛒', he: 'עוד', en: 'More' },
};
