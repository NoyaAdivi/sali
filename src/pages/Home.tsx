import { useApp } from '../lib/state.tsx';
import { CATS } from '../lib/data.ts';
import { useCountUp } from '../lib/motion.ts';
import { AddButton, Price, WatchButton } from '../components/ui.tsx';

function Stat({ n, label, icon }: { n: number; label: string; icon: string }) {
  const v = useCountUp(n);
  return <div className="stat card reveal"><span aria-hidden="true">{icon}</span><b>{Math.round(v).toLocaleString()}</b><small>{label}</small></div>;
}

function HeroArt() {
  // floating price tags around a basket; pure SVG, still when animations are off
  return (
    <svg className="hero-art" viewBox="0 0 360 300" aria-hidden="true" direction="ltr" style={{ direction: 'ltr' }}>
      <defs><linearGradient id="hb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFB4A2" /><stop offset="1" stopColor="#A99BFF" /></linearGradient></defs>
      <circle cx="180" cy="160" r="120" fill="url(#hb)" opacity=".22" className="pulse-soft" />
      <g className="bob">
        <path d="M120 140c0-34 26-58 60-58s60 24 60 58" fill="none" stroke="#A99BFF" strokeWidth="12" strokeLinecap="round" />
        <path d="M86 140h188a10 10 0 0 1 9.6 12.8l-24 86A20 20 0 0 1 240.4 253H119.6a20 20 0 0 1-19.2-14.2l-24-86A10 10 0 0 1 86 140Z" fill="#fff" stroke="#F3C9BE" strokeWidth="3" />
        <path d="M130 170v56M180 170v56M230 170v56" stroke="#F3C9BE" strokeWidth="8" strokeLinecap="round" />
        <circle cx="150" cy="128" r="18" fill="#FFD97A" /><rect x="176" y="98" width="26" height="44" rx="8" fill="#9EE6C3" /><circle cx="214" cy="126" r="16" fill="#FFB4A2" />
      </g>
      {[[40, 70, '#3FB984', '-₪3', 'd1'], [292, 60, '#8B7BFF', '₪9.9', 'd2'], [300, 210, '#F27BA6', '-15%', 'd3'], [30, 210, '#E9A92B', '₪4.5', 'd4']].map(([x, y, c, s, d]) => (
        <g key={String(s)} className={`tag ${d}`} transform={`translate(${x} ${y})`}>
          <path d="M0 -16h44a8 8 0 0 1 8 8v16a8 8 0 0 1-8 8H0l-12-16Z" fill={String(c)} />
          <circle cx="-2" cy="0" r="3" fill="#fff" />
          <text x="22" y="5" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="700" fontFamily="Rubik, sans-serif">{s}</text>
        </g>
      ))}
    </svg>
  );
}

export default function Home() {
  const { data, t, setBasket, toast } = useApp();
  if (!data) return null;
  const { meta, drops, byCode } = data;
  const sample = () => {
    const pick = data.catalog.filter((p) => ['dairy', 'bakery', 'produce', 'pantry'].includes(p.cat)).slice(0, 8);
    setBasket(pick.map((p) => ({ code: p.c, qty: 1 })));
    toast(t('הוספנו סל לדוגמה, אפשר לשנות אותו', 'We added a sample basket, change it as you like'), '🧺');
    location.hash = '#/compare';
  };
  const updated = new Date(meta.generatedAt).toLocaleDateString(t('he-IL', 'en-GB'), { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  return (
    <div className="home">
      <section className="hero">
        <div className="hero-text">
          <span className="pill">🛒 {t('לפי חוק שקיפות המחירים', 'Powered by the price transparency law')}</span>
          <h1>{t('הסל שלך,', 'Your basket,')} <em>{t('בסופר הכי זול', 'at the cheapest store')}</em> {t('שקרוב אלייך', 'near you')}</h1>
          <p className="lead">{t('בונים רשימת קניות פעם אחת, ו-Sali מחשב אותה בכל סניף באזור, מראה איפה היא הכי זולה ומתריע כשמוצר שאת קונה יורד במחיר.',
            'Build your list once. Sali prices it in every store around you, shows where it is cheapest and tells you when something you buy gets cheaper.')}</p>
          <div className="row">
            <a className="btn primary big" href="#/basket">🧺 {t('לבנות רשימה', 'Build my list')}</a>
            <button type="button" className="btn soft big" onClick={sample}>✨ {t('לנסות עם סל לדוגמה', 'Try a sample basket')}</button>
          </div>
          <p className="muted small">{t('עודכן', 'Updated')} {updated}</p>
        </div>
        <HeroArt />
      </section>

      {meta.demo && (
        <a className="demo-note reveal" href="#/about">
          <b>🧪 {t('מצב הדגמה', 'Demo mode')}</b> {t('הרשתות והמחירים כאן בדיוניים, באותו פורמט בדיוק כמו הקבצים האמיתיים. ההרצה היומית מחליפה אותם בנתונים אמיתיים.', 'The chains and prices here are fictional, in exactly the same format as the real files. The daily run replaces them with real data.')}
        </a>
      )}

      <section className="stats" aria-label={t('הנתונים', 'The data')}>
        <Stat n={meta.counts.chains} label={t('רשתות', 'chains')} icon="🏬" />
        <Stat n={meta.counts.stores} label={t('סניפים', 'stores')} icon="📍" />
        <Stat n={meta.counts.products} label={t('מוצרים להשוואה', 'products to compare')} icon="🥫" />
        <Stat n={meta.counts.prices} label={t('מחירים', 'prices')} icon="🏷️" />
      </section>

      {!!drops.length && (
        <section>
          <h2 className="section-title reveal">📉 {t('ירד במחיר השבוע', 'Cheaper this week')}</h2>
          <div className="drops">
            {drops.map((d) => {
              const p = byCode.get(d.code); if (!p) return null;
              return (
                <article key={d.code} className="drop card reveal tilt">
                  <span className="off">-{Math.round((1 - d.to / d.from) * 100)}%</span>
                  <a href={`#/p/${p.c}`} className="drop-name"><span aria-hidden="true">{CATS[p.cat]?.icon}</span> {p.n}</a>
                  <div className="drop-prices"><s><Price n={d.from} /></s> <Price n={d.to} className="big-price" /></div>
                  <div className="row"><AddButton p={p} /><WatchButton code={p.c} price={d.to} /></div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      <section>
        <h2 className="section-title reveal">🗂️ {t('לפי מחלקה', 'Browse by aisle')}</h2>
        <div className="cats">
          {Object.entries(CATS).filter(([k]) => data.catalog.some((p) => p.cat === k)).map(([k, c]) => (
            <a key={k} href={`#/basket?cat=${k}`} className="cat card reveal tilt"><span aria-hidden="true">{c.icon}</span>{t(c.he, c.en)}</a>
          ))}
        </div>
      </section>

      <section className="steps">
        {[['🧺', 'בונים רשימה', 'Build a list', 'מחפשים מוצרים לפי שם או ברקוד ומוסיפים כמויות.', 'Search by name or barcode and set quantities.'],
          ['📍', 'בוחרים אזור', 'Pick your area', 'לפי המיקום שלך או לפי עיר, ברדיוס שמתאים לך.', 'Use your location or a city, with the radius you like.'],
          ['💸', 'חוסכים', 'Save', 'רואים איזה סניף הכי זול, ומתי שווה לפצל בין שני סופרים.', 'See the cheapest store, and when splitting between two pays off.']].map(([i, he, en, dhe, den], n) => (
          <div key={n} className="step card reveal"><span className="step-n">{n + 1}</span><span className="step-i" aria-hidden="true">{i}</span><h3>{t(he, en)}</h3><p>{t(dhe, den)}</p></div>
        ))}
      </section>
    </div>
  );
}
