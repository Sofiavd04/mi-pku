// Guarda la app para abrirla sin conexión. Cambia el nombre de la caché en cada versión.
const C = 'mi-pku-4';
const F = ['./', 'index.html', 'app.css', 'calc.js', 'data.js', 'importar.js', 'pdf/pdf.min.mjs', 'pdf/pdf.worker.min.mjs', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'fonts/baloo-2-latin-wght-normal.woff2', 'fonts/nunito-sans-latin-wght-normal.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(F.map(x => new Request(x, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('mi-pku-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
