import { useRef, useState } from 'react';
import { MOMENTS } from '../data/shop.js';
import { usePlayInView } from '../lib/hooks.js';
import { reduce } from '../lib/util.js';
import Gallery from './Gallery.jsx';
import PhotoShow from './PhotoShow.jsx';

const FILM = MOMENTS.findIndex((m) => m.video), PHOTOS = MOMENTS.map((m, i) => ({ ...m, i })).filter((m) => !m.video);

// The film, and beside it the photos one at a time, so more photos never make the section taller.
export default function Moments() {
  const film = useRef(null), filmTile = useRef(null), photoTile = useRef(null), wasOn = useRef(false);
  const [sound, setSound] = useState(false), [at, setAt] = useState(0), [open, setOpen] = useState(null); // at: the photo in the frame; open: the one the gallery starts with
  usePlayInView(film);

  const toggleSound = () => { const f = film.current; f.muted = !f.muted; setSound(!f.muted); f.play().catch(() => {}); };
  const show = (i) => { wasOn.current = !film.current.paused; film.current.pause(); setOpen(i); };
  const closed = (i) => { // the frame then holds the photo last seen in the gallery
    setOpen(null); if (wasOn.current) film.current.play().catch(() => {});
    if (i !== FILM) setAt(PHOTOS.findIndex((p) => p.i === i));
    (i === FILM ? filmTile : photoTile).current.focus({ preventScroll: true });
  };

  return (
    <section className="moments wrap" id="moments">
      <div className="head"><h2>We opened our doors. <span>14 December 2026.</span></h2><p>The inauguration at Peak Vista Tower. Tap a photo to see it large.</p></div>
      <div className="film">
        <div className="film-main"><video id="film" ref={(v) => { film.current = v; if (v && reduce) v.controls = true; }} src={MOMENTS[FILM].video} poster={MOMENTS[FILM].full} muted loop playsInline preload="none" /><button className="tile film-open" aria-label="Open the inauguration film" ref={filmTile} onClick={() => show(FILM)} /><button className="btn pearl sm" id="sound" aria-pressed={sound} onClick={toggleSound}>{sound ? 'Turn sound off' : 'Turn sound on'}</button></div>
        <PhotoShow photos={PHOTOS} at={at} onGo={setAt} busy={open !== null} onOpen={show} open={photoTile} />
      </div>
      {open !== null && <Gallery start={open} tileOf={(i) => (i === FILM ? filmTile : photoTile).current} onClosed={closed} />}
    </section>
  );
}
