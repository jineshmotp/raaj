import { useLayoutEffect, useRef } from 'react';
import { REELS, SHOP } from '../data/shop.js';
import { gsap } from '../lib/gsap.js';
import { usePlayInView } from '../lib/hooks.js';
import { reduce } from '../lib/util.js';

function Reel({ reel, i }) {
  const v = useRef(null); usePlayInView(v);
  return (
    <a className="reel" style={{ '--d': i - (REELS.length - 1) / 2 }} href={SHOP.instagramUrl} target="_blank" rel="noopener" aria-label={`Reel ${i + 1} on Instagram`}>
      <video ref={v} src={reel.video} poster={reel.poster} muted loop playsInline preload="none" />
    </a>
  );
}

export default function Reels() {
  const row = useRef(null);

  useLayoutEffect(() => { // the cards lie in one stack, then open like a fan. --open: 0 stacked, 1 spread
    if (reduce) return undefined;
    const el = row.current; el.classList.add('opening');
    const t = gsap.fromTo(el, { '--open': 0 }, { '--open': 1, duration: 1.5, ease: 'back.out(1.25)', scrollTrigger: { trigger: el, start: 'top 72%', once: true }, onComplete: () => { el.classList.remove('opening'); el.style.removeProperty('--open'); } });
    return () => { t.scrollTrigger?.kill(); t.kill(); el.classList.remove('opening'); el.style.removeProperty('--open'); };
  }, []);

  return (
    <section className="reels" id="reels">
      <div className="wrap head"><h2>Gold, in motion. <span>On Instagram.</span></h2><p>Follow <a href={SHOP.instagramUrl} target="_blank" rel="noopener">@raaj.fancy</a> for new pieces.</p></div>
      <div className="curve" id="curve" ref={row}>{REELS.map((r, i) => <Reel key={r.video} reel={r} i={i} />)}</div>
    </section>
  );
}
