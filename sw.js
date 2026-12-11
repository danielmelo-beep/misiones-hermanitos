// Service worker: permite abrir la app aunque no haya internet y se actualiza al conectarse.
const CACHE = 'misiones-v27';
const FOTOS = 'misiones-fotos-v1';   // fotos y audios de Supabase: se descargan una sola vez
const FOTOS_MAX = 200;
const ASSETS = [
  './', './index.html', './diag.js', './estudio.js', './laboratorio.js', './profe.js', './english.js', './arte.js', './noche.js', './alarma.js', './mundo.js', './mascota.js', './juegos.js', './album.js', './clases.js', './cumple.js', './capsula.js', './mates.js', './acceso.js', './uso.js', './aventuras.js', './reto.js', './reto-banco.js', './manifest.webmanifest',
  './icon.svg', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== FOTOS).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  // Fotos/audios públicos de Supabase Storage: cada archivo tiene nombre único y no cambia,
  // así que se guardan en el celular y no se vuelven a descargar (ahorra el "egress" de Supabase).
  if (e.request.method === 'GET' && /\.supabase\.co$/.test(url.hostname) && url.pathname.startsWith('/storage/v1/object/public/') && !e.request.headers.has('range')) {
    e.respondWith(caches.open(FOTOS).then((c) => c.match(e.request).then((hit) => hit || fetch(e.request).then((res) => {
      if (res.ok || res.type === 'opaque') {
        c.put(e.request, res.clone()).then(() => c.keys()).then((ks) => { if (ks.length > FOTOS_MAX) return Promise.all(ks.slice(0, ks.length - FOTOS_MAX).map((k) => c.delete(k))); }).catch(() => {});
      }
      return res;
    }))));
    return;
  }
  // El resto: solo guardamos archivos de esta app; Supabase (datos) y CDNs van directo a internet.
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});

// ===== Notificaciones (Web Push) =====
self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { title: 'Misiones', body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Misiones', {
    body: d.body || '',
    icon: 'icon-192.png',
    badge: 'icon-192.png',
    tag: d.tag || 'misiones',
    renotify: true,
    silent: false,
    requireInteraction: !!d.urgente,                       // las urgentes no desaparecen hasta que las toquen
    vibrate: d.urgente ? [700, 250, 700, 250, 700, 250, 1000] : [300, 150, 300],
    timestamp: Date.now(),
    data: { url: d.url || './' },
  }));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const destino = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((lista) => {
      for (const c of lista) { if ('focus' in c) return c.focus(); }
      return self.clients.openWindow(destino);
    })
  );
});
