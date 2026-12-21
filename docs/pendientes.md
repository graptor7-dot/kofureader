# Pendientes

## Prioridad alta (antes de febrero de 2027)
- **Viaje a Japón (feb 2027, ~3 semanas, sin PC):** la firma gratuita del iPad caduca cada 7 días. **Solución en
  marcha: versión web/PWA** (`docs/web-ipad.md`), hecha y probada en el navegador del PC (arranque, sync, novelas,
  proxy). Falta:
  - push + imagen nueva + `docker compose pull && up -d` en el NAS;
  - iPad real: abre sin barras desde el icono (probado ✔), sync y novelas ✔. Falta lectura de manga/manhwa con
    API keys reales (generar una nueva en Komga), rendimiento y memoria con páginas grandes;
  - comprobar desde fuera de casa (datos móviles + Tailscale) y desde una VM en Tokio (Oracle Cloud gratis; la cuenta
    la crea el usuario) probando también el resto de servicios autoalojados.
  - Datos en Japón: el iPad parece Wi‑Fi (Tailscale lo llama `ipad161` ≈ iPad16,1) → sin eSIM; opciones: compartir
    datos del móvil (SIM japonesa ya comprada) o pocket wifi.
  Descargas web y arranque sin conexión: hechos (dic 2026); falta probar en el iPad en modo avión.
  Mejoras posibles: descargas de novelas en web, modo mando en web (token por query en el WebSocket).

## Tareas a medias / por verificar
- **Modo tele:** sin probar en una tele real. El Fire TV Stick usa Vega OS, sin APK.
- **Modo mando:** la sensibilidad del trackpad (`remote_screen.dart`, ganancia 1.6) pendiente de ajuste fino si el
  usuario lo pide.
- **Revisado y siguiente / pastillas de idioma y TM:** probado en la biblioteca pública; la privada está oculta en
  la app durante las pruebas, así que su comportamiento real lo ha visto el usuario (ya revisó todos los autores).
- Tras actualizar la imagen de KofuSync hay que hacer `docker compose pull && up -d` (v6 para tags).
- Nombre de carpeta sugerido en la biblioteca pública sale del nombre de fichero («Unknown_Chapter»): aceptado.

## Ideas / opciones comentadas
- Versión web/PWA de KofuReader (también ayudaría en el iPad).
- Dispositivo Android/Google TV para un modo tele real.
- Notificaciones de capítulos nuevos: el usuario NO las quiere.
- **Modo «novedades» para la biblioteca privada de manga** (pedido 2026-12-21, **sin empezar**: el usuario avisará
  cuando pueda trabajar, el PC está ocupado). Hoy su forma de usarla es: ordenar por añadidas/actualizadas
  recientemente + filtro «en curso» y «sin leer». Quiere algo más parecido a una web: arriba las novedades,
  **por capítulo** (no por serie/autor), con alguna cosa vieja intercalada al azar (aunque esté vista o empezada).
  Solo en esa biblioteca. Por decidir: dónde vive (pestaña/pantalla de la biblioteca o sección del inicio),
  cuántos capítulos y cada cuánto se renueva el azar.
- **Cómic americano** (mencionado 2026-12-21, **no empezar**): el usuario va a crear otra biblioteca en Komga para
  él; primero comprobará qué tal queda tratado como manga. Esperar a que lo diga antes de tocar nada.

## Cosas que el usuario NO quiere
Zonas táctiles, filtro nocturno automático, zoom de TV, TTS, novelas en la tele, metadatos más ricos, memoria
aleatoria, widget Android, exportar/importar.

## Restricciones permanentes
Commit/push/publicar solo con OK explícito; no commitear `android-firma/` ni `kofusync/.env`; no renombrar
ficheros de la biblioteca; no reactivar la importación de ComicInfo en Komga; no cambiar `ProductName` de Windows;
carpeta antigua `com.kofu\kofu_reader` es un resto (una descarga de prueba), se puede borrar.
