import { useApp } from '../lib/state.tsx';
import { ChainDot } from '../components/ui.tsx';

export default function About() {
  const { data, t } = useApp();
  if (!data) return null;
  const { meta } = data;
  const steps: [string, string, string, string, string][] = [
    ['⏰', 'כל בוקר', 'Every morning', 'GitHub Actions מריץ משימה מתוזמנת (cron) בלי שרת ובלי עלות.', 'GitHub Actions runs a scheduled job (cron), no server and no cost.'],
    ['📥', 'הורדה', 'Download', 'מתחבר לפורטלים של הרשתות ומוריד את קבצי Stores ו-PriceFull העדכניים.', 'Connects to the chain portals and downloads the newest Stores and PriceFull files.'],
    ['🧩', 'פענוח', 'Parse', 'פותח gzip ו-zip, מזהה UTF-8 ו-UTF-16 ומיישר שמות תגיות שונים בין רשתות.', 'Opens gzip and zip, detects UTF-8 and UTF-16 and aligns tag names that differ between chains.'],
    ['🗄️', 'מסד נתונים', 'Database', 'הכל נטען ל-SQLite בטרנזקציות, עם טבלת היסטוריה יומית לכל רשת ומוצר.', 'Everything loads into SQLite in transactions, with a daily history table per chain and product.'],
    ['📦', 'ייצוא', 'Export', 'נבנים קבצי JSON קטנים, מחולקים ל-100 רסיסים לפי ברקוד, כך שהשוואה מורידה רק מה שצריך.', 'Small JSON files are built, split into 100 shards by barcode, so a comparison downloads only what it needs.'],
    ['⚛️', 'האתר', 'The site', 'React ו-TypeScript ב-GitHub Pages מחשבים את הסל אצלך בדפדפן.', 'React and TypeScript on GitHub Pages price the basket right in your browser.'],
  ];
  return (
    <div className="about">
      <h1 className="page-title">💡 {t('איך Sali עובד', 'How Sali works')}</h1>
      <section className="card reveal law">
        <h2>⚖️ {t('החוק שמאפשר את זה', 'The law behind it')}</h2>
        <p>{t('לפי חוק קידום התחרות בענף המזון ותקנות שקיפות המחירים, רשתות שיווק גדולות בישראל מחויבות לפרסם באינטרנט את המחירים של כל המוצרים בכל סניף, ולעדכן אותם כל יום. הקבצים פתוחים לכולם, אבל הם ענקיים ולא נוחים לקריאה. Sali הופך אותם לתשובה אחת: איפה הסל שלך הכי זול.',
          'Under the Israeli law promoting competition in the food industry and its price transparency rules, large supermarket chains must publish the price of every product in every store online and update it daily. The files are open to everyone, but they are huge and hard to read. Sali turns them into one answer: where your basket is cheapest.')}</p>
      </section>

      <h2 className="section-title reveal">🔄 {t('המסלול של כל מחיר', 'The journey of a price')}</h2>
      <ol className="pipeline">
        {steps.map(([i, he, en, dhe, den], n) => (
          <li key={n} className="card reveal"><span className="step-i" aria-hidden="true">{i}</span><h3>{t(he, en)}</h3><p>{t(dhe, den)}</p></li>
        ))}
      </ol>

      <section className="card reveal" id="data">
        <h2>📊 {t('מצב הנתונים', 'Data status')}</h2>
        {meta.demo && <p className="demo-note">🧪 {t('כרגע מוצגים נתוני הדגמה: חמש רשתות בדיוניות עם 30 ימי מחירים, שנוצרו בפורמט הקבצים האמיתי ועברו את אותו מסלול בדיוק. ברגע שההרצה היומית מצליחה להוריד נתונים אמיתיים, הם מחליפים את ההדגמה.',
          'Demo data is shown right now: five fictional chains with 30 days of prices, generated in the real file format and sent through exactly the same pipeline. As soon as the daily run downloads real data, it replaces the demo.')}</p>}
        <dl className="facts">
          <div><dt>{t('עדכון אחרון', 'Last update')}</dt><dd>{new Date(meta.generatedAt).toLocaleString(t('he-IL', 'en-GB'))}</dd></div>
          {meta.run && <div><dt>{t('קבצים בהרצה', 'Files in the run')}</dt><dd>{meta.run.files.toLocaleString()}</dd></div>}
          {meta.run && <div><dt>{t('מחירים שנקלטו', 'Prices loaded')}</dt><dd>{meta.run.prices.toLocaleString()}</dd></div>}
          <div><dt>{t('ימי היסטוריה', 'Days of history')}</dt><dd>{meta.days.length}</dd></div>
        </dl>
        <div className="chips">{meta.chains.map((c) => <span key={c.id} className="chip static"><ChainDot chain={c} /> {c.name}</span>)}</div>
      </section>

      <section className="card reveal">
        <h2>🔒 {t('פרטיות', 'Privacy')}</h2>
        <p>{t('הרשימה, המיקום וההתראות נשמרים רק בדפדפן שלך. אין חשבון, אין שרת שאוסף מידע, והמיקום משמש רק כדי לחשב מרחק לסניפים.',
          'Your list, location and alerts stay in your browser only. No account, no server collecting data, and your location is used only to measure distance to stores.')}</p>
        <p className="muted small">{t('המחירים מגיעים מהרשתות עצמן ועלולים להשתנות במהלך היום. המחיר בקופה הוא הקובע.', 'Prices come from the chains themselves and may change during the day. The price at the register is what counts.')}</p>
      </section>
      <div className="row center">
        <a className="btn primary" href="#/basket">🧺 {t('לבנות רשימה', 'Build my list')}</a>
        <a className="btn soft" href="https://github.com/NoyaAdivi/sali" target="_blank" rel="noopener noreferrer">💻 {t('הקוד בגיטהאב', 'Code on GitHub')}</a>
      </div>
    </div>
  );
}
