# KofuReader web para el iPad (sin reinstalar cada semana)

## Por qué
La app nativa del iPad se instala con iloader y la firma gratuita **caduca cada 7 días**. Así no se puede usar
durante el viaje a Japón (febrero de 2027, unas 3 semanas sin PC). La versión web no caduca: es la misma app
Flutter compilada para navegador. Se añade a la pantalla de inicio y se abre como una app normal, a pantalla
completa y sin las barras de Safari.

## Cómo funciona
```
iPad (icono en la pantalla de inicio)
   │  Tailscale
   ▼
KofuSync (NAS, puerto 49200) ── sirve la app web ( / )
   │                         ── sincronización (/sync), novelas, tags…
   └── proxy /komga?u=…  ──► Komga público y privado
```
- **Un único origen.** La app web la sirve el propio KofuSync. Así la URL de sincronización es siempre la de la
  página y solo hay que poner el token.
- **Proxy de Komga.** El navegador no puede hablar con Komga directamente: lo impiden CORS y el contenido mixto
  (http dentro de https). Por eso todas las peticiones a Komga pasan por `GET/POST/PATCH/DELETE /komga?u=<url>`.
  - Solo se permiten URLs de los Komga dados de alta en la sincronización, así que no es un proxy abierto.
  - Las cabeceras `X-API-Key` y `Authorization` se reenvían tal cual.
  - Nunca se reenvían `WWW-Authenticate` ni las cookies, para que Safari no muestre su ventana de usuario y
    contraseña.
- **Caché.** La app se sirve con `Cache-Control: no-cache` y ETag: al abrirla, el iPad siempre recibe la última
  versión. Las imágenes del proxy se cachean 1 día.
- **Imagen Docker.** El workflow `kofusync.yml` compila Flutter web y lo copia a `kofusync/web`, que va dentro de
  la imagen en `/web`. Se lanza en cada push a `main` que toque `app/` o `kofusync/`, y en cada tag `v*`.
  - En el repositorio, `kofusync/web` solo tiene `.gitkeep`.

## Sin conexión y descargas (solo con HTTPS)
- `web/kofu_sw.js` (service worker, se registra en `flutter_bootstrap.js` si `isSecureContext`):
  - App: red primero (4 s hasta cabeceras) y si no, la copia `kofu-shell-vN`. La clave ignora la query
    (`version.json?cachebuster=…`; si no, sin conexión `PackageInfo` fallaba y la app se quedaba en blanco).
    Sin copia previa espera a la red. Al cambiar la estrategia, subir `SHELL` a `-v(N+1)`.
  - Al instalarse guarda ya lo imprescindible (`CORE`: index, main.dart.js, CanvasKit, manifiestos…), y cuando la
    app ha arrancado `flutter_bootstrap.js` le manda (mensaje `precache`) todo lo que se cargó (fuentes, la
    variante de CanvasKit del navegador…). Así basta **una** visita con conexión: en el iPad «reabrir» suele
    recuperar la página de memoria sin pasar por el service worker, y la v2 no llegaba a guardar nada.
  - Fuentes de Google: caché la primera vez.
  - `/komga?u=…`: si está en la caché `kofu-dl` se sirve de ahí; si no, red.
- `web/kofu_cache.js` (`window.kofuCache`): put/remove/clear/estimate/persist sobre `kofu-dl`;
  Dart lo usa vía `lib/platform/web_cache*.dart` (`dart:js_interop`, import condicional).
- `DownloadManager` en web: páginas y portada a `kofu-dl` con su URL del proxy; índice (`DownloadedBook` con
  `pageFiles` = URLs y `coverUrl`) en el almacenamiento del navegador (`downloads_web`). `pageImage()` /
  `coverImage()` devuelven `NetworkImage` (lo sirve el service worker) o `FileImage` en nativo.
- Por http (sin contexto seguro) no hay caché ni service worker: `DownloadManager.supported` es false y se ocultan.
- Pantalla Descargas: sección «Descargando» con progreso y cancelar; en web, «Libre para descargas en este iPad»
  (`navigator.storage.estimate`). Inicio: el atajo dice «Bajando N» mientras descarga. Serie ⬇: «Descargar todos» y
  «Descargar sin leer y empezados».
- Espacio real (NAS, dic 2026): manga privado mediana 14 MB/capítulo (media 25, p90 53); manhwa mediana 8 MB
  (media 10, p90 20). Safari deja a las apps de pantalla de inicio una parte grande del disco libre.
- Si se borra el icono de la pantalla de inicio, se borran también las descargas.
- Probado (PC, Edge sin cabeza + Komga falso): descargar 3 capítulos, apagar servidores, recargar → la app abre,
  Descargas muestra portadas y el lector abre las páginas. Falta probarlo en el iPad en modo avión.
- El navegador integrado de Claude no admite service workers: probar con Edge/Chrome (`--headless` + CDP).

## Archivos clave
- `app/lib/platform/plat.dart`
  - `isWeb`, `isWindows`, `isIOS`… sin tocar `dart:io` en la web.
  - `viaProxy()`: envuelve las URLs de Komga para que pasen por el proxy.
  - `SecretStore`: en la web guarda en el navegador; en nativo usa flutter_secure_storage.
- `app/lib/komga/komga_client.dart`: `_uri()` pasa por `viaProxy`.
- `app/lib/data/user_data.dart`: en la web los datos se guardan en el navegador (clave `kofu_data`).
- `app/lib/data/sync_service.dart`: en la web la URL es `Uri.base.origin`.
- `app/lib/data/downloads.dart`: `DownloadManager.supported` (false en la web). El progreso pendiente se guarda
  en el navegador.
- `app/web/`
  - `index.html`: metas de app de iOS, sin zoom ni rebote, pantalla de carga con el logo.
  - `flutter_bootstrap.js`: quita la pantalla de carga y muestra un aviso si no conecta.
  - `manifest.json`: nombre, colores, iconos y `display: standalone`.
  - `icons/apple-touch-icon.png`: icono del iPad (180 px, sin transparencia).
- `kofusync/bin/webapp.dart`: sirve los ficheros estáticos y hace de proxy de Komga.
- `.github/workflows/kofusync.yml` y `kofusync/Dockerfile`.

## Diferencias con la app nativa
| Función | Web |
|---|---|
| Leer manga, manhwa y novelas, listas, favoritos, sync, Top 10, tags, historial, estadísticas | Igual |
| Descargas para leer sin conexión (manga/manhwa) | **Sí, con HTTPS** (caché del navegador; ver abajo) |
| Descargas de novelas | No (botón oculto en la web) |
| Modo mando y enviar a la tele | **No**: los WebSocket del navegador no pueden mandar la cabecera de auth |
| Actualizador | No hace falta: al abrir la app se carga la última versión |
| Abrir sin Tailscale ni conexión | **Sí, con HTTPS** (service worker): Descargas y lector funcionan; lo demás da «sin conexión» |
| Memoria de imágenes | Caché de 160 MB, en vez de 400, para no saturar Safari |

## Puesta en marcha (lo que tiene que hacer el usuario)
1. **Subir el código y esperar la imagen.** Tras el push, el workflow «KofuSync (imagen Docker)» tarda unos 10 min.
2. **Actualizar el NAS.** En `N:\Docker\kofusync`, con SSH o Portainer, ejecutar
   `docker compose pull && docker compose up -d`. No hay que tocar el `docker-compose.yml`.
3. **Comprobar el servidor.** Desde el PC, abrir `http://100.71.106.123:49200/health`. Debe decir `"web":true`.
4. **Abrir la app en el iPad.** Con Tailscale conectado, ir en Safari a `http://100.71.106.123:49200`.
5. **Añadirla a la pantalla de inicio.** En Safari: Compartir → **Añadir a pantalla de inicio** → nombre
   «KofuReader» → Añadir.
6. **Configurarla desde el icono.** Abrir **desde el icono**, no desde Safari, porque el icono tiene su propio
   almacenamiento.
   1. «Ya uso KofuReader en otro dispositivo» → poner el token de KofuSync.
   2. Añadir la API key de cada servidor.
7. **Probado el 2026-12-04 en el iPad del usuario:** por http y desde el icono se abre a pantalla completa, sin
   barras de Safari (desde Safari, normal, sí las tiene). Sync y novelas funcionan. Falta probar manga/manhwa con
   API key real (hay que generar una nueva en Komga).

## HTTPS con Tailscale (si hace falta, o para más robustez)
Ya no hace falta para verse como app (con http funciona). Sirve para tener un «contexto seguro» y poder añadir
una caché offline de la app en el futuro.
1. **Activar los certificados en Tailscale.** En la consola de administración (login.tailscale.com → DNS),
   activar **MagicDNS** y **HTTPS Certificates**.
2. **Publicar KofuSync por HTTPS.** En el host del NAS («lastres»), ejecutar
   `tailscale serve --bg --https=443 http://127.0.0.1:49200`.
3. **Volver a añadir el icono.** La URL pasa a ser `https://lastres.<tu-tailnet>.ts.net`. Borrar el icono
   anterior y añadir el nuevo desde esa URL. Los datos vuelven solos con el token.

## Cómo está montado en casa (2026-12-04)
- URL: **`https://lastres.tail916481.ts.net:8443`** (con el nombre, no con la IP: el certificado es para el nombre;
  el iPad necesita MagicDNS). Solo dentro del tailnet.
- HTTPS lo pone **nginx en el LXC 100** (red host) con el certificado de Tailscale: 8443 → `http://127.0.0.1:49200`.
  El 443 de ese nombre es el panel de herramientas del usuario: **no tocarlo**. `tailscale serve` no se usa.
- **Trampa de nginx:** si manda `Connection: upgrade` siempre (para WebSocket), Dart trata cada POST como
  WebSocket y no lee el cuerpo → `POST /sync` da 400 («KofuSync respondió 400»). Debe usarse
  `map $http_upgrade $connection_upgrade {default upgrade; '' close;}` y `proxy_set_header Connection $connection_upgrade`.
- El acceso directo `http://100.71.106.123:49200` / `http://192.168.1.29:49200` sigue abierto de momento. Antes de
  cerrarlo (`127.0.0.1:49200:8080` en el compose) hay que cambiar la URL de KofuSync en PC, móvil y app nativa del
  iPad, y asumir que el modo tele del Fire TV (entra por la IP de casa sin Tailscale) dejará de funcionar.
- Instalado en el iPad desde esa URL: sync ✔. Pendiente: API keys nuevas y prueba de manga.

## Detalles no obvios
- **Probar en local.** Ejecutar `dart run bin/server.dart` con `KOFUSYNC_WEB=<app/build/web>`, un
  `KOFUSYNC_TOKEN` de prueba y `KOFUSYNC_DATA` con una copia de `kofusync.json`. Compilar con
  `flutter build web --release --no-web-resources-cdn` (el CanvasKit va dentro y no se descarga de Google).
- **Komga inaccesible desde el contenedor.** Si Docker no llega a un Komga por su URL de la app, se usa
  `KOFUSYNC_KOMGA_REWRITE="http://100.71.106.123:49158=http://172.17.0.1:49158"`.
- **Servidor nuevo desde la web.** No se puede probar un servidor Komga nuevo creado desde la web hasta que se
  sincroniza, porque el proxy solo admite servidores conocidos. Conviene añadir servidores desde el PC.
- **Datos guardados en el navegador.** El navegador del iPad puede borrar los datos de una web que no se usa
  durante semanas, pero no los de las apps de la pantalla de inicio. Si se pierden, basta con poner el token y
  las API keys otra vez.
- **Error al recargar.** Flutter web en Safari puede perder el contexto gráfico al volver tras mucho rato en
  segundo plano. Si se queda en blanco, cerrar la app desde el selector de apps y volver a abrirla.
