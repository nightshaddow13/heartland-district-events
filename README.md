# Heartland District Events

Static site for events in the Heartland District of the Greater Tampa Bay Area Council (Polk, Highlands and Hardee counties). Plain HTML/CSS/JS, no build step, deployed to Azure Static Web Apps.

| Path | Purpose |
|------|---------|
| `/` | District splash page listing events (`index.html`) |
| `/cope/` | COPE Weekend, Jan 22-24, 2027 (`cope/`) |
| `staticwebapp.config.json` | `/cope` to `/cope/` redirect, 404 page, security headers |
| `.github/workflows/azure-static-web-apps.yml` | Deploys on every push to `main` |

## Add an event

1. Create a folder (for example `spookoree/`) with its own `index.html`; use relative links inside it.
2. Add a card to the root `index.html`.
3. If the folder is visited without a trailing slash, add a redirect for it in `staticwebapp.config.json`, like the `/cope` one.

## Preview locally

```bash
python -m http.server 8080
# open http://localhost:8080
```

## Deploy (Azure Static Web Apps)

1. In the Azure portal create a **Static Web App** (Free plan), source GitHub, this repo, branch `main`.
2. Build preset **Custom**: app location `/`, API location blank, output location `.`.
3. Azure adds a deployment secret to the repo. If it is not named `AZURE_STATIC_WEB_APPS_API_TOKEN`, update the name in the workflow. Delete any extra workflow Azure generates so only one deploys.
4. Push to `main`. Add a custom domain under the app's **Custom domains** blade when ready.

## COPE site TODOs

- GroupMe link: set `groupMeUrl` in `cope/js/main.js`.
- Camp map: add `cope/assets/camp-map.png`.
- Medic name and phone in `cope/info.html`.
