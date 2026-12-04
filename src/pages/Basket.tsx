import { useEffect, useMemo, useState } from 'react';
import { useApp } from '../lib/state.tsx';
import { CATS } from '../lib/data.ts';
import { round2 } from '../lib/compare.ts';
import { Empty, Price, ProductRow, Stepper } from '../components/ui.tsx';

export default function Basket({ query }: { query: URLSearchParams }) {
  const { data, t, basket, setBasket, toast } = useApp();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState(query.get('cat') ?? '');
  const [sure, setSure] = useState(false);

  // a shared link (#/basket?items=code:qty,code:qty) replaces the list once
  useEffect(() => {
    const items = query.get('items');
    if (!items || !data) return;
    const lines = items.split(',').map((s) => s.split(':')).filter(([c]) => data.byCode.has(c)).map(([c, n]) => ({ code: c, qty: Number(n) || 1 }));
    if (lines.length) { setBasket(lines); toast(t(`נטענה רשימה משותפת עם ${lines.length} מוצרים`, `Loaded a shared list with ${lines.length} products`), '🔗'); }
    history.replaceState(null, '', '#/basket');
  }, [query, data]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => setCat(query.get('cat') ?? ''), [query]);

  const results = useMemo(() => {
    if (!data) return [];
    const words = q.trim().split(/\s+/).filter(Boolean);
    return data.catalog.filter((p) => (!cat || p.cat === cat) && words.every((w) => p.n.includes(w) || p.c.includes(w) || p.m.includes(w))).slice(0, 60);
  }, [data, q, cat]);

  if (!data) return null;
  const lines = basket.map((l) => ({ ...l, p: data.byCode.get(l.code) })).filter((l) => l.p);
  const estimate = round2(lines.reduce((s, l) => s + l.p!.lo * l.qty, 0));
  const share = async () => {
    const url = `${location.origin}${location.pathname}#/basket?items=${basket.map((l) => `${l.code}:${l.qty}`).join(',')}`;
    try {
      if (navigator.share) await navigator.share({ title: 'Sali', text: t('רשימת הקניות שלי', 'My shopping list'), url });
      else { await navigator.clipboard.writeText(url); toast(t('הקישור הועתק, אפשר לשלוח אותו', 'Link copied, send it to anyone'), '🔗'); }
    } catch { /* the user closed the share sheet */ }
  };
  const clear = () => { if (!sure) { setSure(true); setTimeout(() => setSure(false), 3000); return; } setBasket([]); setSure(false); toast(t('הרשימה נוקתה', 'List cleared'), '🧹'); };

  return (
    <div className="basket-page">
      <section className="search card">
        <h1>🔎 {t('מה קונים?', 'What are you buying?')}</h1>
        <label className="search-box">
          <span className="vh">{t('חיפוש מוצר', 'Search a product')}</span>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('חלב, לחם, ברקוד…', 'Milk, bread, barcode…')} autoFocus />
        </label>
        <div className="chips" role="group" aria-label={t('מחלקות', 'Aisles')}>
          <button type="button" className={`chip ${!cat ? 'on' : ''}`} aria-pressed={!cat} onClick={() => setCat('')}>✨ {t('הכל', 'All')}</button>
          {Object.entries(CATS).filter(([k]) => data.catalog.some((p) => p.cat === k)).map(([k, c]) => (
            <button key={k} type="button" className={`chip ${cat === k ? 'on' : ''}`} aria-pressed={cat === k} onClick={() => setCat(cat === k ? '' : k)}>{c.icon} {t(c.he, c.en)}</button>
          ))}
        </div>
        {results.length ? <ul className="plist">{results.map((p) => <ProductRow key={p.c} p={p} />)}</ul>
          : <p className="muted center">{t('לא מצאנו מוצר כזה. נסי מילה אחרת או ברקוד.', 'Nothing found. Try another word or a barcode.')}</p>}
      </section>

      <aside className="mylist card" aria-label={t('הרשימה שלי', 'My list')}>
        <h2>🧺 {t('הרשימה שלי', 'My list')} <small className="muted">({lines.length})</small></h2>
        {!lines.length ? (
          <Empty icon="🧺" title={t('הרשימה ריקה', 'Your list is empty')} text={t('מוסיפים מוצרים מהחיפוש, והם נשמרים במכשיר שלך.', 'Add products from the search. They are saved on your device.')} />
        ) : (
          <>
            <ul className="lines">
              {lines.map((l) => (
                <li key={l.code}>
                  <a href={`#/p/${l.code}`}>{l.p!.n}</a>
                  <Stepper p={l.p!} />
                </li>
              ))}
            </ul>
            <p className="estimate">{t('הערכה: החל מ-', 'Estimate: from ')}<Price n={estimate} /></p>
            <a className="btn primary big wide" href="#/compare">⚖️ {t('איפה הכי זול?', 'Where is it cheapest?')}</a>
            <div className="row">
              <button type="button" className="btn soft" onClick={share}>🔗 {t('שיתוף הרשימה', 'Share list')}</button>
              <button type="button" className={`btn ghost ${sure ? 'danger' : ''}`} onClick={clear}>{sure ? t('בטוח? ללחוץ שוב', 'Sure? Click again') : `🧹 ${t('ניקוי', 'Clear')}`}</button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
