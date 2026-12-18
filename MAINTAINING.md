# Maintaining this site

Update runs happen on **Monday, Wednesday, and Friday**, America/New_York. Skip a section only if its sources cannot be reached. Never invent a weapon, location, step, video ID, or X post URL to fill a gap.

## Accuracy rules

1. Only embed or link a YouTube video or X post whose URL you actually saw in a search result or page. Copy the ID exactly.
2. Check embeds before adding them: `https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=<ID>` returns 200 when the video exists and may be embedded. A 401 means embedding is disabled, so link it instead of embedding.
3. A weapon is `confirmed` only when two or more independent sources agree on where it is. Use `community-reported` when the reward is agreed but the spot or steps differ, or only one source has it. Use `unverified` when a name is known but nothing corroborates it. Show unverified weapons with the label "Unverified — awaiting community confirmation" and no made-up details.
4. Write down disagreements in the `notes` array instead of picking a winner silently.
5. If a category has fewer than five verifiable weapons, show what is verified and the "more being tracked" note. Do not pad.
6. Do not copy Rockstar artwork or hotlink it. Do not copy guide text. Write steps in your own words from the sources.

## Each run

1. Read `data/weapons.json` and `data/backlog.json`. List the ids and names already documented.
2. Research new unique-weapon finds, corrections to existing entries, new videos, and X posts. Good starting points: GTA Forever's unique weapon map, Vice-City.app, GTABase, GTA Town, Game8, Dexerto, and X search.
3. Research official news: Rockstar Newswire and Rockstar Support patch notes, Take-Two press releases, and platform news. Check whether a PC version has been announced.
4. For a new weapon, add an entry to `data/weapons.json` with every field: `id`, `name`, `requirement_type`, `chapter`, `mission`, `unlock_note`, `requirement_sources`, `requirement_confidence`, `requirement_dispute`, `category`, `base_weapon`, `region`, `location`, `steps`, `map_ref`, `video_urls`, `x_urls`, `sources`, `first_documented`, `last_verified`, `verification`, `notes`, `embed_video_id`. The `id` is a kebab-case slug and must be unique. Never change an existing weapon's `id`, in the ledger or in the HTML. Visitors store found-progress in `localStorage` under `leonida-files.found.v1`, keyed by that id. Renaming an id, or reusing an old id for a different gun, wipes or mislabels their checkmark. Requirement fields come from sources you actually opened. Do not invent a chapter or mission name. `requirement_type` is `free-roam`, `chapter`, `mission`, or `chapter+mission`. Use `null` for `chapter` or `mission` when sources do not name one. `requirement_confidence` uses the same words as `verification`. If sources conflict, put the disagreement in `requirement_dispute` and still set the primary `chapter` / `mission`. Remove the weapon from `data/backlog.json` if it was listed there.
5. For an existing weapon, update the changed fields and set `last_verified` to today. Leave `first_documented` and `id` alone.
6. Mirror each ledger change into `guns.html`. Each weapon is one `<article class="weapon" id="<id>">` block inside its category section. Copy an existing block as the template, including the checkbox. The article `id` and the checkbox `data-weapon-id` must both be the ledger id, exactly:

   ```html
   <label class="found-toggle"><input type="checkbox" class="found-check" data-weapon-id="<id>" aria-label="Found it: Weapon Name"> <span class="found-off">Found it</span><span class="found-on">Found</span></label>
   ```

   Do not drop that label, and do not hardcode found counts. `assets/tracker.js` counts every `article.weapon` that has this checkbox, overall and inside each category section, so a new card is included automatically. A new category section needs the same `.section-head` / `.cat-progress` wrapper as the existing ones. Update the category count in the intro on `index.html` and in the jump links.

   Beside the `h3`, add the requirement badge, and make the first facts row the unlock note:

   ```html
   <div class="req-badge req-free"><span class="req-label">Free roam</span></div>
   <div class="req-badge req-story"><span class="req-label">Chapter 3 · Meet the Heders</span><details class="dispute"><summary>disputed</summary></details></div>
   <div><dt>Unlock</dt><dd>The unlock_note text.</dd></div>
   ```

   When `requirement_dispute` is set, also put `<p class="dispute-pop">…</p>` as the last child of that card's `<header>`, not inside `<details>`. The paragraph is the hover and tap text. Omit both the `<details>` and the paragraph when `requirement_dispute` is null.

   Badge text, copied from the ledger and not invented: `free-roam` is always the muted label `Free roam` (do not print the chapter on that badge; the legend already says free roam opens after the Chapter 1 mission Gone Fishing). Any other type is the prominent badge. Join a chapter and a mission with ` · `. Drop a trailing ` (disputed)` from the chapter on the badge only; the JSON keeps it, and the disputed marker carries `requirement_dispute`. Two badges are fixed display text and must not be rewritten to the raw chapter: `low-point-nipper-38` is `Chapter 2+ (Lucia)`, and `internal-affairs-ff-sr` is `After the UFO sniper easter egg (Chapter 1)`.
7. Add new news to `data/news.json` and `news.html`, newest first, each with source links. Official items go under "Official and platform news", community finds under "Community discoveries". Update the "Right now" box on `index.html` and the release status on `news.html` if the patch or platform status changed.
8. On every run, even when nothing else changed, set `data/meta.json` `last_updated` to the run time in ISO 8601 with an Eastern offset, for example `2026-12-17T08:05:00-05:00`. Write the same moment into every page as plain text: `Last updated: Wednesday, Dec 17, 2026, 8:05 AM ET` (the hero pill and the footer on every page, plus `README.md`).
9. Check before committing: every internal link is relative, every `<iframe>` is `youtube-nocookie.com/embed/<ID>` with an ID that passed the oEmbed check, and the JSON files parse.
10. Commit with a short message that names the date and the change, for example `2026-12-17: added 3 weapons (Shotguns), patch 1.004 notes`. For runs with no content change: `2026-12-17: Refresh timestamp, no new findings`.

## Cars

Standout vehicles live in `data/cars.json` and `cars.html`. `data/cars-backlog.json` holds named cars that are not written up yet. Follow the same accuracy rules as weapons: do not invent a car, location, step, video ID, mission name, or X post URL.

1. Read `data/cars.json` and `data/cars-backlog.json` before adding anything. Never change an existing car `id`. Found-progress for cars is `localStorage` key `leonida-files.cars.found.v1`. Guns stay on `leonida-files.found.v1`. Renaming an id wipes that car's checkmark and must not reuse another car's id.
2. A new car needs every field the current entries have: `id`, `name`, `category`, `base_model`, `why_rare`, `region`, `location`, `steps`, `keep_info`, `map_ref`, `video_urls`, `x_urls`, `sources`, `verification`, `requirement_type`, `chapter`, `mission`, `unlock_note`, `requirement_sources`, `requirement_confidence`, `requirement_dispute`, `notes`, `embed_video_id`, `first_documented`, `last_verified`. `requirement_type` is `free-roam`, `chapter`, `mission`, `chapter+mission`, or `unknown`. Use `null` when a chapter or mission is not named.
3. Mirror the car into `cars.html` inside its category section. Copy an existing `<article class="weapon" id="<id>">` block, including the checkbox. `data-weapon-id` is the car id. The page script is `<script src="assets/tracker.js" data-store="cars"></script>`. Do not hardcode found counts.
4. Badge text comes from the ledger. `free-roam` is the muted label `Free roam`. `unknown` is the muted label `Requirement unknown`. Any other type is the prominent badge: chapter and mission joined with ` · ` when both exist. If `requirement_dispute` is set, add the disputed marker and put `<p class="dispute-pop">` as the last child of the card `<header>`.
5. Flag a card only when the write-up says so: `Missable` when the text says missable, `Can't register` when it says the car cannot be registered, and `GTA+ only` for the Venturas BLVD Elegy (the GTA+ membership car). Do not add those flags from a guess.
6. Embed only `embed_video_id` on `youtube-nocookie.com`. Link any other given video URLs and X posts. Do not make up titles for them.

## Loot

High-value finds live in `data/loot.json` and `loot.html`. `data/loot-backlog.json` holds named finds that are not written up yet. Follow the same accuracy rules as weapons: do not invent an item, price, location, step, video ID, mission name, or X post URL.

1. Read `data/loot.json` and `data/loot-backlog.json` before adding anything. Never change an existing item `id`. Found-progress for loot is `localStorage` key `leonida-files.loot.found.v1`. Guns stay on `leonida-files.found.v1` and cars on `leonida-files.cars.found.v1`. Renaming an id wipes that item's checkmark.
2. A new item needs every field the current entries have, including `value` (`amount`, `text`, `source`), `sell_info`, `why_rare`, `requirement_type`, `chapter`, `mission`, `unlock_note`, `requirement_dispute`, `video_urls`, `embed_video_id`, and `x_urls`. `requirement_type` is `free-roam`, `chapter`, `mission`, `chapter+mission`, or `unknown`.
3. Add the item to `data/loot.json`. `loot.html` is a shell. `assets/loot.js` renders every item from that file, then `assets/tracker.js` with `data-store="loot"` binds the checkboxes. Do not hardcode found counts in the HTML. The article `id` and `data-weapon-id` are the ledger id. `data-value` is the numeric `value.amount`, or empty when there is no amount. The Sort by value button reorders cards inside each category from `data-value`. Collectible sets (cards, flamingos, WAiNK scans, Ahol street art, underwater discoveries, magazines and book swaps, messages in a bottle, 1010 murals) render as compact rows inside a collapsed set. The other categories render as full cards. A new compact set stays collapsed until it is opened.
4. Badge text: `free-roam` is `Free roam`. `unknown` is `Requirement unknown`. Otherwise join chapter and mission with ` · `. A watch with no sale value gets the pill `Can't be sold`. Any other item's pill is the `value.amount` formatted as dollars. Put `value.text` in the Value row. If `requirement_dispute` or `disputes` is set, add the disputed marker and show both sides. Missable, Ultimate Edition, and Repeatable flags come only from those fields.
5. Embed only `embed_video_id` on `youtube-nocookie.com`. If that id is shared by more than one item, label it Roundup. Category roundup links from `roundup_videos` stay in that category's intro. Do not make up video titles. Do not add a YouTube or X link that is not already on the item.

## Controls

Hidden controller techniques live in `data/controls.json` and `controls.html`. `data/controls-backlog.json` holds named inputs that are not written up. Do not invent a button, stick direction, or combination. Copy inputs from a source you opened.

Controls has no tracker. Do not add checkboxes, progress counters, Reset, or Hide, and do not load `assets/tracker.js` on this page. The old key `leonida-files.controls.found.v1` is unused and must not be reused. The platform choice is `leonida-files.controls.platform` and is not progress. The page script is `assets/controls.js` only.

1. Never change an existing technique `id`.
2. A new technique needs the same fields as the current entries, including `xbox_input`, `playstation_input`, `mapped_from`, `context`, `control_scheme_note`, `tips`, `input_dispute`, `youtube_ids`, and `x_posts`. All inputs are for the Default scheme unless `control_scheme_note` gives a Classic difference. A new card gets a stable `id` and no checkbox.
3. Mirror it into `controls.html` inside its category. The visible card is the name, a one-line "what it does", and the Xbox and PlayStation inputs as key-cap chips. Tips, sources, videos, scheme notes, and the dispute write-up go inside that card's More info `<details>`. Keep the disputed marker on the card. Show Xbox and PlayStation on separate labeled rows. Chip only the button names that are already in the input string.
4. Set `mapped_from` to `playstation` or `xbox` only when the source gave one platform and the other row was filled with the mapping in `button_mapping`. Show that note in More info. Put input disagreements in `input_dispute`. The page shows them on the disputed marker and inside More info.

## Found cards

On `guns.html`, `cars.html`, `loot.html`, `secrets.html`, and `missables.html`, checking an item collapses that card to one row: the name, the chapter or mission badge when it fits, the checked box, and a green Found or Done label, on a green-tinted row. Clicking the row, or the header button (`aria-expanded`), opens the full card again. Clicking the header again collapses it. Unchecking restores the normal full card. Already-found items render collapsed because the collapse follows the saved checkbox. Hide found/done still hides those cards, and the counters still count them. The behavior lives in `assets/tracker.js` and `assets/style.css`. Do not change the storage keys or the item ids.

## Secrets

Easter eggs, secret encounters, and mysteries live in `data/secrets.json` and `secrets.html`. `data/secrets-backlog.json` holds names that are not written up. Do not invent a location, step, trigger, reward, video ID, or post URL.

1. Never change an existing `egg-` id. Done-it progress is `localStorage` key `leonida-files.secrets.found.v1`. Guns, cars, and loot keep their own keys. Controls is not a checklist.
2. A new entry needs the same fields as the current ones, including `requirement_type` (`free-roam`, `chapter`, `mission`, `chapter+mission`, or `unknown`), `chapter`, `mission`, `requirement_dispute`, `trigger`, `missable`, `one_time`, `what_it_is`, `reward`, `steps`, `embed_video_id`, `video_urls`, and `x_posts`.
3. Mirror it into `secrets.html`. The checkbox `data-weapon-id` is the egg id. The scripts are `assets/tracker.js` with `data-store="secrets"` and `assets/secrets.js`. Badge text: `free-roam` is `Free roam`; `unknown` is `Requirement unknown`; otherwise join the chapter and mission with ` · ` when both are set. A `mission` type still shows the chapter when the ledger names one. Show `Missable` only when `missable` is true, and `One-time` only when `one_time` is true.
4. Debunked claims stay in `hoaxes_excluded` and on the page under "Debunked hoaxes — not real". Do not promote a hoax into the ledger.

## Missables

Missable items live in `data/missables.json` and `missables.html`. Do not invent an item, cutoff, mission name, location, step, video ID, or post URL. Keep each entry's `status` (`confirmed`, `community-reported`, or `unverified`) and its `dispute` text.

1. Never change an existing weapon, car, loot, or secret `id`, and never change `leonida-files.found.v1`, `leonida-files.cars.found.v1`, `leonida-files.loot.found.v1`, or `leonida-files.secrets.found.v1`.
2. An item with `existing_ledger` and `existing_id` uses that id as `data-weapon-id` and `data-ledger` (`weapons`, `cars`, `loot`, or `secrets`). Checking it on `missables.html` writes the same key the other page uses. Items with no existing ledger use `leonida-files.missables.found.v1` and their own id. Do not point a new item at an existing key.
3. Keep the chapter order and the point-of-no-return banner. The banner text comes from that chapter's `cutoff_mission`, `map_card`, and `warning`. `excluded_or_not_missable` stays in the collapsed "Not Actually Missable (Commonly Misreported)" section. `gaps` stays in the JSON.
4. The page script is `assets/tracker.js` with `data-store="missables"` and `data-count-word="done"`, then `assets/missables.js` for the type and verification filters. Gun, car, and loot rows say Found it. Side mission, secret, and other rows say Done it.

## Home page ticker

`index.html` loads `assets/ticker.js` with `defer`. The hero shows Take-Two Interactive (TTWO), the publisher of GTA. The script runs once, when the page loads, and does not poll or refresh on a timer.

It tries these no-key sources in order and stops at the first quote. Each attempt aborts after about 5 seconds.

1. Yahoo Finance chart API, direct: `https://query1.finance.yahoo.com/v8/finance/chart/TTWO?interval=1d&range=1d`, then the same path on `query2`. Price is `meta.regularMarketPrice`. Day change uses `meta.chartPreviousClose`, or `meta.previousClose` when that is missing. The time is `meta.regularMarketTime`, shown in the visitor's local zone. A browser on another origin cannot read these responses: they send no `Access-Control-Allow-Origin` header (checked 2026-12-16 from a page on `http://127.0.0.1`).
2. That Yahoo URL via `https://proxy.cors.dev/?url=` (no key), query1 then query2. This returned the quote from that browser test, including when the request `Origin` was `https://317chris.github.io`. Trade-off: a third-party proxy sees the chart URL.
3. `https://r.jina.ai/` plus the Yahoo URL, with `Accept: application/json`. The quote JSON is in `data.content`. Same trade-off, different operator. This also succeeded in the browser test.
4. `https://api.allorigins.win/get?url=` wrapping the Yahoo URL. The quote is in `contents`. This succeeded on some tries and timed out on others, so it is last. `corsproxy.io` without a key returned 403 and is not used.

If every source fails, the hero says "TTWO price unavailable". The name links to the Yahoo Finance quote page.

## Notify the owner

Tell the owner about significant new findings: a new official patch, a PC announcement, a new weapon in any category, or a correction to an existing location. Routine timestamp-only runs do not need a message.

## Files

| File | What it holds |
| --- | --- |
| `index.html` | Home page: hero, TTWO quote, release status, latest news, links. |
| `guns.html` | The weapon guide, one section per category. Each card's checkbox `data-weapon-id` is the ledger id. |
| `cars.html` | The standout-vehicle guide, same card pattern as the guns page. Checkbox `data-weapon-id` is the car id. |
| `loot.html` | The high-value loot guide, same card pattern. Checkbox `data-weapon-id` is the item id. |
| `controls.html` | Hidden controller techniques. Xbox and PlayStation rows. No tracker and no checkbox. Each card's `id` is the technique id. |
| `secrets.html` | Easter eggs, encounters, and mysteries. Checkbox `data-weapon-id` is the `egg-` id. |
| `missables.html` | Missable items in story order, with each chapter's cutoff. A checkbox with `data-ledger` writes that ledger's existing key and id. Items with no ledger use `leonida-files.missables.found.v1`. |
| `rare-guns.html`, `rare-cars.html`, `rare-loot.html` | Redirects to `guns.html`, `cars.html`, and `loot.html`. They keep the `#hash`. Do not put content here. |
| `news.html` | Dated news and community discoveries. |
| `assets/style.css` | Shared dark theme, including the found-state, progress-bar, and requirement-badge styles. |
| `assets/ticker.js` | TTWO quote on the home page only. One fetch chain on load. No other page loads it. |
| `assets/tracker.js` | Checklist progress for guns, cars, loot, secrets, and missables, and the collapse-when-found row. Guns use `leonida-files.found.v1`. Cars use `leonida-files.cars.found.v1` (`data-store="cars"`). Loot uses `leonida-files.loot.found.v1` (`data-store="loot"`). Secrets use `leonida-files.secrets.found.v1` (`data-store="secrets"`). Missables (`data-store="missables"`) reads and writes those same keys for linked items, and `leonida-files.missables.found.v1` for the rest. Totals come from the cards on that page. On the loot page the total also includes collectible rows that have not been opened yet, using the ids in `data/loot.json`. Controls does not load this script. |
| `assets/missables.js` | Type and verification filters on the missables page. It does not read or write saved checks. |
| `assets/loot.js` | Renders `loot.html` from `data/loot.json`, including compact collectible rows. |
| `assets/controls.js` | Platform switch and search on the controls page. |
| `assets/secrets.js` | Search on the secrets page. |
| `assets/hero.svg`, `assets/favicon.svg` | Self-made art. |
| `data/weapons.json` | Ledger, the dedupe memory, including each weapon's requirement fields. |
| `data/cars.json` | Standout-vehicle ledger. Same role as `weapons.json`. |
| `data/cars-backlog.json` | Named but not yet documented cars. |
| `data/loot.json` | High-value loot ledger, including each item's `value`. |
| `data/loot-backlog.json` | Named but not yet documented loot. |
| `data/controls.json` | Controller-technique ledger. |
| `data/controls-backlog.json` | Named but not yet documented techniques. |
| `data/secrets.json` | Secrets ledger, including `hoaxes_excluded`. |
| `data/secrets-backlog.json` | Named but not yet documented secrets. |
| `data/missables.json` | Missables ledger: replay notes, chapters, items, excluded items, and gaps. |
| `data/news.json` | News items. |
| `data/backlog.json` | Named but not yet documented weapons. |
| `data/meta.json` | Timestamp and release/patch status. |
| `.nojekyll` | Tells GitHub Pages to serve files as they are. |
