import type { ReactNode } from 'react';
import type { Askable } from '../data/pieces.ts';
import Icon from './Icon.tsx';
import { ask, maps, tel, wa } from '../lib/util.ts';

const out = { target: '_blank', rel: 'noopener' };
type LinkProps = { className?: string; children?: ReactNode };

// WhatsApp link: about one piece, or with its own text, or a plain hello.
export function WhatsApp({ piece, text, className = 'btn sm main', children }: LinkProps & { piece?: Askable; text?: string }) {
  return <a className={className} href={wa(piece ? ask(piece) : text)} {...out}><Icon name="wa" />{children}</a>;
}
export function Call({ className = 'btn sm ghost', label, children }: LinkProps & { label?: string }) {
  return <a className={className} href={tel} aria-label={label}><Icon name="phone" />{children}</a>;
}
export function Directions({ className, children }: LinkProps) {
  return <a className={className} href={maps} {...out}><Icon name="nav" />{children}</a>;
}
export function Arrows({ onStep, back, next }: { onStep: (step: 1 | -1) => void; back: string; next: string }) {
  return (
    <div className="arrows">
      <button className="round" onClick={() => onStep(-1)} aria-label={back}><Icon name="prev" /></button>
      <button className="round" onClick={() => onStep(1)} aria-label={next}><Icon name="next" /></button>
    </div>
  );
}
