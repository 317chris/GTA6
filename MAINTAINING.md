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
4. For a new weapon, add an entry to `data/weapons.json` with every field: `id`, `name`, `category`, `base_weapon`, `region`, `location`, `steps`, `map_ref`, `video_urls`, `x_urls`, `sources`, `first_documented`, `last_verified`, `verification`, `notes`, `embed_video_id`. The `id` is a kebab-case slug and must be unique. Never change an existing weapon's `id`, in the ledger or in the HTML. Visitors store found-progress in `localStorage` under `leonida-files.found.v1`, keyed by that id. Renaming an id, or reusing an old id for a different gun, wipes or mislabels their checkmark. Remove the weapon from `data/backlog.json` if it was listed there.
5. For an existing weapon, update the changed fields and set `last_verified` to today. Leave `first_documented` and `id` alone.
6. Mirror each ledger change into `rare-guns.html`. Each weapon is one `<article class="weapon" id="<id>">` block inside its category section. Copy an existing block as the template, including the checkbox. The article `id` and the checkbox `data-weapon-id` must both be the ledger id, exactly:

   ```html
   <label class="found-toggle"><input type="checkbox" class="found-check" data-weapon-id="<id>" aria-label="Found it: Weapon Name"> <span class="found-off">Found it</span><span class="found-on">Found</span></label>
   ```

   Do not drop that label, and do not hardcode found counts. `assets/tracker.js` counts every `article.weapon` that has this checkbox, overall and inside each category section, so a new card is included automatically. A new category section needs the same `.section-head` / `.cat-progress` wrapper as the existing ones. Update the category count in the intro on `index.html` and in the jump links.
7. Add new news to `data/news.json` and `news.html`, newest first, each with source links. Official items go under "Official and platform news", community finds under "Community discoveries". Update the "Right now" box on `index.html` and the release status on `news.html` if the patch or platform status changed.
8. On every run, even when nothing else changed, set `data/meta.json` `last_updated` to the run time in ISO 8601 with an Eastern offset, for example `2026-12-17T08:05:00-05:00`. Write the same moment into every page as plain text: `Last updated: Wednesday, Dec 17, 2026, 8:05 AM ET` (the hero pill and the footer on all three pages, plus `README.md`).
9. Check before committing: every internal link is relative, every `<iframe>` is `youtube-nocookie.com/embed/<ID>` with an ID that passed the oEmbed check, and the JSON files parse.
10. Commit with a short message that names the date and the change, for example `2026-12-17: added 3 weapons (Shotguns), patch 1.004 notes`. For runs with no content change: `2026-12-17: Refresh timestamp, no new findings`.

## Notify the owner

Tell the owner about significant new findings: a new official patch, a PC announcement, a new weapon in any category, or a correction to an existing location. Routine timestamp-only runs do not need a message.

## Files

| File | What it holds |
| --- | --- |
| `index.html` | Home page: hero, release status, latest news, links. |
| `rare-guns.html` | The weapon guide, one section per category. Each card's checkbox `data-weapon-id` is the ledger id. |
| `news.html` | Dated news and community discoveries. |
| `assets/style.css` | Shared dark theme, including the found-state and progress-bar styles. |
| `assets/tracker.js` | Rare-guns progress. Reads and writes `localStorage` key `leonida-files.found.v1` (object of ledger id → `true`). Totals come from the cards on the page. |
| `assets/hero.svg`, `assets/favicon.svg` | Self-made art. |
| `data/weapons.json` | Ledger, the dedupe memory. |
| `data/news.json` | News items. |
| `data/backlog.json` | Named but not yet documented weapons. |
| `data/meta.json` | Timestamp and release/patch status. |
| `.nojekyll` | Tells GitHub Pages to serve files as they are. |
