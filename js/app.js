// Raaj Fancy static site: catalogue, rental, bag, WhatsApp ordering and animations. No server needed.
(function () {
  'use strict';
  const S = window.STORE, PRODUCTS = window.PRODUCTS, CATS = window.CATEGORIES, GALLERY = window.GALLERY || [];
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const rupee = (n) => '₹' + Number(n).toLocaleString('en-IN');
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const icon = (id, cls = '') => `<svg class="ic ${cls}"><use href="#${id}"/></svg>`;
  const waUrl = (text) => `https://wa.me/${S.whatsappNumber}` + (text ? `?text=${encodeURIComponent(text)}` : '');
  const isRental = (p) => p.category === 'rental jewellery';
  const unitPrice = (p) => (isRental(p) ? p.perDay : p.price);
  const catLabel = (id) => (CATS.find((c) => c.id === id) || { label: id }).label;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Loader ----------
  const hideLoader = () => {
    const l = $('#loader'); if (!l) return;
    l.classList.add('done'); setTimeout(() => l.remove(), 700);
  };
  setTimeout(hideLoader, 900); // short brand intro; never waits for slow images or the map

  // ---------- Until the day after the grand opening, the opening section leads the page. After that it goes
  // away, unless inauguration photos were added: then the photo slider stays (in its normal place, after the hero)
  (function orderSections() {
    const after = new Date(S.grandOpening).getTime() + 864e5, op = $('#opening'), hero = $('#hero');
    if (!op || !hero) return;
    // with inauguration photos the photo slider always opens the page (owner's choice, 14 Dec 2026)
    if (Date.now() < after || (window.OPENING_GALLERY || []).length) {
      hero.parentNode.insertBefore(op, hero);
      op.classList.add('lead');
      const cue = $('.scroll-cue'); if (cue) cue.setAttribute('href', '#categories');
    } else if (!(window.OPENING_GALLERY || []).length) {
      op.hidden = true;
      $$('.nav-opening, .hero-opening').forEach((el) => { el.hidden = true; });
    }
  })();

  // ---------- Missing photos fall back to the logo ----------
  document.addEventListener('error', (e) => {
    const img = e.target;
    if (img.tagName !== 'IMG' || img.dataset.fallback) return;
    if (img.closest('.card-img, .line-item, .modal-img, .cat, .insta-item, .orbit, .rental-collage')) {
      img.dataset.fallback = '1'; img.src = 'assets/logo.png'; img.classList.add('ph');
    } else if (img.classList.contains('slide')) img.remove();
  }, true);

  // ---------- Shop details into the page ----------
  $$('[data-store]').forEach((el) => { el.textContent = S[el.dataset.store] || ''; });
  $$('[data-tel]').forEach((el) => {
    const v = S[el.dataset.tel];
    if (!v) { el.hidden = true; return; }
    if (!el.classList.contains('mbar-tel')) el.textContent = v;
    el.href = 'tel:' + v.replace(/\s+/g, '');
  });
  $$('[data-mail]').forEach((el) => { el.textContent = S.email; el.href = 'mailto:' + S.email; });
  $$('[data-wa-link]').forEach((el) => { el.href = waUrl(`Hi ${S.storeName}! I saw your website and have a question.`); el.target = '_blank'; el.rel = 'noopener'; });
  $$('[data-social]').forEach((el) => { const u = S[el.dataset.social]; if (u) el.href = u; else el.hidden = true; });
  const mapQuery = encodeURIComponent(S.geo || S.plusCode || S.address);
  $$('[data-directions]').forEach((el) => { el.href = 'https://www.google.com/maps/search/?api=1&query=' + mapQuery; });
  $('#mapFrame').src = `https://maps.google.com/maps?q=${mapQuery}&z=17&output=embed`;
  $('#rentalWa').href = waUrl(`Hi ${S.storeName}! I would like to rent bridal jewellery.\nFunction date: \nType of function: \nPlease share the available sets.`);
  $('#year').textContent = new Date().getFullYear();

  // ---------- Open / closed status (Mon–Sat 9–9, Sun 10–7) ----------
  function updateStatus() {
    const now = new Date(), day = now.getDay(), t = now.getHours() * 100 + now.getMinutes();
    let open, text;
    if (day === 0) { open = t >= 1000 && t < 1900; text = open ? 'OPEN NOW · Closes 7 PM' : (t < 1000 ? 'CLOSED · Opens 10 AM' : 'CLOSED · Opens Mon 9 AM'); }
    else {
      open = t >= 900 && t < 2100;
      if (open) text = 'OPEN NOW · Closes 9 PM';
      else if (t < 900) text = 'CLOSED · Opens 9 AM';
      else text = day === 6 ? 'CLOSED · Opens Sun 10 AM' : 'CLOSED · Opens 9 AM';
    }
    $('#status').className = 'status ' + (open ? 'open' : 'closed');
    $('#statusText').textContent = text;
  }
  updateStatus(); setInterval(updateStatus, 60000);

  // ---------- Grand opening countdown ----------
  const opening = new Date(S.grandOpening);
  const pad = (n) => String(n).padStart(2, '0');
  const calStart = opening.toISOString().replace(/[-:]|\.\d{3}/g, '');
  const calEnd = new Date(opening.getTime() + 3 * 3600e3).toISOString().replace(/[-:]|\.\d{3}/g, '');
  const calHref = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('Raaj Fancy Grand Opening') +
    `&dates=${calStart}/${calEnd}&location=${encodeURIComponent(S.address)}&details=${encodeURIComponent('Grand opening of Raaj Fancy — fancy, rental jewellery, gold covering & cosmetics.')}`;
  if ($('#calLink')) $('#calLink').href = calHref;
  const RING = 2 * Math.PI * 52;
  $$('.cd-bar').forEach((b) => { b.style.strokeDasharray = String(RING); b.style.strokeDashoffset = String(RING); });
  if ($('#inviteShare')) $('#inviteShare').href = waUrl(`You're invited! 🎉 Grand Opening of ${S.storeName} — Monday, 14 December 2026 at 10:00 AM, Peak Vista Tower, Near Bus Stop, Kothakurssi. Directions: https://www.google.com/maps/search/?api=1&query=${mapQuery}`).replace('wa.me/' + S.whatsappNumber, 'wa.me/');
  // the Raaj Fancy logo film (plays, rests on the logo 4 s, plays again)
  let filmShown = false;
  function showFilm() {
    if (filmShown) return; filmShown = true;
    const box = $('#opFilm'), v = $('#opFilmVid'), lbl = $('.op-count-label');
    if (lbl) lbl.hidden = true;
    if (!box || !v) return;
    box.hidden = false;
    v.src = v.dataset.src; v.preload = 'auto';
    if (reduceMotion) return;
    let t = null;
    const play = () => { v.currentTime = 0; v.play().catch(() => {}); };
    v.addEventListener('ended', () => { clearTimeout(t); t = setTimeout(play, 4000); });
    new IntersectionObserver(([en]) => { if (en.isIntersecting) { if (v.paused) play(); } else { v.pause(); clearTimeout(t); } }, { threshold: 0.3 }).observe(v);
  }
  function tickCountdown() {
    const ms = opening - Date.now();
    if (ms <= 0) { const bt = $('#envTime'); if (bt) bt.hidden = true; $('#promoCd').hidden = true; $('#countdown').hidden = true; showFilm(); if ($('#calLink')) $('#calLink').hidden = true; const hd = $('#heroDays'); if (hd) hd.textContent = 'Now open'; return false; }
    const v = { cdD: Math.floor(ms / 864e5), cdH: Math.floor(ms / 36e5) % 24, cdM: Math.floor(ms / 6e4) % 60, cdS: Math.floor(ms / 1e3) % 60 };
    const max = { cdD: 30, cdH: 24, cdM: 60, cdS: 60 };
    for (const id in v) {
      const el = document.getElementById(id), s = pad(v[id]);
      if (el.textContent !== s) { el.textContent = s; el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick'); }
      if (id === 'cdS' && el.dataset.last !== s) { el.dataset.last = s; document.dispatchEvent(new CustomEvent('cd:second', { detail: v.cdS })); }
      const pe = document.getElementById('p' + id.slice(2)); if (pe) pe.textContent = s;
      const be = document.getElementById('bt' + id.slice(2)); if (be && be.textContent !== s) be.textContent = s;
      const bar = document.getElementById(id + 'Bar');
      if (bar) bar.style.strokeDashoffset = String(RING * (1 - Math.min(v[id], max[id]) / max[id]));
    }
    const hd = $('#heroDays');
    if (hd) hd.textContent = v.cdD > 1 ? `${v.cdD} days to go` : v.cdD === 1 ? '1 day to go' : 'Today!';
    return true;
  }
  // visitors only reach the Grand Opening section once the site unlocks (or in owner preview), so it shows the
  // logo film from the start instead of a countdown (owner's choice, 2026-12-10); photos later replace the card
  $('#countdown').hidden = true; showFilm();
  if (tickCountdown()) { const cdTimer = setInterval(() => { if (!tickCountdown()) clearInterval(cdTimer); }, 1000); }

  // ---------- Hero slideshow ----------
  const slides = () => $$('.hero-slides .slide');
  let si = 0;
  if (!reduceMotion) setInterval(() => {
    const s = slides(); if (s.length < 2) return;
    s[si % s.length].classList.remove('active'); si = (si + 1) % s.length;
    const next = s[si]; next.style.animation = 'none'; void next.offsetWidth; next.style.animation = ''; next.classList.add('active');
  }, 6000);

  // ---------- Category tiles ----------
  const countIn = (id) => PRODUCTS.filter((p) => p.category === id).length;
  $('#catGrid').innerHTML = CATS.map((c, i) => `
    <div class="cat reveal" style="--d:${i * 0.07}s">
      <img src="${esc(c.image)}" alt="" loading="lazy" />
      <span class="cat-body">
        <h3>${esc(c.label)}</h3>
        <p>${esc(c.blurb)}</p>
        </span>
    </div>`).join('');
  $('#footerCats').innerHTML = CATS.map((c) => `<a href="#categories">${esc(c.label)}</a>`).join('');

  // ---------- Catalogue ----------
  let activeCat = 'all', query = '', sortBy = 'popular';
  const filters = $('#filters');
  filters.innerHTML = [{ id: 'all', label: 'All' }, ...CATS].map((c) =>
    `<button class="chip${c.id === 'all' ? ' active' : ''}" role="tab" data-cat="${esc(c.id)}">${esc(c.label)} <small>${c.id === 'all' ? PRODUCTS.length : countIn(c.id)}</small></button>`).join('');

  function setCat(c, scroll) {
    activeCat = c;
    $$('.chip', filters).forEach((b) => b.classList.toggle('active', b.dataset.cat === c));
    renderGrid();
    if (scroll) document.getElementById('catalog').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  }
  filters.addEventListener('click', (e) => { const b = e.target.closest('.chip'); if (b) setCat(b.dataset.cat); });
  document.addEventListener('click', (e) => {
    const f = e.target.closest('[data-filter]'); if (!f) return;
    e.preventDefault(); setCat(f.dataset.filter, true);
  });
  $('#search').addEventListener('input', (e) => { query = e.target.value.trim().toLowerCase(); renderGrid(); });
  $('#sort').addEventListener('change', (e) => { sortBy = e.target.value; renderGrid(); });

  const stars = (p) => `${icon('i-star')}<span>${p.rating} · ${p.reviews} reviews</span>`;
  const priceHtml = (p) => isRental(p) ? `${rupee(p.perDay)}<small> /day</small>` : rupee(p.price);
  const badgeHtml = (p) => p.badge ? `<span class="badge b-${p.badge.toLowerCase()}">${esc(p.badge)}</span>` : '';

  function renderGrid() {
    let list = PRODUCTS.filter((p) =>
      (activeCat === 'all' || p.category === activeCat) &&
      (!query || (p.name + ' ' + p.description + ' ' + p.category).toLowerCase().includes(query)));
    const order = PRODUCTS.map((p) => p.id);
    if (sortBy === 'low') list.sort((a, b) => unitPrice(a) - unitPrice(b));
    else if (sortBy === 'high') list.sort((a, b) => unitPrice(b) - unitPrice(a));
    else if (sortBy === 'new') list.sort((a, b) => (b.badge === 'New') - (a.badge === 'New') || order.indexOf(a.id) - order.indexOf(b.id));
    else list.sort((a, b) => b.reviews - a.reviews);
    $('#empty').hidden = list.length > 0;
    $('#grid').innerHTML = list.map((p, i) => `
      <article class="card" data-id="${esc(p.id)}" style="--i:${Math.min(i, 12)}">
        <div class="card-img" data-open>
          <img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" />
          <span class="card-tag">${esc(catLabel(p.category))}</span>
          ${badgeHtml(p)}
          <span class="quick">${icon('i-eye', 'sm')}Quick view</span>
        </div>
        <div class="card-body">
          <h3 class="card-title" data-open>${esc(p.name)}</h3>
          <div class="rating">${stars(p)}</div>
          <div class="card-foot">
            <span class="price">${priceHtml(p)}</span>
            <button class="add-btn" data-add ${p.inStock === false ? 'disabled' : ''}>${icon(isRental(p) ? 'i-crown' : 'i-plus', 'sm')}${p.inStock === false ? 'Out of stock' : (isRental(p) ? 'Rent' : 'Add')}</button>
          </div>
        </div>
      </article>`).join('');
  }
  $('#grid').addEventListener('click', (e) => {
    const card = e.target.closest('.card'); if (!card) return;
    const p = PRODUCTS.find((x) => x.id === card.dataset.id);
    const add = e.target.closest('[data-add]');
    if (add) { addToCart(p); add.classList.add('added'); setTimeout(() => add.classList.remove('added'), 900); }
    else if (e.target.closest('[data-open]')) openModal(p);
  });
  renderGrid();

  // 3D tilt on product cards (mouse only)
  if (!reduceMotion && window.matchMedia('(hover: hover)').matches) {
    $('#grid').addEventListener('pointermove', (e) => {
      const c = e.target.closest('.card'); if (!c) return;
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      c.style.transform = `perspective(900px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateY(-6px)`;
    });
    $('#grid').addEventListener('pointerout', (e) => {
      const c = e.target.closest('.card'); if (c && !c.contains(e.relatedTarget)) c.style.transform = '';
    });
  }

  // ---------- Product modal ----------
  const modal = $('#modal'); let modalProduct = null, lastFocus = null;
  function openModal(p) {
    modalProduct = p; lastFocus = document.activeElement;
    const mi = $('#mImg'); delete mi.dataset.fallback; mi.classList.remove('ph');
    mi.src = p.image; mi.alt = p.name;
    $('#mCat').textContent = catLabel(p.category); $('#mTitle').textContent = p.name;
    $('#mRating').innerHTML = stars(p); $('#mPrice').innerHTML = priceHtml(p);
    $('#mDesc').textContent = p.description;
    const rent = $('#mRent');
    rent.hidden = !isRental(p);
    if (isRental(p)) rent.textContent = `Rental: ${rupee(p.perDay)} per day · Refundable deposit about ${rupee(p.deposit)} · Rates are indicative, confirmed on WhatsApp.`;
    $('#mAdd span').textContent = isRental(p) ? 'Add Rental to Bag' : 'Add to Bag';
    $('#mAdd').disabled = p.inStock === false;
    $('#mAsk').href = waUrl(`Hi ${S.storeName}! I'm interested in "${p.name}" (${isRental(p) ? rupee(p.perDay) + '/day rental' : rupee(p.price)}). Is it available?`);
    modal.hidden = false; document.body.classList.add('locked');
    $('.modal-close', modal).focus();
  }
  function closeModal() { modal.hidden = true; unlockIfIdle(); lastFocus && lastFocus.focus(); }
  modal.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeModal(); });
  $('#mAdd').addEventListener('click', () => { addToCart(modalProduct); closeModal(); });

  // ---------- Bag (kept in this browser only) ----------
  const KEY = 'raaj_static_bag_v2';
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { cart = []; }
  cart = cart.filter((i) => PRODUCTS.some((p) => p.id === i.id));
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) { /* private mode */ } };
  const rowsOf = () => cart.map((i) => ({ ...PRODUCTS.find((p) => p.id === i.id), qty: i.qty }));

  function addToCart(p) {
    const item = cart.find((i) => i.id === p.id);
    if (item) item.qty += 1; else cart.push({ id: p.id, qty: 1 });
    save(); renderCart(); toast(`${icon('i-bag', 'sm')} “${esc(p.name)}” added to your bag`);
    const c = $('#cartCount'); c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump');
  }
  function renderCart() {
    const rows = rowsOf();
    const count = rows.reduce((a, r) => a + r.qty, 0);
    const total = rows.reduce((a, r) => a + r.qty * unitPrice(r), 0);
    const c = $('#cartCount'); c.textContent = count; c.hidden = count === 0;
    $('#cartTotal').textContent = rupee(total);
    $('#cartFoot').hidden = count === 0;
    $('#rentDate').hidden = !rows.some(isRental);
    $('#cartItems').innerHTML = count === 0
      ? `<div class="drawer-empty">${icon('i-bag')}<p>Your bag is empty.</p><p>Add something you love from our store.</p></div>`
      : rows.map((r) => `
        <div class="line-item" data-id="${esc(r.id)}">
          <img src="${esc(r.image)}" alt="" />
          <div>
            <h4>${esc(r.name)}</h4>
            ${isRental(r) ? `<span class="unit rent">Rental · ${rupee(r.perDay)} per day</span>` : `<span class="unit">${rupee(r.price)} each</span>`}
            <div class="qty"><button data-dec aria-label="Less">${icon('i-minus')}</button><span>${r.qty}</span><button data-inc aria-label="More">${icon('i-plus')}</button></div>
          </div>
          <div class="line-right"><strong>${rupee(unitPrice(r) * r.qty)}</strong><button class="remove" data-rm aria-label="Remove">${icon('i-trash')}</button></div>
        </div>`).join('');
  }
  $('#cartItems').addEventListener('click', (e) => {
    const row = e.target.closest('.line-item'); if (!row) return;
    const item = cart.find((i) => i.id === row.dataset.id);
    if (e.target.closest('[data-inc]')) item.qty += 1;
    else if (e.target.closest('[data-dec]')) item.qty = Math.max(1, item.qty - 1);
    else if (e.target.closest('[data-rm]')) cart = cart.filter((i) => i !== item);
    else return;
    save(); renderCart();
  });
  renderCart();

  const drawer = $('#drawer');
  function openCart() { drawer.hidden = false; document.body.classList.add('locked'); }
  function closeCart() { drawer.hidden = true; unlockIfIdle(); }
  function unlockIfIdle() { if (modal.hidden && drawer.hidden) document.body.classList.remove('locked'); }
  $('#cartBtn').addEventListener('click', openCart);
  drawer.addEventListener('click', (e) => { if (e.target.closest('[data-close-cart]')) closeCart(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (!modal.hidden) closeModal(); else if (!drawer.hidden) closeCart(); } });

  // ---------- WhatsApp checkout ----------
  $('#checkout').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target, d = Object.fromEntries(new FormData(f));
    let ok = true;
    ['name', 'phone', 'address'].forEach((k) => {
      const el = f.elements[k], bad = !String(d[k] || '').trim();
      el.classList.remove('invalid'); if (bad) { void el.offsetWidth; el.classList.add('invalid'); ok = false; }
    });
    $('#formError').hidden = ok;
    if (!ok) return;
    const rows = rowsOf(), buy = rows.filter((r) => !isRental(r)), rent = rows.filter(isRental);
    const total = rows.reduce((a, r) => a + r.qty * unitPrice(r), 0);
    const ref = 'RF' + Date.now().toString().slice(-6);
    let m = `*${S.storeName} — New Order Inquiry*\n━━━━━━━━━━━━━━━━━━━━━\n*Order Ref:* #${ref}\n\n`;
    m += `*📋 Customer Details*\n*Name:* ${d.name.trim()}\n*Phone:* ${d.phone.trim()}\n*Address:* ${d.address.trim()}\n`;
    if (rent.length && String(d.date || '').trim()) m += `*Function date:* ${d.date.trim()}\n`;
    if (String(d.note || '').trim()) m += `*Note:* ${d.note.trim()}\n`;
    if (buy.length) {
      m += `\n*🛒 Order Items*\n`;
      buy.forEach((r, i) => { m += `${i + 1}. *${r.name}* × ${r.qty} — ₹${r.price * r.qty}\n`; });
    }
    if (rent.length) {
      m += `\n*👑 Rental Jewellery*\n`;
      rent.forEach((r, i) => { m += `${i + 1}. *${r.name}* × ${r.qty} — ₹${r.perDay * r.qty}/day\n`; });
    }
    m += `\n*💰 Estimated Total: ₹${total}*${rent.length ? ' (rental per day)' : ''}\n━━━━━━━━━━━━━━━━━━━━━\nPlease confirm availability and let me know the next steps. Thank you! 🙏`;
    window.open(waUrl(m), '_blank', 'noopener');
  });

  // ---------- Instagram strip (duplicated for a seamless loop) ----------
  const item = (src) => `<a class="insta-item" href="${esc(S.instagramUrl)}" target="_blank" rel="noopener" aria-label="Raaj Fancy on Instagram"><img src="${esc(src)}" alt="" loading="lazy" /></a>`;
  // real @raaj.fancy reels: silent autoplay cards, each opens the Instagram profile
  const reels = window.INSTAGRAM_REELS || [];
  const reelCards = (list, dup) => list.map((r, i) => `
    <a class="rcard reveal" style="--i:${i - (reels.length - 1) / 2};--d:${i * 0.08}s" href="${esc(S.instagramUrl)}" target="_blank" rel="noopener" aria-label="Watch Raaj Fancy reels on Instagram">
      <span class="rcard-in">
        <video src="${esc(r.video)}" poster="${esc(r.poster)}" muted loop playsinline preload="metadata"></video>
        <span class="rcard-top"><span class="rc-avatar"><img src="assets/logo.png" alt="" /></span><b>raaj.fancy</b><svg class="ic sm"><use href="#i-insta"/></svg></span>
        <span class="rcard-bottom"><span class="rc-play"></span><span>Watch reel</span><svg class="ic sm"><use href="#i-arrow"/></svg></span>
      </span>
    </a>`).join('').replace(/class="rcard reveal"/g, dup ? 'class="rcard" aria-hidden="true" tabindex="-1"' : 'class="rcard"');
  // two copies side by side make the strip loop without a gap
  $('#reels').innerHTML = reelCards(reels, false);
  // fan carousel: the five slots stay put, the cards step one slot to the right every few seconds
  // (2nd -> centre ... last -> first); the card leaving the right end fades and reappears on the left
  (function reelFan() {
    const stage = $('#reels'), cards = $$('#reels .rcard'), n = cards.length;
    if (!n) return;
    let slot = cards.map((_, i) => i), timer = null;
    const place = (c, k) => {
      const o = k - (n - 1) / 2, a = Math.abs(o);
      c.style.setProperty('--o', o); c.style.setProperty('--a', a);
      c.style.zIndex = String(10 - Math.round(a * 2));
      c.classList.toggle('is-center', a === 0);
    };
    cards.forEach((c, i) => place(c, slot[i]));
    const step = () => {
      cards.forEach((c, i) => {
        const next = (slot[i] + 1) % n;
        if (next === 0) {           // wraps from last slot to first: fade out, jump, fade in
          c.classList.add('fade');
          setTimeout(() => { c.classList.add('jump'); place(c, 0); void c.offsetWidth; c.classList.remove('jump', 'fade'); }, 450);
        } else place(c, next);
        slot[i] = next;
      });
    };
    const start = () => { if (!timer && !reduceMotion) timer = setInterval(step, 3200); };
    const stop = () => { clearInterval(timer); timer = null; };
    stage.addEventListener('mouseenter', stop); stage.addEventListener('mouseleave', start);
    new IntersectionObserver(([en]) => (en.isIntersecting ? start() : stop()), { threshold: 0.2 }).observe(stage);
  })();
  // play only the reels that are on screen (saves data on phones)
  const vids = $$('#reels video');
  if ('IntersectionObserver' in window) {
    const vio = new IntersectionObserver((ents) => ents.forEach((en) => {
      const v = en.target;
      if (en.isIntersecting) { v.play().catch(() => {}); } else v.pause();
    }), { threshold: 0.35 });
    vids.forEach((v) => vio.observe(v));
  } else vids.forEach((v) => { v.autoplay = true; });

  // ---------- Grand-opening photo slider: inauguration photos first, then the standard slides ----------
  (function openingSlider() {
    const track = $('#opsTrack'); if (!track) return;
    const norm = (x) => (typeof x === 'string' ? { src: x } : x);
    // the slider only takes over from the invitation card once inauguration photos are listed in js/data.js
    const photos = (window.OPENING_GALLERY || []).map(norm).filter((x) => x && x.src);
    if (!photos.length) return;
    const slides = [...photos, ...(window.OPENING_SLIDES || []).map(norm).filter((x) => x && x.src)];
    $('#opSlider').hidden = false;
    const card = $('.invite-card'); if (card) card.hidden = true;
    // each slide: a blurred copy fills the frame, the photo itself is shown whole on top (fits any shape).
    // A video slide ({ src: poster, video }) plays muted and inline, with no sound track at all.
    track.innerHTML = slides.map((x, i) => `<figure class="ops-slide${i ? '' : ' on'}" aria-roledescription="slide" aria-label="${i + 1} of ${slides.length}">
      <img class="ops-bg" src="${esc(x.src)}" alt="" aria-hidden="true" ${i ? 'loading="lazy"' : ''} />
      ${x.video
        ? `<video class="ops-img ops-vid" src="${esc(x.video)}" poster="${esc(x.src)}" muted playsinline disablepictureinpicture preload="${i ? 'none' : 'metadata'}"${reduceMotion ? ' controls' : ''} aria-label="${esc(x.caption || 'Raaj Fancy inauguration video')}"></video>`
        : `<img class="ops-img" src="${esc(x.src)}" alt="${esc(x.caption || 'Raaj Fancy grand opening')}" ${i ? 'loading="lazy"' : ''} />`}</figure>`).join('');
    const dots = $('#opsDots');
    let photoN = 0;
    dots.innerHTML = slides.map((x, i) => `<button role="tab" aria-label="${x.video ? 'Video' : `Photo ${++photoN}`}"${i ? '' : ' aria-selected="true"'}></button>`).join('');
    const figs = $$('.ops-slide', track), dotEls = $$('button', dots), cap = $('#opsCap');
    let cur = 0, timer = null;
    const slider = $('#opSlider');
    const show = (n, dir) => {
      const next = (n + slides.length) % slides.length;
      if (next !== cur || !figs[cur].classList.contains('on')) {
        track.dataset.dir = dir || (n < cur ? 'prev' : 'next');
        figs.forEach((f, i) => { f.classList.remove('out'); if (i === cur && i !== next && f.classList.contains('on')) f.classList.add('out'); f.classList.toggle('on', i === next); });
        cur = next;
      }
      dotEls.forEach((d, i) => d.setAttribute('aria-selected', String(i === cur)));
      cap.textContent = slides[cur].caption || ''; cap.hidden = !slides[cur].caption;
      cap.classList.remove('in'); void cap.offsetWidth; cap.classList.add('in');
      syncVideo(true);
    };
    // the video on the current slide plays (from the start) while the slider is on screen; every other one pauses
    let inView = true;
    const vidOf = (i) => figs[i] && figs[i].querySelector('video');
    // tap-to-hear speaker: only on a video slide whose file has a sound track ({ ..., sound: true } in data.js).
    // Videos always start muted (browsers block autoplay with sound); leaving the slide mutes again.
    const snd = $('#opsSound');
    const setSnd = (on) => { if (!snd) return; snd.classList.toggle('on', on); snd.setAttribute('aria-pressed', String(on)); snd.setAttribute('aria-label', on ? 'Turn sound off' : 'Turn sound on'); };
    if (snd) snd.addEventListener('click', (e) => {
      e.stopPropagation();
      const v = vidOf(cur); if (!v) return;
      v.muted = !v.muted; setSnd(!v.muted);
      if (!v.muted && v.paused) v.play().catch(() => {});
    });
    function syncVideo(restart) {
      figs.forEach((f, i) => { const v = vidOf(i); if (v && i !== cur) { v.muted = true; if (!v.paused) v.pause(); } });
      if (snd) { snd.hidden = !(slides[cur].video && slides[cur].sound); if (restart) setSnd(false); }
      const v = vidOf(cur); if (!v || reduceMotion) return;
      if (!inView || document.hidden) { v.pause(); return; }
      if (restart) { try { v.currentTime = 0; } catch (e) { /* not loaded yet */ } v.muted = true; }
      v.play().catch(() => { if (vidOf(cur) === v) { clearInterval(timer); timer = setInterval(() => show(cur + 1, 'next'), 5000); } });
    }
    // photos change every 5 s; a video slide stays until the video ends
    const play = () => {
      clearInterval(timer); slider.classList.remove('paused');
      if (reduceMotion || slides.length < 2) return;
      if (vidOf(cur)) return;
      timer = setInterval(() => { show(cur + 1, 'next'); if (vidOf(cur)) play(); }, 5000);
    };
    figs.forEach((f, i) => { const v = vidOf(i); if (v) v.addEventListener('ended', () => { if (cur === i && slides.length > 1) { show(cur + 1, 'next'); play(); } }); });
    track.classList.add('first'); show(0); play(); setTimeout(() => track.classList.remove('first'), 50);
    if (slides.length < 2) { $('#opsPrev').hidden = $('#opsNext').hidden = true; dots.hidden = true; }
    $('#opsPrev').addEventListener('click', () => { show(cur - 1, 'prev'); play(); });
    $('#opsNext').addEventListener('click', () => { show(cur + 1, 'next'); play(); });
    dotEls.forEach((d, i) => d.addEventListener('click', () => { show(i); play(); }));
    const stage = $('#opsStage');
    stage.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') { show(cur - 1, 'prev'); play(); } if (e.key === 'ArrowRight') { show(cur + 1, 'next'); play(); } });
    stage.addEventListener('mouseenter', () => { clearInterval(timer); slider.classList.add('paused'); });
    stage.addEventListener('mouseleave', play);
    let x0 = null;
    stage.addEventListener('pointerdown', (e) => { x0 = e.clientX; });
    stage.addEventListener('pointerup', (e) => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 40) { show(cur + (dx < 0 ? 1 : -1), dx < 0 ? 'next' : 'prev'); play(); } });
    document.addEventListener('visibilitychange', () => { if (document.hidden) { clearInterval(timer); syncVideo(false); } else { play(); syncVideo(false); } });
    if ('IntersectionObserver' in window) new IntersectionObserver(([en]) => { inView = en.isIntersecting; syncVideo(false); }, { threshold: 0.25 }).observe(stage);
  })();

  // ---------- Toast ----------
  let toastTimer;
  function toast(html) {
    const t = $('#toast'); t.innerHTML = html; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
  }

  // ---------- Navbar, progress bar, back-to-top, mobile menu ----------
  const nav = $('#navbar'), links = $('#navLinks'), menuBtn = $('#menuBtn'), bar = $('#progress'), toTop = $('#toTop');
  function onScroll() {
    const y = window.scrollY, h = document.documentElement.scrollHeight - innerHeight;
    nav.classList.toggle('scrolled', y > 10);
    bar.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
    toTop.classList.toggle('show', y > 900);
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));
  menuBtn.addEventListener('click', () => { const open = links.classList.toggle('open'); menuBtn.setAttribute('aria-expanded', open); });
  links.addEventListener('click', (e) => { if (e.target.closest('a')) { links.classList.remove('open'); menuBtn.setAttribute('aria-expanded', false); } });

  // ---------- Count-up numbers ----------
  function countUp(el) {
    const to = +el.dataset.count, t0 = performance.now(), dur = 1400;
    const step = (t) => { const k = Math.min(1, (t - t0) / dur); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
    reduceMotion ? (el.textContent = to) : requestAnimationFrame(step);
  }

  // ---------- Scroll spy + reveal ----------
  const sections = ['hero', 'opening', 'categories', 'rental', 'shop-info'].map((id) => document.getElementById(id));
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver((ents) => ents.forEach((en) => {
      if (en.isIntersecting) $$('a', links).forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
    }), { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => spy.observe(s));
    const rev = new IntersectionObserver((ents) => ents.forEach((en) => {
      // reveal when seen, or when already scrolled past (e.g. after jumping to a section)
      if (!en.isIntersecting && en.boundingClientRect.top > 0) return;
      en.target.classList.add('in'); rev.unobserve(en.target);
      $$('[data-count]', en.target).forEach(countUp);
    }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    $$('.reveal').forEach((el) => rev.observe(el));
  } else {
    $$('.reveal').forEach((el) => el.classList.add('in'));
    $$('[data-count]').forEach((el) => { el.textContent = el.dataset.count; });
  }

  // ---------- Floating golden embers ----------
  const cv = $('#embers'), ctx = cv.getContext('2d');
  let W, H, embers = [], running = true;
  const dpr = () => Math.min(window.devicePixelRatio || 1, 2);
  function newEmber(anywhere) {
    const k = dpr();
    return { x: Math.random() * W, y: anywhere ? Math.random() * H : H + 10, r: (Math.random() * 1.8 + 0.6) * k,
      vy: (Math.random() * 0.35 + 0.15) * k, vx: (Math.random() - 0.5) * 0.25 * k, a: Math.random() * 0.5 + 0.2, p: Math.random() * Math.PI * 2 };
  }
  function size() {
    W = cv.width = innerWidth * dpr(); H = cv.height = innerHeight * dpr();
    embers = Array.from({ length: Math.round(Math.min(55, innerWidth / 26)) }, () => newEmber(true));
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (const e of embers) {
      e.y -= e.vy; e.x += e.vx + Math.sin(e.p += 0.01) * 0.2;
      if (e.y < -10) Object.assign(e, newEmber(false));
      const tw = e.a * (0.7 + 0.3 * Math.sin(e.p * 3));
      const g = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.r * 4);
      g.addColorStop(0, `rgba(244,220,133,${tw})`); g.addColorStop(1, 'rgba(212,175,55,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(e.x, e.y, e.r * 4, 0, Math.PI * 2); ctx.fill();
    }
    if (!reduceMotion && running) requestAnimationFrame(draw);
  }
  document.addEventListener('visibilitychange', () => { running = !document.hidden; if (running && !reduceMotion) requestAnimationFrame(draw); });
  size(); draw(); window.addEventListener('resize', size);
  // ---------- Hero headline: words rise in one by one ----------
  (function splitTitle() {
    const h = $('.hero-title'); if (!h || reduceMotion) return;
    let i = 0;
    const wrap = (text, gold) => text.split(/(\s+)/).map((w) => /^\s+$/.test(w) || !w ? w
      : `<span class="w${gold ? ' gold-text shimmer' : ''}" style="--wi:${i++}">${esc(w)}</span>`).join('');
    h.innerHTML = [...h.childNodes].map((n) => n.nodeType === 3 ? wrap(n.textContent, false)
      : (n.id === 'rotator' ? `<span class="w" style="--wi:${i++}">${n.outerHTML}</span>` : wrap(n.textContent, true))).join('');
    h.classList.add('split');
  })();

  // ---------- Hero parallax + magnetic gold buttons + cursor glow (mouse only) ----------
  const slidesBox = $('.hero-bg');
  if (!reduceMotion) window.addEventListener('scroll', () => {
    const y = window.scrollY; if (y < innerHeight * 1.2) slidesBox.style.transform = `translate3d(0, ${y * 0.3}px, 0)`;
  }, { passive: true });
  if (!reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    $$('.btn-gold, .btn-outline').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.25}px)`;
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
    const glow = $('#glow'); let gx = innerWidth / 2, gy = innerHeight / 2, tx = gx, ty = gy;
    window.addEventListener('pointermove', (e) => { tx = e.clientX; ty = e.clientY; glow.classList.add('on'); }, { passive: true });
    document.addEventListener('pointerleave', () => glow.classList.remove('on'));
    (function follow() {
      gx += (tx - gx) * 0.12; gy += (ty - gy) * 0.12;
      glow.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;
      requestAnimationFrame(follow);
    })();
  }
  // ---------- Falling gold petals over the opening section ----------
  (function petals() {
    const box = $('#opPetals'); if (!box || reduceMotion) return;
    box.innerHTML = Array.from({ length: 22 }, (_, i) =>
      `<i style="--x:${Math.random() * 100}%;--s:${0.6 + Math.random() * 0.9};--t:${7 + Math.random() * 8}s;--dl:${-Math.random() * 14}s;--r:${Math.random() * 360}deg;--h:${i % 3}"></i>`).join('');
  })();
  // ---------- Hero: rotating headline word ----------
  (function rotateWords() {
    if (reduceMotion) return;
    let k = 0;
    setInterval(() => {
      const ws = $$('#rotator .rw'); if (ws.length < 2) return;
      ws[k].classList.remove('on'); ws[k].classList.add('out');
      const prev = ws[k]; setTimeout(() => prev.classList.remove('out'), 700);
      k = (k + 1) % ws.length; ws[k].classList.add('on');
    }, 2600);
  })();

  // ---------- Hero: arched showcase slideshow + mouse tilt ----------
  (function showcase() {
    const imgs = $$('.arch .aslide'), cap = $('#archCap'), dots = $('#archDots'); if (!imgs.length) return;
    dots.innerHTML = imgs.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('');
    let a = 0;
    const go = (n) => {
      imgs[a].classList.remove('on'); dots.children[a].classList.remove('on');
      a = n; imgs[a].classList.add('on'); dots.children[a].classList.add('on');
      cap.classList.remove('swap'); void cap.offsetWidth; cap.textContent = imgs[a].dataset.cap; cap.classList.add('swap');
    };
    if (!reduceMotion) setInterval(() => go((a + 1) % imgs.length), 3800);
    const show = $('#heroShow');
    if (!reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      $('#hero').addEventListener('pointermove', (e) => {
        const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
        show.style.setProperty('--rx', `${-y * 8}deg`); show.style.setProperty('--ry', `${x * 10}deg`);
        show.style.setProperty('--px', `${x * 24}px`); show.style.setProperty('--py', `${y * 24}px`);
      });
    }
  })();

  // ---------- Grand opening popup: animated invite, once per visit ----------
  (function promo() {
    const box = $('#promo'); if (!box) return;
    const ends = new Date(S.grandOpening).getTime() + 864e5; // stop showing a day after the opening
    let seen = false; try { seen = sessionStorage.getItem('raaj_promo_seen') === '1'; } catch (e) { /* private mode */ }
    $('#promoCal').href = calHref;
    const burst = $('#pBurst');
    const colors = ['#f6e08c', '#d4af37', '#ff6b7a', '#ffffff', '#c9981e'];
    function play() {
      const st = $('#promoStage'); st.classList.remove('play'); void st.offsetWidth; st.classList.add('play');
      burst.innerHTML = Array.from({ length: 36 }, (_, i) => {
        const ang = (i / 36) * Math.PI * 2 + Math.random() * 0.3, d = 90 + Math.random() * 120;
        return `<i style="--dx:${Math.cos(ang) * d}px;--dy:${Math.sin(ang) * d - 40}px;--c:${colors[i % colors.length]};--rot:${Math.random() * 720}deg"></i>`;
      }).join('');
    }
    let loop;
    function open() {
      box.hidden = false; document.body.classList.add('locked');
      requestAnimationFrame(() => box.classList.add('show'));
      play(); if (!reduceMotion) loop = setInterval(play, 7000);
      $('.promo-x', box).focus();
      try { sessionStorage.setItem('raaj_promo_seen', '1'); } catch (e) { /* ignore */ }
    }
    function close() {
      box.classList.remove('show'); clearInterval(loop);
      setTimeout(() => { box.hidden = true; if (modal.hidden && drawer.hidden) document.body.classList.remove('locked'); }, 350);
    }
    box.addEventListener('click', (e) => { if (e.target.closest('[data-promo-close]')) close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !box.hidden) close(); });
    // the envelope intro now greets visitors; the popup stays available but does not open by itself
    void seen; void ends; void open;
  })();
  // ---------- Opening section: ribbon-cutting loop (while visible) + poster tilt ----------
  (function ribbonCut() {
    const cut = $('#opCut'); if (!cut || reduceMotion) return;
    const burst = $('#opBurst'), colors = ['#f6e08c', '#d4af37', '#ff6b7a', '#ffffff', '#c9981e'];
    const play = () => {
      cut.classList.remove('play'); void cut.offsetWidth; cut.classList.add('play');
      burst.innerHTML = Array.from({ length: 40 }, (_, i) => {
        const ang = (i / 40) * Math.PI * 2 + Math.random() * 0.3, d = 120 + Math.random() * 180;
        return `<i style="--dx:${Math.cos(ang) * d}px;--dy:${Math.sin(ang) * d * 0.6 - 30}px;--c:${colors[i % colors.length]};--rot:${Math.random() * 720}deg"></i>`;
      }).join('');
    };
    let timer = null;
    const io = new IntersectionObserver(([en]) => {
      if (en.isIntersecting && !timer) { play(); timer = setInterval(play, 9000); }
      else if (!en.isIntersecting && timer) { clearInterval(timer); timer = null; }
    }, { threshold: 0.25 });
    io.observe($('#opening'));
  })();
  (function posterTilt() {
    const box = $('.op-poster'), frame = $('#opFrame');
    if (!box || reduceMotion || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    box.addEventListener('pointermove', (e) => {
      const r = box.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      frame.style.transform = `perspective(1000px) rotateY(${x * 14}deg) rotateX(${-y * 12}deg) scale(1.03)`;
      frame.style.setProperty('--gx', `${(x + 0.5) * 100}%`); frame.style.setProperty('--gy', `${(y + 0.5) * 100}%`);
    });
    box.addEventListener('pointerleave', () => { frame.style.transform = ''; });
  })();
  // ---------- Digital invitation: RSVP, mandala, envelope intro ----------
  const rsvp = $('#rsvpLink');
  if (rsvp) rsvp.href = waUrl(`Hi Raaj Fancy! 🎉 Thank you for the invitation. I'll be there for the Grand Opening on Monday, 14 December 2026 at 10:00 AM.`);
  (function mandala() {
    const m = $('#mandala'); if (!m) return;
    const ring = (n, rx, ry, cy) => Array.from({ length: n }, (_, i) =>
      `<ellipse cx="200" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${(360 / n) * i} 200 200)"/>`).join('');
    m.innerHTML = `<svg viewBox="0 0 400 400"><g fill="none" stroke="currentColor" stroke-width="1">
      <circle cx="200" cy="200" r="190"/><circle cx="200" cy="200" r="150"/><circle cx="200" cy="200" r="60"/>
      ${ring(24, 14, 36, 50)}${ring(16, 10, 28, 105)}${ring(12, 8, 22, 150)}</g></svg>`;
  })();
  // open/close an envelope on a loop: closed -> open (card shown) -> closed ...
  function envLoop(el, firstDelay) {
    if (reduceMotion) return () => {};
    let t1, t2, stopped = false;
    const cycle = () => {
      if (stopped) return;
      el.classList.add('is-open');
      t1 = setTimeout(() => { if (!stopped) el.classList.remove('is-open'); }, 10000);
      t2 = setTimeout(cycle, 10000 + 4200);
    };
    t2 = setTimeout(cycle, firstDelay);
    return () => { stopped = true; clearTimeout(t1); clearTimeout(t2); };
  }
  (function miniEnvelope() {
    const mini = $('#envMini'); if (!mini || reduceMotion) return;
    let stop = null;
    new IntersectionObserver(([en]) => {
      if (en.isIntersecting && !stop) stop = envLoop(mini, 600);
      else if (!en.isIntersecting && stop) { stop(); stop = null; mini.classList.remove('is-open'); }
    }, { threshold: 0.3 }).observe(mini);
  })();
  (function envelopeIntro() {
    const box = $('#envIntro'); if (!box) return;
    const ends = new Date(S.grandOpening).getTime() + 864e5;
    // shown on every visit and every refresh until the day after the opening
    if (Date.now() > ends) { box.remove(); return; }
    box.hidden = false; document.body.classList.add('locked');
    // Until the opening (14 Dec 2026, 10:00 AM IST) the countdown screen is all visitors can see: no Skip, the
    // envelope does not lead in. At the opening moment it unlocks by itself, even for someone already on the page.
    // Owner preview: open the site with ?preview=raaj (remembered for that browser tab).
    const openAt = new Date(S.grandOpening).getTime();
    let preview = false;
    try {
      if (new URLSearchParams(location.search).get('preview') === 'raaj') sessionStorage.setItem('raaj_preview', '1');
      preview = sessionStorage.getItem('raaj_preview') === '1';
    } catch (e) { /* ignore */ }
    let gated = !preview && Date.now() < openAt;
    const hintEl = $('#envHint'), skipEl = $('#envSkip'), envEl = $('#envelope');
    const setGate = (g) => {
      gated = g;
      box.classList.toggle('pre-open', g);
      skipEl.hidden = g;
      if (hintEl) hintEl.textContent = g ? 'Doors open 14 December · 10:00 AM' : 'Tap the invitation to enter';
      envEl.setAttribute('aria-label', g ? 'Grand opening invitation' : 'Open the invitation');
    };
    setGate(gated);
    if (gated) {
      const gateT = setInterval(() => { if (Date.now() >= openAt) { clearInterval(gateT); setGate(false); } }, 1000);
    }
    const petals = $('#envPetals');
    if (!reduceMotion) petals.innerHTML = Array.from({ length: 22 }, () =>
      `<i style="left:${Math.random() * 100}%;--dur:${6 + Math.random() * 6}s;--del:${-Math.random() * 10}s;--sz:${8 + Math.random() * 10}px;--c:${Math.random() < 0.6 ? '#d4af37' : '#b3263a'}"></i>`).join('');
    const close = () => {
      box.classList.add('gone'); document.body.classList.remove('locked');
      document.dispatchEvent(new Event('invite:closed'));
      window.scrollTo(0, 0);
      setTimeout(() => box.remove(), 900);
    };
    // the envelope opens once and stays open with the poster up until the visitor taps it or skips
    // after the poster rises out it comes a little closer (grows), as big as the free space between the top of the
    // screen and the line under the envelope allows (max 1.35x, never wider than the screen)
    const card = box.querySelector('.poster-card');
    const fitCloser = () => {
      if (!card) return;
      const H = card.offsetHeight, W = card.offsetWidth; if (!H) return;
      const boxTop = envEl.offsetTop + card.offsetTop; // layout positions inside the intro, so running animations don't skew them
      const risenTop = boxTop - 0.74 * H;
      const below = [$('#envHint'), $('#envTime')].filter((el) => el && !el.hidden && getComputedStyle(el).position === 'static')
        .map((el) => el.offsetTop).filter((t) => t > risenTop + H * 0.5);
      const B = (below.length ? Math.min(...below) : innerHeight) - 8, T = 12;
      let sc = Math.min(1.35, (B - T) / H, innerWidth / W);
      if (!(sc > 1.02)) { card.style.setProperty('--closer', '1'); return; }
      let top = Math.max(T, risenTop - (sc - 1) * H / 2);
      top = Math.min(top, B - sc * H);
      const o = (risenTop - top) / (sc - 1);
      card.style.setProperty('--closer', sc.toFixed(3));
      card.style.setProperty('--closer-o', `${(o - 0.74 * H).toFixed(1)}px`);
    };
    addEventListener('resize', () => { if (document.body.contains(box)) fitCloser(); });
    const openT = reduceMotion ? null : setTimeout(() => { fitCloser(); box.classList.add('is-open'); }, 1600);
    if (reduceMotion) { fitCloser(); box.classList.add('is-open'); }
    const stopLoop = () => clearTimeout(openT);
    // one tap on the envelope enters the site straight away (same as Skip)
    const openIt = () => { if (gated) return; stopLoop(); close(); };
    const envRsvp = $('#envRsvp');
    if (envRsvp) {
      envRsvp.href = $('#rsvpLink') ? $('#rsvpLink').href : waUrl('Hi Raaj Fancy! I will be there for the Grand Opening on 14 December 2026.');
      envRsvp.addEventListener('click', () => { if (gated) return; stopLoop(); setTimeout(close, 300); });
    }
    $('#envelope').addEventListener('click', openIt);
    $('#envSkip').addEventListener('click', () => { if (gated) return; stopLoop(); close(); });
    document.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && document.body.contains(box)) { e.preventDefault(); openIt(); } if (e.key === 'Escape' && document.body.contains(box) && !gated) close(); });
    setTimeout(() => { if (document.body.contains(box)) $('#envelope').focus({ preventScroll: true }); }, 1000);
  })();

  // ---------- Soft background music: starts with the first tap (browsers block sound before that) ----------
  (function clockSound() {
    // the intro screen has no music: only a soft clock tick, one per second, in step with the countdown seconds
    const btn = $('#musicBtn'); if (!btn) return;
    if (!$('#envIntro') || $('#envIntro').hidden) { btn.remove(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) { btn.remove(); return; }
    let ctx = null, on = false, left = false, tock = false;
    let wantOff = false; try { wantOff = localStorage.getItem('raaj_music') === 'off'; } catch (e) { /* ignore */ }
    const getCtx = () => { if (!ctx) { ctx = new AC(); } return ctx; };
    // one mechanical tick: a short filtered click plus a tiny wooden "knock"; tick and tock alternate in pitch
    const tick = () => {
      if (!on || left || !ctx || ctx.state !== 'running') return;
      const t = ctx.currentTime, hi = tock ? 2600 : 3200; tock = !tock;
      const len = Math.floor(ctx.sampleRate * 0.03), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 6);
      const noise = ctx.createBufferSource(); noise.buffer = buf;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = hi; bp.Q.value = 6;
      const g1 = ctx.createGain(); g1.gain.value = 0.9;
      noise.connect(bp).connect(g1).connect(ctx.destination); noise.start(t);
      const o = ctx.createOscillator(), g2 = ctx.createGain();
      o.type = 'triangle'; o.frequency.setValueAtTime(tock ? 1150 : 1400, t);
      g2.gain.setValueAtTime(0.0001, t); g2.gain.exponentialRampToValueAtTime(0.22, t + 0.002); g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
      o.connect(g2).connect(ctx.destination); o.start(t); o.stop(t + 0.08);
    };
    document.addEventListener('cd:second', tick);
    const setUi = (v) => { on = v; btn.classList.toggle('on', v); btn.setAttribute('aria-pressed', String(v)); btn.setAttribute('aria-label', v ? 'Mute clock sound' : 'Play clock sound'); };
    const start = () => { if (left) return Promise.resolve(false); const c = getCtx(); return c.resume().then(() => { if (c.state === 'running' && !left) { setUi(true); return true; } return false; }).catch(() => false); };
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (on) { wantOff = true; setUi(false); } else { wantOff = false; start(); }
      try { localStorage.setItem('raaj_music', wantOff ? 'off' : 'on'); } catch (err) { /* ignore */ }
    });
    // first tap anywhere (including the envelope) starts the ticking unless the visitor muted it
    const UNLOCK = ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown', 'wheel', 'scroll'];
    const unbind = () => UNLOCK.forEach((ev) => document.removeEventListener(ev, first, true));
    const first = () => { if (wantOff || on || left) { unbind(); return; } start().then((ok) => { if (ok) { unbind(); hideHint(); } }); };
    UNLOCK.forEach((ev) => document.addEventListener(ev, first, { capture: true, passive: true }));
    // try right away (works where the browser already allows sound for this site); otherwise show the hint
    const hint = $('#musicHint');
    if (hint) hint.textContent = 'Tap anywhere for sound';
    function hideHint() { if (hint) hint.remove(); }
    // try at once, and again shortly after (Chrome allows sound by itself on sites the visitor has used before)
    if (!wantOff) start().then((ok) => { if (ok) unbind(); else { if (hint && !left) hint.hidden = false; setTimeout(() => { if (!on && !wantOff && !left) start().then((o) => { if (o) { unbind(); hideHint(); } }); }, 800); } });
    // entering the site ends the sound for good
    document.addEventListener('invite:closed', () => {
      left = true; setUi(false);
      document.removeEventListener('cd:second', tick);
      unbind();
      hideHint(); btn.classList.add('bye');
      setTimeout(() => { if (btn.isConnected) btn.remove(); if (ctx) ctx.close().catch(() => {}); }, 700);
    }, { once: true });
    document.addEventListener('visibilitychange', () => { if (!ctx || left) return; if (document.hidden) ctx.suspend().catch(() => {}); else if (on) ctx.resume().catch(() => {}); });
  })();

  // ---------- Poster viewer: tap the poster to open it full size; pinch / wheel / double-tap zoom, drag to pan ----------
  (function posterViewer() {
    const frame = $('#opFrame'), box = $('#viewer'), stage = $('#viewerStage'), img = $('#viewerImg');
    if (!frame || !box) return;
    let scale = 1, x = 0, y = 0;
    const MAX = 5;
    const apply = (anim) => { img.style.transition = anim ? 'transform .25s ease' : 'none'; img.style.transform = `translate(${x}px, ${y}px) scale(${scale})`; box.classList.toggle('zoomed', scale > 1.01); };
    const clampPan = () => {
      const r = stage.getBoundingClientRect(), w = img.offsetWidth * scale, h = img.offsetHeight * scale;
      const mx = Math.max(0, (w - r.width) / 2), my = Math.max(0, (h - r.height) / 2);
      x = Math.min(mx, Math.max(-mx, x)); y = Math.min(my, Math.max(-my, y));
    };
    // zoom keeping the point under (cx, cy) in place
    const zoomAt = (ns, cx, cy, anim) => {
      ns = Math.min(MAX, Math.max(1, ns));
      const r = stage.getBoundingClientRect(), px = cx - (r.left + r.width / 2), py = cy - (r.top + r.height / 2);
      x = px - (px - x) * (ns / scale); y = py - (py - y) * (ns / scale); scale = ns;
      if (scale === 1) { x = 0; y = 0; }
      clampPan(); apply(anim);
    };
    const center = () => { const r = stage.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
    const open = () => {
      img.src = frame.dataset.full; scale = 1; x = 0; y = 0; apply(false);
      box.hidden = false; document.body.classList.add('locked'); requestAnimationFrame(() => box.classList.add('show'));
      $('#viewerX').focus({ preventScroll: true });
    };
    const close = () => { box.classList.remove('show'); setTimeout(() => { box.hidden = true; document.body.classList.remove('locked'); }, 250); frame.focus({ preventScroll: true }); };
    frame.addEventListener('click', open);
    frame.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    $('#viewerX').addEventListener('click', close);
    $('#vzIn').addEventListener('click', () => zoomAt(scale * 1.6, ...center(), true));
    $('#vzOut').addEventListener('click', () => zoomAt(scale / 1.6, ...center(), true));
    $('#vzReset').addEventListener('click', () => zoomAt(1, ...center(), true));
    document.addEventListener('keydown', (e) => {
      if (box.hidden) return;
      if (e.key === 'Escape') close();
      else if (e.key === '+' || e.key === '=') zoomAt(scale * 1.4, ...center(), true);
      else if (e.key === '-') zoomAt(scale / 1.4, ...center(), true);
    });
    stage.addEventListener('wheel', (e) => { e.preventDefault(); zoomAt(scale * Math.exp(-e.deltaY * 0.0022), e.clientX, e.clientY, false); }, { passive: false });
    stage.addEventListener('dblclick', (e) => zoomAt(scale > 1.01 ? 1 : 2.5, e.clientX, e.clientY, true));
    // pointers: one finger/mouse pans, two fingers pinch; quick double tap zooms; tap outside the poster closes
    const pts = new Map(); let last = null, pinch = null, lastTap = 0, moved = false;
    stage.addEventListener('pointerdown', (e) => {
      stage.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); moved = false;
      if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), s: scale }; }
      last = [e.clientX, e.clientY];
    });
    stage.addEventListener('pointermove', (e) => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 2 && pinch) {
        const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        zoomAt(pinch.s * (d / pinch.d), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, false); moved = true;
      } else if (pts.size === 1 && last) {
        const dx = e.clientX - last[0], dy = e.clientY - last[1];
        if (Math.abs(dx) + Math.abs(dy) > 2) moved = true;
        if (scale > 1) { x += dx; y += dy; clampPan(); apply(false); }
        last = [e.clientX, e.clientY];
      }
    });
    const up = (e) => {
      const wasTap = !moved && pts.size === 1;
      pts.delete(e.pointerId); if (pts.size < 2) pinch = null;
      if (pts.size === 1) last = [...pts.values()][0];
      if (!wasTap || e.pointerType === 'mouse') return;
      const now = Date.now();
      if (now - lastTap < 300) { zoomAt(scale > 1.01 ? 1 : 2.5, e.clientX, e.clientY, true); lastTap = 0; }
      else lastTap = now;
    };
    stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
    // tap on the dark area outside the poster closes (pointer capture sends clicks to the stage, so check the spot)
    stage.addEventListener('click', (e) => {
      if (moved || scale > 1.01) return;
      const r = img.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close();
    });
    window.addEventListener('resize', () => { if (!box.hidden) { clampPan(); apply(false); } });
  })();
})();

