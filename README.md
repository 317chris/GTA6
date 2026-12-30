# No Ads. No BS. Just GTA. — unofficial GTA VI fan site

Static fan site for Grand Theft Auto VI: unique weapon locations, standout vehicles, high-value loot, hidden controller techniques, secrets, and missable items across Leonida, plus news and patch notes. Intended to be published at https://317chris.github.io/GTA6/ (repo `317chris/GTA6`), alongside the `Yankees` and `Games` Pages repos.

**Last updated:** Wednesday, Dec 30, 2026, 9:08 AM ET

That line is the refresh time. It is stored in `data/meta.json` as `last_updated` (ISO 8601 with an Eastern offset) and written into the HTML as plain text, the same way the Yankees site does it, so visitors see it even if JavaScript does not run.

## Pages

- [index.html](index.html): home page, release status, latest news, links.
- [guns.html](guns.html): 121 unique weapons (41 handguns, 21 submachine guns, 19 shotguns, 22 rifles, 13 sniper rifles, 3 small game rifles, and 2 machine guns). Each has exact location, steps, map reference, sources, and a YouTube embed or X post links where found. Checked cards collapse to a green row until opened again. `rare-guns.html` redirects here and keeps any `#hash`.
- [cars.html](cars.html): 283 documented vehicles (21 Super Cars, 12 Sports Cars, 44 Muscle Cars, 28 SUVs & Off-Road, 24 Coupes, 55 Motorcycles & Bikes, 24 Pickups & Trucks, 18 Boats & Watercraft, 16 Vans, 16 Aircraft, 13 Golf Carts & Utility, 12 Sedans), the 281 Standout vehicles plus the Paul Walker tribute Penumbra and the community-reported alligator-loaded Blast at Mill Station. Same card pattern as the guns page, including the found checklist. A collapsible table lists 277 base models. `rare-cars.html` redirects here.
- [loot.html](loot.html): 1,125 finds in 17 categories (35 Luxury Watches, 11 Jewelry & Fenceable Valuables, 31 Cash Stashes & Safes, 40 Illegal Operations, 8 Vault & Heist Scores, 14 Small Bank Jobs, 7 Payday Loans, 35 Smash 'N' Grabs, 41 Kenton's Treasures, 480 Collectible Cards, 125 Cocaine Flamingos, 108 WAiNK Scans, 112 Ahol Street Art, 33 Underwater Discoveries, 34 Magazines, Books & Book Swaps, 6 Messages in a Bottle, 5 1010 Murals). Full cards for the high-value categories and compact checklists for the collectible sets, rendered from `data/loot.json`. Found progress stays on `leonida-files.loot.found.v1`. `rare-loot.html` redirects here.
- [controls.html](controls.html): 93 non-obvious controller techniques in ten categories, with Xbox and PlayStation inputs. The platform choice is saved in this browser. The page is a quick reference and does not track progress.
- [secrets.html](secrets.html): 96 Easter eggs, secret encounters, and mysteries in eight categories. Done-it progress uses its own storage key, `leonida-files.secrets.found.v1`. Checked cards collapse to a green row until opened again.
- [missables.html](missables.html): 78 missable items in story order (1 Prologue, 28 Chapter 1, 15 Chapter 2, 16 Chapter 3, 8 Chapter 4, 2 Chapter 5, 6 secret or random encounters, 2 story-wide rules). 13 guns, 10 cars, 19 loot, 14 side missions, 2 secrets, and 20 other. 48 confirmed, 22 community-reported, 8 unverified. 35 share a checkbox with an existing ledger (12 weapons, 6 cars, 15 loot, 2 secrets). The other 43 use `leonida-files.missables.found.v1`. A collapsible section lists 12 commonly misreported items that are not missable.
- [news.html](news.html): dated official news, patches, and notable community finds, each with a source link.

## Data

- `data/weapons.json`: the ledger of every documented weapon. Update runs read it first so they do not add a weapon twice.
- `data/cars.json`: the ledger of every documented standout vehicle.
- `data/cars-backlog.json`: cars named by community sources but not yet written up. Empty after the standout pass; those names are in `data/cars.json`.
- `data/loot.json`: the ledger of every documented high-value find.
- `data/loot-backlog.json`: loot named by community sources but not yet written up.
- `data/controls.json`: the ledger of documented controller techniques.
- `data/controls-backlog.json`: techniques named by a source but not written up.
- `data/secrets.json`: the ledger of documented Easter eggs, encounters, and mysteries.
- `data/secrets-backlog.json`: secrets named by a source but not written up.
- `data/missables.json`: the ledger of missable items, chapter cutoffs, items that are not missable, and known gaps.
- `data/news.json`: the news items shown on `news.html`.
- `data/backlog.json`: weapons named by community maps but not yet written up.
- `data/meta.json`: timestamp and release/patch status for the home page.

## Conventions

- Plain static HTML and one shared stylesheet (`assets/style.css`). No build step. `guns.html`, `cars.html`, `loot.html`, `secrets.html`, and `missables.html` load `assets/tracker.js` for the checklist. Guns, cars, loot, and secrets each save progress separately. Missables writes a check back to that item's existing key when the ledger already has it, and uses `leonida-files.missables.found.v1` otherwise. A checked card collapses to one green row until it is opened or unchecked. `controls.html` does not load the tracker. It loads `assets/controls.js` for the platform switch and search. `secrets.html` also loads `assets/secrets.js` for search. `missables.html` also loads `assets/missables.js` for the type and verification filters. The old `rare-guns.html`, `rare-cars.html`, and `rare-loot.html` addresses redirect to the new pages. The rest of the site is unchanged if that script does not run.
- Relative links only for internal pages, so the site works under the `/GTA6/` path.
- `.nojekyll` is present, so GitHub Pages serves the files as they are. Markdown files are not rendered as pages.
- The background art (`assets/hero.svg`) is self-made. No Rockstar artwork is used or hotlinked.
- Videos use `youtube-nocookie.com` iframes. X posts are linked, not embedded.

Unofficial fan site. Not affiliated with, endorsed by, or sponsored by Rockstar Games or Take-Two Interactive. Names and marks belong to their owners.

See [MAINTAINING.md](MAINTAINING.md) for how update runs edit the site.
