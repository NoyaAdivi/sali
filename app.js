/* Sali: build a shopping list and see which nearby supermarket sells it cheapest,
   with price drop alerts on the products you buy. */
(() => {
  'use strict';
  const K = () => window.Core;
  const D = () => window.SALI;
  const CAT = { produce: ['🥦', 'פירות וירקות', 'Produce'], dairy: ['🧀', 'מוצרי חלב', 'Dairy'], bakery: ['🥖', 'מאפים', 'Bakery'], meat: ['🍗', 'בשר ועוף', 'Meat'], pantry: ['🥫', 'מזווה', 'Pantry'], drinks: ['🥤', 'משקאות', 'Drinks'], snacks: ['🍫', 'חטיפים', 'Snacks'], frozen: ['🧊', 'קפואים', 'Frozen'], home: ['🧽', 'ניקיון ובית', 'Home'], baby: ['🍼', 'תינוקות', 'Baby'] };
  let list = [], watch = {}, city = '', pos = null, radius = 5, cat = 'all', q = '', map = null, sort = 'total';

  const save = () => { K().store.set('list', list); K().store.set('watch', watch); K().store.set('city', city); };
  const prod = c => D().catalog.find(p => p.c === c);
  const chain = id => D().meta.chains.find(c => c.id === id) || { name: '?', color: '#7cc4ef' };
  const dist = (a, b) => { const R = 6371, r = Math.PI / 180, dLa = (b.lat - a.lat) * r, dLo = (b.lng - a.lng) * r; const s = Math.sin(dLa / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(s)); };
  const cname = c => K().L(CAT[c][1], CAT[c][2]);
  const ltr = s => `<bdi>${s}</bdi>`;

  /* stores in range: by city, or by distance from the user's location */
  function stores() {
    let s = D().stores;
    if (pos) s = s.map(x => ({ ...x, km: dist(pos, x) })).filter(x => x.km <= radius).sort((a, b) => a.km - b.km);
    else if (city) s = s.filter(x => x.city === city);
    return s;
  }
  /* total of the list at every store; a missing product is counted at the chain average so stores stay comparable */
  function compare() {
    const rows = stores().map(s => {
      let total = 0, missing = [];
      for (const it of list) {
        const pr = D().prices[it.c]; const p = pr && pr.s[s.k];
        if (p != null) total += p * it.n; else { missing.push(it.c); const avg = Object.values(pr ? pr.s : {}); total += (avg.length ? avg.reduce((a, b) => a + b, 0) / avg.length : 0) * it.n; }
      }
      return { s, total: Math.round(total * 100) / 100, missing };
    });
    return rows.sort((a, b) => sort === 'km' && pos ? a.s.km - b.s.km : (a.missing.length - b.missing.length) || a.total - b.total);
  }
  /* price change for a product: chain average today vs a week ago */
  function trend(code) {
    const h = D().prices[code]?.h || {}; const series = Object.values(h); if (!series.length) return null;
    const n = series[0].length, avg = i => series.reduce((a, s) => a + s[i], 0) / series.length;
    const now = avg(n - 1), wk = avg(Math.max(0, n - 8));
    return { now, wk, pct: (now - wk) / wk * 100, line: Array.from({ length: n }, (_, i) => avg(i)) };
  }
  const minPrice = code => { const v = Object.values(D().prices[code]?.s || {}); return v.length ? Math.min(...v) : 0; };
  function spark(line, w = 120, h = 34) {
    const mn = Math.min(...line), mx = Math.max(...line), r = mx - mn || 1;
    const pts = line.map((v, i) => `${(i / (line.length - 1) * w).toFixed(1)},${(h - 4 - (v - mn) / r * (h - 8)).toFixed(1)}`).join(' ');
    return `<svg class="sparkl" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }

  /* ---------- home ---------- */
  const home = {
    body() {
      const { L, esc, money } = K(), rows = list.length ? compare() : [], best = rows[0];
      // compare against the priciest store that sells the same items, so the saving is fair and never negative
      const same = best ? rows.filter(r => r.missing.length === best.missing.length) : [], worst = same.reduce((m, r) => (!m || r.total > m.total ? r : m), null);
      const drops = D().drops.map(d => ({ ...d, p: prod(d.code) })).filter(d => d.p).slice(0, 6);
      const alerts = Object.keys(watch).filter(c => watch[c] && minPrice(c) <= watch[c]).length;
      const save$ = best && worst ? Math.max(0, worst.total - best.total) : 0, pct = best && worst && worst.total ? Math.round(save$ / worst.total * 100) : 0;
      return `<section class="hello"><p class="date">${new Date().toLocaleDateString(K().LOC(), { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        <h1>${L('איפה הסל הכי זול?', 'Where is my basket cheapest?')} <span class="wave">🛒</span></h1><p class="sub">${L('בונים רשימה פעם אחת, משווים בכל הסופרים', 'Build a list once, compare every supermarket')}</p><img src="logo.svg" alt="" class="hello-art" width="96" height="96"></section>
      <div class="stats"><button class="stat ring-card" data-go="compare" aria-label="${L(`חיסכון של ${pct} אחוז`, `${pct} percent saved`)}"><div class="ring" style="--p:${pct}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="bgc" cx="50" cy="50" r="42"/><circle class="fg" cx="50" cy="50" r="42"/></svg><b>${pct}%</b></div><span class="l">${best ? L(`חוסכים ${money(save$)} בסופר הכי זול`, `Save ${money(save$)} at the cheapest store`) : L('מוסיפים מוצרים ורואים כמה חוסכים', 'Add products to see your savings')}</span></button>
        <button class="stat s-shop" data-go="list"><span class="n">🛒 ${list.reduce((a, i) => a + i.n, 0)}</span><span class="l">${L('מוצרים ברשימה', 'Items in the list')}</span></button>
        <button class="stat s-pts" data-go="alerts"><span class="n">🔔 ${alerts}</span><span class="l">${L('מחירים שהגיעו ליעד', 'Prices at your target')}</span></button></div>
      ${best ? `<section class="card best"><div class="card-h"><h2>🏆 ${L('הכי זול בשבילך', 'Cheapest for you')}</h2><button class="link-btn" data-go="compare">${L('לכל הסופרים', 'All stores')} ←</button></div>
        <div class="row"><span class="chain-dot" style="background:${chain(best.s.c).color}"></span><div class="grow"><b>${esc(best.s.n)}</b><div class="muted" style="font-size:.88rem">${esc(best.s.a)}, ${esc(best.s.city)}${best.s.km != null ? ` · ${best.s.km.toFixed(1)} ${L('ק״מ', 'km')}` : ''}</div></div><span class="big-n">${ltr(money(best.total))}</span></div>
        ${best.missing.length ? `<p class="tag-tip" style="margin:10px 0 0">⚠️ ${L(`${best.missing.length} מוצרים לא נמכרים כאן ונספרו לפי מחיר ממוצע`, `${best.missing.length} items are not sold here and were counted at an average price`)}</p>` : ''}</section>`
        : `<section class="card"><div class="card-h"><h2>🚀 ${L('מתחילים', 'Get started')}</h2></div><div class="settings">
          <button class="set-row" data-go="list"><span class="e">📝</span><span><b>${L('בונים רשימת קניות', 'Build a shopping list')}</b><small>${L(`${D().catalog.length} מוצרים ב־${new Set(D().catalog.map(p => p.cat)).size} מחלקות`, `${D().catalog.length} products in ${new Set(D().catalog.map(p => p.cat)).size} aisles`)}</small></span><span>←</span></button>
          <button class="set-row" data-act="sample"><span class="e">🧺</span><span><b>${L('סל לדוגמה', 'Sample basket')}</b><small>${L('10 מוצרים שכולם קונים', '10 products everyone buys')}</small></span><span>←</span></button></div></section>`}
      <section class="card"><div class="card-h"><h2>📉 ${L('ירדו במחיר השבוע', 'Dropped in price this week')}</h2><button class="link-btn" data-go="alerts">${L('להתראות', 'To alerts')} ←</button></div>
        <ul class="list">${drops.map(d => `<li class="item"><span class="i-main"><span class="t-emoji" aria-hidden="true">${CAT[d.p.cat][0]}</span><span class="t-txt"><b>${esc(d.p.n)}</b><span class="meta"><span><s>${ltr(money(d.from))}</s> → <b class="mint-t">${ltr(money(d.to))}</b></span><span class="pill mint">-${Math.round((1 - d.to / d.from) * 100)}%</span></span></span></span>
          <button class="i-btn" data-act="add" data-c="${d.code}" aria-label="${L('הוספה לרשימה', 'Add to list')}: ${esc(d.p.n)}" title="${L('הוספה לרשימה', 'Add to list')}">➕</button></li>`).join('')}</ul></section>
      <p class="foot-note">${D().meta.demo ? `🧪 ${L(`נתוני הדגמה בפורמט של קבצי המחירים שהרשתות מפרסמות לפי חוק. עודכן ${K().fmtDate(D().meta.generatedAt)}`, `Demo data in the format of the price files chains publish by law. Updated ${K().fmtDate(D().meta.generatedAt)}`)}` : `🧾 ${L(`מחירים אמיתיים מקבצי שקיפות המחירים שהרשתות מפרסמות לפי חוק. עודכן ${K().fmtDate(D().meta.generatedAt)}`, `Real prices from the price transparency files chains publish by law. Updated ${K().fmtDate(D().meta.generatedAt)}`)}`}</p>`;
    }
  };

  /* ---------- list ---------- */
  const listV = {
    shell: () => `<div class="page-h"><h1>📝 ${K().L('רשימת קניות', 'Shopping list')}</h1><div class="page-btns">${list.length ? `<button class="btn soft" data-act="share" style="min-height:42px;padding:0 14px">📤<span class="bt"> ${K().L('שיתוף', 'Share')}</span></button><button class="btn soft" data-act="clear" style="min-height:42px;padding:0 14px">🧹<span class="bt"> ${K().L('ניקוי', 'Clear')}</span></button>` : ''}</div></div>
      <div class="add-bar"><span aria-hidden="true" style="padding-inline-start:8px">🔎</span><input id="q" type="search" autocomplete="off" value="${K().esc(q)}" aria-label="${K().L('חיפוש מוצר', 'Search a product')}" placeholder="${K().L('חלב, לחם, ביצים...', 'Milk, bread, eggs...')}"></div><div id="dyn"></div>`,
    body() {
      const { L, esc, money, chips } = K();
      const res = D().catalog.filter(p => (cat === 'all' || p.cat === cat) && (!q || p.n.includes(q) || p.c.includes(q))).slice(0, q || cat !== 'all' ? 40 : 0);
      const total = compare()[0]?.total || 0;
      return `${chips('cat', [['all', `🛒 ${L('הכל', 'All')}`], ...Object.keys(CAT).map(k => [k, `${CAT[k][0]} ${cname(k)}`])], cat, 'scroll')}
        ${res.length ? `<ul class="list results">${res.map(p => { const on = list.find(i => i.c === p.c); return `<li class="item"><span class="i-main"><span class="t-emoji" aria-hidden="true">${CAT[p.cat][0]}</span><span class="t-txt"><b>${esc(p.n)}</b><span class="meta"><span>${L('מ־', 'from ')}${ltr(money(p.lo))}</span><span>${esc(p.s)}</span></span></span></span><button class="i-btn ${on ? 'on' : ''}" data-act="add" data-c="${p.c}" aria-label="${on ? L('עוד אחד', 'One more') : L('הוספה', 'Add')}: ${esc(p.n)}">${on ? `<b>${on.n}</b>` : '➕'}</button></li>`; }).join('')}</ul>`
        : (q ? `<div class="card empty"><span class="big">🤷</span>${L('לא מצאתי מוצר כזה. אפשר לנסות מילה אחרת.', 'No such product. Try another word.')}</div>` : '')}
        <h3 class="group-t">🧺 ${L('הרשימה שלי', 'My list')} <span class="n">${list.length}</span></h3>
        ${list.length ? `<ul class="list">${list.map(it => { const p = prod(it.c); if (!p) return ''; const t = trend(it.c); return `<li class="item"><span class="i-main"><span class="t-emoji" aria-hidden="true">${CAT[p.cat][0]}</span><span class="t-txt"><b>${esc(p.n)}</b><span class="meta"><span>${ltr(money(minPrice(it.c)))} ${L('הכי זול', 'cheapest')}</span>${t && Math.abs(t.pct) >= 1 ? `<span class="${t.pct < 0 ? 'mint-t' : 'due-late'}">${t.pct < 0 ? '📉' : '📈'} ${Math.abs(t.pct).toFixed(0)}%</span>` : ''}</span></span></span>
          <span class="qty" role="group" aria-label="${L('כמות', 'Quantity')}"><button class="i-btn sm" data-act="qty" data-c="${it.c}" data-d="-1" aria-label="${L('פחות', 'Less')}">−</button><b aria-live="polite">${it.n}</b><button class="i-btn sm" data-act="qty" data-c="${it.c}" data-d="1" aria-label="${L('עוד', 'More')}">+</button></span></li>`; }).join('')}</ul>
          <div class="card row" style="justify-content:space-between"><span>${L('בסופר הכי זול', 'At the cheapest store')}</span><span class="big-n">${ltr(money(total))}</span><button class="btn primary" data-go="compare">⚖️ ${L('השוואה', 'Compare')}</button></div>`
        : `<div class="card empty"><span class="big">🧺</span>${L('הרשימה ריקה. מחפשים מוצר למעלה או בוחרים מחלקה.', 'The list is empty. Search above or pick an aisle.')}<div style="margin-top:12px"><button class="btn soft" data-act="sample">🧺 ${L('סל לדוגמה', 'Sample basket')}</button></div></div>`}`;
    },
    after(root) { const i = root.querySelector('#q'); if (i && !i.dataset.on) { i.dataset.on = 1; i.oninput = () => { q = i.value.trim(); K().refresh(); }; } }
  };

  /* ---------- compare ---------- */
  const compareV = {
    body() {
      const { L, esc, money, chips, empty } = K();
      const cities = [...new Set(D().stores.map(s => s.city))].sort((a, b) => a.localeCompare(b, 'he'));
      if (!list.length) return `<div class="page-h"><h1>⚖️ ${L('השוואה', 'Compare')}</h1></div>` + empty('⚖️', L('קודם מוסיפים מוצרים לרשימה.', 'Add products to the list first.'), `<button class="btn primary" data-go="list">📝 ${L('לרשימה', 'To the list')}</button> <button class="btn soft" data-act="sample">🧺 ${L('סל לדוגמה', 'Sample basket')}</button>`);
      const rows = compare(), mx = Math.max(...rows.map(r => r.total), 1), mn = rows[0]?.total || 0;
      return `<div class="page-h"><h1>⚖️ ${L('השוואה', 'Compare')}</h1></div>
        <div class="card loc"><div class="row"><button class="btn ${pos ? 'primary' : 'soft'}" data-act="locate">📍 ${pos ? L('לפי המיקום שלי', 'By my location') : L('סופרים לידי', 'Stores near me')}</button>
          <select id="city" aria-label="${L('עיר', 'City')}" class="grow"><option value="">${L('כל הערים', 'All cities')}</option>${cities.map(c => `<option ${c === city && !pos ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></div>
          ${pos ? `<div style="margin-top:10px">${chips('rad', [[2, '2 ' + L('ק״מ', 'km')], [5, '5 ' + L('ק״מ', 'km')], [10, '10 ' + L('ק״מ', 'km')], [25, '25 ' + L('ק״מ', 'km')]], radius)}</div>` : ''}</div>
        ${rows.length ? `<div id="map" class="map" aria-label="${L('מפת הסופרים', 'Map of the stores')}"></div>
        <div class="row" style="margin:14px 0 6px"><h3 class="group-t grow" style="margin:0">🏪 ${rows.length} ${L('סופרים', 'stores')}</h3>${pos ? chips('sort', [['total', L('לפי מחיר', 'By price')], ['km', L('לפי מרחק', 'By distance')]], sort) : ''}</div>
        <ol class="list rank">${rows.slice(0, 25).map((r, i) => `<li class="item ${i === 0 && sort === 'total' ? 'win' : ''}" style="--i:${i}"><button class="i-main" data-act="store" data-k="${r.s.k}"><span class="medal" aria-hidden="true">${sort === 'total' ? (['🥇', '🥈', '🥉'][i] || `<small>${i + 1}</small>`) : '🏪'}</span><span class="t-txt grow"><b>${esc(r.s.n)}</b><span class="meta"><span><span class="chain-dot sm" style="background:${chain(r.s.c).color}"></span> ${esc(chain(r.s.c).name)}</span><span>${esc(r.s.city)}</span>${r.s.km != null ? `<span>📍 ${r.s.km.toFixed(1)} ${L('ק״מ', 'km')}</span>` : ''}${r.missing.length ? `<span class="due-late">⚠️ ${L(`חסרים ${r.missing.length}`, `${r.missing.length} missing`)}</span>` : ''}</span>
          <span class="tbar"><i style="--w:${Math.round(r.total / mx * 100)}%"></i></span></span><span class="price"><b>${ltr(money(r.total))}</b>${i && r.total > mn ? `<small>+${ltr(money(r.total - mn))}</small>` : ''}</span></button></li>`).join('')}</ol>`
        : empty('🗺️', L('אין סופרים בטווח הזה. אפשר להגדיל את הטווח או לבחור עיר.', 'No stores in this range. Widen the range or pick a city.'))}
        <section class="card"><h2 style="margin-bottom:8px">✂️ ${L('לפצל בין שני סופרים?', 'Split between two stores?')}</h2>${splitHtml(rows)}</section>`;
    },
    after(root) {
      const c = root.querySelector('#city'); if (c && !c.dataset.on) { c.dataset.on = 1; c.onchange = () => { city = c.value; pos = null; save(); K().refresh(); }; }
      drawMap(root.querySelector('#map'));
    }
  };
  function splitHtml(rows) {
    const { L, esc, money } = K(); const top = rows.filter(r => !r.missing.length).slice(0, 6);
    if (top.length < 2) return `<p class="muted">${L('צריך לפחות שני סופרים עם כל המוצרים.', 'You need at least two stores with every product.')}</p>`;
    let best = null;
    for (let i = 0; i < top.length; i++) for (let j = i + 1; j < top.length; j++) {
      const a = top[i].s.k, b = top[j].s.k; let t = 0;
      list.forEach(it => { const p = D().prices[it.c].s; t += Math.min(p[a], p[b]) * it.n; });
      if (!best || t < best.t) best = { t, a: top[i].s, b: top[j].s };
    }
    const gain = top[0].total - best.t;
    return gain > 2 ? `<p>${L('אם קונים כל מוצר איפה שהוא הכי זול בין', 'Buying each product where it is cheapest between')} <b>${esc(best.a.n)}</b> ${L('ל', 'and')}<b>${esc(best.b.n)}</b>, ${L('הסל יעלה', 'the basket costs')} <b>${ltr(money(best.t))}</b>, ${L('כלומר עוד', 'that is')} <b class="mint-t">${ltr(money(gain))}</b> ${L('חיסכון.', 'more saved.')}</p>`
      : `<p class="muted">${L('לא שווה לפצל: ההפרש קטן מ־2 ₪. הכי משתלם לקנות הכל בסופר הראשון.', 'Not worth splitting: the gap is under ₪2. Buy everything at the first store.')}</p>`;
  }
  function drawMap(el) {
    if (map) { try { map.remove(); } catch { } map = null; }
    if (!el || !window.L) { if (el) el.innerHTML = `<div class="empty">🗺️ ${K().L('המפה לא נטענה. אפשר להמשיך עם הרשימה.', 'The map did not load. The list below still works.')}</div>`; return; }
    const rows = compare().slice(0, 25);
    map = window.L.map(el, { zoomControl: true, attributionControl: true, scrollWheelZoom: false });
    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '© OpenStreetMap' }).addTo(map);
    const pts = [];
    rows.forEach((r, i) => {
      const m = window.L.marker([r.s.lat, r.s.lng], { icon: window.L.divIcon({ className: 'pin', html: `<span style="--c:${chain(r.s.c).color}">${i < 3 && sort === 'total' ? ['🥇', '🥈', '🥉'][i] : '🛒'}</span>`, iconSize: [34, 34], iconAnchor: [17, 30] }) }).addTo(map);
      m.bindPopup(`<b>${K().esc(r.s.n)}</b><br>${K().esc(r.s.a)}<br>${K().money(r.total)}`); pts.push([r.s.lat, r.s.lng]);
    });
    if (pos) { window.L.circleMarker([pos.lat, pos.lng], { radius: 8, color: '#1b2d5c', fillColor: '#7cc4ef', fillOpacity: 1 }).addTo(map).bindPopup(K().L('את/ה כאן', 'You are here')); pts.push([pos.lat, pos.lng]); }
    pts.length ? map.fitBounds(pts, { padding: [30, 30], maxZoom: 14 }) : map.setView([32.08, 34.8], 9);
  }

  /* ---------- alerts ---------- */
  const alerts = {
    body() {
      const { L, esc, money, empty } = K(), codes = [...new Set([...list.map(i => i.c), ...Object.keys(watch)])];
      return `<div class="page-h"><h1>🔔 ${L('התראות מחיר', 'Price alerts')}</h1><div class="page-btns"><button class="btn soft" data-act="notify" style="min-height:42px;padding:0 14px">📲<span class="bt"> ${L('התראות בטלפון', 'Phone alerts')}</span></button></div></div>
        <p class="tag-tip">${L('קובעים מחיר יעד לכל מוצר. כשהמחיר הכי זול יורד אליו, מקבלים התראה.', 'Set a target price for each product. When the cheapest price drops to it, you get an alert.')}</p>
        ${codes.length ? `<ul class="list">${codes.map(c => { const p = prod(c); if (!p) return ''; const t = trend(c), mn = minPrice(c), tg = watch[c], hit = tg && mn <= tg; return `<li class="item ${hit ? 'win' : ''}"><span class="i-main"><span class="t-emoji" aria-hidden="true">${hit ? '🔔' : CAT[p.cat][0]}</span><span class="t-txt grow"><b>${esc(p.n)}</b><span class="meta"><span>${L('עכשיו', 'Now')} ${ltr(money(mn))}</span>${tg ? `<span class="${hit ? 'mint-t' : ''}">🎯 ${ltr(money(tg))}</span>` : ''}${t ? `<span class="${t.pct < 0 ? 'mint-t' : t.pct > 0 ? 'due-late' : ''}">${t.pct < 0 ? '📉' : t.pct > 0 ? '📈' : '➖'} ${Math.abs(t.pct).toFixed(1)}% ${L('בשבוע', 'this week')}</span>` : ''}</span></span>
          ${t ? `<span class="${t.pct <= 0 ? 'mint-t' : 'blush-t'}">${spark(t.line)}</span>` : ''}</span><button class="i-btn" data-act="target" data-c="${c}" aria-label="${L('מחיר יעד ל', 'Target price for ')}${esc(p.n)}" title="${L('מחיר יעד', 'Target price')}">🎯</button></li>`; }).join('')}</ul>`
        : empty('🔔', L('מוסיפים מוצרים לרשימה, ואז קובעים להם מחיר יעד כאן.', 'Add products to the list, then set target prices here.'), `<button class="btn primary" data-go="list">📝 ${L('לרשימה', 'To the list')}</button>`)}`;
    }
  };
  function targetSheet(c) {
    const { L, esc, sheet, money } = K(), p = prod(c), t = trend(c), mn = minPrice(c);
    sheet(() => `<h2 id="sheet-title">🎯 ${esc(p.n)}</h2>
      ${t ? `<div class="chart mint-t">${spark(t.line, 480, 120)}</div><p class="muted" style="text-align:center;margin:4px 0 12px">${L('ממוצע הרשתות ב־30 הימים האחרונים', 'Chain average over the last 30 days')}</p>` : ''}
      <form class="form" data-form="target" data-c="${c}"><label class="field"><span>${L('מחיר יעד בשקלים', 'Target price in ₪')}</span><input type="number" name="t" step="0.1" min="0.1" value="${watch[c] || (mn * .9).toFixed(1)}" required><small class="hint">${L('הכי זול עכשיו', 'Cheapest now')}: ${money(mn)}</small></label>
      <div class="actions"><button class="btn primary">🔔 ${L('שמירת התראה', 'Save alert')}</button>${watch[c] ? `<button type="button" class="btn soft" data-act="untarget" data-c="${c}">🔕 ${L('ביטול ההתראה', 'Remove alert')}</button>` : ''}</div></form>`);
  }
  function storeSheet(k) {
    const { L, esc, sheet, money } = K(), s = D().stores.find(x => x.k === k); if (!s) return;
    sheet(() => `<h2 id="sheet-title">🏪 ${esc(s.n)}</h2><p class="muted" style="margin-top:-8px">${esc(s.a)}, ${esc(s.city)}</p>
      <ul class="list">${list.map(it => { const p = prod(it.c), pr = D().prices[it.c].s[k], mn = minPrice(it.c); return `<li class="item"><span class="i-main"><span class="t-txt grow"><b>${esc(p.n)} ${it.n > 1 ? `× ${it.n}` : ''}</b></span><span>${pr == null ? `<span class="due-late">${L('לא נמכר כאן', 'Not sold here')}</span>` : `${ltr(money(pr * it.n))} ${pr <= mn ? '🏆' : ''}`}</span></span></li>`; }).join('')}</ul>
      <div class="actions" style="margin-top:12px"><a class="btn primary" href="https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lng}" target="_blank" rel="noopener">🧭 ${L('ניווט לסופר', 'Navigate')}</a><button class="btn soft" data-act="close">${L('סגירה', 'Close')}</button></div>`);
  }
  function add(c) {
    const { L, toast, refresh } = K(), it = list.find(i => i.c === c);
    it ? it.n++ : list.push({ c, n: 1 }); save(); refresh();
    if (!it) toast(`🛒 ${K().esc(prod(c).n)} ${L('נוסף', 'added')}`);
  }
  function checkAlerts() {
    const hits = Object.keys(watch).filter(c => watch[c] && minPrice(c) <= watch[c]);
    if (!hits.length || !('Notification' in window) || Notification.permission !== 'granted') return;
    const seen = K().store.get('seen', {}), fresh = hits.filter(c => seen[c] !== minPrice(c)); if (!fresh.length) return;
    fresh.forEach(c => { seen[c] = minPrice(c); try { new Notification('Sali 🔔', { body: `${prod(c).n}: ${K().money(minPrice(c))}`, icon: 'icon-192.png' }); } catch { } });
    K().store.set('seen', seen);
  }

  window.APP = {
    id: 'sali', name: 'Sali', repo: 'sali',
    sub: ['איפה הסל הכי זול', 'Where is it cheapest'],
    title: ['Sali · איפה הסל הכי זול', 'Sali · Where is my basket cheapest'],
    desc: ['Sali: בונים רשימת קניות ורואים באיזה סופר קרוב היא הכי זולה, עם התראות על ירידות מחיר.', 'Sali: build a shopping list and see which nearby supermarket sells it cheapest, with price drop alerts.'],
    tagline: ['בונים רשימה פעם אחת, משווים בכל הסופרים', 'Build a list once, compare every supermarket'],
    privacy: { he: 'הרשימה, ההתראות והעיר נשמרים רק בדפדפן שלך. המיקום משמש רק במכשיר כדי לחשב מרחק לסופרים ולא נשלח לשום מקום. המפה נטענת מ־OpenStreetMap.', en: 'Your list, alerts and city are kept only in your browser. Your location is used only on the device to measure distance to stores and is never sent anywhere. The map loads from OpenStreetMap.' },
    terms: window.SALI && window.SALI.meta.demo ? { he: 'הנתונים באתר הם נתוני הדגמה במבנה של קבצי המחירים שהרשתות מחויבות לפרסם, והרשתות בהם אינן אמיתיות. לפני קנייה כדאי לבדוק את המחיר בסופר.', en: 'The prices on the site are demo data in the shape of the price files chains must publish, and the chains in it are not real. Check the price in the store before buying.' } : { he: 'המחירים נלקחים פעם ביום מהקבצים שהרשתות מחויבות לפרסם לפי חוק שקיפות המחירים, ממספר סניפים בכל עיר. המחיר בסניף שלך או במבצע יכול להיות שונה, ולכן לפני קנייה כדאי לבדוק בסופר.', en: 'Prices are taken once a day from the files chains must publish under the price transparency law, from a few branches in each city. The price in your branch or in a promotion can differ, so check in the store before buying.' },
    a11yLimits: { he: ['המפה היא תוספת. כל המידע שבה מופיע גם ברשימת הסופרים שמתחתיה'], en: ['The map is extra. Everything on it is also in the store list below it'] },
    help: [['📝', 'בונים רשימה', 'מחפשים מוצר או עוברים לפי מחלקות, וקובעים כמות.', 'Build a list', 'Search for a product or browse by aisle, and set the quantity.'],
      ['📍', 'בוחרים איפה', 'לפי המיקום שלך עם טווח בקילומטרים, או לפי עיר.', 'Choose where', 'By your location with a range in km, or by city.'],
      ['⚖️', 'רואים מי הכי זול', 'דירוג של כל הסופרים, מפה, והאם שווה לפצל בין שניים.', 'See who is cheapest', 'A ranking of every store, a map, and whether splitting between two is worth it.'],
      ['🔔', 'מחכים לירידה', 'קובעים מחיר יעד ומקבלים התראה כשהמחיר יורד אליו.', 'Wait for a drop', 'Set a target price and get an alert when the price reaches it.']],
    views: [{ id: 'home', icon: '🏠', he: 'בית', en: 'Home', ...home }, { id: 'list', icon: '📝', he: 'רשימה', en: 'List', ...listV }, { id: 'compare', icon: '⚖️', he: 'השוואה', en: 'Compare', ...compareV }, { id: 'alerts', icon: '🔔', he: 'התראות', en: 'Alerts', ...alerts }],
    badges: () => ({ list: list.length, alerts: Object.keys(watch).filter(c => watch[c] && minPrice(c) <= watch[c]).length }),
    fab: t => t === 'home' || t === 'compare' ? K().L('הוספת מוצר', 'Add a product') : null,
    onFab() { K().go('list'); setTimeout(() => document.getElementById('q')?.focus(), 250); },
    onChip(g, v) { if (g === 'cat') { cat = v; K().refresh(); } if (g === 'rad') { radius = +v; K().refresh(); } if (g === 'sort') { sort = v; K().refresh(); } },
    init() {
      list = K().store.get('list', []); watch = K().store.get('watch', {}); city = K().store.get('city', '');
      // products leave the catalog over time (and the demo products are gone), so drop what no longer exists
      const has = c => D().catalog.some(p => p.c === c);
      const n = list.length + Object.keys(watch).length;
      list = list.filter(i => has(i.c)); watch = Object.fromEntries(Object.entries(watch).filter(([c]) => has(c)));
      if (list.length + Object.keys(watch).length !== n) save();
      setTimeout(checkAlerts, 1500);
    },
    forms: { target(f, d) { const c = f.dataset.c, t = +d.get('t'); watch[c] = t; save(); K().closeSheet(); K().refresh(); K().toast(minPrice(c) <= t ? K().L('🔔 המחיר כבר ביעד!', '🔔 The price is already at your target!') : K().L('🎯 נודיע כשהמחיר ירד', '🎯 We will let you know when it drops')); checkAlerts(); } },
    acts: {
      add(a) { add(a.dataset.c); },
      qty(a) { const it = list.find(i => i.c === a.dataset.c); if (!it) return; it.n += +a.dataset.d; if (it.n <= 0) { const i = list.indexOf(it), p = prod(it.c); list.splice(i, 1); K().toast(`🗑️ ${K().esc(p.n)} ${K().L('הוסר', 'removed')}`, { undo: () => { it.n = 1; list.splice(i, 0, it); save(); K().refresh(); } }); } save(); K().refresh(); },
      clear() { const old = list; list = []; save(); K().go('list', false); K().toast(K().L('🧹 הרשימה נוקתה', '🧹 List cleared'), { undo: () => { list = old; save(); K().go('list', false); } }); },
      sample() { const pick = ['dairy', 'bakery', 'produce', 'pantry', 'drinks', 'meat', 'home', 'snacks', 'frozen', 'dairy']; const used = new Set(list.map(i => i.c)); pick.forEach(c => { const p = D().catalog.find(x => x.cat === c && x.nc >= Math.min(3, D().meta.chains.length) && !used.has(x.c)); if (p) { used.add(p.c); list.push({ c: p.c, n: 1 }); } }); save(); K().toast(K().L('🧺 הסל לדוגמה נוסף', '🧺 Sample basket added')); K().go('compare'); },
      share() { const t = list.map(i => `• ${prod(i.c).n}${i.n > 1 ? ' × ' + i.n : ''}`).join('\n'); const best = compare()[0]; const msg = `🛒 ${K().L('רשימת קניות', 'Shopping list')}\n${t}${best ? `\n\n🏆 ${best.s.n}: ${K().money(best.total)}` : ''}`; navigator.share ? navigator.share({ text: msg }).catch(() => { }) : K().copy(msg, K().L('📋 הרשימה הועתקה', '📋 List copied')); },
      locate(a) {
        if (pos) { pos = null; K().refresh(); return; }
        if (!navigator.geolocation) { K().toast(K().L('📍 הדפדפן לא תומך במיקום', '📍 Location is not supported')); return; }
        a.disabled = true; a.textContent = '⏳';
        navigator.geolocation.getCurrentPosition(p => { pos = { lat: p.coords.latitude, lng: p.coords.longitude }; sort = 'total'; K().refresh(); if (!stores().length) K().toast(K().L('🗺️ אין סופרים בטווח, אפשר להגדיל אותו', '🗺️ No stores in range, try a wider one')); },
          () => { K().toast(K().L('📍 לא קיבלנו מיקום. אפשר לבחור עיר', '📍 No location. You can pick a city')); K().refresh(); }, { timeout: 10000 });
      },
      store(a) { storeSheet(a.dataset.k); }, target(a) { targetSheet(a.dataset.c); },
      untarget(a) { delete watch[a.dataset.c]; save(); K().closeSheet(); K().refresh(); K().toast(K().L('🔕 ההתראה בוטלה', '🔕 Alert removed')); },
      async notify() {
        if (!('Notification' in window)) { K().toast(K().L('📲 הדפדפן לא תומך בהתראות', '📲 This browser does not support notifications')); return; }
        const r = await Notification.requestPermission();
        K().toast(r === 'granted' ? K().L('📲 התראות הופעלו. נבדוק בכל כניסה לאתר', '📲 Alerts on. We check every time you open the site') : K().L('🔕 ההתראות חסומות בהגדרות הדפדפן', '🔕 Notifications are blocked in the browser settings'));
        if (r === 'granted') checkAlerts();
      }
    }
  };
})();
