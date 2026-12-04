// Puente entre la app (Dart) y el almacenamiento del navegador para las descargas.
// Las páginas se guardan en la caché "kofu-dl" con su misma URL; el service worker
// (kofu_sw.js) las sirve de ahí cuando la app las pide, con o sin conexión.
window.kofuCache = {
  /** True si se puede descargar (hace falta HTTPS: la caché no existe en http). */
  available: function () {
    return window.isSecureContext && 'caches' in window && 'serviceWorker' in navigator;
  },

  /** Descarga [url] y la guarda. Devuelve el tamaño en bytes. */
  put: async function (url, headersJson) {
    const res = await fetch(url, { headers: JSON.parse(headersJson || '{}'), cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const blob = await res.blob();
    const cache = await caches.open('kofu-dl');
    await cache.put(
      url,
      new Response(blob, {
        headers: { 'Content-Type': res.headers.get('content-type') || 'application/octet-stream' },
      }),
    );
    return blob.size;
  },

  /** Borra las URLs indicadas (JSON con una lista). */
  remove: async function (urlsJson) {
    const cache = await caches.open('kofu-dl');
    for (const url of JSON.parse(urlsJson)) await cache.delete(url);
  },

  /** Borra todas las descargas. */
  clear: async function () {
    await caches.delete('kofu-dl');
  },

  /** {"usage": bytes usados por la app, "quota": bytes disponibles para ella}. */
  estimate: async function () {
    if (!navigator.storage || !navigator.storage.estimate) return '{}';
    const e = await navigator.storage.estimate();
    return JSON.stringify({ usage: e.usage || 0, quota: e.quota || 0 });
  },

  /** Pide que el navegador no borre los datos de la app para hacer sitio. */
  persist: async function () {
    try {
      return !!(navigator.storage && navigator.storage.persist && (await navigator.storage.persist()));
    } catch (e) {
      return false;
    }
  },
};
