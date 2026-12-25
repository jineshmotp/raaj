import { useEffect, useState } from 'react';
import { SHOP } from '../data/shop.ts';
import { HOURS, openNow } from '../lib/hours.ts';
import { maps, telOf } from '../lib/util.ts';
import Icon from './Icon.tsx';
import { Call, Directions, WhatsApp } from './Links.tsx';

const out = { target: '_blank', rel: 'noopener' };

export default function Visit() {
  const [now, setNow] = useState<ReturnType<typeof openNow> | null>(null); // known only in the visitor's browser
  useEffect(() => { const read = () => setNow(openNow()); read(); const t = setInterval(read, 60000); return () => clearInterval(t); }, []);

  return (
    <section className="visit" id="visit">
      <div className="visit-grid">
        <figure className="front">
          <span className="frame"><span className="pane"><img src="assets/opening/01.jpg" alt="Raaj Fancy on the ground floor of Peak Vista Tower, seen from the road" width="1600" height="1200" loading="lazy" /></span></span>
          <figcaption>Look for the gold sign, near the bus stop.</figcaption>
        </figure>
        <div className="visit-main">
          <div className="visit-top"><h2>Come in and try it on.</h2><p className={'now' + (now?.open ? ' open' : '')} id="now">{now?.text}</p></div>
          <div className="map">
            <iframe id="map" title="Map" loading="lazy" tabIndex={-1} src={`https://maps.google.com/maps?q=${encodeURIComponent(SHOP.geo)}&z=17&output=embed`} />
            <a className="map-hit" href={maps} {...out} aria-label="Open Raaj Fancy in Google Maps"><span className="mpin"><svg viewBox="0 0 40 52" aria-hidden="true"><path d="M20 51C16 41 3 32 3 19a17 17 0 0 1 34 0c0 13-13 22-17 32Z" /><circle cx="20" cy="19" r="7" /></svg><b>Raaj Fancy</b></span></a>
            <Directions className="btn gold sm">Get directions</Directions>
          </div>
          <div className="facts" id="facts">
            <div><h3><Icon name="pin" />Address</h3><p>{SHOP.address}</p></div>
            <div><h3><Icon name="clock" />Opening hours</h3><ul>{HOURS.map(([days, time], i) => <li key={days} className={now?.today === i ? 'today' : undefined}><span>{days}</span><span>{time}</span></li>)}</ul></div>
            <div><h3><Icon name="phone" />Call or WhatsApp</h3>{[SHOP.primaryPhone, SHOP.secondaryPhone].map((n) => <a key={n} className="num" href={telOf(n)}>{n}</a>)}<a className="mail" href={`mailto:${SHOP.email}`}>{SHOP.email}</a></div>
          </div>
          <p className="acts"><WhatsApp className="btn main">Chat on WhatsApp</WhatsApp><Call className="btn ghost">Call the shop</Call></p>
        </div>
      </div>
      <footer><a className="brand" href="#top"><img src="assets/logo.png" alt="" width="38" height="38" loading="lazy" />Raaj Fancy</a><span>© 2026 Raaj Fancy</span><a className="soc" href={SHOP.instagramUrl} {...out}><Icon name="insta" />Instagram</a><a className="soc" href={SHOP.facebookUrl} {...out}><Icon name="fb" />Facebook</a></footer>
    </section>
  );
}
