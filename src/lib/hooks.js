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
    on(el, 'click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); } }, { capture: true });
    return () => c.abort();
  }, []); // eslint-disable-line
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
