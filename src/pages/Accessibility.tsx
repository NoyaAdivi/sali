import { useApp } from '../lib/state.tsx';

export default function Accessibility() {
  const { t } = useApp();
  const items: [string, string][] = [
    ['ניווט מלא במקלדת, עם מסגרת פוקוס ברורה וקישור "דילוג לתוכן".', 'Full keyboard navigation, a clear focus ring and a "skip to content" link.'],
    ['כפתור נגישות שאפשר לגרור או להזיז עם החצים: הגדלת טקסט, ניגודיות גבוהה, עצירת אנימציות, הדגשת קישורים וגופן פשוט.', 'A draggable accessibility button (or move it with the arrow keys): bigger text, high contrast, stop animations, highlighted links and a simple font.'],
    ['מצב כהה, ותמיכה בהגדרת "הפחתת תנועה" של מערכת ההפעלה.', 'Dark mode, and support for the system "reduce motion" setting.'],
    ['תוויות לקוראי מסך לכל כפתור, הודעות חיות על שינויים, וגרפים עם תיאור טקסטואלי.', 'Screen reader labels on every button, live announcements of changes, and charts with a text description.'],
    ['עברית מימין לשמאל ואנגלית משמאל לימין, בלחיצה אחת.', 'Hebrew right to left and English left to right, one click apart.'],
  ];
  return (
    <div className="about">
      <h1 className="page-title">♿ {t('הצהרת נגישות', 'Accessibility statement')}</h1>
      <section className="card reveal">
        <p>{t('Sali נבנה כדי שכל אחד יוכל להשתמש בו. האתר שואף לעמוד בתקן WCAG 2.1 ברמה AA.', 'Sali is built so anyone can use it. The site aims to meet WCAG 2.1 level AA.')}</p>
        <ul className="checks">{items.map(([he, en]) => <li key={en}>✅ {t(he, en)}</li>)}</ul>
        <p>{t('נתקלת בבעיה? אשמח לשמוע ולתקן:', 'Found a problem? I would love to hear and fix it:')}{' '}
          <a href="https://github.com/NoyaAdivi/sali/issues/new" target="_blank" rel="noopener noreferrer">{t('פתיחת פנייה בגיטהאב', 'open an issue on GitHub')}</a>{' '}
          {t('או', 'or')} <a href="https://www.linkedin.com/in/noya-adivi" target="_blank" rel="noopener noreferrer">{t('הודעה בלינקדאין', 'a message on LinkedIn')}</a>.</p>
      </section>
    </div>
  );
}
