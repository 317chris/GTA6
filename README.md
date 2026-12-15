# Leonida Files — unofficial GTA VI fan site

Static fan site for Grand Theft Auto VI: rare and unique weapon locations across Leonida, plus news and patch notes. Intended to be published at https://317chris.github.io/GTA6/ (repo `317chris/GTA6`), alongside the `Yankees` and `Games` Pages repos.

**Last updated:** Tuesday, Dec 15, 2026, 12:48 PM ET

That line is the refresh time. It is stored in `data/meta.json` as `last_updated` (ISO 8601 with an Eastern offset) and written into the HTML as plain text, the same way the Yankees site does it, so visitors see it even if JavaScript does not run.

## Pages

- [index.html](index.html): home page, release status, latest news, links.
- [rare-guns.html](rare-guns.html): 25 unique weapons, five per category (Handguns, Submachine Guns, Shotguns, Rifles, Sniper Rifles). Each has exact location, steps, map reference, sources, and a YouTube embed or X post links where found.
- [news.html](news.html): dated official news, patches, and notable community finds, each with a source link.

## Data

- `data/weapons.json`: the ledger of every documented weapon. Update runs read it first so they do not add a weapon twice.
- `data/news.json`: the news items shown on `news.html`.
- `data/backlog.json`: weapons named by community maps but not yet written up.
- `data/meta.json`: timestamp and release/patch status for the home page.

## Conventions

- Plain static HTML and one shared stylesheet (`assets/style.css`). No build step. `rare-guns.html` loads `assets/tracker.js` for the found-weapon checklist; the rest of the site is unchanged if that script does not run.
- Relative links only for internal pages, so the site works under the `/GTA6/` path.
- `.nojekyll` is present, so GitHub Pages serves the files as they are. Markdown files are not rendered as pages.
- The background art (`assets/hero.svg`) is self-made. No Rockstar artwork is used or hotlinked.
- Videos use `youtube-nocookie.com` iframes. X posts are linked, not embedded.

Unofficial fan site. Not affiliated with, endorsed by, or sponsored by Rockstar Games or Take-Two Interactive. Names and marks belong to their owners.

See [MAINTAINING.md](MAINTAINING.md) for how update runs edit the site.
