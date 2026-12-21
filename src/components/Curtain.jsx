import { useEffect, useRef, useState } from 'react';
import { clamp, mix, reduce } from '../lib/util.js';

const TW = 640, TH = 1000, HOLD = 1300, DUR = 2300;

// The silk: teal cloth with small mango motifs, and zari borders on the hem and where the two halves meet.
function silk() {
  const T = document.createElement('canvas'), q = T.getContext('2d'); T.width = TW * 2; T.height = TH * 2; q.scale(2, 2);
  const bg = q.createLinearGradient(0, 0, 0, TH); bg.addColorStop(0, '#065250'); bg.addColorStop(.5, '#0c7d7a'); bg.addColorStop(1, '#065250'); q.fillStyle = bg; q.fillRect(0, 0, TW, TH);
  const zari = (a, b) => { const l = q.createLinearGradient(...a, ...b); [['0', '#b9791c'], ['.3', '#f8dc8c'], ['.55', '#d39a34'], ['.8', '#fbe6a6'], ['1', '#a96c14']].forEach(([o, c]) => l.addColorStop(+o, c)); return l; };
  // small mango motifs over the body
  q.fillStyle = '#e9b850'; for (let r = 0; r < 14; r++) for (let c = 0; c < 8; c++) { q.save(); q.translate(40 + c * 78 + (r % 2) * 39, 50 + r * 60); q.rotate(c % 2 ? .3 : -.3); q.beginPath(); q.moveTo(0, -13); q.bezierCurveTo(12, -6, 11, 11, 0, 12); q.bezierCurveTo(-11, 11, -9, -2, 0, -13); q.fill(); q.fillStyle = '#075a58'; q.beginPath(); q.arc(0, 4, 3.4, 0, 7); q.fill(); q.fillStyle = '#e9b850'; q.restore(); }
  // zari borders: the hem and the edge where the two halves meet
  q.fillStyle = zari([0, TH - 150], [0, TH]); q.fillRect(0, TH - 150, TW, 150); q.fillStyle = '#04403f'; q.fillRect(0, TH - 118, TW, 8); q.fillRect(0, TH - 30, TW, 7);
  for (let x = 0; x < TW; x += 40) { q.beginPath(); q.moveTo(x, TH - 150); q.lineTo(x + 20, TH - 206); q.lineTo(x + 40, TH - 150); q.fillStyle = '#e4b14a'; q.fill(); q.beginPath(); q.arc(x + 20, TH - 72, 12, 0, 7); q.fillStyle = '#065250'; q.fill(); q.beginPath(); q.arc(x + 20, TH - 72, 5, 0, 7); q.fillStyle = '#f8dc8c'; q.fill(); }
  q.fillStyle = zari([TW - 58, 0], [TW, 0]); q.fillRect(TW - 58, 0, 58, TH); q.fillStyle = '#04403f'; q.fillRect(TW - 48, 0, 4, TH); q.fillRect(TW - 12, 0, 4, TH);
  for (let y = 14; y < TH; y += 34) { q.beginPath(); q.moveTo(TW - 28, y); q.lineTo(TW - 17, y + 13); q.lineTo(TW - 28, y + 26); q.lineTo(TW - 39, y + 13); q.fillStyle = '#065250'; q.fill(); }
  return T;
}

// Each half is drawn as narrow strips of the silk; the strips bunch into folds as the cloth gathers.
function draw(cv, T) {
  const g = cv.getContext('2d'); let W, H, R;
  const size = () => { R = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight; cv.width = W * R; cv.height = H * R; };
  const half = (dir, open, lag, t) => {
    const N = 260, F = W < 700 ? 5 : 8, full = W / 2 + 6, w = full * (1 - open * 1.02), A = mix(.32, .92, Math.min(1, open * 1.6));
    const X = (u) => w * (u + A * Math.sin(u * F * 6.283 + t) / (F * 6.283));
    // solid cloth behind the strips, so nothing shows through where they get very thin
    g.setTransform(R * dir, 0, 0, R, dir > 0 ? 0 : W * R, 0); g.fillStyle = '#04403f'; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.max(0, w - 1), 0); g.lineTo(Math.max(0, w - 1 + lag), H); g.lineTo(0, H); g.fill();
    for (let i = 0; i < N; i++) {
      const u = i / N, a = X(u), b = X((i + 1) / N), ph = Math.cos(u * F * 6.283 + t), sh = lag * u;
      g.setTransform(R * dir, 0, R * dir * sh / H, R, dir > 0 ? 0 : W * R, 0);
      const bw = b - a + .8, bh = H + 16 + ph * 9; if (bw <= 0) continue;
      g.drawImage(T, u * TW * 2, 0, TW * 2 / N, TH * 2, a, -6, bw, bh);
      const d = -ph * (.22 + open * .34); g.fillStyle = d > 0 ? `rgba(0,20,26,${d})` : `rgba(150,245,230,${-d * .42})`; g.fillRect(a, -6, bw, bh);
    }
  };
  size();
  return { size, both: (o, v, n) => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); half(1, o, v * W * .16, n / 900); half(-1, o, v * W * .16, n / 900 + 1); } };
}

// The curtain opens once, when the page is entered at the top.
export default function Curtain({ camera }) {
  const [shown, setShown] = useState(false), [going, setGoing] = useState(false), canvas = useRef(null);
  const unveil = () => document.documentElement.classList.remove('veil');

  useEffect(() => { if (!reduce && scrollY < 40 && !location.hash) setShown(true); else unveil(); }, []);
  useEffect(() => {
    if (!shown) return undefined;
    const cam = camera.current, cloth = draw(canvas.current, silk()), c = new AbortController();
    let raf = 0, start = 0; const t0 = performance.now();
    cam.push = 1; cam.view(); addEventListener('resize', cloth.size, { signal: c.signal });
    const go = () => { if (!start) { start = performance.now(); setGoing(true); } };
    ['pointerdown', 'wheel', 'touchmove', 'keydown'].forEach((e) => addEventListener(e, go, { once: true, passive: true, signal: c.signal }));
    const frame = (n) => {
      if (!start && ((n - t0 > HOLD && cam.shot.complete) || n - t0 > 5000)) go();
      const p = start ? clamp((n - start) / DUR, 0, 1) : 0, o = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      cloth.both(o, Math.sin(p * Math.PI), n); unveil();
      cam.push = 1 - o; if (!cam.moving) cam.view();
      if (p < 1) raf = requestAnimationFrame(frame); else setShown(false);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); c.abort(); cam.push = 0; };
  }, [shown, camera]);

  if (!shown) return null;
  return <div className={'curtain' + (going ? ' go' : '')} aria-hidden="true" style={going ? { pointerEvents: 'none' } : undefined}><canvas ref={canvas} /><img src="assets/logo.png" alt="" /></div>;
}
