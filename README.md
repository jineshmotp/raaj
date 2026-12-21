# Raaj Fancy

Website for **Raaj Fancy**, Peak Vista Tower, Kothakurssi: fancy ornaments, bridal jewellery on rent, gold covering, cosmetics, gifts and toys.

Live at **https://raajfancy.com**

A plain static site (HTML, CSS and JavaScript, no build step), hosted on GitHub Pages.

## Files
- `index.html`: the page
- `css/ui.css`: design
- `js/data.js`: shop details, opening date, Instagram reels
- `js/ui.js`: all sections and interactions
- `css/style.css`, `css/redesign.css`, `js/app.js`: the earlier design, no longer loaded
- `assets/`: logo, store photos, reels; `assets/shop/` holds the shop's own product photos

## Preview locally
```bash
python3 -m http.server 8080
```
Then open http://localhost:8080

## Publishing
Every push to `main` goes live on raajfancy.com within about a minute.
