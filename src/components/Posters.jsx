import { useLayoutEffect, useRef } from 'react';
import { byId, POSTERS } from '../data/pieces.js';
import { gsap } from '../lib/gsap.js';
import { useDrag } from '../lib/hooks.js';
import { reduce } from '../lib/util.js';
import { Arrows, Call, WhatsApp } from './Links.jsx';

const N = POSTERS.length;
const near = (d) => { const m = (d % N + N) % N; return m > N / 2 ? m - N : m; }; // shortest way round the loop

// Eight posters held like a fan of cards. at: the card in the middle; open: 0 stacked, 1 spread.
export default function Posters() {
  const fan = useRef(null), cards = useRef([]), s = useRef({ at: 0, open: 0 }), tween = useRef(null), from = useRef(0);
  const lay = () => {
    const w = cards.current[0].offsetWidth;
    cards.current.forEach((c, i) => {
      const d = near(i - s.current.at), q = d * s.current.open;
      c.style.transform = `translate(${q * w * .95}px, ${q * q * w * .045}px) rotate(${q * 5}deg)`; c.style.zIndex = 20 - Math.round(Math.abs(d) * 2); c.style.visibility = Math.abs(d) > 3.95 ? 'hidden' : 'visible';
    });
  };
  const to = (at) => {
    tween.current?.kill();
    if (reduce) { s.current.at = at; lay(); } else tween.current = gsap.to(s.current, { at, duration: .7, ease: 'power3.out', onUpdate: lay });
  };
  const middle = () => Math.round(s.current.at);

  useLayoutEffect(() => {
    s.current.open = reduce ? 1 : 0; lay(); addEventListener('resize', lay);
    const t = reduce ? null : gsap.to(s.current, { open: 1, duration: 1.3, ease: 'back.out(1.25)', onUpdate: lay, scrollTrigger: { trigger: fan.current, start: 'top 78%', once: true } });
    return () => { removeEventListener('resize', lay); t?.scrollTrigger?.kill(); t?.kill(); tween.current?.kill(); };
  }, []);
  useDrag(fan, {
    start: () => { from.current = s.current.at; tween.current?.kill(); },
    move: (d) => { s.current.at = from.current - d / (cards.current[0].offsetWidth * .95); lay(); },
    end: (d) => { const f = Math.round(from.current); to(Math.abs(d) > 40 && middle() === f ? f - Math.sign(d) : middle()); },
  });
  const onFocus = (e, i) => { if (e.target.matches(':focus-visible')) to(middle() + near(i - middle())); };

  return (
    <section className="pick" id="pick">
      <div className="wrap head"><h2>Pick a set. <span>Ask us on WhatsApp.</span></h2><Arrows onStep={(d) => to(middle() + d)} back="Previous poster" next="Next poster" /></div>
      <div className="fan" id="fan" role="group" aria-label="Posters" ref={fan}>
        {POSTERS.map(([title, id, colour], i) => {
          const p = byId[id];
          return (
            <article key={id} className="poster" style={{ '--c': colour }} ref={(c) => { cards.current[i] = c; }} onFocus={(e) => onFocus(e, i)}>
              <div className="art" style={{ backgroundImage: `url('${p.image}')` }} /><h3>{title}</h3>
              <div className="go"><WhatsApp piece={p} className="btn sm">Ask</WhatsApp><Call className="round" label={`Call about ${p.name}`} /></div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
