/* VantaSet PWA service worker.
   App shell is cache-first; exercise metadata/images are cached when requested.
   The full RepDB set is downloaded on first successful online library load. */
const SHELL_CACHE = 'vantaset-shell-v2-2';
const DATA_CACHE = 'vantaset-data-v2-2';
const SHELL = [
  './', './index.html', './styles.css', './app.js',
  './manifest.webmanifest', './assets/icon.svg', './assets/apple-touch-icon.png'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(SHELL_CACHE).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(key => key.startsWith('vantaset-') && ![SHELL_CACHE, DATA_CACHE].includes(key)).map(key => caches.delete(key))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (url.origin === self.location.origin) {
    event.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok) caches.open(SHELL_CACHE).then(cache => cache.put(req, res.clone())).catch(() => {});
      return res;
    }).catch(() => caches.match('./index.html'))));
    return;
  }

  const repDbHost = url.hostname === 'exercise-dataset.com' || url.hostname === 'www.exercise-dataset.com';
  const githubHost = url.hostname === 'raw.githubusercontent.com' && url.pathname.startsWith('/RepDB/exercise-dataset/');
  if (!repDbHost && !githubHost) return;

  // Cache-first means previously opened exercise images remain available offline.
  event.respondWith(caches.open(DATA_CACHE).then(async cache => {
    const cached = await cache.match(req);
    if (cached) return cached;
    try {
      const response = await fetch(req);
      if (response && (response.ok || response.type === 'opaque')) {
        cache.put(req, response.clone()).catch(() => {});
      }
      return response;
    } catch {
      return new Response('', { status: 504, statusText: 'Offline and not cached' });
    }
  }));
});
