{{flutter_js}}
{{flutter_build_config}}

// Guarda la app en el iPad para abrirla sin conexión (solo con HTTPS; ver kofu_sw.js).
if ('serviceWorker' in navigator && window.isSecureContext) {
  navigator.serviceWorker.register('kofu_sw.js').catch(function (e) {
    console.warn('Service worker no registrado', e);
  });
}

// Cuando la app ya ha arrancado, pide al service worker que guarde todo lo que se ha cargado
// (fuentes, shaders, la variante de CanvasKit que use este navegador…) para abrir sin conexión.
function precacheLoaded() {
  if (!('serviceWorker' in navigator) || !window.isSecureContext) return;
  setTimeout(function () {
    navigator.serviceWorker.ready
      .then(function (reg) {
        const urls = performance
          .getEntriesByType('resource')
          .map(function (e) { return e.name; })
          .concat([location.origin + '/']);
        if (reg.active) reg.active.postMessage({ type: 'precache', urls: urls });
      })
      .catch(function () {});
  }, 5000);
}

// Arranque de KofuReader web: quita la pantalla de carga cuando la app ya se ve.
(function () {
  const splash = document.getElementById('splash');
  const msg = document.getElementById('splash-msg');
  const slow = setTimeout(() => {
    if (msg) msg.textContent = 'Cargando… (la primera vez tarda un poco más)';
  }, 6000);

  _flutter.loader.load({
    onEntrypointLoaded: async function (engineInitializer) {
      const appRunner = await engineInitializer.initializeEngine();
      await appRunner.runApp();
      clearTimeout(slow);
      precacheLoaded();
      if (splash) {
        splash.classList.add('hide');
        setTimeout(() => splash.remove(), 400);
      }
    },
  }).catch(function (e) {
    clearTimeout(slow);
    if (msg) msg.textContent = 'No se pudo abrir KofuReader. Comprueba que Tailscale está conectado y vuelve a abrir la app.';
    console.error(e);
  });
})();
