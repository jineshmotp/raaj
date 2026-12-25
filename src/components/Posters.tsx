import { useEffect, useLayoutEffect, useRef, type FocusEvent } from 'react';
import { byId, POSTERS } from '../data/pieces.ts';
import { gsap } from '../lib/gsap.ts';
import { useDrag } from '../lib/hooks.ts';
import { reduce } from '../lib/util.ts';
import { Arrows, Call, WhatsApp } from './Links.tsx';

const N = POSTERS.length;
const near = (d: number) => { const m = (d % N + N) % N; return m > N / 2 ? m - N : m; }; // shortest way round the loop

const SPEED = .05, REST = 2500; // px in a millisecond, like the rail; ms to wait after the visitor moved the posters

// Eight posters held like a fan of cards. at: the card in the middle; open: 0 stacked, 1 spread.
// They move on by themselves without an end, and wait while a visitor points at them, drags or uses the keyboard.
export default function Posters() {
  const fan = useRef<HTMLDivElement>(null), cards = useRef<HTMLElement[]>([]), s = useRef({ at: 0, open: 0 }), tween = useRef<gsap.core.Tween | null>(null), from = useRef(0), hold = useRef(0);
  const lay = () => {
    const w = cards.current[0].offsetWidth;
    cards.current.forEach((c, i) => {
      const d = near(i - s.current.at), q = d * s.current.open;
      c.style.transform = `translate(${q * w * .95}px, ${q * q * w * .045}px) rotate(${q * 5}deg)`; c.style.zIndex = String(20 - Math.round(Math.abs(d) * 2)); c.style.visibility = Math.abs(d) > 3.95 ? 'hidden' : 'visible';
    });
  };
  const to = (at: number) => {
    tween.current?.kill(); hold.current = performance.now() + REST;
    if (reduce) { s.current.at = at; lay(); } else tween.current = gsap.to(s.current, { at, duration: .7, ease: 'power3.out', onUpdate: lay });
  };
  const middle = () => Math.round(s.current.at);

  useLayoutEffect(() => {
    s.current.open = reduce ? 1 : 0; lay(); addEventListener('resize', lay);
    const t = reduce ? null : gsap.to(s.current, { open: 1, duration: 1.3, ease: 'back.out(1.25)', onUpdate: lay, scrollTrigger: { trigger: fan.current, start: 'top 78%', once: true } });
    return () => { removeEventListener('resize', lay); t?.scrollTrigger?.kill(); t?.kill(); tween.current?.kill(); };
  }, []);
  useEffect(() => {
    if (reduce || !('IntersectionObserver' in window)) return undefined;
    const el = fan.current!, c = new AbortController(), o = { signal: c.signal }; let raf = 0, last = 0, seen = false, over = false, held = false;
    const roll = (t: number) => {
      const dt = Math.min(60, t - (last || t)); last = t;
      if (s.current.open === 1 && !over && !held && !document.hidden && t > hold.current && !el.querySelector(':focus-visible')) { s.current.at = (s.current.at + dt * SPEED / (cards.current[0].offsetWidth * .95)) % N; lay(); }
      raf = requestAnimationFrame(roll);
    };
    const io = new IntersectionObserver((es) => { const now = es[es.length - 1].isIntersecting; if (now === seen) return; seen = now; last = 0; cancelAnimationFrame(raf); if (now) raf = requestAnimationFrame(roll); });
    io.observe(el);
    el.addEventListener('pointerenter', (e) => { over = e.pointerType === 'mouse'; }, o); el.addEventListener('pointerleave', () => { over = false; }, o);
    el.addEventListener('pointerdown', () => { held = true; }, o);
    ['pointerup', 'pointercancel'].forEach((e) => addEventListener(e, () => { if (held) { held = false; hold.current = performance.now() + REST; } }, o));
    return () => { cancelAnimationFrame(raf); io.disconnect(); c.abort(); };
  }, []);
  useDrag(fan, {
    start: () => { from.current = s.current.at; tween.current?.kill(); },
    move: (d) => { s.current.at = from.current - d / (cards.current[0].offsetWidth * .95); lay(); },
    end: (d) => { const f = Math.round(from.current); to(Math.abs(d) > 40 && middle() === f ? f - Math.sign(d) : middle()); },
  });
  const onFocus = (e: FocusEvent, i: number) => { if (e.target.matches(':focus-visible')) to(middle() + near(i - middle())); };

  return (
    <section className="pick" id="pick">
      <div className="wrap head"><h2>Pick a set. <span>Ask us on WhatsApp.</span></h2><Arrows onStep={(d) => to(middle() + d)} back="Previous poster" next="Next poster" /></div>
      <div className="fan" id="fan" role="group" aria-label="Posters" ref={fan}>
        {POSTERS.map(([title, id, colour], i) => {
          const p = byId[id];
          return (
            <article key={id} className="poster" style={{ '--c': colour }} ref={(c) => { cards.current[i] = c!; }} onFocus={(e) => onFocus(e, i)}>
              <div className="art" style={{ backgroundImage: `url('${p.image}')` }} /><h3>{title}</h3>
              <div className="go"><WhatsApp piece={p} className="btn sm">Ask</WhatsApp><Call className="round" label={`Call about ${p.name}`} /></div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
