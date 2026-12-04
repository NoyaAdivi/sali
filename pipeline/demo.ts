// Builds the demo dataset: fictional chains, real file format. It writes Stores and PriceFull files for 30 days
// (in the different XML styles real chains use), then runs them through the same ingest and export as live data.
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { CONFIG, ROOT } from './config.ts';
import { openDb } from './db.ts';
import { ingest } from './ingest.ts';
import { exportData } from './export.ts';
import { folder } from './sources/index.ts';

// [name, quantity, unit, base price, weighted]
const PRODUCTS: [string, number, string, number, boolean?][] = [
  ['חלב 3% בקרטון 1 ליטר', 1, 'ליטר', 6.9], ['חלב 1% בקרטון 1 ליטר', 1, 'ליטר', 7.2], ['גבינה לבנה 5% 250 גרם', 250, 'גרם', 5.9],
  ['קוטג\' 5% 250 גרם', 250, 'גרם', 6.2], ['יוגורט טבעי 3% 200 גרם', 200, 'גרם', 3.9], ['שמנת מתוקה 32% 250 מ"ל', 250, 'מ"ל', 7.5],
  ['חמאה 82% 200 גרם', 200, 'גרם', 11.9], ['גבינה צהובה 28% פרוסות 200 גרם', 200, 'גרם', 17.9], ['ביצים L תריסר', 12, 'יחידה', 13.9],
  ['גבינה בולגרית 5% 250 גרם', 250, 'גרם', 12.5], ['מעדן שוקולד 4 יחידות', 4, 'יחידה', 11.9], ['לבן 3% 500 מ"ל', 500, 'מ"ל', 5.4],
  ['לחם אחיד פרוס 750 גרם', 750, 'גרם', 7.9], ['לחם מלא פרוס 750 גרם', 750, 'גרם', 12.9], ['פיתות 10 יחידות', 10, 'יחידה', 9.9],
  ['חלה מתוקה 500 גרם', 500, 'גרם', 10.9], ['לחמניות המבורגר 6 יחידות', 6, 'יחידה', 9.5], ['טורטיה 8 יחידות', 8, 'יחידה', 14.9],
  ['עגבניות לק"ג', 1, 'ק"ג', 7.9, true], ['מלפפונים לק"ג', 1, 'ק"ג', 6.9, true], ['בננות לק"ג', 1, 'ק"ג', 8.9, true],
  ['תפוחי עץ פינק ליידי לק"ג', 1, 'ק"ג', 12.9, true], ['בצל יבש לק"ג', 1, 'ק"ג', 4.9, true], ['תפוחי אדמה לבנים לק"ג', 1, 'ק"ג', 5.5, true],
  ['גזר לק"ג', 1, 'ק"ג', 4.5, true], ['פלפל אדום לק"ג', 1, 'ק"ג', 11.9, true], ['אבוקדו לק"ג', 1, 'ק"ג', 14.9, true],
  ['לימון לק"ג', 1, 'ק"ג', 9.9, true], ['חסה ערבית יחידה', 1, 'יחידה', 6.9], ['תפוזים לק"ג', 1, 'ק"ג', 6.5, true],
  ['חזה עוף טרי לק"ג', 1, 'ק"ג', 39.9, true], ['שניצל עוף קפוא 1 ק"ג', 1, 'ק"ג', 34.9], ['בשר בקר טחון 500 גרם', 500, 'גרם', 36.9],
  ['כרעיים עוף טריות לק"ג', 1, 'ק"ג', 24.9, true], ['נקניקיות עוף 400 גרם', 400, 'גרם', 15.9], ['פילה סלמון קפוא 400 גרם', 400, 'גרם', 39.9],
  ['פסטה פנה 500 גרם', 500, 'גרם', 5.9], ['ספגטי 500 גרם', 500, 'גרם', 5.9], ['אורז פרסי 1 ק"ג', 1, 'ק"ג', 11.9],
  ['קמח לבן 1 ק"ג', 1, 'ק"ג', 4.9], ['סוכר לבן 1 ק"ג', 1, 'ק"ג', 5.4], ['שמן קנולה 1 ליטר', 1, 'ליטר', 11.9],
  ['שמן זית כתית 750 מ"ל', 750, 'מ"ל', 39.9], ['טונה בשמן 4 יחידות', 4, 'יחידה', 24.9], ['רסק עגבניות 100 גרם', 100, 'גרם', 2.9],
  ['קפה נמס 200 גרם', 200, 'גרם', 32.9], ['קפה טורקי 100 גרם', 100, 'גרם', 7.9], ['תה ירוק 25 שקיקים', 25, 'יחידה', 12.9],
  ['מלח שולחני 1 ק"ג', 1, 'ק"ג', 2.9], ['דבש 500 גרם', 500, 'גרם', 24.9], ['ממרח שוקולד 350 גרם', 350, 'גרם', 16.9],
  ['טחינה גולמית 500 גרם', 500, 'גרם', 15.9], ['קורנפלקס 750 גרם', 750, 'גרם', 18.9], ['חומוס מוכן 400 גרם', 400, 'גרם', 8.9],
  ['פתיתים אפויים 500 גרם', 500, 'גרם', 6.9], ['קטשופ 750 גרם', 750, 'גרם', 12.9], ['מיונז 500 גרם', 500, 'גרם', 13.9],
  ['עדשים כתומות 1 ק"ג', 1, 'ק"ג', 13.9], ['שימורי תירס 3 יחידות', 3, 'יחידה', 14.9], ['מים מינרלים 6 בקבוקים 1.5 ליטר', 9, 'ליטר', 14.9],
  ['משקה קולה 1.5 ליטר', 1.5, 'ליטר', 8.9], ['מיץ תפוזים טבעי 1 ליטר', 1, 'ליטר', 12.9], ['סודה 4 בקבוקים 1.5 ליטר', 6, 'ליטר', 11.9],
  ['תרכיז פטל 1.5 ליטר', 1.5, 'ליטר', 13.9], ['בירה לאגר 6 פחיות', 6, 'יחידה', 29.9], ['יין אדום יבש 750 מ"ל', 750, 'מ"ל', 39.9],
  ['חטיף במבה 80 גרם', 80, 'גרם', 4.9], ['חטיף ביסלי גריל 70 גרם', 70, 'גרם', 4.9], ['שוקולד חלב 100 גרם', 100, 'גרם', 6.9],
  ['עוגיות שוקולד צ\'יפס 400 גרם', 400, 'גרם', 13.9], ['וופל וניל 500 גרם', 500, 'גרם', 9.9], ['פופקורן למיקרוגל 3 יחידות', 3, 'יחידה', 9.9],
  ['בוטנים קלויים 200 גרם', 200, 'גרם', 8.9], ['גלידה וניל 1 ליטר', 1, 'ליטר', 22.9], ['בורקס גבינה קפוא 800 גרם', 800, 'גרם', 21.9],
  ['אפונה קפואה 800 גרם', 800, 'גרם', 10.9], ['חיתולים מידה 4 40 יחידות', 40, 'יחידה', 54.9], ['מגבונים לתינוק 3 חבילות', 3, 'יחידה', 19.9],
  ['נייר טואלט 32 גלילים', 32, 'יחידה', 44.9], ['נוזל כלים 1 ליטר', 1, 'ליטר', 9.9], ['אקונומיקה 2 ליטר', 2, 'ליטר', 8.9],
  ['ג\'ל כביסה 2.5 ליטר', 2.5, 'ליטר', 39.9], ['מרכך כביסה 4 ליטר', 4, 'ליטר', 24.9], ['סבון ידיים 500 מ"ל', 500, 'מ"ל', 9.9],
  ['שמפו 700 מ"ל', 700, 'מ"ל', 19.9], ['משחת שיניים 100 מ"ל', 100, 'מ"ל', 12.9], ['שקיות אשפה 30 יחידות', 30, 'יחידה', 9.9],
  ['מטליות רב שימושיות 10 יחידות', 10, 'יחידה', 12.9], ['דאודורנט ספריי 150 מ"ל', 150, 'מ"ל', 17.9],
];

const CHAINS = [
  { id: '7290000000011', name: 'סל הבית', factor: 1.04, style: 'Root' },
  { id: '7290000000028', name: 'מחסני המחיר', factor: 0.93, style: 'root' },
  { id: '7290000000035', name: 'שוק השכונה', factor: 0.98, style: 'Root' },
  { id: '7290000000042', name: 'טרי פלוס', factor: 1.09, style: 'utf16' },
  { id: '7290000000059', name: 'הכל בזול', factor: 0.95, style: 'root' },
];
const CITIES = ['תל אביב', 'רמת גן', 'חולון', 'בת ים', 'ראשון לציון', 'פתח תקווה', 'ירושלים', 'חיפה', 'באר שבע', 'נתניה', 'הרצליה', 'רחובות', 'אשדוד', 'מודיעין', 'כפר סבא', 'רעננה', 'גבעתיים', 'בני ברק'];
const STREETS = ['הרצל', 'ויצמן', 'ז\'בוטינסקי', 'רוטשילד', 'בן גוריון', 'סוקולוב', 'אחד העם', 'העצמאות', 'הנביאים', 'יפו'];

// deterministic random numbers so the demo is identical on every machine
let seed = 20261203;
const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const barcode = (i: number) => { const b = `72900${String(100000 + i * 7919).padStart(7, '0')}`; let s = 0; for (let k = 0; k < 12; k++) s += Number(b[k]) * (k % 2 ? 3 : 1); return b + ((10 - (s % 10)) % 10); };
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

export function buildDemoFiles(dir: string, dayCount = 30, end = new Date()) {
  rmSync(dir, { recursive: true, force: true });
  const stores = CHAINS.map((c, ci) => Array.from({ length: 7 + ci }, (_, i) => {
    const city = CITIES[(ci * 5 + i * 7) % CITIES.length];
    return { id: String(i + 1), city, name: `${c.name} ${city}`, address: `${STREETS[(ci + i) % STREETS.length]} ${10 + ((i * 17) % 80)}` };
  }));
  // per chain and product: which stores carry it, a store offset and a few promotion windows
  const carry = CHAINS.map((_, ci) => PRODUCTS.map(() => stores[ci].map(() => rnd() > 0.07)));
  const offset = CHAINS.map((_, ci) => PRODUCTS.map(() => stores[ci].map(() => 1 + (rnd() - 0.5) * 0.08)));
  const promo = CHAINS.map(() => PRODUCTS.map(() => { const at = Math.floor(rnd() * (dayCount + 12)); return { at, len: 2 + Math.floor(rnd() * 5), cut: 0.78 + rnd() * 0.12 }; }));
  const trend = PRODUCTS.map(() => (rnd() - 0.55) * 0.004);
  const days: string[] = [];
  for (let d = dayCount - 1; d >= 0; d--) {
    const day = new Date(end.getTime() - d * 86400000).toISOString().slice(0, 10);
    const t = dayCount - 1 - d;
    const out = join(dir, day);
    mkdirSync(out, { recursive: true });
    days.push(day);
    CHAINS.forEach((c, ci) => {
      const stamp = day.replace(/-/g, '') + '0200';
      const enc = (xml: string) => gzipSync(c.style === 'utf16' ? Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(xml, 'utf16le')]) : Buffer.from(xml));
      const storeXml = stores[ci].map((s) => `<Store><StoreId>${s.id.padStart(3, '0')}</StoreId><StoreName>${esc(s.name)}</StoreName><Address>${esc(s.address)}</Address><City>${s.city}</City><ZipCode>0000000</ZipCode></Store>`).join('');
      writeFileSync(join(out, `Stores${c.id}-${stamp}.gz`), enc(`<?xml version="1.0" encoding="utf-8"?><Root><ChainId>${c.id}</ChainId><ChainName>${c.name}</ChainName><SubChains><SubChain><SubChainId>001</SubChainId><Stores>${storeXml}</Stores></SubChain></SubChains></Root>`));
      stores[ci].forEach((s, si) => {
        const items = PRODUCTS.flatMap(([name, q, unit, base, weighted], pi) => {
          if (!carry[ci][pi][si]) return [];
          const p = promo[ci][pi];
          const promoNow = t >= p.at && t < p.at + p.len ? p.cut : 1;
          const price = Math.round(base * c.factor * offset[ci][pi][si] * (1 + trend[pi] * t) * promoNow * 10) / 10 - 0.01;
          const fields = c.style === 'root'
            ? `<ItemCode>${barcode(pi)}</ItemCode><ItemType>1</ItemType><ItemNm>${esc(name)}</ItemNm><ManufactureName>יצרן הדגמה</ManufactureName><Quantity>${q}</Quantity><UnitOfMeasure>${unit}</UnitOfMeasure><BisWeighted>${weighted ? 1 : 0}</BisWeighted><ItemPrice>${price.toFixed(2)}</ItemPrice>`
            : `<PriceUpdateDate>${day} 02:00</PriceUpdateDate><ItemCode>${barcode(pi)}</ItemCode><ItemType>1</ItemType><ItemName>${esc(name)}</ItemName><ManufacturerName>יצרן הדגמה</ManufacturerName><Quantity>${q}</Quantity><UnitOfMeasure>${unit}</UnitOfMeasure><bIsWeighted>${weighted ? 1 : 0}</bIsWeighted><ItemPrice>${price.toFixed(2)}</ItemPrice><UnitOfMeasurePrice>0</UnitOfMeasurePrice>`;
          return [c.style === 'root' ? `<Product>${fields}</Product>` : `<Item>${fields}</Item>`];
        });
        // one bakery item with an internal code (ItemType 0) that the parser must skip
        items.push(`<Item><ItemCode>1234</ItemCode><ItemType>0</ItemType><ItemName>מאפה הבית</ItemName><ItemPrice>9.90</ItemPrice></Item>`);
        const body = c.style === 'root'
          ? `<root><ChainID>${c.id}</ChainID><StoreID>${s.id.padStart(3, '0')}</StoreID><Products>${items.join('')}</Products></root>`
          : `<Root><ChainId>${c.id}</ChainId><SubChainId>001</SubChainId><StoreId>${s.id.padStart(3, '0')}</StoreId><Items Count="${items.length}">${items.join('')}</Items></Root>`;
        writeFileSync(join(out, `PriceFull${c.id}-001-${s.id.padStart(3, '0')}-${stamp}.gz`), enc(`<?xml version="1.0" encoding="utf-8"?>${body}`));
      });
    });
  }
  return days;
}

if (process.argv[1]?.replace(/\\/g, '/').endsWith('pipeline/demo.ts')) {
  const raw = join(ROOT, '.cache/demo');
  const dbPath = join(ROOT, '.cache/demo.db');
  rmSync(dbPath, { force: true });
  console.time('demo');
  const days = buildDemoFiles(raw);
  const db = openDb(dbPath);
  for (const day of days) await ingest(db, [folder(join(raw, day))], day, 'demo', { log: false, maxStores: 0 });
  console.log('Sali demo export:', exportData(db, CONFIG.outDir, { demo: true }));
  db.close();
  console.timeEnd('demo');
}
