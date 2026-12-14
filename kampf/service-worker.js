// Kein Hochzählen und keine Dateiliste mehr nötig: Es gilt immer „erst Netz“, und jede geladene Datei
// (auch neue Module in Unterordnern) landet automatisch im Offline-Speicher. Vorab gespeichert werden nur die Einstiegsdateien.
const CACHE = 'kampf';
const FILES = ['./', 'index.html', 'style.css', 'main.js', 'lang.js', 'audio/musik.mp3', 'lib/peerjs.min.js', 'manifest.json', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('kampf') && k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
// Erst Netz (damit Updates ankommen), offline aus dem Cache
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
