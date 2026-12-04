# KofuReader

Cliente Komga personal (Flutter) para Windows, Android, iPad mini y web (PWA para el iPad). Junta varios servidores Komga
(uno público y uno privado por Tailscale, este último con contenido adulto) en una sola biblioteca,
con listas, favoritos, aleatorio, novelas y lectura offline. El usuario habla español: **todo en español**
(respuestas, textos de la app, commits). Claude lo construye todo y el usuario lo prueba.

## Stack y estructura
- `app/` — app Flutter (paquete `kofu_reader`). `lib/data` (estado, sync, descargas), `lib/komga` (cliente API),
  `lib/ui` (pantallas y widgets), `test/` (25 tests).
- `app/lib/platform/plat.dart` — qué plataforma es (sin `dart:io` en web), proxy de Komga y `SecretStore`.
- `app/web/` — envoltorio PWA (iconos, pantalla de carga, manifest).
- `kofusync/` — servidor Dart en Docker (sync, novelas, mando, tele, tags, **sirve la app web y hace de proxy de Komga**). Compose en el NAS: `N:\Docker\kofusync`.
- `.github/workflows/` — `release.yml` (tag `v*` → APK + IPA + ZIP Windows), `android.yml`, `ios.yml`,
  `kofusync.yml` (compila Flutter web y la mete en la imagen Docker de KofuSync).
- `scripts/instalar-windows.ps1` — compila e instala la app en Windows.
- `android-firma/` — keystore (NO se sube; copia en `N:\Backups\KofuReader`). `kofusync/.env` tampoco se sube.

## Comandos (PowerShell)
- Flutter está en `C:\dev\flutter\bin` (no está en el PATH: `$env:Path = "C:\dev\flutter\bin;$env:Path"`).
- En `app/`: `dart format -l 120 lib` · `flutter analyze` · `flutter test`.
- Web: `flutter build web --release --no-web-resources-cdn`. El código debe compilar y funcionar en web: nada de
  `Platform.` ni ficheros sin comprobar `kIsWeb` (usa `platform/plat.dart`).
- PC: matar `kofu_reader.exe`, ejecutar `scripts\instalar-windows.ps1`, relanzar
  `%LOCALAPPDATA%\Programs\KofuReader\kofu_reader.exe`.

## Publicar una versión (solo con OK explícito del usuario cada vez)
1. Subir versión en `app/pubspec.yaml`. 2. Commit (mensaje en fichero, `-F`) acabado en el `Co-Authored-By`
del modelo. 3. `git push` a `main`. 4. Tag anotado `vX.Y.Z` y push → dispara `release.yml`.
5. Comprobar la ejecución por la API de GitHub (`graptor7-dot/kofureader`). La app se actualiza sola desde Releases.
Si cambia `kofusync/`, el usuario debe hacer `docker compose pull && up -d` en el servidor.

## Convenciones y decisiones
- Estética: «minimalista» = pocas funciones, pero visual bonito y cuidado. No añadir funciones sin preguntar.
- Preferencias sincronizadas: `data.pref` / `data.setPref` / `data.prefKeys`. Estado: `AppScope.of/read`.
  `isDesktop` está en `ui/desktop.dart` (solo Windows).
- **No renombrar ficheros de la biblioteca.** Los extras se clasifican en la app (`docs/lector-extras.md`).
- **No reactivar** la importación de ComicInfo en Komga. Los tags se leen desde KofuSync.
- **No cambiar** `ProductName`/`CompanyName` de `Runner.rc` en Windows: los datos viven en `%APPDATA%\com.kofu\KofuReader`.
- Nunca teclear contraseñas/API keys del usuario ni extraer secretos guardados. Credenciales no se sincronizan.
- Scripts con comillas: escribirlos con Write en `%TEMP%\kofu\` y ejecutarlos; los heredocs de Python en Bash se rompen.
- `google_fonts` fijado a 8.0.0 (la 9 choca con la separación de Material en Flutter 3.47).

## Índice de docs/
- `docs/arquitectura.md` — datos, sincronización, estado, cliente Komga, tests.
- `docs/kofusync.md` — servidor: endpoints, novelas, mando, tele, tags, versiones.
- `docs/lector.md` — lector de manga/manhwa, modos, doble página, progreso.
- `docs/biblioteca-y-gestion.md` — series, capítulos, extras, agrupaciones, modo gestión, revisados.
- `docs/novelas.md` — novelas web/ligeras, EPUB, búsqueda, descargas.
- `docs/inicio-y-extras.md` — home personalizable, Top 10, valoraciones, tags, marcadores, historial, stats.
- `docs/mando-y-tele.md` — modo mando (móvil → PC) y modo tele.
- `docs/web-ipad.md` — versión web/PWA para el iPad: arquitectura, proxy, diferencias y puesta en marcha.
- `docs/publicar-e-instalar.md` — releases, Windows, Android, iPad (ver también `ANDROID.md`, `IPAD.md`).
- `docs/DISENO.md` — diseño original; `docs/lector-extras.md` — reglas de clasificación de extras.
- `docs/pendientes.md` — bugs, ideas y tareas a medias.

## Reglas
- Después de cada cambio, actualiza la documentación afectada en docs/ y, si hace falta, este CLAUDE.md.
- **Al terminar cada tarea, haz siempre el commit sin preguntar** (el usuario lo autorizó de forma permanente el
  2026-11-30). Mensaje en español acabado en el `Co-Authored-By`. Esto cubre solo el commit: **push, tag y publicar
  siguen necesitando su OK explícito** cada vez.
