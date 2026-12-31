const CACHE_NAME = "epic-ai-studio-shell-v1";
const PRECACHE_URLS = [
  "/",
  "/studio",
  "/guide",
  "/install",
  "/projects",
  "/manifest.json",
  "/icons/epic-icon-192.png",
  "/icons/epic-icon.png",
  "/icons/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Always hit network first for API routes so live status, AI & contact stay accurate
  if (url.pathname.startsWith("/api/")) {
    return;
  }

  // Network-first with offline cache fallback for pages and static assets
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.status === 200 && response.type === "basic") {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(request, copy).catch(() => {});
          });
        }
        return response;
      })
      .catch(() => caches.match(request).then((cached) => cached || caches.match("/studio")))
  );
});
