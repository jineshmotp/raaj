import { useEffect, useRef, useState } from 'react';
import { clamp, mix, reduce } from '../lib/util.js';

const HOLD = 1300, DUR = 2300;

// Plain peacock silk: one colour, only folds and shade. Each half is drawn as narrow strips that bunch into folds as the cloth gathers.
function draw(cv) {
  const g = cv.getContext('2d'); let W, H, R, silk;
  const size = () => { R = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight; cv.width = W * R; cv.height = H * R;
    silk = g.createLinearGradient(0, 0, 0, H); silk.addColorStop(0, '#065250'); silk.addColorStop(.5, '#0c7d7a'); silk.addColorStop(1, '#065250');
  };
  const half = (dir, open, lag, t) => {
    const N = 260, F = W < 700 ? 5 : 8, full = W / 2 + 6, w = full * (1 - open * 1.02), A = mix(.32, .92, Math.min(1, open * 1.6));
    const X = (u) => w * (u + A * Math.sin(u * F * 6.283 + t) / (F * 6.283));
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
  return { size, both: (o, v, n) => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); half(1, o, v * W * .16, n / 900); half(-1, o, v * W * .16, n / 900 + 1); } };
}

// The curtain opens once, when the page is entered at the top. The model stands in front of it, so the opening never cuts
// her face: she fades first, then the silk parts. Same two files as in TryLook, so nothing extra is loaded.
export default function Curtain({ camera }) {
  const [shown, setShown] = useState(false), [going, setGoing] = useState(false), [ready, setReady] = useState(false), canvas = useRef(null), her = useRef(null);
  const unveil = () => document.documentElement.classList.remove('veil');

  useEffect(() => { if (!reduce && scrollY < 40 && !location.hash) setShown(true); else unveil(); }, []);
  useEffect(() => {
    if (!shown) return undefined;
    const cam = camera.current, cloth = draw(canvas.current), c = new AbortController();
    let raf = 0, start = 0; const t0 = performance.now();
    cam.push = 1; cam.view(); addEventListener('resize', cloth.size, { signal: c.signal });
    const go = () => { if (!start) { start = performance.now(); setGoing(true); } };
    ['pointerdown', 'wheel', 'touchmove', 'keydown'].forEach((e) => addEventListener(e, go, { once: true, passive: true, signal: c.signal }));
    const frame = (n) => {
      // it waits for the shop photo, and a little for the model
      if (!start && ((n - t0 > HOLD && cam.shot.complete && (her.current?.complete || n - t0 > 2500)) || n - t0 > 5000)) go();
      const p = start ? clamp((n - start) / DUR, 0, 1) : 0, o = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      cloth.both(o, Math.sin(p * Math.PI), n); unveil();
      cam.push = 1 - o; if (!cam.moving) cam.view();
      if (p < 1) raf = requestAnimationFrame(frame); else setShown(false);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); c.abort(); cam.push = 0; };
  }, [shown, camera]);

  if (!shown) return null;
  return (
    <div className={'curtain' + (going ? ' go' : '')} aria-hidden="true" style={going ? { pointerEvents: 'none' } : undefined}>
      <canvas ref={canvas} />
      <div className={'her' + (ready ? ' in' : '')}><img ref={her} src="assets/ui/model-haram.webp?v=3" alt="" onLoad={() => setReady(true)} /><img src="assets/ui/jewel-haram.webp?v=3" alt="" /></div>
      <i className="seal" />
    </div>
  );
}
