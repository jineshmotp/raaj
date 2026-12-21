import Icon from './Icon.jsx';
import { ask, maps, tel, wa } from '../lib/util.js';

const out = { target: '_blank', rel: 'noopener' };

// WhatsApp link: about one piece, or with its own text, or a plain hello.
export function WhatsApp({ piece, text, className = 'btn sm main', children }) {
  return <a className={className} href={wa(piece ? ask(piece) : text)} {...out}><Icon name="wa" />{children}</a>;
}
export function Call({ className = 'btn sm ghost', label, children }) {
  return <a className={className} href={tel} aria-label={label}><Icon name="phone" />{children}</a>;
}
export function Directions({ className, children }) {
  return <a className={className} href={maps} {...out}><Icon name="nav" />{children}</a>;
}
export function Arrows({ onStep, back, next }) {
  return (
    <div className="arrows">
      <button className="round" onClick={() => onStep(-1)} aria-label={back}><Icon name="prev" /></button>
      <button className="round" onClick={() => onStep(1)} aria-label={next}><Icon name="next" /></button>
    </div>
  );
}
