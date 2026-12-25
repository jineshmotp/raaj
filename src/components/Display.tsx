import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { CHIPS, RAIL, type Choice, type Piece } from '../data/pieces.ts';
import { gsap } from '../lib/gsap.ts';
import { useDrag } from '../lib/hooks.ts';
import { clamp, reduce } from '../lib/util.ts';
import { Arrows, Call, WhatsApp } from './Links.tsx';

const SPEED = .05; // px in a millisecond

export type Filter = { cat: Choice; n: number };
type Moving = { pos: number; loop: number; hold: number; held: boolean; swing: number; from: number; picked: Piece | null };

// The rail moves by itself and never ends. It waits while a visitor drags, scrolls or has a piece open.
export default function Display({ filter, onChoose }: { filter: Filter; onChoose: (cat: Choice) => void }) {
  const { cat, n } = filter, rail = useRef<HTMLDivElement>(null);
  const [picked, setPicked] = useState<Piece | null>(null);
  const [loop, setLoop] = useState(0); // width of one copy of the pieces; 0 when they do not fill the screen, then one copy stands still
  const items = useMemo(() => RAIL.filter((p) => !cat || p.category === cat || (cat === 'rental jewellery' && p.rent)), [cat]);
  const m = useRef<Moving>({ pos: 0, loop: 0, hold: 0, held: false, swing: 0, from: 0, picked: null }).current; // the moving parts; no redraw needed
  useEffect(() => { m.picked = picked; }, [m, picked]);
  useLayoutEffect(() => { setPicked(null); }, [n]);

  // Three copies in a row make the loop; only the middle one is read out and reached with Tab.
  const copies = loop ? [0, 1, 2] : [1];
  useLayoutEffect(() => {
    const measure = () => {
      const r = rail.current!, own = r.querySelectorAll<HTMLElement>('[data-copy="1"]'), a = own[0], z = own[own.length - 1];
      const w = z.offsetLeft + z.offsetWidth - a.offsetLeft + parseFloat(getComputedStyle(r).columnGap); setLoop(w < r.clientWidth ? 0 : w);
    };
    measure(); let wide = innerWidth;
    const onResize = () => { if (innerWidth !== wide) { wide = innerWidth; measure(); } };
    addEventListener('resize', onResize); return () => removeEventListener('resize', onResize);
  }, [cat]);
  useLayoutEffect(() => { m.loop = loop; rail.current!.scrollLeft = loop; m.pos = m.swing = loop; }, [m, loop, n]);

  useLayoutEffect(() => { // a new choice slides in on its hooks
    if (!n || reduce) return;
    gsap.fromTo(rail.current!.children, { x: 260, rotation: -9 }, { x: 0, rotation: 0, duration: 1.1, stagger: .05, ease: 'elastic.out(1,.62)', overwrite: true });
  }, [n, loop]);

  useEffect(() => {
    const r = rail.current!, c = new AbortController(), o = { signal: c.signal, passive: true };
    let seen = false, raf = 0, last = 0, calm = 0;
    const roll = (t: number) => {
      const dt = Math.min(60, t - (last || t)); last = t;
      if (m.loop && !m.held && t > m.hold) {
        if (!reduce && !document.hidden && !m.picked && !r.querySelector(':focus-visible')) m.pos += dt * SPEED;
        const p = m.loop + ((m.pos - m.loop) % m.loop + m.loop) % m.loop; if (Math.abs(p - m.pos) > 1) m.swing += p - m.pos;
        m.pos = p; if (Math.abs(r.scrollLeft - p) > .4) r.scrollLeft = p;
      }
      raf = requestAnimationFrame(roll);
    };
    const watch = (on: boolean) => { if (on === seen) return; seen = on; last = 0; cancelAnimationFrame(raf); if (on) raf = requestAnimationFrame(roll); };
    let io: IntersectionObserver | undefined; if ('IntersectionObserver' in window) { io = new IntersectionObserver((es) => watch(es[es.length - 1].isIntersecting)); io.observe(r); } else watch(true);
    r.addEventListener('scroll', () => {
      if (Math.abs(r.scrollLeft - m.pos) > 2) { m.pos = r.scrollLeft; m.hold = performance.now() + 1200; }
      const v = clamp((r.scrollLeft - m.swing) * .35, -9, 9); m.swing = r.scrollLeft; if (reduce || Math.abs(v) < .9) return;
      // the pieces swing on their hooks as the rail slides
      gsap.to(r.children, { rotation: v, x: 0, duration: .35, overwrite: true }); clearTimeout(calm);
      calm = setTimeout(() => gsap.to(r.children, { rotation: 0, duration: 1.5, ease: 'elastic.out(1,.35)', stagger: .012, overwrite: true }), 70);
    }, o);
    r.addEventListener('pointerdown', () => { m.held = true; }, o);
    (['pointerup', 'pointercancel'] as const).forEach((e) => addEventListener(e, (x) => { if (x.pointerType !== 'touch') m.held = false; }, o));
    ['touchend', 'touchcancel'].forEach((e) => addEventListener(e, () => { if (m.held) { m.held = false; m.hold = performance.now() + 600; } }, o));
    return () => { c.abort(); io?.disconnect(); cancelAnimationFrame(raf); clearTimeout(calm); };
  }, [m]);
  useDrag(rail, { start: () => { m.from = rail.current!.scrollLeft; }, move: (d) => { rail.current!.scrollLeft = m.from - d; } }, () => matchMedia('(pointer: fine)').matches);
  const slide = (d: number) => { m.hold = performance.now() + 1200; rail.current!.scrollBy({ left: d * innerWidth * .6, behavior: reduce ? 'auto' : 'smooth' }); };

  return (
    <section className="display" id="display">
      <div className="wrap head"><h2>On the display. <span>Slide the rail.</span></h2><Arrows onStep={slide} back="Slide back" next="Slide forward" /></div>
      <div className="wrap chips" id="chips" role="group" aria-label="Show">
        {CHIPS.map(([v, name]) => <button key={v} aria-pressed={v === cat} onClick={() => onChoose(v)}>{name}</button>)}
      </div>
      <div className="rail-box">
        <div className={'rail' + (picked ? ' picked' : '')} id="rail" tabIndex={0} aria-label="Pieces on the rail" ref={rail}>
          {copies.map((k) => items.map((p) => {
            const on = picked === p;
            return (
              <button key={k + p.id} className={'piece' + (p.wide ? ' wide' : '') + (on ? ' on' : '')} data-copy={k} data-id={p.id} tabIndex={k === 1 ? undefined : -1} aria-hidden={k === 1 ? undefined : true} aria-pressed={on} onClick={() => setPicked(on ? null : p)}>
                <span className="pic"><i style={{ backgroundImage: `url('${p.image}')` }} /></span>{p.name}
              </button>
            );
          }))}
        </div>
      </div>
      <div className="wrap"><div className="tag" id="tag" aria-live="polite">
        {picked
          ? <><div><h3>{picked.name}</h3><p>{picked.description}{picked.rent ? ' To buy or on rent.' : ''}</p></div><p className="acts"><WhatsApp piece={picked}>Ask on WhatsApp</WhatsApp><Call>Call</Call></p></>
          : <><div><h3>Tap a piece to ask about it</h3><p>Looking for something else? Send us a photo and we will check the shelves.</p></div><p className="acts"><WhatsApp text="Hello Raaj Fancy, I am looking for something like this: ">Send a photo</WhatsApp></p></>}
      </div></div>
    </section>
  );
}
