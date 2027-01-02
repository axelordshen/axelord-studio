# Axelord Studio website

The site at [www.axelordshen.com](https://www.axelordshen.com): English at `/`, Simplified Chinese at `/zh/`. Plain HTML, CSS and JavaScript, served by GitHub Pages from the root of `main`.

## Change the copy or add a version

1. Edit the text in `src/content/`:
   - `site.mjs`: home page, contact, footer
   - `games.mjs`: the seven game pages
   - `<game>.versions.json`: update logs, written as official patch notes in each game's own voice. Add new entries at the end and move `"current": true` to the newest. Each point has a kind `k`: `n` new, `i` improved, `f` fixed, `p` in the making. The home page updates itself.
2. Put new pictures in `assets/img/<game>/` as `name.webp`, plus an 800 px wide `name-s.webp`.
3. Build with Node 18 or later. No packages are needed.

       node src/build.mjs

4. Preview, then commit everything, including the generated pages.

       python -m http.server 4173

Do not edit `index.html` or the pages in the game folders by hand. The build overwrites them.

## Less common jobs

- **New Chinese headings:** the display font contains only the characters in use. Run `python src/fonts.py <folder with the source fonts>`, then build again. The file lists the fonts it needs.
- **Visitor statistics:** every page loads Cloudflare Web Analytics, which shows nothing on the page and uses no cookies. The script tag is at the end of the page template in `src/build.mjs`.
- **3D viewer:** `src/viewer.js` is bundled with esbuild and three.js into `assets/js/viewer.js`.

## Brand

The mark is a downward axe blade that reads as an A, split by one 20 degree cut. Files are in `assets/brand/`. The seven accent colours, one per game, are the colours steel turns as it is heated.

## Third-party work

Grenze, Alegreya Sans and Noto Serif SC are used under the SIL Open Font License. three.js and meshoptimizer are used under the MIT License. Game names, art and text belong to Axelord Studio. AI Girls Campus is an unofficial, non-commercial fan work; product names belong to their owners.
