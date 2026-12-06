# Heartland District Events

Static site for events in the Heartland District of the Greater Tampa Bay Area Council (Polk, Highlands and Hardee counties). Plain HTML/CSS/JS, no build step, deployed to Azure Static Web Apps.

| Path | Purpose |
|------|---------|
| `/` | District splash page listing events (`index.html`) |
| `/cope/` | COPE Weekend, Jan 22-24, 2027 (`cope/`) |
| `/data/events.json` | Event feed: the home page cards are drawn from it, and the FASR site reads it |
| `js/events.js` | Draws the home page cards from the feed |
| `scripts/validate-events.mjs` | Checks the feed; run by the PR check |
| `staticwebapp.config.json` | `/cope` to `/cope/` redirect, 404 page, security headers |
| `.github/workflows/azure-static-web-apps-*.yml` | Deploys on every push to `main` |
| `.github/workflows/validate-events.yml` | Validates the feed on pull requests (never deploys) |

## Add or change an event

Events live in one file, `data/events.json`. The home page cards and the FASR site both read it, so edit only this file.

1. Add an object to `events` (order doesn't matter; the page sorts by `start`):

   ```json
   {
     "id": "example-event-2027",
     "title": "Example Event",
     "start": "2027-06-04",
     "end": "2027-06-06",
     "venue": "fasr",
     "location": "Flaming Arrow Scout Reservation (FASR)",
     "audience": "Scouts BSA",
     "cost": "Youth $10 · Adults $7",
     "note": "One-line description.",
     "status": "open",
     "councilSid": "000000",
     "links": [{ "label": "Register", "url": "https://scoutingevent.com/example" }]
   }
   ```

2. Set `updated` at the top of the file to the current time (ISO format, e.g. `2026-12-05T16:07:12Z`).
3. Open a pull request. The **Validate events** check must pass. To test locally: `node scripts/validate-events.mjs`.

Fields:

| Field | Required | Notes |
|-------|----------|-------|
| `id` | yes | Unique and stable, lowercase letters, digits and dashes. Never reuse or rename an id; the FASR site may key on it. |
| `title` | yes | |
| `start`, `end` | yes | `YYYY-MM-DD`. For a one-day event, `end` equals `start`. |
| `venue` | yes | `fasr`, `other` or `tba`. |
| `status` | yes | `open` (registration open), `soon` (dimmed card, "Registration opens soon") or `cancelled`. |
| `location` | no | Shown on the card. For `tba` venues leave it out and the card says "Location to be announced". |
| `audience` | no | Shown as "For ...". |
| `cost` | no | Free text. If left out on a `soon` event the card says "Cost: to be announced". |
| `note` | no | One or two sentences. |
| `councilSid` | no | Council calendar ID, digits in quotes. |
| `links` | no | `label` plus an absolute `https://` URL. The first link is the main button. |

Leave out any optional field you don't know. Don't use empty strings or placeholder text. An event with its own page (like COPE) gets a folder such as `example/` with its own `index.html` using relative links; link to it from `links`, and add a redirect for the folder in `staticwebapp.config.json` like the `/cope` one.

### Reading the feed from another site

`https://heartland.goss.quest/data/events.json` is public. It sends `Access-Control-Allow-Origin: *` and is cached for 5 minutes (see `staticwebapp.config.json`), so a browser on another site (such as FASR) can `fetch` it directly.

## Preview locally

```bash
python -m http.server 8080
# open http://localhost:8080  (a web server is required; the home page loads its events with fetch, so opening index.html as a file shows no cards)
```

## Deploy (Azure Static Web Apps)

1. In the Azure portal create a **Static Web App** (Free plan), source GitHub, this repo, branch `main`.
2. Build preset **Custom**: app location `/`, API location blank, output location `.`.
3. Azure commits its own workflow file and deployment secret to the repo. Keep only that one workflow.
4. Push to `main`. Add a custom domain under the app's **Custom domains** blade when ready.

## Seasonal decorations

`js/season.js` + `css/season.css` add a holiday garland, lights, ornaments, falling snow and icicles (some icicles slowly drop and shatter). Garland/lights/ornaments run the day after Thanksgiving through Jan 7; snow and icicles through the end of February. Visitors can switch them off with the button in the footer (remembered in localStorage).

Preview any time of year: `?season=on` (everything), `?season=winter` (snow + icicles), `?season=off`. With `prefers-reduced-motion` the lights are static and there is no falling snow, pile growth or easing. All overlay elements are `aria-hidden` and ignore clicks; no inline scripts or styles are used.

## COPE site TODOs

- GroupMe link: set `groupMeUrl` in `cope/js/main.js`.
- Camp map: add `cope/assets/camp-map.png`.
- Medic name and phone in `cope/info.html`.
