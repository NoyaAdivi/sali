// Turns a raw price-transparency file (gzip, zip or plain XML, UTF-8 or UTF-16) into clean records.
// Chains differ in tag names and letter case (Item / Product, ItemNm / ItemName, ChainID / ChainId),
// so tags are matched case-insensitively and several known aliases are accepted.
import { gunzipSync, inflateRawSync } from 'node:zlib';

export interface RawPrice { code: string; name: string; manufacturer: string; quantity: number; unit: string; weighted: boolean; price: number; unitPrice: number; updated: string }
export interface RawStore { storeId: string; name: string; address: string; city: string; subChain: string }
export interface ParsedFile<T> { chainId: string; chainName: string; storeId: string; records: T[]; skipped: number }

/** unpacks gzip or single-entry zip, returns the raw bytes otherwise */
export function unpack(buf: Buffer): Buffer {
  if (buf[0] === 0x1f && buf[1] === 0x8b) return gunzipSync(buf);
  if (buf[0] === 0x50 && buf[1] === 0x4b) return unzipFirst(buf);
  return buf;
}

function unzipFirst(buf: Buffer): Buffer {
  // read sizes from the central directory, local headers may leave them as 0
  const eocd = buf.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  if (eocd < 0) throw new Error('bad zip: no end record');
  const cd = buf.readUInt32LE(eocd + 16);
  const method = buf.readUInt16LE(cd + 10);
  const size = buf.readUInt32LE(cd + 20);
  const local = buf.readUInt32LE(cd + 42);
  const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
  const data = buf.subarray(start, start + size);
  return method === 0 ? Buffer.from(data) : inflateRawSync(data);
}

export function decode(buf: Buffer): string {
  if (buf[0] === 0xff && buf[1] === 0xfe) return new TextDecoder('utf-16le').decode(buf.subarray(2));
  if (buf[0] === 0xfe && buf[1] === 0xff) return new TextDecoder('utf-16be').decode(buf.subarray(2));
  // UTF-16 without a BOM: every other byte of "<?xml" is zero
  if (buf[1] === 0 && buf[3] === 0) return new TextDecoder('utf-16le').decode(buf);
  return new TextDecoder('utf-8').decode(buf).replace(/^﻿/, '');
}

const ENT: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const unescape = (s: string) => s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e: string) =>
  e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : ENT[e.toLowerCase()] ?? m);

/** yields every <tag>...</tag> block as a lowercase field map; nested containers are skipped */
export function* blocks(xml: string, tags: string[]): Generator<Record<string, string>> {
  const re = new RegExp(`<(${tags.join('|')})(?:\\s[^>]*)?>([\\s\\S]*?)</\\1\\s*>`, 'gi');
  const field = /<([A-Za-z_][\w.-]*)(?:\s[^>]*)?>([^<]*)<\/\1\s*>/g;
  for (let m; (m = re.exec(xml));) {
    const rec: Record<string, string> = {};
    for (let f; (f = field.exec(m[2]));) rec[f[1].toLowerCase()] = unescape(f[2]).trim();
    field.lastIndex = 0;
    yield rec;
  }
}

/** first value of any of the given header tags, searched before the first record */
export function header(xml: string, names: string[]): string {
  const head = xml.slice(0, 4000);
  for (const n of names) {
    const m = head.match(new RegExp(`<${n}(?:\\s[^>]*)?>([^<]*)</${n}>`, 'i'));
    if (m && m[1].trim()) return unescape(m[1]).trim();
  }
  return '';
}

const pick = (r: Record<string, string>, ...keys: string[]) => { for (const k of keys) if (r[k]) return r[k]; return ''; };
const num = (s: string) => { const n = Number(String(s).replace(/[^\d.\-]/g, '')); return Number.isFinite(n) ? n : 0; };

export function parsePrices(xml: string): ParsedFile<RawPrice> {
  const out: RawPrice[] = [];
  let skipped = 0;
  for (const r of blocks(xml, ['Item', 'Product'])) {
    const code = pick(r, 'itemcode', 'itemcod').replace(/\D/g, '').replace(/^0+(?=\d{8})/, '');
    const price = num(pick(r, 'itemprice', 'price'));
    // ItemType 0 marks a code that exists only inside one chain (bakery, deli), it cannot be compared
    if (!code || code.length < 7 || r.itemtype === '0' || !(price > 0 && price < 5000)) { skipped++; continue; }
    out.push({
      code,
      name: pick(r, 'itemname', 'itemnm', 'manufactureritemdescription', 'manufactureritemdesc').replace(/\s+/g, ' '),
      manufacturer: pick(r, 'manufacturername', 'manufacturename'),
      quantity: num(pick(r, 'quantity')),
      unit: pick(r, 'unitofmeasure', 'unitqty').replace(/\s+/g, ' '),
      weighted: ['1', 'true'].includes(pick(r, 'bisweighted', 'isweighted').toLowerCase()),
      price: Math.round(price * 100) / 100,
      unitPrice: num(pick(r, 'unitofmeasureprice')),
      updated: pick(r, 'priceupdatedate', 'priceupdatetime'),
    });
  }
  return {
    chainId: header(xml, ['ChainId', 'ChainID']), chainName: header(xml, ['ChainName']),
    storeId: header(xml, ['StoreId', 'StoreID']).replace(/^0+(?=\d)/, ''), records: out, skipped,
  };
}

export function parseStores(xml: string): ParsedFile<RawStore> {
  const out: RawStore[] = [];
  let skipped = 0;
  for (const r of blocks(xml, ['Store'])) {
    const storeId = pick(r, 'storeid').replace(/^0+(?=\d)/, '');
    if (!storeId) { skipped++; continue; }
    out.push({ storeId, name: pick(r, 'storename'), address: pick(r, 'address'), city: pick(r, 'city'), subChain: pick(r, 'subchainid') });
  }
  return { chainId: header(xml, ['ChainId', 'ChainID']), chainName: header(xml, ['ChainName']), storeId: '', records: out, skipped };
}
