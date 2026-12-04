import { useApp } from './lib/state.tsx';
import { useReveal, useRoute } from './lib/motion.ts';
import { A11yMenu, Blobs, Footer, Header, Toasts } from './components/Layout.tsx';
import { Empty } from './components/ui.tsx';
import Home from './pages/Home.tsx';
import Basket from './pages/Basket.tsx';
import Compare from './pages/Compare.tsx';
import Product from './pages/Product.tsx';
import Alerts from './pages/Alerts.tsx';
import About from './pages/About.tsx';
import Accessibility from './pages/Accessibility.tsx';

export default function App() {
  const { data, error, t, basket } = useApp();
  const { path, parts, query } = useRoute();
  useReveal(`${path}|${!!data}|${basket.length}`);

  let page;
  if (error) page = <Empty icon="😕" title={t('לא הצלחנו לטעון את המחירים', 'Could not load the prices')} text={error}><button type="button" className="btn primary" onClick={() => location.reload()}>🔄 {t('לנסות שוב', 'Try again')}</button></Empty>;
  else if (!data) page = <div className="loading card" aria-busy="true">🛒 {t('טוענים מחירים…', 'Loading prices…')}</div>;
  else if (path === '/') page = <Home />;
  else if (parts[0] === 'basket') page = <Basket query={query} />;
  else if (parts[0] === 'compare') page = <Compare />;
  else if (parts[0] === 'p' && parts[1]) page = <Product code={parts[1]} />;
  else if (parts[0] === 'alerts') page = <Alerts />;
  else if (parts[0] === 'about') page = <About />;
  else if (parts[0] === 'accessibility') page = <Accessibility />;
  else page = <Empty icon="🧭" title={t('הדף לא נמצא', 'Page not found')} text={t('אולי הקישור ישן.', 'Maybe the link is old.')}><a className="btn primary" href="#/">🏠 {t('לדף הבית', 'Home')}</a></Empty>;

  return (
    <>
      <a href="#main" className="skip" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}>{t('דילוג לתוכן', 'Skip to content')}</a>
      <Blobs />
      <Header path={path} />
      <main id="main" tabIndex={-1} key={path} className="page-in">{page}</main>
      <Footer />
      <Toasts />
      <A11yMenu />
    </>
  );
}
