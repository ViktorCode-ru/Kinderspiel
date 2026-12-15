// Erst Netz (damit Updates ankommen), offline aus dem Cache. Jede geladene Datei landet automatisch im
// Offline-Speicher – bei neuen Dateien muss hier nichts geändert werden.
const CACHE = 'roemer', FILES = ['./', 'index.html', 'style.css', 'main.js', 'lang.js', 'lib/three.min.js', 'schrift/fredoka-600.woff2', 'manifest.json', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
