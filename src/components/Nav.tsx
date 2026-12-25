import { useEffect, useRef, useState } from 'react';
import Icon from './Icon.tsx';
import { WhatsApp } from './Links.tsx';

const LINKS = [['moods', 'Collections'], ['look', 'Try the look'], ['pick', 'Pick a set'], ['display', 'On display'], ['moments', 'Inauguration'], ['reels', 'Reels'], ['visit', 'Visit us']];

export default function Nav() {
  const nav = useRef<HTMLElement>(null), [open, setOpen] = useState(false), [here, setHere] = useState(-1);

  useEffect(() => {
    const c = new AbortController(), o = { signal: c.signal };
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); }, o);
    document.addEventListener('click', (e) => { if (!nav.current!.contains(e.target as Element) || (e.target as Element).closest('#menu a')) setOpen(false); }, o);
    const secs = LINKS.map(([id]) => document.getElementById(id)!);
    const spy = () => { let a = -1; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .45) a = i; }); setHere(a); };
    addEventListener('scroll', spy, { ...o, passive: true }); addEventListener('resize', spy, o); spy();
    return () => c.abort();
  }, []);

  return (
    <header className={'nav' + (open ? ' open' : '')} id="nav" ref={nav}>
      <a className="brand" href="#top"><img src="assets/logo.png" alt="" width="38" height="38" />Raaj Fancy</a>
      <nav id="menu" aria-label="Main">
        {LINKS.map(([id, name], i) => <a key={id} href={'#' + id} className={i === here ? 'on' : undefined}>{name}</a>)}
      </nav>
      <WhatsApp className="btn main sm">WhatsApp</WhatsApp>
      <button className="round menu-btn" id="menuBtn" aria-expanded={open} aria-controls="menu" aria-label="Menu" onClick={() => setOpen(!open)}><Icon name={open ? 'x' : 'menu'} /></button>
    </header>
  );
}
