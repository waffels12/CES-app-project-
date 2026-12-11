const CACHE_NAME = "openpace-pwa-cache";
const CORE_FILES = [
  "./",
  "./index.html",
  "./manifest.json",
  "./styles.css?v=16",
  "./app.js?v=16",
  "./waymarked-routes.js?v=16",
  "./route-geometry.json?v=15",
  "./vendor/leaflet/leaflet.css?v=9",
  "./vendor/leaflet/leaflet.js?v=9",
  "./assets/openpace-logo.png"
];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await Promise.allSettled(CORE_FILES.map(file => cache.add(file)));
    await cache.add("./icon-512.png").catch(() => {});
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const cacheNames = await caches.keys();
    await Promise.all(cacheNames
      .filter(cacheName => cacheName.startsWith("openpace-pwa-cache") && cacheName !== CACHE_NAME)
      .map(cacheName => caches.delete(cacheName)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const requestUrl = new URL(request.url);
  if (request.method !== "GET" || requestUrl.origin !== self.location.origin) return;
  const isStravaApiRequest = requestUrl.pathname.startsWith("/api/strava/");

  event.respondWith((async () => {
    try {
      const response = await fetch(request, { cache: "no-cache" });
      if (response.ok && !isStravaApiRequest) {
        try {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(request, response.clone());
        } catch (error) {
          console.info("Could not refresh the offline cache:", error.message);
        }
      }
      return response;
    } catch {
      if (isStravaApiRequest) {
        return new Response("Strava is unavailable offline.", {
          status: 503,
          headers: { "Content-Type": "text/plain; charset=utf-8" }
        });
      }
      const cachedResponse = await caches.match(request);
      return cachedResponse || new Response("OpenPace is unavailable offline.", {
        status: 503,
        headers: { "Content-Type": "text/plain; charset=utf-8" }
      });
    }
  })());
});
