import { useEffect, useState } from 'react';
import { useApp } from '../lib/state.tsx';
import { CATS, entries, type ShardEntry } from '../lib/data.ts';
import { lowest } from '../lib/compare.ts';
import { AddButton, ChainDot, Empty, HistoryChart, Price, WatchButton } from '../components/ui.tsx';
import { LocationBar } from './Compare.tsx';

export default function Product({ code }: { code: string }) {
  const { data, t, area, place, watching, updateWatch } = useApp();
  const [e, setE] = useState<ShardEntry | null | undefined>(undefined);
  useEffect(() => { setE(undefined); entries([code]).then((x) => setE(x[code] ?? null)); }, [code]);
  if (!data) return null;
  const p = data.byCode.get(code);
  if (!p || e === null) return (
    <Empty icon="🔍" title={t('המוצר לא נמצא', 'Product not found')} text={t('אולי הוא כבר לא נמכר באף רשת.', 'Maybe no chain sells it anymore.')}>
      <a className="btn primary" href="#/basket">🔎 {t('לחיפוש מוצרים', 'Search products')}</a>
    </Empty>
  );
  const w = watching(code);
  const stores = new Map(data.stores.map((s) => [s.k, s]));
  const low = e ? lowest(e.s, area ?? undefined) : null;
  const perChain = data.meta.chains.map((c) => ({ c, low: e ? lowest(Object.fromEntries(Object.entries(e.s).filter(([k]) => k.startsWith(`${c.id}:`) && (!area || area.has(k))))) : null }))
    .filter((x) => x.low).sort((a, b) => a.low!.price - b.low!.price);
  const max = Math.max(...perChain.map((x) => x.low!.price), 1);
  const list = e ? Object.entries(e.s).filter(([k]) => !area || area.has(k)).sort((a, b) => a[1] - b[1]).slice(0, 10) : [];

  return (
    <div className="product">
      <a href="#/basket" className="back">{t('→ לכל המוצרים', '← All products')}</a>
      <section className="product-head card reveal">
        <span className="big-icon" aria-hidden="true">{CATS[p.cat]?.icon ?? '🛒'}</span>
        <div>
          <h1>{p.n}</h1>
          <p className="muted">{[p.s, p.m, t(CATS[p.cat]?.he ?? '', CATS[p.cat]?.en ?? ''), `${t('ברקוד', 'Barcode')} ${p.c}`].filter(Boolean).join(' · ')}</p>
        </div>
        <div className="product-best">
          {e === undefined ? <span className="muted">…</span> : low ? (
            <>
              <small>{t('הכי זול', 'Cheapest')} {place ? t(`ליד ${place.label}`, `near ${place.label}`) : t('בארץ', 'in Israel')}</small>
              <Price n={low.price} className="huge" />
              <small>{stores.get(low.store)?.n}</small>
            </>
          ) : <small>{t('לא נמכר באזור שבחרת', 'Not sold in your area')}</small>}
        </div>
        <div className="row">
          <AddButton p={p} />
          <WatchButton code={code} price={low?.price ?? p.lo} big />
        </div>
        {w && (
          <label className="target">
            {t('התראה גם כשהמחיר יורד מתחת ל-', 'Also alert me below')}
            <input type="number" min="0" step="0.1" inputMode="decimal" value={w.target ?? ''} placeholder={String(Math.floor(w.base))}
              onChange={(ev) => updateWatch(code, { target: ev.target.value ? Number(ev.target.value) : null })} />
            ₪
          </label>
        )}
      </section>

      <LocationBar />

      {e && (
        <div className="product-grid">
          <section className="card reveal">
            <h2>🏬 {t('המחיר הכי נמוך בכל רשת', 'Lowest price per chain')}</h2>
            <ul className="chain-bars">
              {perChain.map(({ c, low: l }) => (
                <li key={c.id}><span><ChainDot chain={c} /> {c.name}</span><span className="bar"><i style={{ width: `${(l!.price / max) * 100}%`, background: c.color }} /></span><Price n={l!.price} /></li>
              ))}
            </ul>
          </section>
          <section className="card reveal">
            <h2>📈 {t('המחיר לאורך זמן', 'Price over time')}</h2>
            <HistoryChart entry={e} days={data.meta.days} chains={data.meta.chains} />
          </section>
          <section className="card reveal wide">
            <h2>📍 {t('הסניפים הכי זולים', 'Cheapest stores')}</h2>
            <ol className="store-list">
              {list.map(([k, price]) => {
                const s = stores.get(k);
                return <li key={k}><span><ChainDot chain={data.meta.chains.find((c) => c.id === s?.c)} /> {s?.n ?? k}<small> · {s?.city}</small></span><Price n={price} /></li>;
              })}
            </ol>
          </section>
        </div>
      )}
    </div>
  );
}
