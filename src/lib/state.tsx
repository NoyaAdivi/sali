// App state: data, language, basket, location, watch list and toasts. Personal choices stay in localStorage only.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { loadAll, entries, type Drop, type Meta, type Product } from './data.ts';
import { lowest, nearby, type Line, type Origin, type Store } from './compare.ts';

export type Lang = 'he' | 'en';
export interface Place { label: string; lat: number; lng: number; gps?: boolean }
export interface Watch { code: string; base: number; target: number | null; added: string; notified?: number }
export interface Alert { code: string; base: number; now: number; target: number | null; store: string }
interface Toast { id: number; text: string; icon: string }

const read = <T,>(k: string, d: T): T => { try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : d; } catch { return d; } };
const write = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } };
function useStored<T>(key: string, init: T) {
  const [v, set] = useState<T>(() => read(key, init));
  useEffect(() => write(key, v), [key, v]);
  return [v, set] as const;
}

export function useAppState() {
  const [data, setData] = useState<{ meta: Meta; stores: Store[]; catalog: Product[]; drops: Drop[]; byCode: Map<string, Product> } | null>(null);
  const [error, setError] = useState('');
  const [lang, setLangState] = useState<Lang>(() => read<{ lang?: Lang }>('sali-prefs', {}).lang ?? 'he');
  const [basket, setBasket] = useStored<Line[]>('sali-basket', []);
  const [place, setPlace] = useStored<Place | null>('sali-place', null);
  const [radius, setRadius] = useStored<number>('sali-radius', 10);
  const [watch, setWatch] = useStored<Watch[]>('sali-watch', []);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const tid = useRef(0);

  useEffect(() => {
    loadAll().then(([meta, stores, catalog, drops]) => setData({ meta, stores, catalog, drops, byCode: new Map(catalog.map((p) => [p.c, p])) }))
      .catch((e: Error) => setError(e.message));
  }, []);

  const t = useCallback((he: string, en: string) => (lang === 'he' ? he : en), [lang]);
  const setLang = (l: Lang) => {
    setLangState(l);
    const p = read<Record<string, unknown>>('sali-prefs', {}); p.lang = l; write('sali-prefs', p);
    document.documentElement.lang = l; document.documentElement.dir = l === 'he' ? 'rtl' : 'ltr';
  };

  const toast = useCallback((text: string, icon = '✨') => {
    const id = ++tid.current;
    setToasts((ts) => [...ts.slice(-3), { id, text, icon }]);
    setTimeout(() => setToasts((ts) => ts.filter((x) => x.id !== id)), 3800);
  }, []);

  const qtyOf = (code: string) => basket.find((l) => l.code === code)?.qty ?? 0;
  const setQty = (code: string, qty: number) => setBasket((b) => {
    const q = Math.max(0, Math.round(qty * 10) / 10);
    if (!q) return b.filter((l) => l.code !== code);
    return b.some((l) => l.code === code) ? b.map((l) => (l.code === code ? { ...l, qty: q } : l)) : [...b, { code, qty: q }];
  });
  const add = (code: string, step = 1) => setQty(code, qtyOf(code) + step);

  const watching = (code: string) => watch.find((w) => w.code === code);
  const toggleWatch = (code: string, base: number) => setWatch((ws) => ws.some((w) => w.code === code)
    ? ws.filter((w) => w.code !== code)
    : [...ws, { code, base, target: null, added: new Date().toISOString().slice(0, 10) }]);
  const updateWatch = (code: string, patch: Partial<Watch>) => setWatch((ws) => ws.map((w) => (w.code === code ? { ...w, ...patch } : w)));

  // keys of the stores around the chosen place; null means the whole country
  const area = useMemo(() => {
    if (!data || !place) return null;
    return new Set(nearby(data.stores, place as Origin, radius).map((s) => s.store.k));
  }, [data, place, radius]);

  // price-drop alerts: compare each watched product with the price it had when it was watched
  useEffect(() => {
    if (!data || !watch.length) { setAlerts([]); return; }
    let live = true;
    entries(watch.map((w) => w.code)).then((e) => {
      if (!live) return;
      const out: Alert[] = [];
      for (const w of watch) {
        const low = lowest(e[w.code]?.s, area ?? undefined);
        if (low && (low.price < w.base - 0.009 || (w.target != null && low.price <= w.target)))
          out.push({ code: w.code, base: w.base, now: low.price, target: w.target, store: low.store });
      }
      setAlerts(out);
      const fresh = out.filter((a) => watch.find((w) => w.code === a.code)?.notified !== a.now);
      if (!fresh.length) return;
      const name = (c: string) => data.byCode.get(c)?.n ?? c;
      const text = fresh.length === 1
        ? t(`${name(fresh[0].code)} ירד במחיר!`, `${name(fresh[0].code)} just got cheaper!`)
        : t(`${fresh.length} מוצרים שאת עוקבת אחריהם ירדו במחיר`, `${fresh.length} products you watch got cheaper`);
      toast(text, '🔔');
      if ('Notification' in window && Notification.permission === 'granted') {
        try { new Notification('Sali', { body: text, icon: `${import.meta.env.BASE_URL}logo.svg`, tag: 'sali-drop' }); } catch { /* some mobile browsers only allow it from a service worker */ }
      }
      setWatch((ws) => ws.map((w) => { const a = fresh.find((x) => x.code === w.code); return a ? { ...w, notified: a.now } : w; }));
    });
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, watch.map((w) => `${w.code}:${w.base}:${w.target}`).join(), area]);

  return { data, error, lang, setLang, t, basket, setBasket, qtyOf, setQty, add, place, setPlace, radius, setRadius, area,
    watch, watching, toggleWatch, updateWatch, setWatch, alerts, toasts, toast };
}

export type App = ReturnType<typeof useAppState>;
const Ctx = createContext<App | null>(null);
export const AppProvider = ({ children }: { children: ReactNode }) => <Ctx.Provider value={useAppState()}>{children}</Ctx.Provider>;
export const useApp = () => useContext(Ctx)!;
