const CACHE = 'padara-ket-clean-20261219-v1';
const SHELL = [
  "./",
  "index.html",
  "manifest.json",
  "icon-192.png?v=13",
  "icon-512.png?v=13",
  "admin-access.html",
  "assets/padara-banner.webp",
  "assets/padara-card.webp",
  "assets/padara-dashboard.webp",
  "assets/padara-logo.webp",
  "assets/padara-social-preview.jpg",
  "modules/01-app.js",
  "modules/02-app.js",
  "modules/03-app.js",
  "modules/04-app.js",
  "modules/05-pk-next-riders.js",
  "modules/06-pk-step17-script.js",
  "modules/09-app.js",
  "modules/10-pk17g-route-script.js",
  "modules/11-pk17h-script.js",
  "modules/12-app.js",
  "modules/13-pk17m-chat-nav-script.js",
  "modules/14-app.js",
  "modules/15-pk17o-nav-functional.js",
  "modules/17-app.js",
  "modules/18-pk18a-smooth-script.js",
  "modules/19-pk19js.js",
  "modules/20-pk19-admin-navigation-correction.js",
  "modules/21-pk20bjs.js",
  "modules/22-pk21cjs.js",
  "modules/23-pk22js.js",
  "modules/24-pk23bjs.js",
  "modules/25-step23c.js",
  "modules/26-s23h.js",
  "modules/27-app.js",
  "modules/28-pksharedlocationv11.js",
  "modules/29-pkbookriderv11dynamic.js",
  "modules/30-pkdynamicaddresslabelsv12.js",
  "modules/31-pkv19singlesubmit.js",
  "modules/dashboard-start.js",
  "modules/pwa-register.js"
];
const shellURLs = new Set(SHELL.map(path => new URL(path, self.registration.scope).href));

// Install an entire version before replacing the previous worker.
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(async cache => {
    await cache.addAll(SHELL.map(path => new Request(new URL(path, self.registration.scope), {cache: 'reload'})));
    await self.skipWaiting();
  }));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key =>
      (key.startsWith('padara-ket-clean-') || key.startsWith('padara-ket-app-')) && key !== CACHE
    ).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

// Only the versioned app shell is cached; RPCs and auth callbacks bypass this worker.
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !shellURLs.has(request.url)) return;
  event.respondWith(caches.open(CACHE).then(async cache =>
    (await cache.match(request)) || fetch(request)
  ));
});
