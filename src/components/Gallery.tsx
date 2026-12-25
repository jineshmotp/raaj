import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import type { Moment } from '../data/shop.ts';
import { useDrag } from '../lib/hooks.ts';
import { reduce } from '../lib/util.ts';
import Icon from './Icon.tsx';

// The inauguration photos on the full screen, or the film alone: with one item there are no arrows and no thumbnails.
// tile: what was tapped. dir: 0 opens out of its tile, 1 and -1 slide in from a side.
export default function Gallery({ items, start, tile, onClosed }: { items: Moment[]; start: number; tile: HTMLElement; onClosed: (at: number) => void }) {
  const [at, setAt] = useState({ g: start, dir: 0 }), { g, dir } = at, item = items[g], N = items.length;
  const box = useRef<HTMLDialogElement>(null), stage = useRef<HTMLDivElement>(null), media = useRef<HTMLVideoElement | HTMLImageElement>(null), x = useRef<HTMLButtonElement>(null), thumbs = useRef<(HTMLButtonElement | null)[]>([]);
  const step = (d: number) => setAt((a) => ({ g: (a.g + d + N) % N, dir: d }));

  useLayoutEffect(() => {
    const d = box.current!, root = document.documentElement;
    root.classList.add('lock'); if (!d.open) d.showModal(); x.current!.focus({ preventScroll: true });
    return () => root.classList.remove('lock');
  }, []);
  useEffect(() => {
    const el = media.current!;
    if (item.video) (el as HTMLVideoElement).play().catch(() => {}); // the visitor tapped, so it may start with sound
    thumbs.current[g]?.scrollIntoView({ block: 'nearest', inline: 'center' });
    if (reduce || !el.animate) return;
    const r = tile.getBoundingClientRect(), from = dir ? `translateX(${dir * 70}px)` : `translate(${r.left + r.width / 2 - innerWidth / 2}px, ${r.top + r.height / 2 - innerHeight / 2}px) scale(.35)`;
    el.animate([{ transform: from, opacity: dir ? 0 : .3 }, { transform: 'none', opacity: 1 }], { duration: dir ? 320 : 460, easing: 'cubic-bezier(.22,.8,.2,1)' });
  }, [at]); // eslint-disable-line
  useDrag(stage, {
    move: (d) => { if (!item.video) media.current!.style.transform = `translateX(${d}px)`; },
    end: (d) => { if (item.video) return; if (Math.abs(d) > 50) step(-Math.sign(d)); else media.current!.style.transform = ''; },
  });
  const onKey = (e: KeyboardEvent) => { if (N > 1 && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) step(e.key === 'ArrowRight' ? 1 : -1); };
  const close = () => box.current!.close();

  return createPortal(
    <dialog className="gal" id="gal" aria-label={N > 1 ? 'Inauguration photos' : item.cap} ref={box} onClose={() => onClosed(g)} onKeyDown={onKey}>
      <div className="gal-stage" id="galStage" ref={stage} onClick={(e) => { if (e.target === stage.current) close(); }}>
        {item.video ? <video key={g} ref={media as RefObject<HTMLVideoElement>} src={item.video} poster={item.full} controls playsInline loop /> : <img key={g} ref={media as RefObject<HTMLImageElement>} src={item.full} alt={item.cap} draggable="false" />}
      </div>
      <button className="round gal-x" id="galX" aria-label="Close" ref={x} onClick={close}><Icon name="x" /></button>
      {N > 1 && <><button className="round gal-p" aria-label="Previous" onClick={() => step(-1)}><Icon name="prev" /></button>
        <button className="round gal-n" aria-label="Next" onClick={() => step(1)}><Icon name="next" /></button></>}
      <div className="gal-foot"><p id="galCap" aria-live="polite">{item.cap}</p>
        {N > 1 && <div className="gal-thumbs" id="galThumbs">
          {items.map((m, i) => <button key={m.full} ref={(b) => { thumbs.current[i] = b; }} aria-label={m.cap} aria-current={i === g} style={{ backgroundImage: `url('${m.full}')` }} onClick={() => { if (i !== g) setAt({ g: i, dir: i > g ? 1 : -1 }); }} />)}
        </div>}
      </div>
    </dialog>, document.body);
}
