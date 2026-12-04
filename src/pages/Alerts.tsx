import { useEffect, useState } from 'react';
import { useApp } from '../lib/state.tsx';
import { entries, type ShardEntry } from '../lib/data.ts';
import { lowest } from '../lib/compare.ts';
import { Empty, Price } from '../components/ui.tsx';

export default function Alerts() {
  const { data, t, watch, alerts, updateWatch, toggleWatch, area, toast } = useApp();
  const [e, setE] = useState<Record<string, ShardEntry>>({});
  const [perm, setPerm] = useState(() => ('Notification' in window ? Notification.permission : 'unsupported'));
  useEffect(() => { entries(watch.map((w) => w.code)).then(setE); }, [watch]);
  if (!data) return null;

  const ask = async () => {
    const r = await Notification.requestPermission();
    setPerm(r);
    if (r === 'granted') { new Notification('Sali', { body: t('מעולה! נודיע לך כשמשהו יורד במחיר.', "Great! We'll let you know when something drops."), icon: `${import.meta.env.BASE_URL}logo.svg` }); }
    else toast(t('ההתראות חסומות. אפשר לשנות את זה בהגדרות הדפדפן.', 'Notifications are blocked. You can change it in the browser settings.'), '🔕');
  };
  const name = (c: string) => data.byCode.get(c)?.n ?? c;

  return (
    <div className="alerts-page">
      <h1 className="page-title">🔔 {t('התראות מחיר', 'Price alerts')}</h1>
      <section className="notify card reveal">
        <div>
          <h2>{t('התראות בדפדפן', 'Browser notifications')}</h2>
          <p className="muted">{t('כשמוצר שאת עוקבת אחריו יורד במחיר, תופיע הודעה בפעם הבאה שתפתחי את Sali, וגם התראה בדפדפן אם תאשרי.',
            'When a product you watch gets cheaper, you will see it the next time you open Sali, plus a browser notification if you allow it.')}</p>
        </div>
        {perm === 'granted' ? <span className="ok-pill">✅ {t('התראות פעילות', 'Notifications on')}</span>
          : perm === 'unsupported' ? <span className="warn-pill">{t('הדפדפן הזה לא תומך בהתראות', 'This browser does not support notifications')}</span>
          : <button type="button" className="btn primary" onClick={ask}>🔔 {t('להפעיל התראות', 'Turn on notifications')}</button>}
      </section>

      {!watch.length ? (
        <Empty icon="🔕" title={t('עוד לא עוקבים אחרי מוצרים', 'Not watching anything yet')} text={t('לוחצים על הפעמון ליד מוצר, ונודיע כשהמחיר שלו יורד.', 'Tap the bell next to a product and we will tell you when its price drops.')}>
          <a className="btn primary" href="#/">📉 {t('למה שירד השבוע', "This week's drops")}</a>
          <a className="btn soft" href="#/basket">🔎 {t('לחיפוש מוצרים', 'Search products')}</a>
        </Empty>
      ) : (
        <ul className="watch-list">
          {watch.map((w) => {
            const low = lowest(e[w.code]?.s, area ?? undefined);
            const hit = alerts.find((a) => a.code === w.code);
            const diff = low ? low.price - w.base : 0;
            return (
              <li key={w.code} className={`card reveal ${hit ? 'hit' : ''}`}>
                <a href={`#/p/${w.code}`} className="wname"><b>{hit && '🎉 '}{name(w.code)}</b><small>{t('במעקב מאז', 'Watching since')} {w.added}</small></a>
                <span className="wprices">
                  <small>{t('כשהתחלת', 'When you started')} <Price n={w.base} /></small>
                  {low ? <b className={diff < 0 ? 'down' : diff > 0 ? 'up' : ''}>{t('עכשיו', 'Now')} <Price n={low.price} /> {diff ? `${diff < 0 ? '▼' : '▲'} ${Math.abs(Math.round((diff / w.base) * 100))}%` : ''}</b> : <small>…</small>}
                </span>
                <label className="target">
                  {t('יעד:', 'Target:')}
                  <input type="number" min="0" step="0.1" inputMode="decimal" value={w.target ?? ''} placeholder="₪" aria-label={t('מחיר יעד', 'Target price')}
                    onChange={(ev) => updateWatch(w.code, { target: ev.target.value ? Number(ev.target.value) : null })} />
                </label>
                <div className="row">
                  {hit && low && <button type="button" className="btn soft" onClick={() => { updateWatch(w.code, { base: low.price }); toast(t('עודכן. נתריע על הירידה הבאה.', 'Updated. We will alert you on the next drop.'), '👌'); }}>👌 {t('ראיתי', 'Got it')}</button>}
                  <button type="button" className="btn ghost" onClick={() => toggleWatch(w.code, w.base)} aria-label={t(`הפסקת מעקב אחרי ${name(w.code)}`, `Stop watching ${name(w.code)}`)}>🗑 {t('הסרה', 'Remove')}</button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
