// Shufersal publishes on prices.shufersal.co.il: paged HTML tables that link to gzip files in Azure storage.
// catID 2 = PriceFull, catID 5 = Stores.
import { http, kindOf, storeOf, type RemoteFile, type Source } from './index.ts';

const BASE = 'https://prices.shufersal.co.il/FileObject/UpdateCategory';

async function listCategory(cat: number, maxPages: number): Promise<RemoteFile[]> {
  const out: RemoteFile[] = [];
  for (let page = 1; page <= maxPages; page++) {
    const html = await (await http(`${BASE}?catID=${cat}&storeId=0&page=${page}`)).text();
    const links = [...html.matchAll(/href="(https:\/\/[^"]+?\/((?:PriceFull|Stores)[^/?"]+?\.(?:gz|xml|zip))[^"]*)"/gi)];
    if (!links.length) break;
    for (const [, raw, name] of links) {
      const url = raw.replace(/&amp;/g, '&');
      const kind = kindOf(name);
      if (kind) out.push({ name, kind, storeId: storeOf(name), fetch: async () => Buffer.from(await (await http(url)).arrayBuffer()) });
    }
  }
  return out;
}

export function shufersal(): Source {
  return {
    id: 'shufersal', label: 'שופרסל',
    list: async () => [...(await listCategory(5, 1)), ...(await listCategory(2, 40))],
  };
}
