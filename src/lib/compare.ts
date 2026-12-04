// The heart of Sali: price a basket in every store nearby, rank the stores and find the best two-store split.
// Pure functions with no React or browser APIs, so they are unit tested on their own.

export interface Store { k: string; c: string; n: string; a: string; city: string; lat: number | null; lng: number | null }
export interface Line { code: string; qty: number }
/** product code → store key → price */
export type PriceMap = Record<string, Record<string, number>>;
export interface Origin { lat: number; lng: number }

export interface StoreResult {
  store: Store;
  total: number;
  missing: string[];
  lines: { code: string; price: number; sum: number }[];
  km: number | null;
}

export interface Split { a: Store; b: Store; total: number; save: number; pick: Record<string, string> }

const R = 6371;
const rad = (d: number) => (d * Math.PI) / 180;
export function km(a: Origin, b: Origin): number {
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export const round2 = (n: number) => Math.round(n * 100) / 100;

/** stores within the radius (all stores when there is no origin), nearest first */
export function nearby(stores: Store[], origin: Origin | null, radiusKm: number): { store: Store; km: number | null }[] {
  if (!origin) return stores.map((store) => ({ store, km: null }));
  return stores
    .map((store) => ({ store, km: store.lat == null || store.lng == null ? null : km(origin, { lat: store.lat, lng: store.lng }) }))
    .filter((s) => s.km != null && s.km <= radiusKm)
    .sort((a, b) => a.km! - b.km!);
}

/** prices the basket in every given store; complete baskets first, then cheapest */
export function rankStores(lines: Line[], prices: PriceMap, stores: { store: Store; km: number | null }[]): StoreResult[] {
  const out = stores.map(({ store, km }) => {
    const res: StoreResult = { store, total: 0, missing: [], lines: [], km };
    for (const l of lines) {
      const p = prices[l.code]?.[store.k];
      if (p == null) res.missing.push(l.code);
      else { const sum = round2(p * l.qty); res.lines.push({ code: l.code, price: p, sum }); res.total = round2(res.total + sum); }
    }
    return res;
  });
  return out
    .filter((r) => r.lines.length > 0)
    .sort((a, b) => a.missing.length - b.missing.length || a.total - b.total || (a.km ?? 0) - (b.km ?? 0));
}

/** how much the cheapest complete basket saves against the most expensive one with the same items */
export function savings(results: StoreResult[]): { best: StoreResult; worst: StoreResult; save: number; pct: number } | null {
  if (!results.length) return null;
  const best = results[0];
  const same = results.filter((r) => r.missing.length === best.missing.length);
  const worst = same[same.length - 1];
  const save = round2(worst.total - best.total);
  return { best, worst, save, pct: worst.total ? Math.round((save / worst.total) * 100) : 0 };
}

/**
 * Best pair of stores when each item is bought where it is cheaper.
 * Looks at the `top` best single stores (pairs grow as n²), and only answers when the pair covers
 * at least as many items as the best single store and saves more than `minSave` shekels.
 */
export function bestSplit(results: StoreResult[], lines: Line[], prices: PriceMap, top = 14, minSave = 3): Split | null {
  const pool = results.slice(0, top);
  if (pool.length < 2) return null;
  const single = pool[0];
  let best: Split | null = null;
  for (let i = 0; i < pool.length; i++) {
    for (let j = i + 1; j < pool.length; j++) {
      const A = pool[i].store, B = pool[j].store;
      let total = 0, covered = 0;
      const pick: Record<string, string> = {};
      for (const l of lines) {
        const pa = prices[l.code]?.[A.k], pb = prices[l.code]?.[B.k];
        if (pa == null && pb == null) continue;
        const useA = pb == null || (pa != null && pa <= pb);
        pick[l.code] = useA ? A.k : B.k;
        total += (useA ? pa! : pb!) * l.qty;
        covered++;
      }
      total = round2(total);
      if (covered < lines.length - single.missing.length) continue;
      if (!best || total < best.total) best = { a: A, b: B, total, save: 0, pick };
    }
  }
  if (!best) return null;
  best.save = round2(single.total - best.total);
  return best.save > minSave ? best : null;
}

/** the lowest current price of a product, optionally only in the given stores */
export function lowest(byStore: Record<string, number> | undefined, keys?: Set<string>): { price: number; store: string } | null {
  let out: { price: number; store: string } | null = null;
  for (const [k, p] of Object.entries(byStore ?? {})) if ((!keys || keys.has(k)) && (!out || p < out.price)) out = { price: p, store: k };
  return out;
}
