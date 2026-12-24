import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { REELS, SHOP } from '../data/shop.js';
import { gsap } from '../lib/gsap.js';
import { useDrag, usePlayInView } from '../lib/hooks.js';
import { reduce } from '../lib/util.js';

const N = REELS.length, PHONE = '(max-width: 900px)', EVERY = 4000, REST = 8000; // ms, as in TryLook
// place in the row on a phone: 0 is the middle, -1 and 1 the faded sides, -2 and 2 out of sight
const placeOf = (i, mid) => { const d = (i - mid + N) % N; return d > 2 ? d - N : d; };

function Reel({ reel, i, place, plays, onClick, onFocus }) {
  const v = useRef(null); usePlayInView(v, plays);
  return (
    <a className="reel" data-place={place} style={{ '--d': i - (N - 1) / 2 }} href={SHOP.instagramUrl} target="_blank" rel="noopener" aria-label={`Reel ${i + 1} on Instagram`} draggable="false" onClick={onClick} onFocus={onFocus}>
      <video ref={v} src={reel.video} poster={reel.poster} muted loop playsInline preload="none" />
    </a>
  );
}

// On a computer the five cards stand in a curve. On a phone one is in the middle, with a faded one on each side, and the
// next comes by itself, like the model in "Try the look" (see data-place in ui.css; its values are those of TryLook).
export default function Reels() {
  const row = useRef(null), next = useRef(0), turned = useRef(false);
  const [mid, setMid] = useState(0), [phone, setPhone] = useState(false);
  const go = (to) => { next.current = performance.now() + REST; setMid(to); };

  useEffect(() => { const q = matchMedia(PHONE), on = () => setPhone(q.matches); on(); q.addEventListener('change', on); return () => q.removeEventListener('change', on); }, []);

  useDrag(row, {
    start: () => { turned.current = false; },
    move: (d) => { if (phone && !turned.current && Math.abs(d) > 45) { turned.current = true; go((mid - Math.sign(d) + N) % N); } },
  }, () => matchMedia(PHONE).matches);

  // It waits while the row is off the screen, is held, or has the keyboard's focus.
  useEffect(() => {
    if (!phone || reduce || !('IntersectionObserver' in window)) return undefined;
    const c = new AbortController(), o = { signal: c.signal }, el = row.current; let seen = false, held = false;
    const io = new IntersectionObserver((es) => { const now = es[es.length - 1].isIntersecting; if (now && !seen) next.current = performance.now() + EVERY; seen = now; }, { threshold: .5 }); io.observe(el);
    el.addEventListener('pointerdown', () => { held = true; }, o);
    ['pointerup', 'pointercancel'].forEach((e) => addEventListener(e, () => { if (held) next.current = performance.now() + REST; held = false; }, o));
    const timer = setInterval(() => {
      const t = performance.now(); if (!seen || document.hidden || held || t < next.current) return;
      next.current = t + EVERY; if (!el.querySelector(':focus-visible')) setMid((m) => (m + 1) % N);
    }, 200);
    return () => { clearInterval(timer); io.disconnect(); c.abort(); };
  }, [phone]);

  useLayoutEffect(() => { // the cards lie in one stack, then open like a fan. --open: 0 stacked, 1 spread
    if (reduce) return undefined;
    const el = row.current; el.classList.add('opening');
    const t = gsap.fromTo(el, { '--open': 0 }, { '--open': 1, duration: 1.5, ease: 'back.out(1.25)', scrollTrigger: { trigger: el, start: 'top 72%', once: true }, onComplete: () => { el.classList.remove('opening'); el.style.removeProperty('--open'); } });
    return () => { t.scrollTrigger?.kill(); t.kill(); el.classList.remove('opening'); el.style.removeProperty('--open'); };
  }, []);

  return (
    <section className="reels" id="reels">
      <div className="wrap head"><h2>Gold, in motion. <span>On Instagram.</span></h2><p>Follow <a href={SHOP.instagramUrl} target="_blank" rel="noopener">@raaj.fancy</a> for new pieces.</p></div>
      <div className="curve" id="curve" ref={row}>
        {REELS.map((r, i) => {
          const place = placeOf(i, mid);
          return <Reel key={r.video} reel={r} i={i} place={place} plays={!phone || Math.abs(place) < 2}
            onClick={(e) => { if (phone && place) { e.preventDefault(); go(i); } }} onFocus={(e) => { if (phone && place && e.target.matches(':focus-visible')) go(i); }} />;
        })}
      </div>
      <div className="dots">{REELS.map((r, i) => <button key={r.video} aria-label={`Show reel ${i + 1}`} aria-current={i === mid} onClick={() => go(i)} />)}</div>
    </section>
  );
}
