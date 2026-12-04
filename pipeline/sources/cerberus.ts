// The Cerberus portal (url.publishedprices.co.il) hosts many chains. Each chain has a public user name with no password:
// log in to get a session cookie and a CSRF token, ask for the file list as JSON, then download each file.
import { http, kindOf, storeOf, type Source } from './index.ts';

const BASE = 'https://url.publishedprices.co.il';

async function session(user: string) {
  const page = await http(`${BASE}/login`);
  let cookie = (page.headers.getSetCookie?.() ?? []).map((c) => c.split(';')[0]).join('; ');
  const token = ((await page.text()).match(/name="csrftoken"\s+content="([^"]+)"/) ?? [])[1] ?? '';
  // a successful login answers with a redirect, so it is read directly instead of through http()
  const login = await fetch(`${BASE}/login/user`, {
    method: 'POST', redirect: 'manual', signal: AbortSignal.timeout(30000),
    headers: { 'content-type': 'application/x-www-form-urlencoded', cookie },
    body: new URLSearchParams({ r: '', username: user, password: '', Submit: 'Sign in', csrftoken: token }),
  });
  if (login.status >= 400) throw new Error(`login failed for ${user}: ${login.status}`);
  const more = (login.headers.getSetCookie?.() ?? []).map((c) => c.split(';')[0]);
  const jar = new Map([...cookie.split('; '), ...more].filter(Boolean).map((c) => [c.split('=')[0], c] as [string, string]));
  cookie = [...jar.values()].join('; ');
  // the file page carries a fresh token for the JSON calls
  const files = await (await http(`${BASE}/file`, { headers: { cookie } })).text();
  const csrf = (files.match(/name="csrftoken"\s+content="([^"]+)"/) ?? [])[1] ?? token;
  return { cookie, csrf };
}

export function cerberus(id: string, label: string, user: string): Source {
  return {
    id, label,
    list: async () => {
      const { cookie, csrf } = await session(user);
      const res = await http(`${BASE}/file/json/dir`, {
        method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded', cookie },
        body: new URLSearchParams({ sEcho: '1', iDisplayStart: '0', iDisplayLength: '100000', sSearch: '', cd: '/', csrftoken: csrf }),
      });
      const json = (await res.json()) as { aaData?: { fname: string }[] };
      return (json.aaData ?? []).flatMap(({ fname }) => {
        const kind = kindOf(fname);
        return kind ? [{
          name: fname, kind, storeId: storeOf(fname),
          fetch: async () => Buffer.from(await (await http(`${BASE}/file/d/${encodeURIComponent(fname)}`, { headers: { cookie } })).arrayBuffer()),
        }] : [];
      });
    },
  };
}
