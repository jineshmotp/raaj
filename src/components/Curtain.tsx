import { useEffect, useRef, useState, type RefObject } from 'react';
import { life, portrait, smileAt, type Portrait } from '../lib/alive.ts';
import { clamp, ease, mix, reduce } from '../lib/util.ts';
import type { Camera } from './Hero.tsx';

const HOLD = 1300, ALIVE = 2700, DUR = 2300; // ms: wait with a still model, or with a living one; the opening

// Plain peacock silk: one colour, only folds and shade. Each half is drawn as narrow strips that bunch into folds as the cloth gathers.
function draw(cv: HTMLCanvasElement) {
  const g = cv.getContext('2d')!; let W: number, H: number, R: number, silk: CanvasGradient;
  const size = () => { R = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight; cv.width = W * R; cv.height = H * R;
    silk = g.createLinearGradient(0, 0, 0, H); silk.addColorStop(0, '#065250'); silk.addColorStop(.5, '#0c7d7a'); silk.addColorStop(1, '#065250');
  };
  const half = (dir: 1 | -1, open: number, lag: number, t: number) => {
    const N = 260, F = W < 700 ? 5 : 8, full = W / 2 + 6, w = full * (1 - open * 1.02), A = mix(.32, .92, Math.min(1, open * 1.6));
    const X = (u: number) => w * (u + A * Math.sin(u * F * 6.283 + t) / (F * 6.283));
    // solid cloth behind the strips, so nothing shows through where they get very thin
    g.setTransform(R * dir, 0, 0, R, dir > 0 ? 0 : W * R, 0); g.fillStyle = '#04403f'; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.max(0, w - 1), 0); g.lineTo(Math.max(0, w - 1 + lag), H); g.lineTo(0, H); g.fill();
    for (let i = 0; i < N; i++) {
      const u = i / N, a = X(u), b = X((i + 1) / N), ph = Math.cos(u * F * 6.283 + t), sh = lag * u;
      g.setTransform(R * dir, 0, R * dir * sh / H, R, dir > 0 ? 0 : W * R, 0);
      const bw = b - a + .8, bh = H + 16 + ph * 9; if (bw <= 0) continue;
      g.fillStyle = silk; g.fillRect(a, -6, bw, bh);
      const d = -ph * (.22 + open * .34); g.fillStyle = d > 0 ? `rgba(0,20,26,${d})` : `rgba(150,245,230,${-d * .42})`; g.fillRect(a, -6, bw, bh);
    }
  };
  size();
  return { size, both: (o: number, v: number, n: number) => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); half(1, o, v * W * .16, n / 900); half(-1, o, v * W * .16, n / 900 + 1); } };
}

// The curtain opens once, when the page is entered at the top. First the model blinks, turns her head a little and
// smiles (lib/alive.js); then it opens. A touch or a key opens it at once. She stands in front of it, so the opening never cuts
// her face: she fades first, then the silk parts. Same two files as in TryLook, so nothing extra is loaded.
export default function Curtain({ camera }: { camera: RefObject<Camera> }) {
  const [shown, setShown] = useState(false), [going, setGoing] = useState(false), [ready, setReady] = useState(false), canvas = useRef<HTMLCanvasElement>(null), her = useRef<HTMLImageElement>(null), live = useRef<HTMLCanvasElement>(null), jewel = useRef<HTMLImageElement>(null);
  const unveil = () => document.documentElement.classList.remove('veil');

  useEffect(() => { if (!reduce && scrollY < 40 && !location.hash) setShown(true); else unveil(); }, []);
  useEffect(() => {
    if (!shown) return undefined;
    const cam = camera.current, cloth = draw(canvas.current!), c = new AbortController();
    const move = life(); let raf = 0, start = 0, gone = false, art: Portrait | null = null, born = 0, still = false; const t0 = performance.now(); // born: when she came alive
    portrait(live.current!, her.current!).then((a) => { if (gone) return; art = a; still = !a; }, () => { still = true; });
    const act = (n: number) => {
      if (art!.lost) { art = null; still = true; live.current!.style.visibility = ''; her.current!.style.visibility = ''; jewel.current!.style.transform = ''; return; }
      born ||= n; const t = n - born, k = ease(clamp(t / 700, 0, 1)), m = move(t + 8600); // from here her head turns the most
      art!.draw({ tilt: m.tilt * k, yaw: m.yaw * k, nod: m.nod * k, breath: m.breath * k, swing: m.swing * k, shut: m.shut, smile: smileAt(t - 450) });
      jewel.current!.style.transform = `translateY(${(-m.breath * k / 13.79).toFixed(4)}%)`; live.current!.style.visibility = 'visible'; her.current!.style.visibility = 'hidden';
    };
    cam.push = 1; cam.view(); addEventListener('resize', cloth.size, { signal: c.signal });
    const go = () => { if (!start) { start = performance.now(); setGoing(true); } };
    ['pointerdown', 'wheel', 'touchmove', 'keydown'].forEach((e) => addEventListener(e, go, { once: true, passive: true, signal: c.signal }));
    const frame = (n: number) => {
      if (art && (!start || n - start < 500)) act(n);
      // it waits for the shop photo and for her smile; on a slow line it does not wait for the model
      const w = n - t0, done = born && !still ? n - born > ALIVE : w > HOLD && (still || w > 2500);
      if (!start && ((done && cam.shot!.complete) || w > (born ? 7000 : 5000))) go();
      const p = start ? clamp((n - start) / DUR, 0, 1) : 0, o = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      cloth.both(o, Math.sin(p * Math.PI), n); unveil();
      cam.push = 1 - o; if (!cam.moving) cam.view();
      if (p < 1) raf = requestAnimationFrame(frame); else setShown(false);
    };
    raf = requestAnimationFrame(frame);
    return () => { gone = true; cancelAnimationFrame(raf); c.abort(); cam.push = 0; };
  }, [shown, camera]);

  if (!shown) return null;
  return (
    <div className={'curtain' + (going ? ' go' : '')} aria-hidden="true" style={going ? { pointerEvents: 'none' } : undefined}>
      <canvas ref={canvas} />
      <div className={'her' + (ready ? ' in' : '')}><img ref={her} src="assets/ui/model-haram.webp?v=3" alt="" onLoad={() => setReady(true)} /><canvas ref={live} /><img ref={jewel} src="assets/ui/jewel-haram.webp?v=3" alt="" /></div>
      <i className="seal" />
    </div>
  );
}
