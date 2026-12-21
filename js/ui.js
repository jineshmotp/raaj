// Raaj Fancy, new look (preview). Shop details and pieces come from js/data.js.
// There is no cart and no price: every action is a WhatsApp message that names the piece, or a phone call.
(() => {
  const S = window.STORE, P = Object.fromEntries(window.PRODUCTS.map((p) => [p.id, p]));
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gsap = reduce ? null : window.gsap, ST = window.ScrollTrigger;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, ease = (t) => t * t * (3 - 2 * t);
  const wa = (t) => `https://wa.me/${S.whatsappNumber}?text=${encodeURIComponent(t || 'Hello Raaj Fancy, I have a question.')}`;
  const tel = 'tel:' + S.primaryPhone.replace(/\s/g, '');
  const ask = (p) => (p.category === 'rental jewellery'
    ? `Hello Raaj Fancy, I would like to book "${p.name}" on rent. My function date is: `
    : `Hello Raaj Fancy, is "${p.name}" available in the shop?`);
  const ic = (n) => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const waBtn = (p, label, c = 'ruby') => `<a class="btn sm ${c}" href="${wa(ask(p))}" target="_blank" rel="noopener">${ic('wa')}${label}</a>`;

  // ---------- links ----------
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(S.geo)}`;
  $$('[data-wa]').forEach((a) => { a.href = wa(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });
  $$('[data-tel]').forEach((a) => { a.href = tel; });
  $$('[data-map]').forEach((a) => { a.href = maps; });
  $$('[data-insta]').forEach((a) => { a.href = S.instagramUrl; });
  $$('[data-fb]').forEach((a) => { a.href = S.facebookUrl; });
  $('#map').src = `https://maps.google.com/maps?q=${encodeURIComponent(S.geo)}&z=17&output=embed`;
  // opening hours: read from the two lines in data.js, so the table and "open now" always agree with them
  const span = (t) => t.match(/\d+:\d+ [AP]M/g).map((x) => { const [, h, m, z] = x.match(/(\d+):(\d+) (.)/); return (h % 12 + (z === 'P' ? 12 : 0)) * 60 + +m; });
  const nice = (m) => `${(m / 60 | 0) % 12 || 12}${m % 60 ? ':' + String(m % 60).padStart(2, '0') : ''} ${m < 720 ? 'AM' : 'PM'}`;
  const WEEK = span(S.weekdayHours), SUN = span(S.sundayHours);
  const hours = () => {
    const d = new Date(Date.now() + 330 * 60000), day = d.getUTCDay(), m = d.getUTCHours() * 60 + d.getUTCMinutes(); // Indian time, wherever the visitor is
    const [from, to] = day ? WEEK : SUN, open = m >= from && m < to, n = $('#now');
    n.textContent = open ? `Open now, until ${nice(to)}` : m < from ? `Closed now, opens today at ${nice(from)}` : `Closed now, opens tomorrow at ${nice(((day + 1) % 7 ? WEEK : SUN)[0])}`;
    n.classList.toggle('open', open); $$('#facts li').forEach((l, i) => l.classList.toggle('today', i === (day ? 0 : 1)));
  };
  $('#facts').innerHTML = `<div><h3>${ic('pin')}Address</h3><p>${S.address}</p></div>
    <div><h3>${ic('clock')}Opening hours</h3><ul><li><span>Monday to Saturday</span><span>${WEEK.map(nice).join(' – ')}</span></li><li><span>Sunday</span><span>${SUN.map(nice).join(' – ')}</span></li></ul></div>
    <div><h3>${ic('phone')}Call or WhatsApp</h3>${[S.primaryPhone, S.secondaryPhone].map((n) => `<a class="num" href="tel:${n.replace(/\s/g, '')}">${n}</a>`).join('')}<a class="mail" href="mailto:${S.email}">${S.email}</a></div>`;
  hours(); setInterval(hours, 60000);
  const news = ['Open all 7 days', 'Bridal jewellery on rent', 'Gold covering ornaments', 'Genuine cosmetics', 'Gifts and toys', `WhatsApp ${S.primaryPhone}`, S.shortAddress];
  $('#tick').innerHTML = [...news, ...news, ...news, ...news].map((t) => `<span>${t}</span>`).join('');

  // ---------- nav ----------
  const nav = $('#nav'), mb = $('#menuBtn');
  const menu = (o) => { nav.classList.toggle('open', o); mb.setAttribute('aria-expanded', o); $('use', mb).setAttribute('href', o ? '#i-x' : '#i-menu'); };
  mb.onclick = () => menu(!nav.classList.contains('open'));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') menu(false); });
  document.addEventListener('click', (e) => { if (!nav.contains(e.target) || e.target.closest('#menu a')) menu(false); });
  const links = $$('#menu a'), secs = links.map((a) => $(a.getAttribute('href')));

  // ---------- hero: one camera walk through the shop photo, driven by the scroll ----------
  const hero = $('#top'), shot = $('#shot'), lines = $$('.line'), dots = $$('.steps i');
  // fx, fy: the point of the photo to look at; z: zoom
  const WIDE = [[.52, .5, 1.02], [.17, .5, 2], [.68, .47, 1.75], [.9, .33, 2.05]], TALL = [[.46, .5, 1], [.16, .5, 1.45], [.72, .47, 1.3], [.91, .32, 1.45]];
  let want = 0, now = 0, step = -1, push = reduce ? 0 : 1; // push: extra zoom while the curtain opens
  const view = () => {
    const W = shot.parentNode.clientWidth, H = shot.parentNode.clientHeight, K = W < H ? TALL : WIDE;
    const s = clamp(now * 3.3 - .15, 0, 3), i = Math.min(2, Math.floor(s)), t = ease(s - i), k = [0, 1, 2].map((n) => mix(K[i][n], K[i + 1][n], t));
    const base = Math.max(W / 4, H / 3), z = k[2] * (1 + push * .22) * (1 + now * .04), w = base * 4 * z, h = base * 3 * z;
    const x = clamp(W / 2 - k[0] * w, W - w, 0), y = clamp(H / 2 - k[1] * h, H - h, 0);
    shot.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${(w / W).toFixed(4)},${(h / H).toFixed(4)})`;
    const n = Math.round(s); if (n !== step) { step = n; [lines, dots].forEach((l) => l.forEach((el, j) => el.classList.toggle('on', j === n))); }
  };
  shot.style.objectFit = 'fill';
  let ticking = false;
  const tick = () => { now += (want - now) * .11; if (Math.abs(want - now) < .0004) now = want; view(); if (now !== want) requestAnimationFrame(tick); else ticking = false; };
  const onScroll = () => {
    want = reduce ? 0 : clamp(scrollY / Math.max(1, hero.offsetHeight - innerHeight), 0, 1);
    if (!ticking && now !== want) { ticking = true; requestAnimationFrame(tick); }
    let a = -1; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .45) a = i; });
    links.forEach((l, i) => l.classList.toggle('on', i === a));
  };
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', () => { onScroll(); view(); });
  onScroll(); view();

  // ---------- silk curtain ----------
  // Each half is drawn as narrow strips of a silk texture; the strips bunch into folds as the cloth gathers.
  if (!reduce && scrollY < 40 && !location.hash) {
    const el = document.createElement('div'); el.className = 'curtain'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<canvas></canvas><img src="assets/logo.png" alt="">'; document.body.append(el);
    const cv = $('canvas', el), g = cv.getContext('2d'), T = document.createElement('canvas'), q = T.getContext('2d'), TW = 640, TH = 1000; T.width = TW * 2; T.height = TH * 2; q.scale(2, 2);
    const bg = q.createLinearGradient(0, 0, 0, TH); bg.addColorStop(0, '#8d0a2e'); bg.addColorStop(.5, '#b8123f'); bg.addColorStop(1, '#8a0a2d'); q.fillStyle = bg; q.fillRect(0, 0, TW, TH);
    const zari = (a, b) => { const l = q.createLinearGradient(...a, ...b); [['0', '#b9791c'], ['.3', '#f8dc8c'], ['.55', '#d39a34'], ['.8', '#fbe6a6'], ['1', '#a96c14']].forEach(([o, c]) => l.addColorStop(+o, c)); return l; };
    // small mango motifs over the body
    q.fillStyle = '#e9b850'; for (let r = 0; r < 14; r++) for (let c = 0; c < 8; c++) { q.save(); q.translate(40 + c * 78 + (r % 2) * 39, 50 + r * 60); q.rotate(c % 2 ? .3 : -.3); q.beginPath(); q.moveTo(0, -13); q.bezierCurveTo(12, -6, 11, 11, 0, 12); q.bezierCurveTo(-11, 11, -9, -2, 0, -13); q.fill(); q.fillStyle = '#a00f38'; q.beginPath(); q.arc(0, 4, 3.4, 0, 7); q.fill(); q.fillStyle = '#e9b850'; q.restore(); }
    // zari borders: the hem and the edge where the two halves meet
    q.fillStyle = zari([0, TH - 150], [0, TH]); q.fillRect(0, TH - 150, TW, 150); q.fillStyle = '#7b0a29'; q.fillRect(0, TH - 118, TW, 8); q.fillRect(0, TH - 30, TW, 7);
    for (let x = 0; x < TW; x += 40) { q.beginPath(); q.moveTo(x, TH - 150); q.lineTo(x + 20, TH - 206); q.lineTo(x + 40, TH - 150); q.fillStyle = '#e4b14a'; q.fill(); q.beginPath(); q.arc(x + 20, TH - 72, 12, 0, 7); q.fillStyle = '#8d0a2e'; q.fill(); q.beginPath(); q.arc(x + 20, TH - 72, 5, 0, 7); q.fillStyle = '#f8dc8c'; q.fill(); }
    q.fillStyle = zari([TW - 58, 0], [TW, 0]); q.fillRect(TW - 58, 0, 58, TH); q.fillStyle = '#7b0a29'; q.fillRect(TW - 48, 0, 4, TH); q.fillRect(TW - 12, 0, 4, TH);
    for (let y = 14; y < TH; y += 34) { q.beginPath(); q.moveTo(TW - 28, y); q.lineTo(TW - 17, y + 13); q.lineTo(TW - 28, y + 26); q.lineTo(TW - 39, y + 13); q.fillStyle = '#8d0a2e'; q.fill(); }
    let W, H, R; const size = () => { R = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight; cv.width = W * R; cv.height = H * R; }; size(); addEventListener('resize', size);
    const half = (dir, open, lag, t) => {
      const N = 260, F = W < 700 ? 5 : 8, full = W / 2 + 6, w = full * (1 - open * 1.02), A = mix(.32, .92, Math.min(1, open * 1.6));
      const X = (u) => w * (u + A * Math.sin(u * F * 6.283 + t) / (F * 6.283));
      // solid cloth behind the strips, so nothing shows through where they get very thin
      g.setTransform(R * dir, 0, 0, R, dir > 0 ? 0 : W * R, 0); g.fillStyle = '#7d0a28'; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.max(0, w - 1), 0); g.lineTo(Math.max(0, w - 1 + lag), H); g.lineTo(0, H); g.fill();
      for (let i = 0; i < N; i++) {
        const u = i / N, a = X(u), b = X((i + 1) / N), ph = Math.cos(u * F * 6.283 + t), sh = lag * u;
        g.setTransform(R * dir, 0, R * dir * sh / H, R, dir > 0 ? 0 : W * R, 0);
        const bw = b - a + .8, bh = H + 16 + ph * 9; if (bw <= 0) continue;
        g.drawImage(T, u * TW * 2, 0, TW * 2 / N, TH * 2, a, -6, bw, bh);
        const d = -ph * (.22 + open * .34); g.fillStyle = d > 0 ? `rgba(38,0,12,${d})` : `rgba(255,190,170,${-d * .42})`; g.fillRect(a, -6, bw, bh);
      }
    };
    let t0 = performance.now(), start = 0; const HOLD = 1300, DUR = 2300;
    const go = () => { if (!start) { start = performance.now(); el.classList.add('go'); el.style.pointerEvents = 'none'; } };
    ['pointerdown', 'wheel', 'touchmove', 'keydown'].forEach((e) => addEventListener(e, go, { once: true, passive: true }));
    const frame = (n) => {
      if (!start && n - t0 > HOLD && shot.complete) go(); if (!start && n - t0 > 5000) go();
      const p = start ? clamp((n - start) / DUR, 0, 1) : 0, o = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2, v = Math.sin(p * Math.PI);
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); half(1, o, v * W * .16, n / 900); half(-1, o, v * W * .16, n / 900 + 1); document.documentElement.classList.remove('veil');
      push = 1 - o; if (!ticking) view();
      if (p < 1) requestAnimationFrame(frame); else { el.remove(); removeEventListener('resize', size); }
    };
    requestAnimationFrame(frame);
  } else { push = 0; view(); document.documentElement.classList.remove('veil'); }

  // ---------- six moods ----------
  const img = (p, w = 700) => p.image.replace(/w=\d+/, 'w=' + w);
  const MOODS = [
    ['Bridal', 'Sets on rent', window.GALLERY[3], '', '#look'], ['Temple', 'Classic gold tones', img(P.r6), '22% 50%', 'rental jewellery'],
    ['Fancy ornaments', 'Bangles, jhumkas, clips', img(P.f2), '62% 50%', 'fancy ornaments'], ['Cosmetics', 'Shades and scents', 'assets/ui/store-2x.webp', '', 'cosmetics'],
    ['Gifts', 'Wrapped and ready', img(P.g3), '', 'gift accessories'], ['Toys', 'For the little ones', img(P.t1), '', 'toys']];
  $('#arches').innerHTML = MOODS.map(([n, s, u, pos, to]) => `<a class="arch" href="${to[0] === '#' ? to : '#display'}" data-cat="${to}"><span class="frame"><span class="pane"><i style="background-image:url('${u}');${pos ? `background-position:${pos};` : ''}${n === 'Cosmetics' ? 'background-size:560%;background-position:71% 46%' : ''}"></i></span></span>${n}<small>${s}</small></a>`).join('');
  $('#arches').addEventListener('click', (e) => { const a = e.target.closest('.arch'); if (a && a.dataset.cat[0] !== '#') filter(a.dataset.cat); });

  // ---------- try the look ----------
  // An illustrated bride (no real person) wearing real necklace photos. pos: x, y, width, height in the drawing.
  const LOOKS = [
    { p: P.r2, thumb: 'neck-kundan', worn: 'wear-kundan', pos: [115, 150, 172, 241], c: ['#b3123f', '#6f0726', '#0d5a48'] },
    { p: P.r4, thumb: 'neck-haram', worn: 'neck-haram', pos: [139, 206, 122, 224], c: ['#f4ead2', '#d8c49a', '#0b5a57'] },
    { p: P.r1, thumb: 'neck-royal', worn: 'wear-royal', pos: [107, 164, 184, 203], c: ['#0b6a5c', '#04403a', '#a3174d'] },
    { p: P.r3, thumb: 'neck-stone', worn: 'neck-stone', pos: [118, 204, 152, 145], c: ['#5a2391', '#33105c', '#33105c'] }];
  const bride = (l, i) => { const [a, b, c] = l.c, G = (n) => `url(#${n}${i})`; return `<svg viewBox="0 0 400 600"><defs>
    <linearGradient id="s${i}" x1="0" x2="1" y2=".6"><stop offset="0" stop-color="${b}"/><stop offset=".45" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
    <linearGradient id="k${i}" x1="0" x2="1"><stop offset="0" stop-color="#8d5433"/><stop offset=".42" stop-color="#c68a5c"/><stop offset="1" stop-color="#96593a"/></linearGradient>
    <linearGradient id="z${i}" x1="0" x2="1" y2="1"><stop offset="0" stop-color="#a86f17"/><stop offset=".35" stop-color="#f7dc8f"/><stop offset=".6" stop-color="#cf9630"/><stop offset="1" stop-color="#f3d27a"/></linearGradient>
    <radialGradient id="h${i}" cx=".45" cy=".2"><stop offset="0" stop-color="#4a322b"/><stop offset="1" stop-color="#150d0d"/></radialGradient></defs>
    <path d="M200 34c-58 0-78 44-76 98 2 44 14 76 30 96h92c16-20 28-52 30-96 2-54-18-98-76-98Z" fill="${G('h')}"/>
    <path d="M118 262c-34 12-50 34-56 78-8 62-12 130-8 200h54l22-190Z" fill="${G('k')}"/><path d="M282 262c34 12 50 34 56 78 8 62 12 130 8 200h-54l-22-190Z" fill="${G('k')}"/>
    <path d="M168 160v52c-2 22-34 34-62 48-22 12-16 90 94 98s116-86 94-98c-28-14-60-26-62-48v-52Z" fill="${G('k')}"/>
    <path d="M168 190c14 22 50 22 64 0v20c-14 18-50 18-64 0Z" fill="#7d4729" opacity=".55"/>
    <path d="M200 54c-39 0-53 34-51 72 2 40 26 76 51 76s49-36 51-76c2-38-12-72-51-72Z" fill="${G('k')}"/>
    <path d="M200 46c-46 0-62 36-56 88 6-34 26-54 56-72 30 18 50 38 56 72 6-52-10-88-56-88Z" fill="${G('h')}"/>
    <path d="M200 44v30" stroke="${G('z')}" stroke-width="4"/><path d="M198 60c-22 12-40 28-50 54M202 60c22 12 40 28 50 54" fill="none" stroke="${G('z')}" stroke-width="3" stroke-dasharray="2 3"/>
    <circle cx="200" cy="82" r="9" fill="${G('z')}"/><circle cx="200" cy="82" r="4" fill="#a00f38"/><circle cx="200" cy="104" r="4" fill="#a00f38"/>
    <path d="M70 268c14-14 34-22 52-26 2 60 30 108 78 112 48-4 76-52 78-112 18 4 38 12 52 26 14 22 14 56 12 82l-46 8-4 250H108l-4-250-46-8c-2-26-2-60 12-82Z" fill="${c}"/>
    <path d="M58 338l47 8v13l-47-9ZM342 338l-47 8v13l47-9Z" fill="${G('z')}"/>
    <path d="M122 242c2 60 30 108 78 112 48-4 76-52 78-112" fill="none" stroke="${G('z')}" stroke-width="5"/>
    <path d="M250 240c26 2 58 12 78 28 10 30 4 62-10 92-30 62-92 122-196 180l-18 60H84c0-60 10-104 24-140 92-34 146-108 142-220Z" fill="${G('s')}"/>
    <path d="M92 520c70-20 160-80 226-160 10 60 8 160 4 240H84c0-30 2-56 8-80Z" fill="${G('s')}"/>
    <g fill="none" stroke="${b}" stroke-opacity=".55" stroke-width="2.4"><path d="M266 242c8 112-54 190-160 236M284 246c6 112-62 196-180 248M302 254c2 108-74 200-200 258M150 600c30-60 90-130 160-190M200 600c24-50 60-110 116-160M250 600c14-40 34-80 70-120"/></g>
    <path d="M250 240c4 112-50 186-142 220" fill="none" stroke="${G('z')}" stroke-width="13"/><path d="M328 268c10 30 4 62-10 92-30 62-92 122-196 180" fill="none" stroke="${G('z')}" stroke-width="9"/>
    <g fill="${G('z')}">${[[270, 300], [292, 330], [246, 372], [268, 400], [214, 424], [230, 452], [176, 462], [130, 500], [286, 470], [240, 510], [190, 550], [296, 540], [130, 566], [250, 572]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.6"/>`).join('')}</g>
    <g class="jewel"><image href="assets/ui/${l.worn}.webp" x="${l.pos[0]}" y="${l.pos[1]}" width="${l.pos[2]}" height="${l.pos[3]}"/></g>
    ${[[147, 1], [253, -1]].map(([x]) => `<circle cx="${x}" cy="146" r="6" fill="${G('z')}"/><path d="M${x - 11} 172c0-14 5-20 11-20s11 6 11 20Z" fill="${G('z')}"/><circle cx="${x - 7}" cy="176" r="2.6" fill="#fff6df"/><circle cx="${x}" cy="177" r="2.6" fill="#fff6df"/><circle cx="${x + 7}" cy="176" r="2.6" fill="#fff6df"/>`).join('')}
    <g fill="#fffdf4" stroke="#dfe3cf" stroke-width=".8">${Array.from({ length: 15 }, (_, n) => { const y = 70 + n * 13, k = Math.sin(n / 14 * 2.6) * 20; return [[124 - k + 6, y], [276 + k - 6, y]].map(([x, q]) => `<circle cx="${x + (n % 2) * 5 - 2}" cy="${q}" r="7"/>`).join(''); }).join('')}</g></svg>`; };
  $('#figures').innerHTML = LOOKS.map((l, i) => `<div class="fig" data-i="${i}">${bride(l, i)}</div>`).join('');
  $('#sets').innerHTML = LOOKS.map((l, i) => `<div class="set" data-i="${i}"><button aria-expanded="false"><span class="chip" style="--c:${l.c[2]};background-image:url(assets/ui/${l.thumb}.webp)"></span>${l.p.name}</button><div class="more"><div><p>${l.p.description}</p><p class="acts">${waBtn(l.p, 'Book this set')}<a class="btn sm ghost" href="${tel}">${ic('phone')}Call</a></p></div></div></div>`).join('')
    + '<p class="note">The bride is a drawing and the sets are examples. We will send photos of the sets that are free on your date.</p>';
  const figs = $$('.fig'), sets = $$('.set');
  const wear = (n) => {
    figs.forEach((f, i) => {
      let d = (i - n + LOOKS.length) % LOOKS.length; if (d > 2) d -= 4; const c = d === 0;
      f.style.transform = `translateX(${[0, 74, 130][Math.abs(d)] * Math.sign(d)}%) scale(${c ? 1 : .74})`; f.style.transformOrigin = '50% 100%';
      f.style.filter = c ? 'none' : 'blur(2.5px) saturate(.8)'; f.style.opacity = c ? 1 : Math.abs(d) === 1 ? .55 : 0; f.style.zIndex = c ? 3 : 1;
    });
    sets.forEach((s, i) => { s.classList.toggle('on', i === n); $('button', s).setAttribute('aria-expanded', i === n); });
    if (gsap) gsap.fromTo($('.jewel', figs[n]), { opacity: 0, y: -34 }, { opacity: 1, y: 0, duration: .9, delay: .25, ease: 'back.out(1.5)' });
  };
  $('#figures').onclick = (e) => { const f = e.target.closest('.fig'); if (f) wear(+f.dataset.i); };
  $('#sets').onclick = (e) => { const b = e.target.closest('.set > button'); if (b) wear(+b.parentNode.dataset.i); };
  wear(0);

  // ---------- posters ----------
  const POSTERS = [
    ['Kundan choker', P.r2, '#0a6b50', 'ui/neck-kundan'], ['Glass bangles', P.f7, '#c2185b', '', 'photo'], ['Royal bridal', P.r1, '#a50f39', 'ui/neck-royal'], ['Drop earrings', P.f6, '#f2a71b', '', 'white'],
    ['Beaded haram', P.r4, '#43208a', 'ui/neck-haram'], ['Kada pair', P.f2, '#d2401b', '', 'photo'], ['Stone studded', P.r3, '#1452b8', 'ui/neck-stone'], ['Temple bead', P.r6, '#00302f', '', 'photo']];
  const fan = $('#fan');
  fan.innerHTML = POSTERS.map(([t, p, c, a, k]) => `<article class="poster ${k || ''}" style="--c:${c}"><div class="art" style="background-image:url('${a ? `assets/${a}.webp` : img(p, 800)}')"></div><h3>${t}</h3><div class="go">${waBtn(p, 'Ask', '')}<a class="round" href="${tel}" aria-label="Call about ${p.name}">${ic('phone')}</a></div></article>`).join('');
  const cards = $$('.poster'), fanState = { at: 0, open: gsap ? 0 : 1 };
  const layFan = () => {
    const w = cards[0].offsetWidth, n = cards.length;
    cards.forEach((c, i) => { let d = ((i - fanState.at) % n + n) % n; if (d > n / 2) d -= n; const q = d * fanState.open;
      c.style.transform = `translate(${q * w * .95}px, ${q * q * w * .045}px) rotate(${q * 5}deg)`; c.style.zIndex = 20 - Math.round(Math.abs(d) * 2); c.style.visibility = Math.abs(d) > 3.95 ? 'hidden' : 'visible'; });
  };
  let fanTween; const fanTo = (v) => { if (fanTween) fanTween.kill(); if (gsap) fanTween = gsap.to(fanState, { at: v, duration: .7, ease: 'power3.out', onUpdate: layFan }); else { fanState.at = v; layFan(); } };
  layFan(); addEventListener('resize', layFan);
  $$('[data-pick]').forEach((b) => { b.onclick = () => fanTo(Math.round(fanState.at) + +b.dataset.pick); });
  fan.addEventListener('focusin', (e) => { const i = cards.indexOf(e.target.closest('.poster')); if (i < 0 || !e.target.matches(':focus-visible')) return; const n = cards.length; let d = ((i - Math.round(fanState.at)) % n + n) % n; if (d > n / 2) d -= n; fanTo(Math.round(fanState.at) + d); });
  // drag helper: reports the distance, and cancels the click that ends a drag
  const drag = (el, { start, move, end }) => {
    let x0 = null, moved = false, dx = 0;
    el.addEventListener('dragstart', (e) => e.preventDefault());
    el.addEventListener('pointerdown', (e) => { if (e.button) return; x0 = e.clientX; moved = false; dx = 0; start(e); });
    addEventListener('pointermove', (e) => { if (x0 === null) return; dx = e.clientX - x0; if (Math.abs(dx) > 6) moved = true; if (moved) move(dx); });
    const up = () => { if (x0 === null) return; x0 = null; if (moved) end(dx); }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
    el.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
  };
  let f0 = 0; drag(fan, { start: () => { f0 = fanState.at; if (fanTween) fanTween.kill(); }, move: (d) => { fanState.at = f0 - d / (cards[0].offsetWidth * .95); layFan(); }, end: (d) => fanTo(Math.abs(d) > 40 && Math.round(fanState.at) === Math.round(f0) ? Math.round(f0) - Math.sign(d) : Math.round(fanState.at)) });

  // ---------- the rail ----------
  const RAIL = [['r1', 'ui/neck-royal'], ['f2'], ['r2', 'ui/neck-kundan'], ['t1'], ['f6'], ['c1'], ['r4', 'ui/neck-haram'], ['f7'], ['g1'], ['t6'], ['r3', 'ui/neck-stone'], ['f8'], ['r6'], ['t2'], ['f9'], ['g2'], ['t9'], ['t8']];
  const CHIPS = [['', 'Everything'], ['rental jewellery', 'Bridal on rent'], ['fancy ornaments', 'Fancy ornaments'], ['cosmetics', 'Cosmetics'], ['gift accessories', 'Gifts'], ['toys', 'Toys']];
  const rail = $('#rail'), tag = $('#tag');
  $('#chips').innerHTML = CHIPS.map(([v, n], i) => `<button data-v="${v}" aria-pressed="${!i}">${n}</button>`).join('');
  rail.innerHTML = RAIL.map(([id, a]) => `<button class="piece" data-id="${id}" data-cat="${P[id].category}"><span class="pic"><i class="${a ? 'cut' : ''}" style="background-image:url('${a ? `assets/${a}.webp` : img(P[id], 500)}')${id === 'c1' ? ';background-size:380%;background-position:78% 92%' : ''}"></i></span>${P[id].name}</button>`).join('');
  const pieces = $$('.piece');
  const pick = (id) => {
    const on = id && !(rail.classList.contains('picked') && $('.piece.on')?.dataset.id === id); rail.classList.toggle('picked', !!on);
    pieces.forEach((b) => { b.classList.toggle('on', on && b.dataset.id === id); b.setAttribute('aria-pressed', on && b.dataset.id === id); });
    const p = P[id];
    tag.innerHTML = on ? `<div><h3>${p.name}</h3><p>${p.description}</p></div><p class="acts">${waBtn(p, p.category === 'rental jewellery' ? 'Book on WhatsApp' : 'Ask on WhatsApp')}<a class="btn sm ghost" href="${tel}">${ic('phone')}Call</a></p>`
      : `<div><h3>Tap a piece to ask about it</h3><p>Looking for something else? Send us a photo and we will check the shelves.</p></div><p class="acts"><a class="btn sm ruby" href="${wa('Hello Raaj Fancy, I am looking for something like this: ')}" target="_blank" rel="noopener">${ic('wa')}Send a photo</a></p>`;
  };
  function filter(v) {
    $$('#chips button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === v)); pick(''); rail.scrollLeft = 0;
    const show = pieces.filter((b) => { const s = !v || b.dataset.cat === v; b.hidden = !s; b.style.display = s ? '' : 'none'; return s; });
    if (gsap) gsap.fromTo(show, { x: 260, rotation: -9 }, { x: 0, rotation: 0, duration: 1.1, stagger: .05, ease: 'elastic.out(1,.62)', overwrite: true });
  }
  $('#chips').onclick = (e) => { const b = e.target.closest('button'); if (b) filter(b.dataset.v); };
  rail.onclick = (e) => { const b = e.target.closest('.piece'); if (b) pick(b.dataset.id); }; pick('');
  $$('[data-rail]').forEach((b) => { b.onclick = () => rail.scrollBy({ left: b.dataset.rail * innerWidth * .6, behavior: reduce ? 'auto' : 'smooth' }); });
  let r0 = 0; const mouse = matchMedia('(pointer: fine)').matches; if (mouse) drag(rail, { start: () => { r0 = rail.scrollLeft; }, move: (d) => { rail.scrollLeft = r0 - d; }, end: () => {} });
  if (gsap) { // pieces swing on their hooks as the rail slides
    let last = 0, calm; rail.addEventListener('scroll', () => { const v = clamp((rail.scrollLeft - last) * .35, -9, 9); last = rail.scrollLeft; gsap.to(pieces, { rotation: v, x: 0, duration: .35, overwrite: true }); clearTimeout(calm); calm = setTimeout(() => gsap.to(pieces, { rotation: 0, duration: 1.5, ease: 'elastic.out(1,.35)', stagger: .012, overwrite: true }), 70); }, { passive: true });
  }

  // ---------- films ----------
  $('#curve').innerHTML = window.INSTAGRAM_REELS.map((r, i, a) => `<a class="reel" style="--d:${i - (a.length - 1) / 2}" href="${S.instagramUrl}" target="_blank" rel="noopener" aria-label="Reel ${i + 1} on Instagram"><video src="${r.video}" poster="${r.poster}" muted loop playsinline preload="none"></video></a>`).join('');
  const film = $('#film'), sound = $('#sound');
  sound.onclick = () => { film.muted = !film.muted; sound.setAttribute('aria-pressed', !film.muted); sound.textContent = film.muted ? 'Turn sound on' : 'Turn sound off'; film.play().catch(() => {}); };
  const vids = $$('.reel video, #film');
  if (reduce) film.controls = true;
  else if ('IntersectionObserver' in window) { const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) e.target.play().catch(() => {}); else e.target.pause(); }), { threshold: .3 }); vids.forEach((v) => io.observe(v)); }

  // ---------- inauguration gallery: any photo or the film opens full screen ----------
  const gal = $('#gal'), stage = $('#galStage'), tiles = $$('.tile'); let g = 0, wasOn = false;
  const cap = (t) => t.dataset.cap || $('img', t).alt;
  $('#galThumbs').innerHTML = tiles.map((t, i) => `<button data-i="${i}" aria-label="${cap(t)}" style="background-image:url('${t.dataset.full}')"></button>`).join('');
  const show = (i, dir) => {
    g = (i + tiles.length) % tiles.length; const t = tiles[g];
    stage.innerHTML = t.dataset.video ? `<video src="${t.dataset.video}" poster="${t.dataset.full}" controls playsinline loop></video>` : `<img src="${t.dataset.full}" alt="${cap(t)}" draggable="false">`;
    const el = stage.firstChild; $('#galCap').textContent = cap(t);
    if (t.dataset.video) el.play().catch(() => {}); // the visitor tapped, so it may start with sound
    $$('#galThumbs button').forEach((b, j) => { b.setAttribute('aria-current', j === g); if (j === g) b.scrollIntoView({ block: 'nearest', inline: 'center' }); });
    if (!reduce && el.animate) {
      const r = t.getBoundingClientRect(), from = dir ? `translateX(${dir * 70}px)` : `translate(${r.left + r.width / 2 - innerWidth / 2}px, ${r.top + r.height / 2 - innerHeight / 2}px) scale(.35)`;
      el.animate([{ transform: from, opacity: dir ? 0 : .3 }, { transform: 'none', opacity: 1 }], { duration: dir ? 320 : 460, easing: 'cubic-bezier(.22,.8,.2,1)' });
    }
  };
  tiles.forEach((t, i) => { t.onclick = () => { wasOn = !film.paused; film.pause(); document.documentElement.classList.add('lock'); gal.showModal(); show(i); $('#galX').focus({ preventScroll: true }); }; });
  gal.addEventListener('close', () => { if (gal.open) return; /* opened again before this event arrived */ stage.innerHTML = ''; document.documentElement.classList.remove('lock'); if (wasOn) film.play().catch(() => {}); tiles[g].focus({ preventScroll: true }); });
  $('#galX').onclick = () => gal.close();
  $$('[data-gal]').forEach((b) => { b.onclick = () => show(g + +b.dataset.gal, +b.dataset.gal); });
  $('#galThumbs').onclick = (e) => { const b = e.target.closest('button'); if (b && +b.dataset.i !== g) show(+b.dataset.i, +b.dataset.i > g ? 1 : -1); };
  gal.addEventListener('keydown', (e) => { if (e.target.tagName !== 'VIDEO' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { const d = e.key === 'ArrowRight' ? 1 : -1; show(g + d, d); } });
  const isImg = () => stage.firstChild && stage.firstChild.tagName === 'IMG';
  drag(stage, { start: () => {}, move: (d) => { if (isImg()) stage.firstChild.style.transform = `translateX(${d}px)`; }, end: (d) => { if (!isImg()) return; if (Math.abs(d) > 50) show(g - Math.sign(d), -Math.sign(d)); else stage.firstChild.style.transform = ''; } });
  stage.addEventListener('click', (e) => { if (e.target === stage) gal.close(); });

  // ---------- the two scroll moments: arches rise, posters fan out ----------
  if (gsap && ST) {
    gsap.registerPlugin(ST);
    gsap.from('.arch', { yPercent: 38, rotationX: -34, opacity: 0, transformOrigin: '50% 100%', duration: 1.1, stagger: .09, ease: 'power3.out', clearProps: 'all', scrollTrigger: { trigger: '#arches', start: 'top 82%', once: true } });
    gsap.to(fanState, { open: 1, duration: 1.3, ease: 'back.out(1.25)', onUpdate: layFan, scrollTrigger: { trigger: fan, start: 'top 78%', once: true } });
  } else { fanState.open = 1; layFan(); }
})();
