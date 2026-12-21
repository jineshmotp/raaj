import { useCallback, useRef, useState } from 'react';
import Sprite from './components/Sprite.jsx';
import Nav from './components/Nav.jsx';
import Hero from './components/Hero.jsx';
import Curtain from './components/Curtain.jsx';
import Moods from './components/Moods.jsx';
import TryLook from './components/TryLook.jsx';
import Posters from './components/Posters.jsx';
import Display from './components/Display.jsx';
import Moments from './components/Moments.jsx';
import Reels from './components/Reels.jsx';
import Visit from './components/Visit.jsx';
import Ticker from './components/Ticker.jsx';
import BottomBar from './components/BottomBar.jsx';

// There is no cart and no price: every action is a WhatsApp message that names the piece, or a phone call.
export default function App() {
  // The hero camera; the curtain adds a little zoom to it (push) while it opens.
  const camera = useRef({ push: 0, view: () => {}, shot: null, moving: false });
  // Which pieces hang on the rail. `n` counts the choices, so the same one can be chosen again.
  const [filter, setFilter] = useState({ cat: '', n: 0 });
  const choose = useCallback((cat) => setFilter((f) => ({ cat, n: f.n + 1 })), []);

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
