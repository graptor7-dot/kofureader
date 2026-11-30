# Arquitectura de la app

## Servidores y fuentes
- Varios Komga a la vez (`data/source.dart`). Hoy: público `https://manga.las3sytes.com` y privado por Tailscale
  `http://100.71.106.123:49158`. Cada uno tiene Manga y Manhwa. Las bibliotecas del privado se marcan «privadas»
  (`isLibraryPrivate`): ahí salen las pastillas de idioma y TM, y el modo privado las oculta.
- Las API keys viven solo en cada dispositivo (`flutter_secure_storage`). Lo que se sincroniza es nombre + URL.
- Cliente: `komga/komga_client.dart` y `komga/models.dart`. `/api/v1/users/me` da 404 en esta versión (Komga v2):
  usar `/api/v1/libraries` para probar la conexión.
- Una «serie» de la biblioteca privada es un **autor**; cada doujin es un libro.

## Datos de usuario (`data/user_data.dart`)
JSON local con listas, favoritos, ajustes y prefs. Cada registro lleva `updatedAt` y `deleted` (borrado lógico);
gana el cambio más reciente registro a registro. Prefs sincronizadas con clave `tipo:fuente:id`, p. ej.
`reviewed:src:series`, `hiddenlib:*`, `chapterkind:<src>:<book>`, `chapter_order`. Se leen/escriben con
`data.pref` / `data.setPref` / `data.prefKeys`.
- Especial: lista `complete` («Ediciones completas», solo libros, insignia dorada).
- Favoritos = una lista con botón de añadir rápido, filtrada por biblioteca.

## Estado (`data/app_state.dart`, `app_scope.dart`)
`AppState` es un `ChangeNotifier` accesible con `AppScope.of/read`. Contiene clientes por fuente, modo gestión
(`manageMode`), modo privado, revisados (`isReviewed`, `setReviewed`, `reviewedCount`, `clearReviewed`) y «gone»
(marca de borrado de capítulos).

## Sincronización (`data/sync_service.dart`)
Con KofuSync: al abrir, al volver a la app, unos segundos tras cada cambio y cada 2 min. Funciona sin conexión.
El progreso de lectura NO pasa por KofuSync: lo guarda Komga.

## Portadas y rendimiento
`data/cover_cache.dart`: caché en disco + `ResizeImage` + caché de 400 MB + precarga.
`ui/widgets/cover_card.dart` contiene `CoverCard`, `CoverPill`, `CoverSliverGrid` (en PC, rejilla por filas para
que los títulos salgan completos; en móvil/tablet `SliverGrid` normal).

## Descargas offline (`data/downloads.dart`, `ui/downloads_screen.dart`)
Libros/series al disco; el lector lee del disco; el progreso guardado sin conexión se envía a Komga al volver.

## Actualizador (`data/updater.dart`)
Consulta GitHub Releases (`graptor7-dot/kofureader`) y actualiza dentro de la app (Android, PC e iPad).

## Tema (`theme.dart`)
Colores en `Kofu`: `accent` rosa, `gold` (extras), `reviewed` teal `0xFF2DD4BF`, `language` azul `0xFF38BDF8`.

## Tests (`app/test`, 25)
chapter_groups, chapter_label, comic_tags, extras, novel_text, source, spreads, updater, user_data_sync.
