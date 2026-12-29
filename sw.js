/* Carga: cache para funcionar offline quando instalado (GitHub Pages). */
const V = "efit-v4";
const CORE = ["./", "index.html", "body3d.js", "looks.css", "app.js", "i18n.js", "config.js", "cloud.js", "ai.js", "programs.js", "programs2.js", "programs3.js", "lib.json", "foods.json", "manifest.webmanifest", "icons/icon-192.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if(e.request.method !== "GET" || u.origin !== location.origin) return;
  const code = /\.(html|js|json|webmanifest)$/.test(u.pathname) || u.pathname.endsWith("/");
  if(code){ e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request))); return; }
  e.respondWith(caches.match(e.request).then(m => m || fetch(e.request).then(r => { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); return r; })));
});
