// Service worker de KofuReader web: permite abrir la app y leer lo descargado sin conexión.
//
// - App (index, main.dart.js, CanvasKit, assets…): primero la red (para recibir versiones nuevas)
//   con un tiempo límite corto; si no hay conexión, la copia guardada.
// - Fuentes de Google: se guardan la primera vez y luego se sirven de la copia.
// - Páginas y portadas descargadas (/komga?u=…): si están en la caché de descargas se sirven
//   de ahí, sin red. La app las guarda con kofu_cache.js.
// - Sincronización, novelas, tele…: siempre a la red (no se guardan).

const SHELL = 'kofu-shell-v2';
const DOWNLOADS = 'kofu-dl';
const NETWORK_TIMEOUT_MS = 4000;

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) {
        if (name.startsWith('kofu-shell-') && name !== SHELL) await caches.delete(name);
      }
      await self.clients.claim();
    })(),
  );
});

const API_PREFIXES = ['/sync', '/health', '/novels', '/comics', '/tv', '/remote'];

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (url.hostname === 'fonts.gstatic.com' || url.hostname === 'fonts.googleapis.com') {
    event.respondWith(cacheFirst(req, SHELL));
    return;
  }
  if (url.origin !== self.location.origin) return;
  if (url.pathname === '/komga') {
    event.respondWith(downloadedOrNetwork(req));
    return;
  }
  if (API_PREFIXES.some((p) => url.pathname === p || url.pathname.startsWith(p + '/'))) return;
  event.respondWith(networkFirst(req));
});

async function downloadedOrNetwork(req) {
  const cache = await caches.open(DOWNLOADS);
  const hit = await cache.match(req.url);
  return hit || fetch(req);
}

async function cacheFirst(req, cacheName) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok || res.type === 'opaque') cache.put(req, res.clone());
  return res;
}

async function networkFirst(req) {
  const cache = await caches.open(SHELL);
  // Las rutas de la app (sin fichero) son todas la misma página, y los parámetros
  // antiversiones (version.json?cachebuster=…) no cuentan: si no, sin conexión no habría copia.
  const url = new URL(req.url);
  const key = req.mode === 'navigate' ? new URL('/', self.location.origin).href : url.origin + url.pathname;
  const network = fetch(req).then(async (res) => {
    if (res.ok) await cache.put(key, res.clone());
    return res;
  });
  try {
    // El tiempo límite cuenta hasta las cabeceras, no la descarga entera.
    return await withTimeout(network, NETWORK_TIMEOUT_MS);
  } catch (e) {
    const hit = await cache.match(key);
    if (hit) return hit;
    // Sin copia guardada: esperar a la red el tiempo que haga falta.
    return network;
  }
}

function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('timeout')), ms);
    promise.then(
      (v) => { clearTimeout(t); resolve(v); },
      (e) => { clearTimeout(t); reject(e); },
    );
  });
}
