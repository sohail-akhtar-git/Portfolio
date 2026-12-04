# Garden data

The garden (`/garden/`) renders entirely from one JSON file. Your dashboard edits that file and publishes it; the site picks it up on the next visit, with no redeploy.

- Shape: [`src/data/garden.schema.json`](../src/data/garden.schema.json) (JSON Schema, draft 2020-12). Validate against it before publishing.
- Example and fallback: [`src/data/garden.json`](../src/data/garden.json). This bundled copy is shown if the published file can't be loaded.

## Connecting the published file

Set `VITE_GARDEN_DATA_URL` to the public URL of the JSON at build time (Vercel: Project → Settings → Environment Variables), then redeploy once. After that, every publish is live without a redeploy.

The host must:
- serve over **https**;
- send **`Access-Control-Allow-Origin`** (GitHub Pages, jsDelivr, Cloudflare R2/Pages and most CDNs do);
- not cache for long. The site requests it with `cache: no-cache`, but a CDN can still serve a stale copy:
  - GitHub Pages: about 10 minutes.
  - jsDelivr from a branch: cached for hours unless you purge it (`https://purge.jsdelivr.net/gh/<user>/<repo>@<branch>/<file>`); check jsDelivr's docs for the current duration. Pointing at a commit or tag URL avoids the stale branch cache.
  - Don't use `raw.githubusercontent.com` in production: it is rate-limited and not meant for serving sites.

## How it renders

| Field | Where it shows |
|---|---|
| `profile` | The intro card (opens from "The room") |
| `focus` | The "Currently working on" card shown on load: `title`, `text`, `progress` (0–100; omit to work it out from task statuses), `launch` (`YYYY-MM-DD` adds a countdown, other text shows as written), `tasks` (`title`, optional `status`: `todo` / `doing` / `done`) |
| `room.learning` | Book spines (first 4) and the "What I'm learning" panel |
| `room.building` | The laptop's "What I'm building" panel; the first one is on the home card |
| `room.poster` | Written on the wall poster |
| `room.playlist` | The radio and the mini player (YouTube) |
| `pages[]` | One page each at `/garden/#/<slug>`; those with `nav` are in the top bar, in order |

A page is a list of sections. Section types:

| `type` | Use it for | Item fields used |
|---|---|---|
| `text` | about, why, AI stance, colophon | section `text` (blank line = paragraph), `link` |
| `list` | now, TIL, ideas, hills, nope, changelog, bookmarks | `title`, `text`, `date`, `stage`, `tags`, `link` |
| `cards` | projects (growing / shipped / graveyard) | `title`, `text`, `date`, `badge`, `stage`, `tags`, `link`, `image` |
| `groups` | interests | `title`, `items` (short strings) |
| `trail` | trips, timeline | `title` (place), `date`, `text`, `image`, `link` |
| `pairs` | uses, defaults | `title` (label), `text` (value), `link` |
| `gallery` | photos | `image`, `alt`, `title` (caption) |

## Safety rules the site enforces

The published file is treated as untrusted:
- Text is always rendered as text, never as HTML.
- Links accept only `https:`, `mailto:` or site paths; images only `https:` or site paths. Anything else (`javascript:`, `data:`, `http:`) is dropped.
- Unknown section types, invalid slugs and malformed items are skipped; lengths are capped.
- If the file is missing, unreachable, not JSON or not `version: 1`, the bundled copy is used instead.

## Photos

Phone photos carry GPS coordinates (often your home) in their EXIF data. The site can't remove it after upload, so your dashboard must strip EXIF and resize before publishing. With `sharp`, for example: `sharp(input).rotate().resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 80 })`. `rotate()` applies the orientation; sharp drops other metadata by default.
