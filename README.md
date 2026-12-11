# OpenPace

OpenPace is a free route, workout, and activity app.

## Use the website

Open [OpenPace](https://waffels12.github.io/CES-app-project-/). Install it from the browser:

- - **iPhone/iPad:** Safari > Share > Add to Home Screen.
- **Android:** Chrome > Install App, or menu > Install app.

Workout settings and route logs are saved in your browser.

## Turn on Strava sync

GitHub Pages is static, so Strava sync needs the Node server. The quickest host setup is the [OpenPace Render deploy](https://render.com/deploy?repo=https://github.com/waffels12/CES-app-project-).

1. Create a Strava API app at [strava.com/settings/api](https://www.strava.com/settings/api). Set its callback domain to `localhost` for now; keep the Client ID and Secret private.
2. Deploy the Render Blueprint above. Enter the Client ID and Secret when prompted.
3. After Render gives you an `onrender.com` address, change the Strava app's callback domain to that hostname only (no `https://` or path).
4. Open the Render address and select **Connect Strava**.

Use the Render address for Strava; the GitHub Pages address will continue to show sync as unavailable. OpenPace requests read-only activity access. The server keeps Strava tokens in memory, so reconnect if it restarts. Render's free service can sleep when idle.

## Privacy and map data

Route logs and workout preferences stay in each browser. Strava tokens stay on the Node server. Route suggestions send chosen points to Valhalla for street/path matching; submitted routes are posted as public GitHub Issues. Map tiles come from OpenStreetMap and Esri. OpenStreetMap-derived route data is under the ODbL and is attributed in the app.
