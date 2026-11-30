# Novelas

Servidas por KofuSync desde `N:\Novelas` (ver `docs/kofusync.md`). En la app: **una sola tarjeta «Novelas»**
(quinta biblioteca) con chips de filtro por subcarpeta (Web / Ligera).

Código: `data/novels.dart`, `ui/novels/` (`novel_library_screen`, `novel_work_screen`, `novel_reader_screen`,
`novel_search_screen`).

- Novelas reales: EPUB por capítulo (un `capitulo.xhtml`) + `cover.jpeg`; ligeras: un EPUB por tomo.
- Etiqueta Web/Ligera por subcarpeta; aparecen en «Seguir leyendo» y «Te toca».
- Descarga offline (carpeta `novels/` en el directorio de soporte de la app).
- Búsqueda de texto dentro de la novela (KofuSync v4).
- Test: `novel_text_test.dart`.
