# OpenPace

OpenPace is a free route, workout, and activity app.

## Use the website

Open [OpenPace](https://waffels12.github.io/CES-app-project-/). Install it from the browser:

- **iPhone/iPad:** Safari > Share > Add to Home Screen.
- **Android:** Chrome > Install App, or menu > Install app.

Workout settings and route logs are saved in your browser.

## Log Strava activities without an API

You do not need a Strava API app, OAuth, or a server to log a route:

1. On the Strava website, open an activity and choose **More** (the `...` menu) > **Export GPX**. Strava's export instructions are [here](https://support.strava.com/en-us/articles/15401919-how-do-i-export-my-strava-data). For a GPS activity, you can also export TCX.
2. In OpenPace, choose the activity type and click **Import GPX/TCX**.
3. Select the downloaded file. OpenPace matches it to routes and saves matching logs in this browser. The activity file is processed locally and is not uploaded.

Choose the matching activity type before importing. Importing the same file again is detected and skipped. Strava's file export is available from its website, not the mobile app.

## Optional automatic Strava sync

Automatic one-tap sync requires creating a Strava API app, and [Strava's developer guide says a Strava subscription is required](https://developers.strava.com/docs/getting-started/#account). It also needs the Node server deployed with the app on the same origin. If you have a subscription and want automatic sync, deploy the [OpenPace Render Blueprint](https://render.com/deploy?repo=https://github.com/waffels12/CES-app-project-) and follow the setup prompts. Never share your Strava Client Secret or commit it to the repository.

## Privacy and map data

Route logs, imported-file fingerprints, and workout preferences stay in each browser. Manual activity files are processed locally. With optional automatic sync, Strava tokens stay on the Node server. Route suggestions send chosen points to Valhalla for street/path matching; submitted routes are posted as public GitHub Issues. Map tiles come from OpenStreetMap and Esri. OpenStreetMap-derived route data is under the ODbL and is attributed in the app.
