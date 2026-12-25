import { useCallback, useRef, useState } from 'react';
import Sprite from './components/Sprite.tsx';
import Nav from './components/Nav.tsx';
import Hero, { type Camera } from './components/Hero.tsx';
import Curtain from './components/Curtain.tsx';
import Moods from './components/Moods.tsx';
import TryLook from './components/TryLook.tsx';
import Posters from './components/Posters.tsx';
import Display, { type Filter } from './components/Display.tsx';
import Moments from './components/Moments.tsx';
import Reels from './components/Reels.tsx';
import Visit from './components/Visit.tsx';
import Ticker from './components/Ticker.tsx';
import BottomBar from './components/BottomBar.tsx';
import type { Choice } from './data/pieces.ts';

// There is no cart and no price: every action is a WhatsApp message that names the piece, or a phone call.
export default function App() {
  // The hero camera; the curtain adds a little zoom to it (push) while it opens.
  const camera = useRef<Camera>({ push: 0, view: () => {}, shot: null, moving: false });
  // Which pieces hang on the rail. `n` counts the choices, so the same one can be chosen again.
  const [filter, setFilter] = useState<Filter>({ cat: '', n: 0 });
  const choose = useCallback((cat: Choice) => setFilter((f) => ({ cat, n: f.n + 1 })), []);

  return (
    <>
      <Sprite />
      <a className="skip" href="#moods">Skip to the collections</a>
      <Nav />
      <main>
        <Hero camera={camera} />
        <Moods onChoose={choose} />
        <TryLook />
        <Posters />
        <Display filter={filter} onChoose={choose} />
        <Moments />
        <Reels />
        <Visit />
      </main>
      <Ticker />
      <BottomBar />
      <Curtain camera={camera} />
    </>
  );
}
