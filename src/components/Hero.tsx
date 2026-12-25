import { useEffect, useRef, useState, type RefObject } from 'react';
import { clamp, ease, mix, reduce } from '../lib/util.ts';

// One camera walk through the shop photo, driven by the scroll.
// Each stop: the point of the photo to look at (x, y) and the zoom.
const WIDE = [[.52, .5, 1.02], [.54, .5, 1.9], [.76, .56, 1.8], [.17, .3, 1.75]];
const TALL = [[.5, .5, 1], [.54, .5, 1.5], [.75, .56, 1.35], [.18, .32, 1.35]];

// push: extra zoom from the curtain; view(): draws the photo again; shot: the photo; moving: the scroll is moving it now.
export type Camera = { push: number; view: () => void; shot: HTMLImageElement | null; moving: boolean };

export default function Hero({ camera }: { camera: RefObject<Camera> }) {
  const hero = useRef<HTMLElement>(null), shot = useRef<HTMLImageElement>(null), [step, setStep] = useState(0);
  const line = (n: number) => 'line' + (n === step ? ' on' : '');

  useEffect(() => {
    const el = shot.current!, cam = camera.current; let want = 0, now = 0, raf = 0;
    cam.shot = el; cam.moving = false; el.style.objectFit = 'fill';
    const view = () => {
      const W = (el.parentNode as HTMLElement).clientWidth, H = (el.parentNode as HTMLElement).clientHeight, K = W < H ? TALL : WIDE;
      const s = clamp(now * 3.3 - .15, 0, 3), i = Math.min(2, Math.floor(s)), t = ease(s - i), k = [0, 1, 2].map((n) => mix(K[i][n], K[i + 1][n], t));
      const base = Math.max(W / 4, H / 3), z = k[2] * (1 + cam.push * .22) * (1 + now * .04), w = base * 4 * z, h = base * 3 * z;
      const x = clamp(W / 2 - k[0] * w, W - w, 0), y = clamp(H / 2 - k[1] * h, H - h, 0);
      el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${(w / W).toFixed(4)},${(h / H).toFixed(4)})`;
      setStep(Math.round(s));
    };
    cam.view = view;
    const tick = () => { now += (want - now) * .11; if (Math.abs(want - now) < .0004) now = want; view(); if (now !== want) raf = requestAnimationFrame(tick); else cam.moving = false; };
    const onScroll = () => {
      want = reduce ? 0 : clamp(scrollY / Math.max(1, hero.current!.offsetHeight - innerHeight), 0, 1);
      if (!cam.moving && now !== want) { cam.moving = true; raf = requestAnimationFrame(tick); }
    };
    const onResize = () => { onScroll(); view(); };
    addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onResize); onScroll(); view();
    return () => { removeEventListener('scroll', onScroll); removeEventListener('resize', onResize); cancelAnimationFrame(raf); };
  }, [camera]);

  return (
    <section className="hero" id="top" aria-label="Inside the shop" ref={hero}>
      <div className="stage">
        <img className="shot" id="shot" ref={shot} src="assets/ui/shop-inside.webp" width="2400" height="1800" alt="Inside Raaj Fancy: necklace sets on the back wall, bangles, cosmetics, toys and gifts on green shelves" fetchPriority="high" />
        <div className="shade" />
        <div className="lines">
          <div className={line(0)}><h1>Style your life at Raaj Fancy.</h1><p>Fancy ornaments, bridal sets on rent, cosmetics, gifts and toys, all in one shop at Kothakurssi.</p>
            <p className="acts"><a className="btn main" href="#look">Try the look</a><a className="btn pearl" href="#display">See what is on display</a></p></div>
          <div className={line(1)}><h2>Bridal gold for the day you need it.</h2><p>Choose a set, wear it for the function, bring it back.</p></div>
          <div className={line(2)}><h2>Shades, scents and everyday sparkle.</h2><p>Genuine cosmetics, a few steps from the counter.</p></div>
          <div className={line(3)}><h2>And a little joy to carry home.</h2><p>Teddies, showpieces and gift boxes for every birthday.</p></div>
        </div>
        <div className="steps" aria-hidden="true">{[0, 1, 2, 3].map((n) => <i key={n} className={n === step ? 'on' : undefined} />)}</div>
      </div>
    </section>
  );
}
