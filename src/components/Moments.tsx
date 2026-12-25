import { useRef, useState } from 'react';
import { MOMENTS } from '../data/shop.ts';
import { usePlayInView } from '../lib/hooks.ts';
import { reduce } from '../lib/util.ts';
import Gallery from './Gallery.tsx';
import PhotoShow from './PhotoShow.tsx';

const FILM = MOMENTS.filter((m) => m.video), PHOTOS = MOMENTS.filter((m) => !m.video);

type Opened = 'film' | 'photos';

// The film, and beside it the photos one at a time, so more photos never make the section taller.
export default function Moments() {
  const film = useRef<HTMLVideoElement>(null), filmTile = useRef<HTMLButtonElement>(null), photoTile = useRef<HTMLButtonElement>(null), wasOn = useRef(false);
  const [sound, setSound] = useState(false), [at, setAt] = useState(0), [open, setOpen] = useState<Opened | null>(null); // at: the photo in the frame; open: 'film' or 'photos', what fills the screen
  usePlayInView(film);

  const toggleSound = () => { const f = film.current!; f.muted = !f.muted; setSound(!f.muted); f.play().catch(() => {}); };
  const show = (what: Opened) => { wasOn.current = !film.current!.paused; film.current!.pause(); setOpen(what); };
  const closed = (i: number) => { // the frame then holds the photo last seen in the gallery
    setOpen(null); if (wasOn.current) film.current!.play().catch(() => {});
    if (open === 'photos') setAt(i);
    (open === 'film' ? filmTile : photoTile).current!.focus({ preventScroll: true });
  };

  return (
    <section className="moments wrap" id="moments">
      <div className="head"><h2>We opened our doors. <span>14 December 2026.</span></h2><p>The inauguration at Peak Vista Tower. Tap a photo to see it large.</p></div>
      <div className="film">
        <div className="film-main"><video id="film" ref={(v) => { film.current = v; if (v && reduce) v.controls = true; }} src={FILM[0].video} poster={FILM[0].full} muted loop playsInline preload="none" /><button className="tile film-open" aria-label="Open the inauguration film" ref={filmTile} onClick={() => show('film')} /><button className="btn pearl sm" id="sound" aria-pressed={sound} onClick={toggleSound}>{sound ? 'Turn sound off' : 'Turn sound on'}</button></div>
        <PhotoShow photos={PHOTOS} at={at} onGo={setAt} busy={open !== null} onOpen={() => show('photos')} open={photoTile} />
      </div>
      {open === 'film' && <Gallery items={FILM} start={0} tile={filmTile.current!} onClosed={closed} />}
      {open === 'photos' && <Gallery items={PHOTOS} start={at} tile={photoTile.current!} onClosed={closed} />}
    </section>
  );
}
