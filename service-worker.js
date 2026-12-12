// PADARA KET candidate: versioned, cache-first application shell.
// Bump CACHE whenever the shell or its assets change.
const CACHE = 'padara-ket-app-clean-20261212-v2';
const INDEX = './index.html';
const SHELL = [INDEX, './manifest.json', './icon-192.png', './icon-512.png',
  './pk-clean-logo.png', './pk-clean-dashboard.png'];
const scoped = p => new URL(p, self.registration.scope).href;
const shellUrls = new Set(SHELL.map(scoped));
const root = new URL(self.registration.scope).pathname;
const indexPath = new URL(INDEX, self.registration.scope).pathname;

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache =>
    cache.addAll(SHELL.map(p => new Request(scoped(p), {cache: 'reload'})))));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(k => k.startsWith('padara-ket-app-') && k !== CACHE)
    .map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

async function serveShell(url) {
  const cache = await caches.open(CACHE);
  const saved = await cache.match(url);
  if (saved) return saved;
  // An evicted or missing shell asset can be recovered from the network.
  return fetch(url);
}

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (request.mode === 'navigate' && (url.pathname === root || url.pathname === indexPath)) {
    event.respondWith(serveShell(scoped(INDEX)));
    return;
  }
  if (shellUrls.has(url.href)) event.respondWith(serveShell(url.href));
  // Other pages, Supabase requests and non-shell assets are never intercepted.
});
