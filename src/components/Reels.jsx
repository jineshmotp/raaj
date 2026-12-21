import { useRef } from 'react';
import { REELS, SHOP } from '../data/shop.js';
import { usePlayInView } from '../lib/hooks.js';

function Reel({ reel, i }) {
  const v = useRef(null); usePlayInView(v);
  return (
    <a className="reel" style={{ '--d': i - (REELS.length - 1) / 2 }} href={SHOP.instagramUrl} target="_blank" rel="noopener" aria-label={`Reel ${i + 1} on Instagram`}>
      <video ref={v} src={reel.video} poster={reel.poster} muted loop playsInline preload="none" />
    </a>
  );
}

export default function Reels() {
  return (
    <section className="reels" id="reels">
      <div className="wrap head"><h2>Gold, in motion. <span>On Instagram.</span></h2><p>Follow <a href={SHOP.instagramUrl} target="_blank" rel="noopener">@raaj.fancy</a> for new pieces.</p></div>
      <div className="curve" id="curve">{REELS.map((r, i) => <Reel key={r.video} reel={r} i={i} />)}</div>
    </section>
  );
}
