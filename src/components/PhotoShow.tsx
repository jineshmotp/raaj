import { useEffect, useRef, useState, type RefObject } from 'react';
import type { Moment } from '../data/shop.ts';
import { useDrag } from '../lib/hooks.ts';
import { clamp, reduce } from '../lib/util.ts';
import { Arrows } from './Links.tsx';

function Layer({ photo, name }: { photo: Moment; name: 'first' | 'old' | 'new' }) {
  return (
    <span className={'layer ' + name + (photo.tall ? ' tall' : '')}>
      {/* a portrait photo stays whole, and a soft copy of it fills the sides */}
      {photo.tall && <i style={{ backgroundImage: `url('${photo.full}')` }} />}<img src={photo.full} alt="" draggable="false" loading="lazy" />
    </span>
  );
}

// Why the slideshow waits.
type Why = 'away' | 'hidden' | 'held' | 'over' | 'focus';
type Props = { photos: Moment[]; at: number; onGo: (i: number) => void; busy: boolean; onOpen: () => void; open: RefObject<HTMLButtonElement | null> };

// One photo stands still in the frame; after a few seconds the next one comes, without an end. The gold line under the
// small photo of the current one is the clock (see .marks in ui.css): when it is full, the next photo comes.
// at: the photo shown; onGo(i): asks for another; busy: the gallery is open; open: the button that opens it.
export default function PhotoShow({ photos, at, onGo, busy, onOpen, open }: Props) {
  const N = photos.length, frame = useRef<HTMLDivElement>(null), marks = useRef<HTMLDivElement>(null), want = useRef(0);
  const [shown, setShown] = useState({ now: at, was: -1 }); // two layers: the new photo fades in over the last one
  const [auto, setAuto] = useState(false), [wait, setWait] = useState<Partial<Record<Why, boolean>>>({ away: true });
  const hold = (why: Why, on: boolean) => setWait((w) => (!!w[why] === on ? w : { ...w, [why]: on }));
  const paused = busy || Object.values(wait).some(Boolean);
  if (shown.now !== at) setShown({ now: at, was: shown.now });

  // The next photo is loaded first, so the frame is never empty.
  const go = (i: number) => {
    const to = (i + N) % N, turn = ++want.current, im = new Image();
    im.src = photos[to].full; im.decode().catch(() => {}).then(() => { if (turn === want.current) onGo(to); });
  };
  const photo = photos[at];

  useEffect(() => {
    setAuto(!reduce);
    const c = new AbortController(), o = { signal: c.signal };
    document.addEventListener('visibilitychange', () => hold('hidden', document.hidden), o);
    ['pointerup', 'pointercancel'].forEach((e) => addEventListener(e, () => hold('held', false), o));
    if (!('IntersectionObserver' in window)) { hold('away', false); return () => c.abort(); }
    const io = new IntersectionObserver((es) => hold('away', !es[es.length - 1].isIntersecting), { threshold: .4 }); io.observe(frame.current!);
    return () => { c.abort(); io.disconnect(); };
  }, []);
  useEffect(() => { // keep the current small photo in sight, without moving the page
    const m = marks.current!, b = m.children[at] as HTMLElement; m.scrollTo({ left: b.offsetLeft - (m.clientWidth - b.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
  }, [at]);

  const pull = (d: number) => frame.current!.style.setProperty('--pull', `${clamp(d * .35, -60, 60)}px`);
  useDrag(open, { move: pull, end: (d) => { pull(0); if (Math.abs(d) > 40) go(at - Math.sign(d)); } });

  return (
    <div className={'show' + (paused ? ' waits' : '')} id="photos" role="group" aria-roledescription="slideshow" aria-label="Inauguration photos" ref={frame}
      onPointerEnter={(e) => { if (e.pointerType === 'mouse') hold('over', true); }} onPointerLeave={() => hold('over', false)} onPointerDown={() => hold('held', true)}
      onFocus={(e) => hold('focus', e.target.matches(':focus-visible'))} onBlur={() => hold('focus', false)}>
      <button className="tile show-photo" ref={open} aria-label={`Open the photo: ${photo.cap}`} onClick={onOpen}>
        {shown.was >= 0 && <Layer key={shown.was} photo={photos[shown.was]} name="old" />}
        <Layer key={shown.now} photo={photos[shown.now]} name={shown.was < 0 ? 'first' : 'new'} />
      </button>
      <div className="show-foot">
        <p><b>{at + 1} / {N}</b><span key={at}>{photo.cap}</span></p>
        <div className="marks" ref={marks}>
          {photos.map((p, i) => (
            <button key={p.full} aria-label={`Photo ${i + 1}: ${p.cap}`} aria-current={i === at} style={{ backgroundImage: `url('${p.full}')` }} onClick={() => { if (i !== at) go(i); }}>
              <i className={i === at && auto ? 'runs' : undefined} onAnimationEnd={() => go(at + 1)} />
            </button>
          ))}
        </div>
        <Arrows onStep={(d) => go(at + d)} back="Previous photo" next="Next photo" />
      </div>
    </div>
  );
}
