import { useRef, useState } from 'react';
import { MOMENTS } from '../data/shop.js';
import { usePlayInView, useRoll } from '../lib/hooks.js';
import { reduce } from '../lib/util.js';
import Gallery from './Gallery.jsx';
import { Arrows } from './Links.jsx';

const FILM = MOMENTS.findIndex((m) => m.video), PHOTOS = MOMENTS.map((m, i) => ({ ...m, i })).filter((m) => !m.video);

// The film stands still; the photos roll past it in one row, so more photos never make the section taller.
export default function Moments() {
  const film = useRef(null), filmTile = useRef(null), row = useRef(null), wasOn = useRef(false);
  const [sound, setSound] = useState(false), [open, setOpen] = useState(null); // open: the photo the gallery starts with
  usePlayInView(film);
  const roll = useRoll(row);

  // The button of photo i: the copy a visitor sees now, or the one copy that is read out.
  const copies = (i) => [...row.current.querySelectorAll(`[data-i="${i}"]`)];
  const tileSeen = (i) => {
    if (i === FILM) return filmTile.current;
    const r = row.current, mid = r.scrollLeft + r.clientWidth / 2, off = (t) => Math.abs(t.offsetLeft + t.offsetWidth / 2 - mid);
    return copies(i).reduce((a, b) => (off(b) < off(a) ? b : a));
  };
  const tileRead = (i) => (i === FILM ? filmTile.current : copies(i)[1]);

  const toggleSound = () => { const f = film.current; f.muted = !f.muted; setSound(!f.muted); f.play().catch(() => {}); };
  const show = (i) => { wasOn.current = !film.current.paused; film.current.pause(); setOpen(i); };
  const closed = (i) => {
    setOpen(null); if (wasOn.current) film.current.play().catch(() => {});
    const t = tileRead(i); if (i !== FILM) roll.show(t); t.focus({ preventScroll: true });
  };
  // Tab: the browser scrolls first, then the row puts the photo at its start.
  const onFocus = (e) => { const t = e.target; if (t.matches(':focus-visible')) requestAnimationFrame(() => roll.show(t)); };

  return (
    <section className="moments wrap" id="moments">
      <div className="head"><h2>We opened our doors. <span>14 December 2026.</span></h2><div className="side"><p>The inauguration at Peak Vista Tower. Tap a photo to see it large.</p><Arrows onStep={roll.step} back="Previous photo" next="Next photo" /></div></div>
      <div className="film">
        <div className="film-main"><video id="film" ref={(v) => { film.current = v; if (v && reduce) v.controls = true; }} src={MOMENTS[FILM].video} poster={MOMENTS[FILM].full} muted loop playsInline preload="none" /><button className="tile film-open" aria-label="Open the inauguration film" ref={filmTile} onClick={() => show(FILM)} /><button className="btn pearl sm" id="sound" aria-pressed={sound} onClick={toggleSound}>{sound ? 'Turn sound off' : 'Turn sound on'}</button></div>
        <div className="photos" id="photos" role="group" aria-label="Inauguration photos" ref={row} onFocus={onFocus}>
          {/* three copies in a row make the loop; only the middle one is read out and reached with Tab */}
          {[0, 1, 2].map((k) => PHOTOS.map((m) => (
            <button key={k + m.full} className={'tile' + (m.tall ? ' tall' : '')} data-copy={k} data-i={m.i} tabIndex={k === 1 ? undefined : -1} aria-hidden={k === 1 ? undefined : true} onClick={() => show(m.i)}><img src={m.full} alt={m.cap} loading="lazy" draggable="false" /></button>
          )))}
        </div>
      </div>
      {open !== null && <Gallery start={open} tileOf={tileSeen} onClosed={closed} />}
    </section>
  );
}
