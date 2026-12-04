{{flutter_js}}
{{flutter_build_config}}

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
