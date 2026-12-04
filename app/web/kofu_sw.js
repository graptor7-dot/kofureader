// Service worker de KofuReader web: permite abrir la app y leer lo descargado sin conexión.
//
// - App (index, main.dart.js, CanvasKit, assets…): primero la red (para recibir versiones nuevas)
//   con un tiempo límite corto; si no hay conexión, la copia guardada.
// - Fuentes de Google: se guardan la primera vez y luego se sirven de la copia.
// - Páginas y portadas descargadas (/komga?u=…): si están en la caché de descargas se sirven
//   de ahí, sin red. La app las guarda con kofu_cache.js.
// - Sincronización, novelas, tele…: siempre a la red (no se guardan).

const SHELL = 'kofu-shell-v3';
const DOWNLOADS = 'kofu-dl';
const NETWORK_TIMEOUT_MS = 4000;

// Lo imprescindible para arrancar sin conexión. Se guarda al instalarse el service worker,
// sin esperar a que la app se vuelva a abrir (en el iPad, «reabrir» a menudo solo recupera la
// página de memoria y no pasa por aquí). El resto (fuentes, shaders…) lo manda la propia app
// con un mensaje 'precache' cuando ya ha arrancado.
const CORE = [
  './',
  'flutter_bootstrap.js',
  'main.dart.js',
  'kofu_cache.js',
  'manifest.json',
  'version.json',
  'favicon.png',
  'icons/apple-touch-icon.png',
  'canvaskit/canvaskit.js',
  'canvaskit/canvaskit.wasm',
  'assets/AssetManifest.bin.json',
  'assets/AssetManifest.bin',
  'assets/FontManifest.json',
  'assets/fonts/MaterialIcons-Regular.otf',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      await precache(CORE.map((p) => new URL(p, self.registration.scope).href));
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('message', (event) => {
  const data = event.data || {};
  if (data.type === 'precache' && Array.isArray(data.urls)) event.waitUntil(precache(data.urls));
});

/** Guarda [urls] en la copia de la app; un fallo suelto no impide el resto. */
async function precache(urls) {
  const cache = await caches.open(SHELL);
  await Promise.all(
    urls.map(async (u) => {
      try {
        const url = new URL(u, self.location.origin);
        const font = url.hostname === 'fonts.gstatic.com' || url.hostname === 'fonts.googleapis.com';
        if (!font && url.origin !== self.location.origin) return;
        if (!font && (url.pathname === '/komga' || isApi(url.pathname))) return;
        const key = font ? url.href : shellKey(url, false);
        if (await cache.match(key)) return;
        const res = await fetch(url.href, { cache: 'reload', mode: font ? 'cors' : 'same-origin' });
        if (res.ok) await cache.put(key, res);
      } catch (e) {
        // sin conexión o fichero que no existe: se intentará otra vez la próxima vez
      }
    }),
  );
}

/** Clave en la copia: sin parámetros, y todas las rutas de la app son la misma página. */
function shellKey(url, navigate) {
  if (navigate || url.pathname === '/' || url.pathname === '/index.html') return self.location.origin + '/';
  return url.origin + url.pathname;
}

function isApi(path) {
  return API_PREFIXES.some((p) => path === p || path.startsWith(p + '/'));
}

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
  if (isApi(url.pathname)) return;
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
  const key = shellKey(new URL(req.url), req.mode === 'navigate');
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
