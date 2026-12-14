// Service worker di "Radio in ritardo".
// Salva in cache solo i file dell'app, cosi' si apre anche senza rete.
// Gli stream audio delle radio NON vengono toccati: passano sempre direttamente dalla rete.

const CACHE = 'radio-ritardo-v1';
const FILES = [
  './',
  './index.html',
  './logo.png',
  './apple-touch-icon.png',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);

  // Ignora tutto cio' che non e' un GET dello stesso sito (stream radio inclusi)
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;

  // Prima la rete (cosi' gli aggiornamenti arrivano subito), cache se offline
  event.respondWith(
    fetch(req)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((cache) => cache.put(req, copy));
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html')))
  );
});
