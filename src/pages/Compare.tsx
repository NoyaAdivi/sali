import { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../lib/state.tsx';
import { entries, priceMap, type ShardEntry } from '../lib/data.ts';
import { bestSplit, nearby, rankStores, savings, type StoreResult } from '../lib/compare.ts';
import { confetti } from '../lib/motion.ts';
import { ChainDot, Empty, Price } from '../components/ui.tsx';

const RADII = [3, 5, 10, 25, 50, 0];

export function LocationBar() {
  const { data, t, place, setPlace, radius, setRadius, toast } = useApp();
  const [busy, setBusy] = useState(false);
  const cities = useMemo(() => {
    const m = new Map<string, [number, number]>();
    for (const s of data?.stores ?? []) if (s.city && s.lat != null && s.lng != null && !m.has(s.city)) m.set(s.city, [s.lat, s.lng]);
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0], 'he'));
  }, [data]);
  const gps = () => {
    if (!('geolocation' in navigator)) { toast(t('הדפדפן לא תומך במיקום, אפשר לבחור עיר', 'No location support, pick a city'), '📍'); return; }
    setBusy(true);
    navigator.geolocation.getCurrentPosition(
      (p) => { setPlace({ label: t('המיקום שלי', 'My location'), lat: p.coords.latitude, lng: p.coords.longitude, gps: true }); setBusy(false); },
      () => { toast(t('לא קיבלנו מיקום. אפשר לבחור עיר מהרשימה.', 'No location. Pick a city from the list.'), '📍'); setBusy(false); },
      { timeout: 10000, maximumAge: 600000 },
    );
  };
  return (
    <div className="locbar card">
      <button type="button" className="btn soft" onClick={gps} disabled={busy}>{busy ? '⏳' : '📍'} {t('המיקום שלי', 'Use my location')}</button>
      <label className="select">
        <span className="vh">{t('עיר', 'City')}</span>
        <select value={place && !place.gps ? place.label : ''} onChange={(e) => {
          const c = cities.find(([n]) => n === e.target.value);
          setPlace(c ? { label: c[0], lat: c[1][0], lng: c[1][1] } : null);
        }}>
          <option value="">{place?.gps ? `📍 ${t('המיקום שלי', 'My location')}` : `🇮🇱 ${t('כל הארץ', 'Whole country')}`}</option>
          {cities.map(([n]) => <option key={n} value={n}>{n}</option>)}
        </select>
      </label>
      {place && (
        <div className="chips" role="group" aria-label={t('רדיוס', 'Radius')}>
          {RADII.map((r) => (
            <button key={r} type="button" className={`chip ${radius === r ? 'on' : ''}`} aria-pressed={radius === r}
              onClick={() => (r ? setRadius(r) : setPlace(null))}>{r ? t(`${r} ק"מ`, `${r} km`) : t('כל הארץ', 'Anywhere')}</button>
          ))}
        </div>
      )}
    </div>
  );
}

function StoreLines({ r }: { r: StoreResult }) {
  const { data, t } = useApp();
  return (
    <ul className="breakdown">
      {r.lines.map((l) => <li key={l.code}><a href={`#/p/${l.code}`}>{data!.byCode.get(l.code)?.n}</a><span><Price n={l.price} />{l.sum !== l.price && <small> · <Price n={l.sum} /></small>}</span></li>)}
      {r.missing.map((c) => <li key={c} className="miss"><a href={`#/p/${c}`}>{data!.byCode.get(c)?.n}</a><span>{t('לא נמכר כאן', 'Not sold here')}</span></li>)}
    </ul>
  );
}

export default function Compare() {
  const { data, t, basket, place, radius } = useApp();
  const [e, setE] = useState<Record<string, ShardEntry> | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [all, setAll] = useState(false);
  const party = useRef('');

  useEffect(() => { setE(null); entries(basket.map((l) => l.code)).then(setE); }, [basket]);
  const chain = (id: string) => data?.meta.chains.find((c) => c.id === id);

  const res = useMemo(() => {
    if (!data || !e) return null;
    const prices = priceMap(e);
    const ranked = rankStores(basket, prices, nearby(data.stores, place, radius));
    return { ranked, save: savings(ranked), split: bestSplit(ranked, basket, prices) };
  }, [data, e, basket, place, radius]);

  useEffect(() => {
    const key = res?.save ? `${res.save.best.store.k}:${res.save.best.total}` : '';
    if (key && key !== party.current && res!.save!.save > 0) { party.current = key; setTimeout(() => confetti(innerWidth / 2, 220, 90), 250); }
  }, [res]);

  if (!data) return null;
  if (!basket.length) return (
    <Empty icon="⚖️" title={t('אין עדיין מה להשוות', 'Nothing to compare yet')} text={t('בונים רשימת קניות, ואז רואים כאן איזה סופר הכי זול.', 'Build a shopping list, then see which store is cheapest here.')}>
      <a className="btn primary" href="#/basket">🧺 {t('לבנות רשימה', 'Build my list')}</a>
    </Empty>
  );

  const ranked = res?.ranked ?? [];
  const maxTotal = Math.max(...ranked.map((r) => r.total), 1), minTotal = Math.min(...ranked.map((r) => r.total), maxTotal);
  const barW = (n: number) => 30 + (70 * (n - minTotal)) / (maxTotal - minTotal || 1);
  const dist = (k: number | null) => (k == null ? '' : k < 0.5 ? ` · ${t('באותה עיר', 'same city')}` : ` · ${k.toFixed(1)} ${t('ק"מ', 'km')}`);
  const best = res?.save?.best;
  const where = place ? t(`ברדיוס ${radius} ק"מ מ${place.label}`, `within ${radius} km of ${place.label}`) : t('בכל הארץ', 'across the country');
  return (
    <div className="compare">
      <h1 className="page-title">⚖️ {t('איפה הסל הכי זול?', 'Where is the basket cheapest?')}</h1>
      <LocationBar />
      {!res ? <div className="loading card" aria-busy="true">{t('מחשבים מחירים…', 'Pricing your basket…')}</div>
        : !ranked.length ? (
          <Empty icon="📍" title={t('אין סניפים באזור הזה', 'No stores in this area')} text={t('אפשר להגדיל את הרדיוס או לבחור עיר אחרת.', 'Try a bigger radius or another city.')} />
        ) : (
          <>
            <section className="winner card reveal" aria-live="polite">
              <span className="crown" aria-hidden="true">🏆</span>
              <div>
                <p className="muted">{t('הכי זול', 'Cheapest')} {where}</p>
                <h2><ChainDot chain={chain(best!.store.c)} /> {best!.store.n}</h2>
                <p className="muted">{chain(best!.store.c)?.name} · {best!.store.a ? `${best!.store.a}, ` : ''}{best!.store.city}{dist(best!.km)}</p>
              </div>
              <div className="winner-sum">
                <Price n={best!.total} className="huge" />
                {res.save!.save > 0 && <span className="save">💸 {t('חוסכים', 'Save')} <Price n={res.save!.save} /> ({res.save!.pct}%)</span>}
                {!!best!.missing.length && <span className="warn-pill">{t(`חסרים ${best!.missing.length} מוצרים`, `${best!.missing.length} items missing`)}</span>}
              </div>
              <button type="button" className="btn ghost" aria-expanded={open === best!.store.k} onClick={() => setOpen(open === best!.store.k ? null : best!.store.k)}>
                {open === best!.store.k ? t('הסתרת הפירוט', 'Hide details') : t('מה בסל?', "What's in it?")}
              </button>
              {open === best!.store.k && <StoreLines r={best!} />}
            </section>

            {res.split && (
              <section className="split card reveal">
                <h2>✂️ {t('ואם מפצלים בין שני סופרים?', 'And if you split between two stores?')}</h2>
                <p>{t('עוד', 'Another')} <b><Price n={res.split.save} /></b> {t('בחיסכון:', 'saved:')} <Price n={res.split.total} /> {t('בסך הכל', 'in total')}</p>
                <div className="split-cols">
                  {[res.split.a, res.split.b].map((s) => (
                    <div key={s.k}>
                      <h3><ChainDot chain={chain(s.c)} /> {s.n}</h3>
                      <ul>{basket.filter((l) => res.split!.pick[l.code] === s.k).map((l) => <li key={l.code}>{data.byCode.get(l.code)?.n} <Price n={e![l.code].s[s.k]} /></li>)}</ul>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <section>
              <h2 className="section-title">📋 {t(`כל הסניפים (${ranked.length})`, `All stores (${ranked.length})`)}</h2>
              <ol className="ranking">
                {(all ? ranked : ranked.slice(0, 12)).map((r, i) => (
                  <li key={r.store.k} className="card reveal">
                    <button type="button" className="rank-row" aria-expanded={open === r.store.k} onClick={() => setOpen(open === r.store.k ? null : r.store.k)}>
                      <span className="rank-n">{i + 1}</span>
                      <span className="rank-name"><b><ChainDot chain={chain(r.store.c)} /> {r.store.n}</b><small>{r.store.city}{dist(r.km)}{!!r.missing.length && ` · ${t(`חסרים ${r.missing.length}`, `${r.missing.length} missing`)}`}</small></span>
                      <span className="bar" aria-hidden="true"><i style={{ width: `${barW(r.total)}%`, background: chain(r.store.c)?.color }} /></span>
                      <Price n={r.total} />
                    </button>
                    {open === r.store.k && <StoreLines r={r} />}
                  </li>
                ))}
              </ol>
              {ranked.length > 12 && <button type="button" className="btn soft wide" onClick={() => setAll(!all)}>{all ? t('פחות סניפים', 'Fewer stores') : t(`להציג את כל ${ranked.length} הסניפים`, `Show all ${ranked.length} stores`)}</button>}
            </section>
          </>
        )}
    </div>
  );
}
