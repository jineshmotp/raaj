import { useRef, useState } from 'react';
import { MOMENTS } from '../data/shop.js';
import { usePlayInView } from '../lib/hooks.js';
import { reduce } from '../lib/util.js';
import Gallery from './Gallery.jsx';

export default function Moments() {
  const film = useRef(null), tiles = useRef([]), wasOn = useRef(false);
  const [sound, setSound] = useState(false), [open, setOpen] = useState(null); // open: the photo the gallery starts with
  usePlayInView(film);

  const toggleSound = () => { const f = film.current; f.muted = !f.muted; setSound(!f.muted); f.play().catch(() => {}); };
  const show = (i) => { wasOn.current = !film.current.paused; film.current.pause(); setOpen(i); };
  const closed = (i) => { setOpen(null); if (wasOn.current) film.current.play().catch(() => {}); tiles.current[i].focus({ preventScroll: true }); };
  const tile = (i) => ({ ref: (t) => { tiles.current[i] = t; }, onClick: () => show(i) });

  return (
    <section className="moments wrap" id="moments">
      <div className="head"><h2>We opened our doors. <span>14 December 2026.</span></h2><p>The inauguration at Peak Vista Tower. Tap a photo to see it large.</p></div>
      <div className="film">
        {MOMENTS.map((m, i) => (m.video
          ? <div key={m.full} className="film-main"><video id="film" ref={(v) => { film.current = v; if (v && reduce) v.controls = true; }} src={m.video} poster={m.full} muted loop playsInline preload="none" /><button className="tile film-open" aria-label="Open the inauguration film" {...tile(i)} /><button className="btn pearl sm" id="sound" aria-pressed={sound} onClick={toggleSound}>{sound ? 'Turn sound off' : 'Turn sound on'}</button></div>
          : <button key={m.full} className="tile" {...tile(i)}><img src={m.full} alt={m.cap} loading="lazy" /></button>))}
      </div>
      {open !== null && <Gallery start={open} tiles={tiles} onClosed={closed} />}
    </section>
  );
}
