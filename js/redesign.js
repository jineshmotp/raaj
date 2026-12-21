// Raaj Fancy redesign (Dec 2026): the gold thread between sections, pointer effects and GSAP scroll motion.
// Part 1 needs nothing. Part 2 needs GSAP + ScrollTrigger (CDN); without it everything simply stays visible.
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // ---------- 1a. The gold thread ----------
  // Points run left to right across a 1440-wide strip and are joined by a smooth curve.
  // fill: colour below the curve (top colour of the next section); rim: teal light along the edge;
  // gold: [points, [[offset, opacity], ...]]; mesh: fine teal lines between two curves
  const W = 1440;
  const WAVES = {
    top: { h: 270, gold: [
      [[[-20, 262], [40, 178], [120, 126], [200, 76], [262, 18]], [[0, .5], [.25, 1], [.6, .7], [1, 0]]],
      [[[1165, 190], [1270, 168], [1352, 108], [1460, 20]], [[0, 0], [.55, .5], [.9, 1], [1, 1]]]],
      mesh: [[[1130, 190], [1290, 130], [1460, -10]], [[1180, 60], [1310, 40], [1460, -70]], 9] },
    opening: { h: 190, fill: '#001d20', edge: [[0, 92], [190, 62], [420, 96], [740, 146], [1000, 104], [1220, 72], [1440, -8]],
      gold: [[[[640, 142], [740, 146], [1000, 104], [1220, 72], [1440, -8]], [[0, 0], [.3, .65], [.65, .35], [1, 1]]]],
      mesh: [[[0, 92], [190, 62], [420, 96], [740, 146]], [[0, -30], [170, 20], [400, 78], [740, 146]], 12] },
    hero: { h: 190, fill: '#003134', edge: [[0, 150], [180, 116], [360, 112], [700, 96], [1040, 108], [1240, 62], [1440, 20]],
      gold: [[[[500, 102], [700, 96], [1040, 108], [1240, 62], [1440, 20]], [[0, 0], [.28, .9], [.55, .45], [.8, .8], [1, .3]]]],
      mesh: [[[0, 182], [180, 126], [360, 112]], [[0, 40], [180, 96], [360, 112]], 16] },
    cats: { h: 150, fill: '#00191c', edge: [[0, 122], [170, 70], [480, 62], [860, 56], [1180, 74], [1440, 128]],
      gold: [[[[0, 122], [170, 70], [480, 62], [760, 57]], [[0, .2], [.24, 1], [.6, .5], [1, 0]]],
        [[[1150, 72], [1290, 92], [1440, 128]], [[0, 0], [.6, .7], [1, 1]]]] },
    reels: { h: 230, fill: '#003436', edge: [[0, 40], [150, 130], [380, 172], [760, 150], [1130, 158], [1310, 96], [1440, -10]],
      gold: [[[[0, 40], [150, 130], [380, 172], [620, 160]], [[0, 1], [.3, .75], [1, 0]]],
        [[[860, 150], [1130, 158], [1310, 96], [1440, -10]], [[0, 0], [.5, .55], [.85, 1], [1, 1]]]],
      mesh: [[[0, 40], [150, 130], [380, 172]], [[0, -60], [130, 80], [380, 172]], 11] }
  };
  WAVES.mid = WAVES.top; // the same corner curves again, around the inauguration heading
  const curve = (p) => p.reduce((d, pt, i) => {
    if (!i) return `M${pt}`;
    const a = p[i - 2] || p[i - 1], b = p[i - 1], n = p[i + 1] || pt, k = 1 / 6, r = (v) => v.toFixed(1);
    return d + `C${r(b[0] + (pt[0] - a[0]) * k)} ${r(b[1] + (pt[1] - a[1]) * k)} ${r(pt[0] - (n[0] - b[0]) * k)} ${r(pt[1] - (n[1] - b[1]) * k)} ${pt[0]} ${pt[1]}`;
  }, '');
  const open = (h) => `<svg viewBox="0 0 ${W} ${h}" preserveAspectRatio="none">`;
  $$('.wave').forEach((el) => {
    const id = el.dataset.wave, w = WAVES[id]; if (!w) return;
    const small = () => el.style.setProperty('--wh', `${Math.round(w.h * (innerWidth < 769 ? (id === 'top' || id === 'mid' ? 0.3 : 0.55) : 1))}px`);
    small(); window.addEventListener('resize', small);
    let base = open(w.h) + `<defs><linearGradient id="rim-${id}"><stop offset="0" stop-color="#2aa39b" stop-opacity=".25"/><stop offset=".5" stop-color="#1f8f88" stop-opacity=".3"/><stop offset="1" stop-color="#58d6cc" stop-opacity=".8"/></linearGradient></defs>`;
    if (w.edge) base += `<path d="${curve(w.edge)}V${w.h}H0Z" fill="${w.fill}"/><path class="rim" d="${curve(w.edge)}" stroke="url(#rim-${id})"/>`;
    if (w.mesh) {
      const [a, b, n] = w.mesh;
      base += '<g class="mesh">' + Array.from({ length: n }, (_, i) => {
        const t = i / (n - 1);
        return `<path opacity="${(0.34 * (1 - t) + 0.05).toFixed(2)}" d="${curve(a.map((p, j) => [0, 1].map((k) => +(p[k] + (b[j][k] - p[k]) * t).toFixed(1))))}"/>`;
      }).join('') + '</g>';
    }
    base += '</svg>';
    const gold = w.gold.map(([pts, stops], i) => {
      const g = `g-${id}-${i}`, x0 = pts[0][0], x1 = pts[pts.length - 1][0], d = curve(pts);
      return `<div class="thread" data-from="${x0 / W}" data-to="${x1 / W}"><svg viewBox="0 0 ${W} ${w.h}" preserveAspectRatio="none"><defs><linearGradient id="${g}" gradientUnits="userSpaceOnUse" x1="${x0}" x2="${x1}" y1="0" y2="0">${stops.map(([o, a]) => `<stop offset="${o}" stop-color="${a > 0.85 ? '#ffe9ae' : '#e0ad4c'}" stop-opacity="${a}"/>`).join('')}</linearGradient></defs><path class="halo" d="${d}" stroke="url(#${g})"/><path class="core" d="${d}" stroke="url(#${g})"/></svg></div>`;
    }).join('');
    el.innerHTML = base + gold;
  });

  // ---------- 1b. Spotlight and glare: the light follows the pointer ----------
  if (mouse && !reduce) {
    document.addEventListener('pointermove', (e) => {
      const el = e.target.closest && e.target.closest('.cat, .steps li, .shop-card, .btn'); if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`); el.style.setProperty('--my', `${e.clientY - r.top}px`);
    }, { passive: true });
  }

  // ---------- 2. GSAP ----------
  const gsap = window.gsap, ST = window.ScrollTrigger;
  if (!gsap || !ST || reduce) return;
  gsap.registerPlugin(ST);

  // the thread is drawn as you scroll and drifts a little slower than the page
  $$('.wave').forEach((el) => {
    const lead = el.dataset.wave === 'top';
    $$('.thread', el).forEach((t) => {
      // --p is how far along the strip the thread has been drawn; a CSS mask gives it a soft tip
      const from = { '--p': `${+t.dataset.from * 100}%` }, to = { '--p': `${+t.dataset.to * 100 + 16}%` };
      t.classList.add('drawn');
      if (lead) gsap.fromTo(t, from, { ...to, duration: 1.8, ease: 'power2.inOut', delay: 0.5 });
      else if (el.dataset.wave === 'hero') gsap.fromTo(t, from, { ...to, duration: 2, ease: 'power2.inOut', scrollTrigger: { trigger: el, start: 'top 98%', once: true }, delay: 1 }); // often on the first screen
      else gsap.fromTo(t, from, { ...to, ease: 'none', scrollTrigger: { trigger: el, start: 'top 96%', end: 'top 48%', scrub: 0.8 } });
      gsap.fromTo(t, { y: lead ? 0 : 16 }, { y: lead ? 60 : -8, ease: 'none', scrollTrigger: { trigger: el, start: lead ? 'top top' : 'top bottom', end: 'bottom top', scrub: 0.6 } });
    });
  });

  // groups come in one after another
  const enter = (sel, trigger, from, stagger, start) => {
    const els = $$(sel); if (!els.length) return;
    gsap.from(els, { autoAlpha: 0, duration: 0.9, ease: 'power3.out', stagger, clearProps: 'transform,opacity,visibility', ...from, scrollTrigger: { trigger, start: start || 'top 82%', once: true } });
  };
  enter('.cat', '#catGrid', { y: 90, rotationX: -28, transformOrigin: '50% 100%' }, 0.1);
  enter('.steps li', '.steps', { x: 60 }, 0.12);
  gsap.from('.step-n', { scale: 0, rotation: -120, duration: 0.8, ease: 'back.out(1.8)', stagger: 0.12, delay: 0.25, scrollTrigger: { trigger: '.steps', start: 'top 82%', once: true } });
  enter('.info-rows li', '.shop-card', { x: 36 }, 0.09, 'top 72%');

  // bridal photos sit at different depths
  [['.c2', 46], ['.c3', -34]].forEach(([c, y]) => gsap.fromTo('.rental-collage ' + c, { y }, { y: -y, ease: 'none', scrollTrigger: { trigger: '.rental-collage', start: 'top bottom', end: 'bottom top', scrub: 0.8 } }));

  // stats: every digit rolls into place (the real figure is already in the HTML)
  const stats = $('.hero-stats');
  $$('[data-roll]', stats).forEach((el) => {
    const text = el.dataset.roll;
    el.setAttribute('role', 'img'); el.setAttribute('aria-label', text);
    el.innerHTML = [...text].map((ch) => (/\d/.test(ch) ? `<span class="roll" aria-hidden="true"><span>${Array.from({ length: 11 + +ch }, (_, i) => `<i>${i % 10}</i>`).join('')}</span></span>` : `<span aria-hidden="true">${ch}</span>`)).join('');
    $$('.roll > span', el).forEach((s) => {
      const n = s.children.length, end = -100 * (n - 1) / n;
      gsap.set(s, { yPercent: end });
      gsap.from(s, { yPercent: 0, duration: 1.7, ease: 'power3.inOut', onComplete: () => { el.textContent = text; },  scrollTrigger: { trigger: stats, start: 'top 94%', once: true } });
    });
  });

  if (mouse) {
    // category cards tilt towards the pointer
    $$('.cat').forEach((c) => {
      let rx, ry;
      c.addEventListener('pointerenter', () => { rx = gsap.quickTo(c, 'rotationX', { duration: 0.5, ease: 'power2.out' }); ry = gsap.quickTo(c, 'rotationY', { duration: 0.5, ease: 'power2.out' }); });
      c.addEventListener('pointermove', (e) => { if (!rx) return; const r = c.getBoundingClientRect(); rx(-((e.clientY - r.top) / r.height - 0.5) * 12); ry(((e.clientX - r.left) / r.width - 0.5) * 14); });
      c.addEventListener('pointerleave', () => { if (rx) { rx(0); ry(0); } });
    });
    // main buttons pull gently towards the pointer
    $$('.btn-gold, .btn-outline').forEach((b) => {
      b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * 0.16, y: (e.clientY - r.top - r.height / 2) * 0.24, duration: 0.4, ease: 'power3.out', overwrite: 'auto' }); });
      b.addEventListener('pointerleave', () => gsap.to(b, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1, .45)', overwrite: 'auto' }));
    });
  }
  window.addEventListener('load', () => ST.refresh());
})();
