// Service worker: permite instalar la app y abrirla sin conexión.
const CACHE = 'aeroleba-tracker-v2';
const ASSETS = ['manifest.webmanifest', 'apple-touch-icon.png', 'favicon.png',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-192.png', 'icons/maskable-512.png'];

self.addEventListener('install', e => {
  self.skipWaiting();
  // Nunca falla: si algún archivo no se puede guardar, la app se instala igual.
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(ASSETS.map(a => c.add(a).catch(() => {})))));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('aeroleba-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') {
    // Página: primero la red; sin conexión, la última copia guardada.
    e.respondWith(fetch(req).then(r => {
      if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put('index.html', c)); }
      return r;
    }).catch(() => caches.match('index.html', { ignoreSearch: true })));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req)));
});
