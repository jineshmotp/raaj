import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { SETS } from '../data/pieces.ts';
import { gsap } from '../lib/gsap.ts';
import { life, portrait, smileAt, type Portrait } from '../lib/alive.ts';
import { clamp, ease, reduce } from '../lib/util.ts';
import { Call, WhatsApp } from './Links.tsx';

// One model, four sarees. model-*.webp is the same photo with the silk recoloured; jewel-*.webp is that
// set's necklace photo, sized to her neck. Both have clear backgrounds and line up exactly.
const N = SETS.length;
const EVERY = 4000, REST = 8000; // ms: the look changes by itself; it waits longer after the visitor chose or swiped
const shift = (d: number) => `translateX(${[0, 74, 130][Math.abs(d)] * Math.sign(d)}%) scale(${d ? .74 : 1})`;
// d: place in the row. 0 is the middle, -1 and 1 the sides, -2 and 2 out of sight.
const looks = (d: number) => ({ transform: shift(d), transformOrigin: '50% 100%', filter: d ? 'blur(2.5px) saturate(.8)' : 'none', opacity: d === 0 ? 1 : Math.abs(d) === 1 ? .55 : 0, zIndex: d ? 1 : 3 });
const placeOf = (i: number, n: number, dir: number) => { let d = (i - n + N) % N; if (d > 2) d -= N; return d === 2 ? -2 * dir : d; };
const FIRST = SETS.map((_, i) => looks(placeOf(i, 0, 1))); // later places are set by hand, so React must see the same objects

// One of the four figures, and how far she has come alive (on: 0 to 1; since: when she came to the middle).
type Figure = { el: HTMLElement; body: HTMLImageElement; jewels: HTMLElement; canvas: HTMLCanvasElement; art: Portrait | null; tried: boolean; on: number; since: number };

export default function TryLook() {
  const [look, setLook] = useState({ n: 0, dir: 1 }), row = useRef<HTMLDivElement>(null), figs = useRef<HTMLElement[]>([]), at = useRef(SETS.map((_, i) => placeOf(i, 0, 1)));
  const grid = useRef<HTMLDivElement>(null), next = useRef(0);
  const wear = (n: number) => { next.current = performance.now() + REST; setLook((l) => ({ n, dir: (n - l.n + N) % N === N - 1 ? -1 : 1 })); };

  // The row is a loop: dir 1 moves it left, -1 right. The hidden figure first jumps, unseen, to the side it comes in from.
  useLayoutEffect(() => {
    const { n, dir } = look;
    figs.current.forEach((f, i) => { if (Math.abs(at.current[i]) === 2) { f.style.transition = 'none'; f.style.transform = shift(2 * dir); } });
    void row.current!.offsetWidth;
    figs.current.forEach((f, i) => { const d = placeOf(i, n, dir); at.current[i] = d; f.style.transition = ''; Object.assign(f.style, looks(d)); });
    if (reduce) return undefined;
    const t = gsap.fromTo(figs.current[n].querySelector('.jewel'), { opacity: 0, y: -34 }, { opacity: 1, y: 0, duration: .9, delay: .25, ease: 'back.out(1.5)' });
    return () => { t.progress(1).kill(); };
  }, [look]);

  // Scroll, swipe or drag on the model: next or previous look, without an end. An up/down scroll still moves the page.
  const dragged = useRef(false);
  useEffect(() => {
    const el = row.current!, c = new AbortController(), on = <K extends keyof HTMLElementEventMap>(type: K, f: (e: HTMLElementEventMap[K]) => void, o?: AddEventListenerOptions) => el.addEventListener(type, f, { signal: c.signal, ...o });
    let busy = 0, sum = 0, last = 0, from: number | null = null;
    const turn = (dir: number) => { const t = performance.now(); if (t < busy) return false; busy = t + 600; next.current = t + REST; setLook((l) => ({ n: (l.n + dir + N) % N, dir })); return true; };
    on('wheel', (e) => {
      if (e.ctrlKey) return;
      const side = Math.abs(e.deltaX) > Math.abs(e.deltaY), t = performance.now(), px = (side ? e.deltaX : e.deltaY) * (e.deltaMode ? 30 : 1);
      if (side) e.preventDefault(); // no browser "back" on a sideways swipe
      if (t - last > 250 || sum * px < 0) sum = 0;
      last = t; if (t < busy) return;
      sum += px; if (Math.abs(sum) >= (side ? 50 : 90) && turn(Math.sign(sum))) sum = 0;
    }, { passive: false });
    on('pointerdown', (e) => { from = e.button ? null : e.clientX; dragged.current = false; });
    on('pointermove', (e) => {
      if (from === null || Math.abs(e.clientX - from) < 45) return;
      if (!dragged.current) { dragged.current = true; el.setPointerCapture(e.pointerId); }
      if (turn(e.clientX < from ? 1 : -1)) from = e.clientX;
    });
    (['pointerup', 'pointercancel'] as const).forEach((n) => on(n, () => { from = null; }));
    return () => c.abort();
  }, []);

  // She lives only while the visitor can see her: the figure in the middle blinks, breathes, moves her head and smiles
  // (lib/alive.js). The canvas covers her photo; the necklace is a picture of its own and rises with the breath.
  const worn = useRef(0); worn.current = look.n;
  useEffect(() => {
    if (reduce || !('IntersectionObserver' in window)) return undefined;
    const next = life(), people = figs.current.map((el): Figure => ({ el, body: el.querySelector<HTMLImageElement>('.body')!, jewels: el.querySelector<HTMLElement>('.jewels')!, canvas: el.querySelector('canvas')!, art: null, tried: false, on: 0, since: 0 }));
    let raf = 0, last = 0, seen = false, gone = false, making = false, sharp = 1, slow = 0;
    const make = async (p: Figure) => { making = p.tried = true; try { p.art = await portrait(p.canvas, p.body); } catch { /* the still picture stays */ } making = false; };
    const rest = (p: Figure) => { p.on = 0; p.el.classList.remove('live'); p.jewels.style.transform = ''; };
    const frame = (t: number) => {
      const dt = Math.min(100, t - (last || t)), pose = next(t); last = t;
      // a slow phone gets a smaller canvas
      slow = clamp(slow + (dt > 28 ? 1 : -.5), 0, 40); if (slow === 40 && sharp === 1) { sharp = .6; slow = 0; }
      people.forEach((p, i) => {
        const mid = i === worn.current; if (!p.art) return;
        if (p.art.lost) { rest(p); p.art = null; return; }
        if (mid && !p.on) p.since = t;
        p.on = clamp(p.on + (mid ? dt / 700 : -dt / 450), 0, 1); if (!p.on) { if (p.el.classList.contains('live')) rest(p); return; }
        const k = ease(p.on), smile = smileAt(t - p.since) * k;
        p.art.draw({ tilt: pose.tilt * k, yaw: pose.yaw * k, nod: pose.nod * k, breath: pose.breath * k, swing: pose.swing * k, shut: k > .5 ? pose.shut : 0, smile }, sharp);
        p.jewels.style.transform = `translateY(${(-pose.breath * k / 13.79).toFixed(4)}%)`; p.el.classList.add('live');
      });
      // the picture in the middle first, then the others, one at a time
      if (!making) { const p = people[worn.current].tried ? people.find((x) => !x.tried) : people[worn.current]; if (p) make(p); }
      if (seen && !gone) raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver((es) => { const now = es[es.length - 1].isIntersecting; if (now === seen) return; seen = now; last = 0; cancelAnimationFrame(raf); if (now) raf = requestAnimationFrame(frame); }, { threshold: .15 });
    io.observe(row.current!);
    return () => { gone = true; cancelAnimationFrame(raf); io.disconnect(); people.forEach(rest); };
  }, []);

  // The next look comes by itself while the model is on the screen. It waits while the visitor points at the sets,
  // holds the model, or moves through the buttons with the keyboard.
  useEffect(() => {
    if (reduce || !('IntersectionObserver' in window)) return undefined;
    const c = new AbortController(), o = { signal: c.signal }, sets = grid.current!.querySelector('.sets')!; let seen = false, held = false;
    const io = new IntersectionObserver((es) => { const now = es[es.length - 1].isIntersecting; if (now && !seen) next.current = performance.now() + EVERY; seen = now; }, { threshold: .5 });
    io.observe(row.current!);
    row.current!.addEventListener('pointerdown', () => { held = true; }, o);
    ['pointerup', 'pointercancel'].forEach((e) => addEventListener(e, () => { held = false; }, o));
    const timer = setInterval(() => {
      const t = performance.now(); if (!seen || document.hidden || t < next.current) return;
      if (held || sets.matches('.sets:hover') && matchMedia('(hover: hover)').matches || grid.current!.querySelector(':focus-visible')) { next.current = t + 1500; return; }
      next.current = t + EVERY; setLook((l) => ({ n: (l.n + 1) % N, dir: 1 }));
    }, 200);
    return () => { clearInterval(timer); io.disconnect(); c.abort(); };
  }, []);

  return (
    <section className="look" id="look">
      <div className="wrap head"><h2>Try the look. <span>Rent it for the day.</span></h2><p>Swipe or scroll on the bride, or tap a set, to change the jewellery and the saree.</p></div>
      <div className="look-grid wrap" ref={grid}>
        <div className="figures" id="figures" aria-hidden="true" ref={row}>
          {SETS.map((s, i) => (
            <div key={s.id} className="fig" ref={(f) => { figs.current[i] = f!; }} style={FIRST[i]} onClick={() => { if (!dragged.current) wear(i); }}>
              <img className="body" src={`assets/ui/model-${s.id}.webp?v=3`} alt="" draggable="false" /><canvas /><span className="jewels"><img className="jewel" src={`assets/ui/jewel-${s.id}.webp?v=3`} alt="" draggable="false" /></span>
            </div>
          ))}
        </div>
        <div className="sets" id="sets">
          {SETS.map((s, i) => (
            <div key={s.id} className={'set' + (i === look.n ? ' on' : '')}>
              <button aria-expanded={i === look.n} onClick={() => wear(i)}><span className="chip" style={{ '--c': s.chip, backgroundImage: `url(assets/ui/neck-${s.id}.webp)` }} />{s.name}</button>
              <div className="more"><div><p>{s.description}</p><p className="acts"><WhatsApp piece={s}>Book this set</WhatsApp><Call>Call</Call></p></div></div>
            </div>
          ))}
          <p className="note">The model and sets are examples. We will send photos of the sets that are free on your date.</p>
        </div>
      </div>
    </section>
  );
}
