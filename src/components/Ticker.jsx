import { NEWS } from '../data/shop.js';

export default function Ticker() {
  return <div className="ticker" aria-hidden="true"><div id="tick">{[0, 1, 2, 3].map((k) => NEWS.map((t) => <span key={k + t}>{t}</span>))}</div></div>;
}
