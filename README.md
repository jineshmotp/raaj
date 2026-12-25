# Raaj Fancy

Website for **Raaj Fancy**, Peak Vista Tower, Kothakurssi: fancy ornaments, bridal jewellery on rent, gold covering, cosmetics, gifts and toys.

Live at **https://raajfancy.com**

Built with React, TypeScript and Vite. The build also writes the page text into `index.html`, so Google and link previews can read it.

## Run it on this computer
```bash
npm install
npm run dev
```
Then open http://localhost:5195

## Build
```bash
npm run build
```
It checks the types first and stops at a mistake, such as a piece id that does not exist. The finished site is in `dist/`. `npm run preview` shows it at http://localhost:5195

## Publish
`main` holds only the built site, and GitHub Pages shows it on raajfancy.com. Work on the `react` branch, commit, then:
```bash
npm run publish-site -- --push
```
Without `--push` it only shows what would change.

## Files
- `index.html`: title, description, link preview and shop details for Google
- `src/data/shop.ts`: phone, address, hours, news line, reels, inauguration photos
- `src/data/pieces.ts`: the pieces, the posters and the order on the rail
- `src/components/`: one file for each part of the page
- `src/lib/`: links, WhatsApp messages, opening hours, dragging
- `src/styles/ui.css`: the design
- `public/assets/`: logo, photos, reels; `public/assets/shop/` holds the shop's own product photos
