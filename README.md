# OpenPace

OpenPace is a route-discovery and training app. Deploy the repository to GitHub Pages over HTTPS to use it as an installable PWA. The Install App button opens the browser's native install prompt where supported and shows home-screen instructions on iOS Safari. On GitHub Pages, route submissions automatically open a pre-filled issue for this repository; local previews copy the route JSON instead. Set `GITHUB_REPO` near the top of `app.js` when using a custom domain or preview.

For local development and Strava sync, run the app from this directory with Node.js 20 or newer. To enable Strava, make a local environment file and add your Strava app credentials:

```sh
cp .env.example .env
# Add STRAVA_CLIENT_ID and STRAVA_CLIENT_SECRET to .env
node --env-file=.env server.js
```

In your Strava API settings, set the Authorization Callback Domain to `localhost`. The default callback is `http://localhost:8081/api/strava/callback`; update `APP_ORIGIN` and `STRAVA_REDIRECT_URI` in `.env` for another host. Keep `.env` private and never commit the client secret. OpenPace requests read-only `activity:read_all` access. The server keeps OAuth tokens in memory, so reconnect after restarting it. GitHub Pages is static and cannot host the OAuth callback; Strava sync is only available when the Node API is hosted with the app on the same origin (or routed through a same-origin backend proxy).

Leaflet is bundled locally so the map does not depend on a third-party JavaScript CDN or a map API key. The basemap uses OpenStreetMap tiles, with Esri topographic tiles as a fallback. The app includes 342 bundled routes: 164 running, 81 road-cycling, and 97 MTB. The original 142 routes use precomputed OpenStreetMap routing geometry; 200 additional routes use continuous, named OpenStreetMap trail and cycling relations indexed by Waymarked Trails. Their route geometry and sampled elevation profiles are bundled in `route-geometry.json` and `waymarked-routes.js`, so viewing routes requires no routing API request. At low zoom, routes cluster into count markers; zoom in to see individual paths. The orange ride-frequency heatmap uses only route logs saved on this device; it does not represent community-wide activity. To suggest a route, choose start and end points on the map; the app asks Valhalla to match them to the mapped street or trail network before saving or drawing the route.

When Strava is connected, OpenPace checks recent activities on page load, when the tab regains focus, and every 15 minutes while open. A route is logged once per Strava activity when at least 80% of its mapped path is within 60 meters of that activity's GPS track. Matching and deduplication data stay in this browser; Strava tokens stay on the Node server.

OpenStreetMap, Esri, Valhalla, Waymarked Trails, and Leaflet attribution/license information is included with the app. OpenStreetMap-derived route data is distributed under the ODbL; individual imported routes link to their source relation.

The PWA manifest and auto-updating service worker use relative paths for GitHub Pages project subdirectories. Same-origin app files are fetched network-first and cached for offline use; third-party map tiles and Strava responses marked `no-store` are not cached. The app icon is `icon-512.png`; the site header uses `assets/openpace-logo.png`.
