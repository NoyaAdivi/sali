/* market.js: Sali's own motion layer for the "pastel market" design.
   - a little cart rolls under the greeting and products drop into it
   - a product you add flies into the List tab, which hops
   - prices and counters count up when a screen opens
   - receipt lines print one after the other
   Nothing here changes data or behavior, and it all stops for reduced motion. */
(() => {
  'use strict';
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const still = () => RM || document.documentElement.classList.contains('nk-still');
  const ITEMS = ['🍎', '🥖', '🧀', '🥛', '🍌', '🥑', '🍅', '🥕', '🍫', '🧃', '🥚', '🍇'];

  const CART = `<svg viewBox="0 0 84 64" aria-hidden="true">
    <path d="M4 8h10l8 34h46l8-26H20" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M22 16h52l-7 22H27z" fill="var(--mk-peach)" opacity=".9"/>
    <path d="M30 22v12M40 22v12M50 22v12M60 22v12" stroke="var(--mk-peach-d)" stroke-width="2" stroke-linecap="round" opacity=".55"/>
    <g class="wheel"><circle cx="30" cy="54" r="7" fill="var(--mk-butter)" stroke="currentColor" stroke-width="3"/><path d="M30 49v10M25 54h10" stroke="currentColor" stroke-width="2"/></g>
    <g class="wheel"><circle cx="64" cy="54" r="7" fill="var(--mk-butter)" stroke="currentColor" stroke-width="3"/><path d="M64 49v10M59 54h10" stroke="currentColor" stroke-width="2"/></g>
  </svg>`;

  /* ---------- the cart scene under the greeting ---------- */
  let dropTimer = null;
  function scene() {
    const hello = document.querySelector('.hello');
    if (!hello || hello.querySelector('.mk-scene') || still()) return;
    const s = document.createElement('div');
    s.className = 'mk-scene';
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = `<span class="mk-road"></span><span class="mk-cart" style="color:var(--mk-ink)">${CART}</span>`;
    hello.appendChild(s);
    const size = () => s.style.setProperty('--mk-w', s.clientWidth + 'px');
    size(); addEventListener('resize', size, { passive: true });
    clearInterval(dropTimer);
    dropTimer = setInterval(() => {
      if (!document.body.contains(s) || document.hidden) return;
      // the product is placed inside the cart, so it moves with it and lands in the basket
      const cart = s.querySelector('.mk-cart');
      const d = document.createElement('span');
      d.className = 'mk-drop';
      d.textContent = ITEMS[Math.floor(Math.random() * ITEMS.length)];
      d.style.left = (30 + Math.random() * 30) + '%';
      cart.appendChild(d);
      setTimeout(() => d.remove(), 2500);
    }, 1400);
  }

  /* ---------- numbers count up ---------- */
  function countUp(root) {
    if (still()) return;
    root.querySelectorAll('.big-n, .rank .price b, .ring b, .stat .n').forEach(el => {
      if (el.dataset.mk) return;
      el.dataset.mk = '1';
      const txt = el.textContent, m = txt.match(/\d[\d,]*(\.\d+)?/);
      if (!m) return;
      const target = parseFloat(m[0].replace(/,/g, '')), dec = (m[1] || '').length ? m[1].length - 1 : 0;
      if (!isFinite(target) || target === 0) return;
      const t0 = performance.now(), dur = 900;
      const step = now => {
        const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        const v = (target * e).toFixed(dec);
        el.textContent = txt.replace(m[0], dec ? Number(v).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) : Math.round(v).toLocaleString('en-US'));
        if (k < 1) requestAnimationFrame(step); else el.textContent = txt;
      };
      requestAnimationFrame(step);
    });
  }

  /* ---------- receipt lines print one after the other ---------- */
  function receipt(root) {
    root.querySelectorAll('.list.rank > .item').forEach((li, i) => li.style.setProperty('--i', Math.min(i, 14)));
  }

  /* ---------- a product flies into the List tab ---------- */
  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-act="add"], .results .i-btn:not(.on)');
    if (!btn || still()) return;
    const row = btn.closest('.item'), emo = row && row.querySelector('.t-emoji');
    const tab = document.querySelector('.tab[data-go="list"]');
    if (!emo || !tab || !tab.offsetParent) return; // on wide screens the bottom bar is hidden
    const a = emo.getBoundingClientRect(), b = tab.getBoundingClientRect();
    const f = document.createElement('span');
    f.className = 'mk-fly';
    f.textContent = emo.textContent;
    f.style.left = a.left + a.width / 2 - 14 + 'px';
    f.style.top = a.top + a.height / 2 - 14 + 'px';
    document.body.appendChild(f);
    requestAnimationFrame(() => {
      f.style.transform = `translate(${b.left + b.width / 2 - (a.left + a.width / 2)}px, ${b.top + b.height / 2 - (a.top + a.height / 2)}px) scale(.35) rotate(320deg)`;
      f.style.opacity = '0.2';
    });
    setTimeout(() => {
      f.remove();
      tab.classList.remove('mk-hop'); void tab.offsetWidth; tab.classList.add('mk-hop');
    }, 850);
  }, true);

  /* ---------- run after every screen render ---------- */
  // Screens are redrawn on every tap, so the entrance motion runs only when the visitor
  // actually moves to another screen. Otherwise the page would jump on every click.
  let lastView = null, enterTimer = null;
  function onRender() {
    const main = document.getElementById('main');
    if (!main) return;
    scene(); receipt(main);
    const view = location.hash.slice(1) || 'home';
    if (view !== lastView) {
      lastView = view;
      if (!still()) {
        main.classList.add('mk-enter');
        clearTimeout(enterTimer);
        enterTimer = setTimeout(() => main.classList.remove('mk-enter'), 1600);
        countUp(main);
      }
    }
  }
  const start = () => {
    const main = document.getElementById('main');
    if (!main) return;
    let queued = false;
    new MutationObserver(() => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; onRender(); }); } })
      .observe(main, { childList: true, subtree: true });
    onRender();
  };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start();
})();
