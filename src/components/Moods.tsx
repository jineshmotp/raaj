import { useLayoutEffect, useRef } from 'react';
import type { Category } from '../data/pieces.ts';
import { MOODS } from '../data/shop.ts';
import { gsap } from '../lib/gsap.ts';
import { useRoll } from '../lib/hooks.ts';
import { reduce } from '../lib/util.ts';

export default function Moods({ onChoose }: { onChoose: (cat: Category) => void }) {
  const box = useRef<HTMLDivElement>(null);
  useRoll(box);

  useLayoutEffect(() => { // the arches rise as they come into view
    if (reduce) return undefined;
    const c = gsap.context(() => gsap.from('.arch[data-copy="1"]', { yPercent: 38, rotationX: -34, opacity: 0, transformOrigin: '50% 100%', duration: 1.1, stagger: .09, ease: 'power3.out', clearProps: 'all', scrollTrigger: { trigger: box.current, start: 'top 82%', once: true } }), box);
    return () => c.revert();
  }, []);

  return (
    <section className="moods" id="moods">
      <div className="wrap head"><h2>Six moods. <span>One little shop.</span></h2><p>Tap an arch to see those pieces on the display.</p></div>
      <div className="arches" id="arches" ref={box}>
        {/* four copies in a row make the loop; only one is read out and reached with Tab */}
        {[0, 1, 2, 3].map((k) => MOODS.map((m) => (
          <a key={k + m.name} className="arch" data-copy={k} tabIndex={k === 1 ? undefined : -1} aria-hidden={k === 1 ? undefined : true} href={m.href || '#display'} onClick={() => { if (m.cat) onChoose(m.cat); }}>
            <span className="frame"><span className="pane"><i style={{ backgroundImage: `url('${m.image}')`, backgroundPosition: m.at, backgroundSize: m.size }} /></span></span>{m.name}<small>{m.note}</small>
          </a>
        )))}
      </div>
    </section>
  );
}
