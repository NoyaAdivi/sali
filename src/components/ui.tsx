import { useMemo, useState, type ReactNode, type PointerEvent as RPE } from 'react';
import { useApp } from '../lib/state.tsx';
import { CATS, nis, type Chain, type Product, type ShardEntry } from '../lib/data.ts';

export function Price({ n, className }: { n: number; className?: string }) {
  const { lang } = useApp();
  return <span className={`price ${className ?? ''}`}>{nis(n, lang)}</span>;
}

export function Stepper({ p }: { p: Product }) {
  const { qtyOf, setQty, t } = useApp();
  const q = qtyOf(p.c), step = p.w ? 0.5 : 1;
  return (
    <div className="stepper" role="group" aria-label={t(`כמות של ${p.n}`, `Quantity of ${p.n}`)}>
      <button type="button" onClick={() => setQty(p.c, q - step)} aria-label={q <= step ? t('הסרה מהרשימה', 'Remove from list') : t('פחות', 'Less')}>{q <= step ? '🗑' : '−'}</button>
      <span aria-live="polite">{q}{p.w ? t(' ק"ג', ' kg') : ''}</span>
      <button type="button" onClick={() => setQty(p.c, q + step)} aria-label={t('עוד', 'More')}>+</button>
    </div>
  );
}

export function AddButton({ p }: { p: Product }) {
  const { qtyOf, add, toast, t } = useApp();
  if (qtyOf(p.c)) return <Stepper p={p} />;
  return (
    <button type="button" className="btn add" onClick={() => { add(p.c); toast(t(`${p.n} נוסף לרשימה`, `${p.n} added to your list`), '🧺'); }}
      aria-label={t(`הוספת ${p.n} לרשימה`, `Add ${p.n} to the list`)}>
      + <span>{t('לרשימה', 'Add')}</span>
    </button>
  );
}

export function WatchButton({ code, price, big }: { code: string; price: number; big?: boolean }) {
  const { watching, toggleWatch, toast, t } = useApp();
  const on = !!watching(code);
  return (
    <button type="button" className={`watch ${on ? 'on' : ''} ${big ? 'btn soft' : ''}`} aria-pressed={on}
      onClick={() => { toggleWatch(code, price); toast(on ? t('הפסקנו לעקוב', 'Stopped watching') : t('נודיע לך כשהמחיר ירד', "We'll tell you when the price drops"), on ? '🔕' : '🔔'); }}
      aria-label={on ? t('הפסקת מעקב מחיר', 'Stop watching the price') : t('התראה כשהמחיר יורד', 'Alert me when the price drops')}>
      <span aria-hidden="true">{on ? '🔔' : '🔕'}</span>{big && <span>{on ? t('במעקב מחיר', 'Watching') : t('התראה על ירידת מחיר', 'Price-drop alert')}</span>}
    </button>
  );
}

export function ProductRow({ p, note }: { p: Product; note?: ReactNode }) {
  const { t } = useApp();
  return (
    <li className="prow">
      <span className="pcat" aria-hidden="true">{CATS[p.cat]?.icon ?? '🛒'}</span>
      <a className="pname" href={`#/p/${p.c}`}>
        <b>{p.n}</b>
        <small>{note ?? <>{t('מ-', 'from ')}<Price n={p.lo} />{p.s && ` · ${p.s}`}</>}</small>
      </a>
      <AddButton p={p} />
    </li>
  );
}

export function Empty({ icon, title, text, children }: { icon: string; title: string; text: string; children?: ReactNode }) {
  return (
    <div className="empty card reveal">
      <div className="empty-icon" aria-hidden="true">{icon}</div>
      <h2>{title}</h2>
      <p>{text}</p>
      {children && <div className="row center">{children}</div>}
    </div>
  );
}

export const ChainDot = ({ chain }: { chain?: Chain }) => <i className="dot" style={{ background: chain?.color ?? '#ccc' }} aria-hidden="true" />;

/** price history per chain: one soft line each, a hover readout and a legend that toggles lines */
export function HistoryChart({ entry, days, chains }: { entry: ShardEntry; days: string[]; chains: Chain[] }) {
  const { t, lang } = useApp();
  const [hide, setHide] = useState<Set<string>>(new Set());
  const [hover, setHover] = useState<number | null>(null);
  const series = useMemo(() => chains.filter((c) => entry.h[c.id]?.some((v) => v != null)).map((c) => ({ c, v: entry.h[c.id] })), [entry, chains]);
  const shown = series.filter((s) => !hide.has(s.c.id));
  const vals = shown.flatMap((s) => s.v.filter((x): x is number => x != null));
  if (!series.length || days.length < 2) return <p className="muted">{t('עוד אין היסטוריית מחירים למוצר הזה.', 'No price history for this product yet.')}</p>;
  const W = 640, H = 220, P = 34;
  const lo = Math.min(...vals) * 0.97, hi = Math.max(...vals) * 1.03 || 1;
  const x = (i: number) => P + (i * (W - P * 2)) / (days.length - 1);
  const y = (v: number) => H - P - ((v - lo) / (hi - lo || 1)) * (H - P * 2);
  const path = (v: (number | null)[]) => v.reduce((d, val, i) => (val == null ? d : `${d}${d && v[i - 1] != null ? 'L' : 'M'}${x(i).toFixed(1)},${y(val).toFixed(1)}`), '');
  const fmt = (d: string) => new Date(d).toLocaleDateString(lang === 'he' ? 'he-IL' : 'en-GB', { day: 'numeric', month: 'numeric' });
  const move = (e: RPE<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    setHover(Math.max(0, Math.min(days.length - 1, Math.round(((px - P) / (W - P * 2)) * (days.length - 1)))));
  };
  return (
    <div className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t('גרף מחירים לאורך זמן לפי רשת', 'Price over time by chain')} onPointerMove={move} onPointerLeave={() => setHover(null)} dir="ltr">
        {[0, 0.5, 1].map((k) => { const v = lo + (hi - lo) * k; return <g key={k}><line x1={P} x2={W - P} y1={y(v)} y2={y(v)} className="grid" /><text x={4} y={y(v) + 4} className="axis">{v.toFixed(1)}</text></g>; })}
        <text x={P} y={H - 8} className="axis">{fmt(days[0])}</text>
        <text x={W - P} y={H - 8} className="axis" textAnchor="end">{fmt(days[days.length - 1])}</text>
        {shown.map((s) => <path key={s.c.id} d={path(s.v)} stroke={s.c.color} className="line" />)}
        {hover != null && <line x1={x(hover)} x2={x(hover)} y1={P / 2} y2={H - P} className="cursor" />}
        {hover != null && shown.map((s) => s.v[hover] != null && <circle key={s.c.id} cx={x(hover)} cy={y(s.v[hover]!)} r={5} fill={s.c.color} stroke="var(--surface)" strokeWidth={2} />)}
      </svg>
      {hover != null && (
        <div className="chart-tip">
          <b>{fmt(days[hover])}</b>
          {shown.filter((s) => s.v[hover] != null).sort((a, b) => a.v[hover]! - b.v[hover]!).map((s) => <span key={s.c.id}><ChainDot chain={s.c} /> {s.c.name} <Price n={s.v[hover]!} /></span>)}
        </div>
      )}
      <div className="legend">
        {series.map((s) => (
          <button key={s.c.id} type="button" className={`chip ${hide.has(s.c.id) ? 'off' : ''}`} aria-pressed={!hide.has(s.c.id)}
            onClick={() => setHide((h) => { const n = new Set(h); if (n.has(s.c.id)) n.delete(s.c.id); else n.add(s.c.id); return n; })}>
            <ChainDot chain={s.c} /> {s.c.name}
          </button>
        ))}
      </div>
    </div>
  );
}
