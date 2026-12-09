# Raaj Fancy — static website

Same black & gold look, logo and content as the RaajFancy store, but fully static: no server, no database.
Orders go straight to the shop's WhatsApp (+91 88481 10535) with the bag, name, phone and address.

## Files
- `index.html` — the page
- `css/style.css` — theme (gold `#d4af37` on black, Playfair Display + Outfit)
- `js/data.js` — **edit this** to change products, prices, photos, phone numbers, hours
- `js/app.js` — categories, filter/search/sort, quick view, rental pricing, bag, WhatsApp order, grand-opening countdown, animations
- `assets/` — logo, icons, grand-opening poster, shop card

Product photos are free Unsplash stock images and the prices are samples: replace them in `js/data.js` with real shop photos (put them in `assets/`) and real prices.

## Preview on the Mac
```bash
cd ~/Jinesh/Projects/Raaj && python3 -m http.server 8080
```
Then open http://localhost:8080

## Publish (free, via GitHub Pages)
1. Create a new GitHub repository (for example `raaj-fancy-site`) and push this folder to it.
2. In the repo: Settings → Pages → Source: *Deploy from a branch*, branch `main`, folder `/ (root)`.
3. The site appears at `https://<user>.github.io/raaj-fancy-site/` in a minute or two.
4. Later, add `raajfancystore.com` under Settings → Pages → Custom domain and point the domain's DNS to GitHub Pages.
