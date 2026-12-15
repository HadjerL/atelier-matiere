const prefix = "atelier-matiere-" + self.registration.scope + "|";
const cacheName = prefix + "2";
const files = [
  "./",
  "./index.html",
  "./style.css",
  "./studio.js",
  "./model.js",
  "./assets.js",
  "./manifest.webmanifest",
  "./icone-192.png",
  "./icone-512.png",
];
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(cacheName)
      .then((c) => c.addAll(files))
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (k) =>
                (k.startsWith(prefix) && k !== cacheName) ||
                k === prefix.slice(0, -1) + "-1",
            )
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  ),
);
// Seule la liste de ressources locales est conservée.
self.addEventListener("fetch", (e) => {
  if (
    e.request.method !== "GET" ||
    !files.some(
      (f) => new URL(f, self.registration.scope).href === e.request.url,
    )
  )
    return;
  e.respondWith(
    caches
      .open(cacheName)
      .then((cache) => cache.match(e.request))
      .then((hit) => hit || fetch(e.request)),
  );
});
