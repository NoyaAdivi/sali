import { useEffect, useRef, useState, type PointerEvent as RPE, type MouseEvent as RME, type KeyboardEvent as RKE } from 'react';
import { useApp } from '../lib/state.tsx';
import { BASE } from '../lib/data.ts';
import { calm } from '../lib/motion.ts';

type Prefs = { theme?: string; size?: number; pos?: [number, number]; contrast?: boolean; still?: boolean; links?: boolean; plain?: boolean; lang?: string };
const readPrefs = (): Prefs => { try { return JSON.parse(localStorage.getItem('sali-prefs') || '{}'); } catch { return {}; } };
const writePrefs = (p: Prefs) => { try { localStorage.setItem('sali-prefs', JSON.stringify(p)); } catch { /* ignore */ } };
const root = document.documentElement;
const isDark = () => (root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches);

export function Header({ path }: { path: string }) {
  const { t, lang, setLang, basket, alerts } = useApp();
  const [dark, setDark] = useState(isDark);
  const toggleTheme = (e: RME) => {
    const flip = () => { const p = readPrefs(); p.theme = isDark() ? 'light' : 'dark'; root.dataset.theme = p.theme; writePrefs(p); setDark(p.theme === 'dark'); };
    const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
    if (!doc.startViewTransition || calm()) return flip();
    root.style.setProperty('--vx', `${e.clientX}px`); root.style.setProperty('--vy', `${e.clientY}px`);
    doc.startViewTransition(flip);
  };
  const links: [string, string, string, string, number?][] = [
    ['/', '🏠', 'בית', 'Home'],
    ['/basket', '🧺', 'הרשימה שלי', 'My list', basket.length],
    ['/compare', '⚖️', 'השוואה', 'Compare'],
    ['/alerts', '🔔', 'התראות', 'Alerts', alerts.length],
    ['/about', '💡', 'איך זה עובד', 'How it works'],
  ];
  const active = (to: string) => (to === '/' ? path === '/' : path.startsWith(to) || (to === '/basket' && path.startsWith('/p/')));
  return (
    <header className="site-head">
      <a href="#/" className="brand" aria-label={t('Sali, דף הבית', 'Sali, home page')}>
        <img src={`${BASE}logo.svg`} alt="" width="40" height="40" />
        <span>sali</span>
      </a>
      <nav aria-label={t('ניווט ראשי', 'Main navigation')}>
        {links.map(([to, icon, he, en, badge]) => (
          <a key={to} href={`#${to}`} aria-current={active(to) ? 'page' : undefined}>
            <span aria-hidden="true">{icon}</span> <span className="nav-text">{t(he, en)}</span>
            {!!badge && <b className="badge" aria-label={t(`${badge} פריטים`, `${badge} items`)}>{badge}</b>}
          </a>
        ))}
      </nav>
      <button className="icon-btn" type="button" onClick={() => setLang(lang === 'he' ? 'en' : 'he')} aria-label={t('Switch to English', 'מעבר לעברית')}>
        <b style={{ fontSize: '.85rem' }}>{lang === 'he' ? 'EN' : 'עב'}</b>
      </button>
      <button className="icon-btn" type="button" onClick={toggleTheme} aria-label={t('החלפת מצב כהה ובהיר', 'Toggle dark mode')}>{dark ? '☀️' : '🌙'}</button>
    </header>
  );
}

export function Footer() {
  const { t, data } = useApp();
  return (
    <footer className="site-foot">
      <div className="foot-brand"><img src={`${BASE}logo.svg`} alt="" width="28" height="28" /> sali</div>
      <p className="foot-note">
        {data?.meta.demo
          ? t('כרגע מוצגים נתוני הדגמה של רשתות בדיוניות. ', 'Showing demo data from fictional chains right now. ')
          : t('המחירים מגיעים מקבצי שקיפות המחירים שהרשתות מפרסמות לפי חוק, ומתעדכנים כל יום. ', 'Prices come from the transparency files chains publish by law and update every day. ')}
        {t('המחיר בקופה הוא הקובע.', 'The price at the register is what counts.')}
      </p>
      <div className="foot-links">
        <a href="#/about">{t('💡 איך זה עובד', '💡 How it works')}</a>
        <a href="#/accessibility">{t('♿ הצהרת נגישות', '♿ Accessibility statement')}</a>
        <a href="https://github.com/NoyaAdivi/sali" target="_blank" rel="noopener noreferrer">{t('💻 הקוד בגיטהאב', '💻 Code on GitHub')}</a>
      </div>
      <p className="foot-credit">
        {t('נבנה על ידי', 'Built by')}{' '}
        <a className="foot-name" href="https://www.linkedin.com/in/noya-adivi" target="_blank" rel="noopener noreferrer" aria-label={t('נויה בלינקדאין', 'Noya on LinkedIn')}>
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" /></svg>
          {t('נויה', 'Noya')}
        </a>
      </p>
    </footer>
  );
}

export function Toasts() {
  const { toasts } = useApp();
  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map((x) => <div key={x.id} className="toast"><span aria-hidden="true">{x.icon}</span> {x.text}</div>)}
    </div>
  );
}

/** draggable accessibility button: drag it, or focus it and move it with the arrow keys */
export function A11yMenu() {
  const { t } = useApp();
  const [prefs, setPrefs] = useState<Prefs>(readPrefs);
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<[number, number] | null>(prefs.pos ?? null);
  const drag = useRef<{ dx: number; dy: number; sx: number; sy: number; moved: boolean } | null>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  const clamp = (x: number, y: number): [number, number] => [Math.max(8, Math.min(innerWidth - 64, x)), Math.max(8, Math.min(innerHeight - 64, y))];
  const save = (p: Prefs) => { setPrefs(p); writePrefs({ ...readPrefs(), ...p }); };

  useEffect(() => {
    for (const k of ['contrast', 'still', 'links', 'plain'] as const) root.classList.toggle(`a11y-${k}`, !!prefs[k]);
    if (prefs.size) root.style.setProperty('--scale', String(prefs.size)); else root.style.removeProperty('--scale');
  }, [prefs]);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape' && open) { setOpen(false); btn.current?.focus(); } };
    const fit = () => setPos((p) => (p ? clamp(p[0], p[1]) : p));
    addEventListener('keydown', esc); addEventListener('resize', fit);
    return () => { removeEventListener('keydown', esc); removeEventListener('resize', fit); };
  }, [open]);
  useEffect(() => { if (open) panel.current?.querySelector('button')?.focus(); }, [open]);

  const down = (e: RPE<HTMLButtonElement>) => {
    const b = btn.current!.getBoundingClientRect();
    drag.current = { dx: e.clientX - b.left, dy: e.clientY - b.top, sx: e.clientX, sy: e.clientY, moved: false };
    btn.current!.setPointerCapture(e.pointerId);
  };
  const move = (e: RPE<HTMLButtonElement>) => {
    const d = drag.current; if (!d) return;
    if (!d.moved && Math.abs(e.clientX - d.sx) + Math.abs(e.clientY - d.sy) > 5) d.moved = true;
    if (d.moved) setPos(clamp(e.clientX - d.dx, e.clientY - d.dy));
  };
  const up = () => { const d = drag.current; if (d?.moved && pos) save({ ...prefs, pos }); setTimeout(() => (drag.current = null)); };
  const click = () => { if (drag.current?.moved) return; setOpen((o) => !o); };
  const keys = (e: RKE) => {
    const d = ({ ArrowUp: [0, -20], ArrowDown: [0, 20], ArrowLeft: [-20, 0], ArrowRight: [20, 0] } as Record<string, number[]>)[e.key];
    if (!d) return;
    e.preventDefault();
    const b = btn.current!.getBoundingClientRect();
    const p = clamp(b.left + d[0], b.top + d[1]); setPos(p); save({ ...prefs, pos: p });
  };
  const toggle = (k: 'contrast' | 'still' | 'links' | 'plain') => save({ ...prefs, [k]: !prefs[k] });
  const size = (d: number) => save({ ...prefs, size: Math.max(0.85, Math.min(1.5, Math.round(((prefs.size ?? 1) + d) * 100) / 100)) });
  const reset = () => { const p: Prefs = { pos: prefs.pos, lang: readPrefs().lang }; delete root.dataset.theme; setPrefs(p); writePrefs(p); };

  const style = pos ? { left: pos[0], top: pos[1], right: 'auto', bottom: 'auto' } : undefined;
  const pstyle = pos ? { left: Math.min(pos[0], innerWidth - 280), top: pos[1] > innerHeight / 2 ? Math.max(8, pos[1] - 420) : pos[1] + 64, right: 'auto', bottom: 'auto' } : undefined;
  const items: ['contrast' | 'still' | 'links' | 'plain', string, string][] = [
    ['contrast', '◐ ניגודיות גבוהה', '◐ High contrast'], ['still', '⏸ עצירת אנימציות', '⏸ Stop animations'],
    ['links', '🔗 הדגשת קישורים', '🔗 Highlight links'], ['plain', '🔤 גופן פשוט', '🔤 Simple font'],
  ];
  return (
    <>
      <button ref={btn} className="a11y-btn" type="button" style={style} onPointerDown={down} onPointerMove={move} onPointerUp={up}
        onClick={click} onKeyDown={keys} aria-expanded={open} aria-controls="a11y-panel" aria-label={t('תפריט נגישות (אפשר לגרור)', 'Accessibility menu (draggable)')}>
        <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path fill="currentColor" d="M12 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4Zm8 6.5-5.5 1V22h-2v-6h-1v6h-2V9.5L4 8.5l.4-2 7.6 1.4 7.6-1.4.4 2Z" /></svg>
      </button>
      {open && (
        <div id="a11y-panel" ref={panel} className="a11y-panel" role="dialog" aria-label={t('הגדרות נגישות', 'Accessibility settings')} style={pstyle}>
          <h2>{t('נגישות', 'Accessibility')}</h2>
          <div className="a11y-size">
            <span>{t('גודל טקסט', 'Text size')}</span>
            <button type="button" onClick={() => size(-0.1)} aria-label={t('הקטנת טקסט', 'Smaller text')}>{t('א-', 'A-')}</button>
            <button type="button" onClick={() => size(0.1)} aria-label={t('הגדלת טקסט', 'Bigger text')}>{t('א+', 'A+')}</button>
          </div>
          {items.map(([k, he, en]) => <button key={k} type="button" aria-pressed={!!prefs[k]} onClick={() => toggle(k)}>{t(he, en)}</button>)}
          <button type="button" className="ghost" onClick={reset}>{t('איפוס', 'Reset')}</button>
          <a href="#/accessibility" className="a11y-link" onClick={() => setOpen(false)}>{t('הצהרת נגישות', 'Accessibility statement')}</a>
          <p className="a11y-hint">{t('טיפ: אפשר לגרור את הכפתור או להזיז אותו עם החצים', 'Tip: drag the button or move it with the arrow keys')}</p>
        </div>
      )}
    </>
  );
}

export const Blobs = () => <div className="blobs" aria-hidden="true"><i /><i /><i /></div>;
