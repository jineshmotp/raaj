import { useLayoutEffect, useRef } from 'react';
import { MOODS } from '../data/shop.js';
import { gsap } from '../lib/gsap.js';
import { reduce } from '../lib/util.js';

export default function Moods({ onChoose }) {
  const box = useRef(null);

  useLayoutEffect(() => { // the arches rise as they come into view
    if (reduce) return undefined;
    const c = gsap.context(() => gsap.from('.arch', { yPercent: 38, rotationX: -34, opacity: 0, transformOrigin: '50% 100%', duration: 1.1, stagger: .09, ease: 'power3.out', clearProps: 'all', scrollTrigger: { trigger: box.current, start: 'top 82%', once: true } }), box);
    return () => c.revert();
  }, []);

  return (
    <section className="moods wrap" id="moods">
      <div className="head"><h2>Six moods. <span>One little shop.</span></h2><p>Tap an arch to see those pieces on the display.</p></div>
      <div className="arches" id="arches" ref={box}>
        {MOODS.map((m) => (
          <a key={m.name} className="arch" href={m.href || '#display'} onClick={() => { if (m.cat) onChoose(m.cat); }}>
            <span className="frame"><span className="pane"><i style={{ backgroundImage: `url('${m.image}')`, backgroundPosition: m.at, backgroundSize: m.size }} /></span></span>{m.name}<small>{m.note}</small>
          </a>
        ))}
      </div>
    </section>
  );
}
