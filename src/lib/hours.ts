import { SHOP } from '../data/shop.ts';

const span = (t: string) => t.match(/\d+:\d+ [AP]M/g)!.map((x) => { const [, h, m, z] = x.match(/(\d+):(\d+) (.)/)!; return (+h % 12 + (z === 'P' ? 12 : 0)) * 60 + +m; });
const nice = (m: number) => `${(m / 60 | 0) % 12 || 12}${m % 60 ? ':' + String(m % 60).padStart(2, '0') : ''} ${m < 720 ? 'AM' : 'PM'}`;
const WEEK = span(SHOP.weekdayHours), SUN = span(SHOP.sundayHours);

export const HOURS: [days: string, time: string][] = [['Monday to Saturday', WEEK.map(nice).join(' – ')], ['Sunday', SUN.map(nice).join(' – ')]];

// Open or closed at this moment, in Indian time, wherever the visitor is. today: the line of HOURS that counts now.
export function openNow() {
  const d = new Date(Date.now() + 330 * 60000), day = d.getUTCDay(), m = d.getUTCHours() * 60 + d.getUTCMinutes();
  const [from, to] = day ? WEEK : SUN, open = m >= from && m < to;
  const text = open ? `Open now, until ${nice(to)}` : m < from ? `Closed now, opens today at ${nice(from)}` : `Closed now, opens tomorrow at ${nice(((day + 1) % 7 ? WEEK : SUN)[0])}`;
  return { open, text, today: day ? 0 : 1 };
}
