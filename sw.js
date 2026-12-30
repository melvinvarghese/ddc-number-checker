// DDC Finder Service Worker — Offline Support Cache
const CACHE_NAME = "ddc-finder-v39";

const PRECACHE_ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./theme.js",
  "./app.js",
  "./subject-rules-extra.js",
  "./fdc.txt",
  "./docs/deweysummaries.md",
  "./ddc-validation.js",
  "./classification-engine.js",
  "./historical-search.js",
  "./catalogue/subject-search.js",
  "./catalogue/subject-ui.js",
  "./docs/ddc19-subject-index.json",
  "./catalogue-config.js",
  "./sample-batch.csv",
  "./manifest.json",
  "./og-image.png",
  "./favicon.svg",
  "./favicon.ico",
  "./favicon-32x32.png",
  "./favicon-16x16.png",
  "./favicon-96x96.png",
  "./pwa-icon-192.png",
  "./pwa-icon-512.png",
  "./apple-touch-icon.png"
];

// Install: precache the core shell
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(PRECACHE_ASSETS);
    }).then(() => self.skipWaiting())
  );
});

// Activate: clean up older caches
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys => {
      return Promise.all(
        keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch: Cache-first for local static assets, Network-first for external APIs
self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);

  // Skip non-GET requests
  if (event.request.method !== "GET") return;

  // For Open Library, Google Books, and remote catalogue APIs: network-first with graceful fallback
  if (url.origin !== self.location.origin) {
    event.respondWith(
      fetch(event.request).catch(() => {
        return caches.match(event.request);
      })
    );
    return;
  }

  // For local files: Stale-while-revalidate or Cache-first
  event.respondWith(
    caches.match(event.request).then(cachedResponse => {
      if (cachedResponse) {
        // Fetch in background to update cache
        fetch(event.request).then(networkResponse => {
          if (networkResponse && networkResponse.status === 200) {
            caches.open(CACHE_NAME).then(cache => cache.put(event.request, networkResponse));
          }
        }).catch(() => {});
        return cachedResponse;
      }

      return fetch(event.request).then(response => {
        if (!response || response.status !== 200 || response.type !== "basic") {
          return response;
        }
        const responseToCache = response.clone();
        caches.open(CACHE_NAME).then(cache => {
          cache.put(event.request, responseToCache);
        });
        return response;
      });
    })
  );
});
