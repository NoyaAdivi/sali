// Small motion helpers: hash routing, scroll reveal, count-up numbers and pastel confetti.
// Everything respects "stop animations" in the accessibility menu and the system reduce-motion setting.
import { useEffect, useState } from 'react';

export const calm = () => document.documentElement.classList.contains('a11y-still') || matchMedia('(prefers-reduced-motion: reduce)').matches;

export function useRoute() {
  const parse = () => {
    const [path, q = ''] = (location.hash.slice(1) || '/').split('?');
    return { path, parts: path.split('/').filter(Boolean), query: new URLSearchParams(q) };
  };
  const [r, setR] = useState(parse);
  useEffect(() => {
    const on = () => { setR(parse()); scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' }); };
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);
  return r;
}

/** fades cards in as they scroll into view */
export function useReveal(dep: unknown) {
  useEffect(() => {
    if (calm() || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((list) => list.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
    const t = setTimeout(() => document.querySelectorAll('main .reveal:not(.in)').forEach((el, i) => {
      (el as HTMLElement).style.setProperty('--d', `${(i % 5) * 60}ms`);
      io.observe(el);
    }), 30);
    return () => { clearTimeout(t); io.disconnect(); };
  }, [dep]);
}

export function useCountUp(target: number, ms = 1100) {
  const [v, setV] = useState(calm() ? target : 0);
  useEffect(() => {
    if (calm()) { setV(target); return; }
    let raf = 0; const t0 = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / ms);
      setV(target * (1 - (1 - k) ** 3));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return v;
}

const PASTEL = ['#FFB4A2', '#8B7BFF', '#9EE6C3', '#FFD97A', '#9CCBFF', '#FFC6DA'];
export function confetti(x = innerWidth / 2, y = innerHeight / 3, n = 80) {
  if (calm()) return;
  const cv = document.createElement('canvas');
  cv.className = 'confetti'; cv.setAttribute('aria-hidden', 'true');
  const dpr = devicePixelRatio || 1; cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
  document.body.append(cv);
  const g = cv.getContext('2d')!; g.scale(dpr, dpr);
  const bits = Array.from({ length: n }, () => ({ x, y, vx: (Math.random() - 0.5) * 13, vy: -Math.random() * 13 - 3, r: Math.random() * 6 + 4,
    a: Math.random() * 6, va: (Math.random() - 0.5) * 0.3, c: PASTEL[Math.floor(Math.random() * PASTEL.length)], round: Math.random() < 0.4 }));
  const t0 = performance.now();
  const step = (now: number) => {
    const t = now - t0; g.clearRect(0, 0, innerWidth, innerHeight);
    for (const b of bits) {
      b.vy += 0.32; b.vx *= 0.985; b.x += b.vx; b.y += b.vy; b.a += b.va;
      g.save(); g.globalAlpha = Math.max(0, 1 - t / 2400); g.translate(b.x, b.y); g.rotate(b.a); g.fillStyle = b.c;
      if (b.round) { g.beginPath(); g.arc(0, 0, b.r / 2, 0, 7); g.fill(); } else g.fillRect(-b.r / 2, -b.r / 4, b.r, b.r / 2);
      g.restore();
    }
    if (t < 2400) requestAnimationFrame(step); else cv.remove();
  };
  requestAnimationFrame(step);
}

/** soft ripple on every .btn press */
export function installRipples() {
  addEventListener('pointerdown', (e) => {
    const b = (e.target as HTMLElement).closest?.('.btn, .chip') as HTMLElement | null;
    if (!b || calm()) return;
    const r = b.getBoundingClientRect(), s = document.createElement('span');
    s.className = 'ripple';
    s.style.left = `${e.clientX - r.left}px`; s.style.top = `${e.clientY - r.top}px`;
    b.append(s); setTimeout(() => s.remove(), 650);
  });
}
