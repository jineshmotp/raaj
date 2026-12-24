import { useEffect, useRef } from 'react';
import { reduce } from './util.js';

// Mouse or finger drag on an element: start(), move(px), end(px). The click that ends a drag is cancelled.
export function useDrag(ref, handlers, enabled = () => true) {
  const h = useRef(handlers);
  useEffect(() => { h.current = handlers; });
  useEffect(() => {
    const el = ref.current; if (!el || !enabled()) return undefined;
    const c = new AbortController(), on = (t, type, f, o) => t.addEventListener(type, f, { signal: c.signal, ...o });
    let x0 = null, moved = false, dx = 0;
    on(el, 'dragstart', (e) => e.preventDefault());
    on(el, 'pointerdown', (e) => { if (e.button) return; x0 = e.clientX; moved = false; dx = 0; h.current.start?.(); });
    on(window, 'pointermove', (e) => { if (x0 === null) return; dx = e.clientX - x0; if (Math.abs(dx) > 6) moved = true; if (moved) h.current.move?.(dx); });
    const up = () => { if (x0 === null) return; x0 = null; if (moved) h.current.end?.(dx); };
    on(window, 'pointerup', up); on(window, 'pointercancel', up);
    on(el, 'click', (e) => { if (moved) { moved = false; e.preventDefault(); e.stopPropagation(); } }, { capture: true });
    return () => c.abort();
  }, []); // eslint-disable-line
}

// A row that scrolls by itself without an end. Its children come in equal copies, marked data-copy="0", "1", "2"...
// It waits while a visitor drags, scrolls or tabs through it. speed: px in a millisecond.
// Returns step(1 or -1), to the next or previous child, and show(child), which brings a child of copy 1 to the start of the row.
export function useRoll(ref, speed = .04) {
  const m = useRef({ pos: 0, loop: 0, hold: 0, held: false, from: 0 }).current;
  useEffect(() => {
    const r = ref.current, c = new AbortController(), o = { signal: c.signal, passive: true };
    let raf = 0, last = 0, seen = false, wide = innerWidth;
    const measure = () => {
      const at = (k) => r.querySelector(`[data-copy="${k}"]`).offsetLeft, was = m.loop ? (m.pos - m.loop) / m.loop : 0;
      m.loop = at(2) - at(1); m.pos = m.loop * (1 + was); r.scrollLeft = m.pos;
    };
    measure(); addEventListener('resize', () => { if (innerWidth !== wide) { wide = innerWidth; measure(); } }, o);
    const roll = (t) => {
      const dt = Math.min(60, t - (last || t)); last = t;
      if (!m.held && t > m.hold) {
        if (!reduce && !document.hidden && !r.querySelector(':focus-visible')) m.pos += dt * speed;
        m.pos = m.loop + ((m.pos - m.loop) % m.loop + m.loop) % m.loop;
        if (Math.abs(r.scrollLeft - m.pos) > .4) r.scrollLeft = m.pos;
      }
      raf = requestAnimationFrame(roll);
    };
    const watch = (on) => { if (on === seen) return; seen = on; last = 0; cancelAnimationFrame(raf); if (on) raf = requestAnimationFrame(roll); };
    let io; if ('IntersectionObserver' in window) { io = new IntersectionObserver((es) => watch(es[es.length - 1].isIntersecting)); io.observe(r); } else watch(true);
    r.addEventListener('scroll', () => { if (Math.abs(r.scrollLeft - m.pos) > 2) { m.pos = r.scrollLeft; m.hold = Math.max(m.hold, performance.now() + 1200); } }, o);
    r.addEventListener('pointerdown', () => { m.held = true; }, o);
    ['pointerup', 'pointercancel'].forEach((e) => addEventListener(e, (x) => { if (x.pointerType !== 'touch') m.held = false; }, o));
    ['touchend', 'touchcancel'].forEach((e) => addEventListener(e, () => { if (m.held) { m.held = false; m.hold = performance.now() + 600; } }, o));
    return () => { c.abort(); io?.disconnect(); cancelAnimationFrame(raf); };
  }, [ref, m, speed]);
  useDrag(ref, { start: () => { m.from = ref.current.scrollLeft; }, move: (d) => { ref.current.scrollLeft = m.from - d; } }, () => matchMedia('(pointer: fine)').matches);
  return useRef({
    step(d) {
      const r = ref.current, inset = r.firstElementChild.offsetLeft, at = m.loop + ((r.scrollLeft - m.loop) % m.loop + m.loop) % m.loop;
      r.scrollLeft = m.pos = at; m.hold = performance.now() + 3000;
      const stops = [...r.children].map((k) => k.offsetLeft - inset), to = d > 0 ? stops.find((x) => x > at + 8) : stops.findLast((x) => x < at - 8);
      r.scrollTo({ left: to, behavior: reduce ? 'auto' : 'smooth' });
    },
    show(child) {
      const r = ref.current; m.hold = performance.now() + 3000;
      r.scrollLeft = m.pos = child.offsetLeft - r.firstElementChild.offsetLeft;
    },
  }).current;
}

// A silent video that plays only while it is on the screen.
export function usePlayInView(ref) {
  useEffect(() => {
    const v = ref.current; v.muted = true;
    if (reduce || !('IntersectionObserver' in window)) return undefined;
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }), { threshold: .3 });
    io.observe(v); return () => io.disconnect();
  }, [ref]);
}
