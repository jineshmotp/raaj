import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { SETS } from '../data/pieces.js';
import { gsap } from '../lib/gsap.js';
import { reduce } from '../lib/util.js';
import { Call, WhatsApp } from './Links.jsx';

// One model, four sarees. model-*.webp is the same photo with the silk recoloured; jewel-*.webp is that
// set's necklace photo, sized to her neck. Both have clear backgrounds and line up exactly.
// smile.webp: her own face in 12 steps from calm to a small smile, laid over the photo (see .smile in ui.css).
const N = SETS.length;
const EVERY = 4000, REST = 8000; // ms: the look changes by itself; it waits longer after the visitor chose or swiped
const shift = (d) => `translateX(${[0, 74, 130][Math.abs(d)] * Math.sign(d)}%) scale(${d ? .74 : 1})`;
// d: place in the row. 0 is the middle, -1 and 1 the sides, -2 and 2 out of sight.
const looks = (d) => ({ transform: shift(d), transformOrigin: '50% 100%', filter: d ? 'blur(2.5px) saturate(.8)' : 'none', opacity: d === 0 ? 1 : Math.abs(d) === 1 ? .55 : 0, zIndex: d ? 1 : 3 });
const placeOf = (i, n, dir) => { let d = (i - n + N) % N; if (d > 2) d -= N; return d === 2 ? -2 * dir : d; };
const FIRST = SETS.map((_, i) => looks(placeOf(i, 0, 1))); // later places are set by hand, so React must see the same objects

export default function TryLook() {
  const [look, setLook] = useState({ n: 0, dir: 1 }), row = useRef(null), figs = useRef([]), at = useRef(SETS.map((_, i) => placeOf(i, 0, 1)));
  const grid = useRef(null), next = useRef(0);
  const wear = (n) => { next.current = performance.now() + REST; setLook((l) => ({ n, dir: (n - l.n + N) % N === N - 1 ? -1 : 1 })); };

  // The row is a loop: dir 1 moves it left, -1 right. The hidden figure first jumps, unseen, to the side it comes in from.
  useLayoutEffect(() => {
    const { n, dir } = look;
    figs.current.forEach((f, i) => { if (Math.abs(at.current[i]) === 2) { f.style.transition = 'none'; f.style.transform = shift(2 * dir); } });
    void row.current.offsetWidth;
    figs.current.forEach((f, i) => { const d = placeOf(i, n, dir); at.current[i] = d; f.style.transition = ''; Object.assign(f.style, looks(d)); });
    if (reduce) return undefined;
    const t = gsap.fromTo(figs.current[n].querySelector('.jewel'), { opacity: 0, y: -34 }, { opacity: 1, y: 0, duration: .9, delay: .25, ease: 'back.out(1.5)' });
    return () => t.progress(1).kill();
  }, [look]);

  // Scroll, swipe or drag on the model: next or previous look, without an end. An up/down scroll still moves the page.
  const dragged = useRef(false);
  useEffect(() => {
    const el = row.current, c = new AbortController(), on = (type, f, o) => el.addEventListener(type, f, { signal: c.signal, ...o });
    let busy = 0, sum = 0, last = 0, from = null;
    const turn = (dir) => { const t = performance.now(); if (t < busy) return false; busy = t + 600; next.current = t + REST; setLook((l) => ({ n: (l.n + dir + N) % N, dir })); return true; };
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
    ['pointerup', 'pointercancel'].forEach((n) => on(n, () => { from = null; }));
    return () => c.abort();
  }, []);

  // She smiles only when the visitor can see her.
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return undefined;
    const el = row.current, io = new IntersectionObserver((es) => el.classList.toggle('seen', es[es.length - 1].isIntersecting), { threshold: .5 });
    io.observe(el); return () => io.disconnect();
  }, []);

  // The next look comes by itself while the model is on the screen. It waits while the visitor points at the sets,
  // holds the model, or moves through the buttons with the keyboard.
  useEffect(() => {
    if (reduce || !('IntersectionObserver' in window)) return undefined;
    const c = new AbortController(), o = { signal: c.signal }, sets = grid.current.querySelector('.sets'); let seen = false, held = false;
    const io = new IntersectionObserver((es) => { const now = es[es.length - 1].isIntersecting; if (now && !seen) next.current = performance.now() + EVERY; seen = now; }, { threshold: .5 });
    io.observe(row.current);
    row.current.addEventListener('pointerdown', () => { held = true; }, o);
    ['pointerup', 'pointercancel'].forEach((e) => addEventListener(e, () => { held = false; }, o));
    const timer = setInterval(() => {
      const t = performance.now(); if (!seen || document.hidden || t < next.current) return;
      if (held || sets.matches('.sets:hover') && matchMedia('(hover: hover)').matches || grid.current.querySelector(':focus-visible')) { next.current = t + 1500; return; }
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
            <div key={s.id} className={'fig' + (i === look.n ? ' worn' : '')} ref={(f) => { figs.current[i] = f; }} style={FIRST[i]} onClick={() => { if (!dragged.current) wear(i); }}>
              <img src={`assets/ui/model-${s.id}.webp?v=3`} alt="" draggable="false" /><i className="smile" /><img className="jewel" src={`assets/ui/jewel-${s.id}.webp?v=3`} alt="" draggable="false" />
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
