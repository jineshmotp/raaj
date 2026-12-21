import { SHOP } from '../data/shop.js';

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const ease = (t) => t * t * (3 - 2 * t);

// The visitor asked their device for less motion. (false while the page is built on our side, where there is no window)
export const reduce = typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export const wa = (text = 'Hello Raaj Fancy, I have a question.') => `https://wa.me/${SHOP.whatsappNumber}?text=${encodeURIComponent(text)}`;
export const telOf = (n) => 'tel:' + n.replace(/\s/g, '');
export const tel = telOf(SHOP.primaryPhone);
export const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SHOP.geo)}`;

// The message a visitor sends about one piece.
export const ask = (p) => (p.rent ? `Hello Raaj Fancy, I like "${p.name}". Is it available, to buy or on rent? My function date is: `
  : p.category === 'rental jewellery' ? `Hello Raaj Fancy, I would like to book "${p.name}" on rent. My function date is: `
    : `Hello Raaj Fancy, is "${p.name}" available in the shop?`);
