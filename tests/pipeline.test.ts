import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gzipSync, deflateRawSync } from 'node:zlib';
import { mkdtempSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { decode, parsePrices, parseStores, unpack } from '../pipeline/parse.ts';
import { categorize } from '../pipeline/categories.ts';
import { cityCoords, normalizeCity } from '../pipeline/geo.ts';
import { newest, storeOf, type RemoteFile } from '../pipeline/sources/index.ts';
import { openDb } from '../pipeline/db.ts';
import { ingest } from '../pipeline/ingest.ts';
import { exportData } from '../pipeline/export.ts';
import { buildDemoFiles } from '../pipeline/demo.ts';
import { folder } from '../pipeline/sources/index.ts';

const PRICE_XML = `<?xml version="1.0" encoding="utf-8"?><Root><ChainId>7290027600007</ChainId><StoreId>012</StoreId><Items Count="3">
<Item><ItemCode>7290000000017</ItemCode><ItemType>1</ItemType><ItemName>חלב 3% &amp; טרי</ItemName><ItemPrice>6.90</ItemPrice><bIsWeighted>0</bIsWeighted></Item>
<Item><ItemCode>123</ItemCode><ItemType>0</ItemType><ItemName>מאפה</ItemName><ItemPrice>5</ItemPrice></Item>
<Item><ItemCode>7290000000024</ItemCode><ItemType>1</ItemType><ItemName>לחם</ItemName><ItemPrice>0</ItemPrice></Item></Items></Root>`;

test('parses a PriceFull file and skips internal codes and zero prices', () => {
  const p = parsePrices(PRICE_XML);
  assert.equal(p.chainId, '7290027600007');
  assert.equal(p.storeId, '12');
  assert.equal(p.records.length, 1);
  assert.equal(p.records[0].name, 'חלב 3% & טרי');
  assert.equal(p.skipped, 2);
});

test('handles lowercase tags, Product blocks and aliases like ItemNm', () => {
  const p = parsePrices('<root><CHAINID>1234567890123</CHAINID><products><product><itemcode>7290000000031</itemcode><itemnm>קפה</itemnm><itemprice>32.9</itemprice><BisWeighted>1</BisWeighted></product></products></root>');
  assert.equal(p.records[0].name, 'קפה');
  assert.equal(p.records[0].weighted, true);
});

test('reads gzip, zip and UTF-16 files', () => {
  const utf16 = Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(PRICE_XML, 'utf16le')]);
  assert.equal(parsePrices(decode(unpack(gzipSync(utf16)))).records.length, 1);
  assert.equal(parsePrices(decode(unpack(zip('a.xml', Buffer.from(PRICE_XML))))).records.length, 1);
});

test('parses a Stores file', () => {
  const s = parseStores('<Root><ChainId>1</ChainId><ChainName>רשת</ChainName><Stores><Store><StoreId>001</StoreId><StoreName>סניף</StoreName><City>ת"א</City></Store></Stores></Root>');
  assert.equal(s.records[0].storeId, '1');
  assert.equal(normalizeCity(s.records[0].city), 'תל אביב');
  assert.ok(cityCoords('קרית אתא'));
});

test('sorts products into categories by name', () => {
  assert.equal(categorize('חלב 3% 1 ליטר'), 'dairy');
  assert.equal(categorize('נוזל כלים לימון'), 'home');
  assert.equal(categorize('משהו אחר'), 'other');
});

test('keeps the newest file per chain and store', () => {
  const f = (name: string): RemoteFile => ({ name, kind: name.startsWith('Stores') ? 'stores' : 'prices', storeId: storeOf(name), fetch: async () => Buffer.alloc(0) });
  const out = newest([f('PriceFull7290027600007-001-202612010200.gz'), f('PriceFull7290027600007-001-202612030200.gz'), f('PriceFull7290027600007-002-202612030200.gz'), f('Stores7290027600007-202612030200.gz')], 1);
  assert.deepEqual(out.map((x) => x.name), ['Stores7290027600007-202612030200.gz', 'PriceFull7290027600007-001-202612030200.gz']);
});

test('end to end: demo files → SQLite → JSON shards', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'sali-'));
  const days = buildDemoFiles(join(dir, 'raw'), 3, new Date('2026-12-03'));
  const db = openDb(join(dir, 'test.db'));
  for (const d of days) await ingest(db, [folder(join(dir, 'raw', d))], d, 'test', { log: false, maxStores: 0 });
  const r = exportData(db, join(dir, 'out'), { demo: true });
  assert.equal(r.chains, 5);
  assert.ok(r.products > 80);
  const meta = JSON.parse(readFileSync(join(dir, 'out/meta.json'), 'utf8'));
  assert.deepEqual(meta.days, ['2026-12-01', '2026-12-02', '2026-12-03']);
  const catalog = JSON.parse(readFileSync(join(dir, 'out/catalog.json'), 'utf8'));
  const code: string = catalog[0].c;
  assert.ok(existsSync(join(dir, 'out/p', `${code.slice(-2)}.json`)));
  db.close();
});

/** minimal single-entry zip writer for the test */
function zip(name: string, data: Buffer): Buffer {
  const comp = deflateRawSync(data), n = Buffer.from(name);
  const local = Buffer.alloc(30); local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(8, 8); local.writeUInt32LE(comp.length, 18); local.writeUInt32LE(data.length, 22); local.writeUInt16LE(n.length, 26);
  const cd = Buffer.alloc(46); cd.writeUInt32LE(0x02014b50, 0); cd.writeUInt16LE(8, 10); cd.writeUInt32LE(comp.length, 20); cd.writeUInt32LE(data.length, 24); cd.writeUInt16LE(n.length, 28); cd.writeUInt32LE(0, 42);
  const cdStart = 30 + n.length + comp.length;
  const end = Buffer.alloc(22); end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(1, 8); end.writeUInt16LE(1, 10); end.writeUInt32LE(46 + n.length, 12); end.writeUInt32LE(cdStart, 16);
  return Buffer.concat([local, n, comp, cd, n, end]);
}
