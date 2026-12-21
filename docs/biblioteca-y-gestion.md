# Biblioteca, capítulos, extras, agrupaciones y modo gestión

Pantallas: `ui/library_screen.dart` (rejilla de series/autores), `ui/series_screen.dart` (capítulos de una serie,
autor o carpeta), `ui/widgets/manage.dart` (botones del modo gestión), `ui/widgets/selection.dart`.

## Extras (`komga/chapter_kind.dart`)
Clasificador según `docs/lector-extras.md`. Override manual en la pref `chapterkind:<src>:<book>`.
En la serie hay un selector Capítulos/Extras. Orden por pref `chapter_order` (`desc`).

## Número, idioma y TM (`data/chapter_label.dart`)
`ChapterLabel.of(nombre)` saca `number`, `extra`, `language`, `machine`, `base`.
- Quita la extensión; `(TM)` al inicio = traducción máquina; los `[..]` finales se quitan y el primero de 2–3 letras
  es el idioma; palabra «extra» al final → extra con +0.5; decimal (01.5) → extra.
- `pill` → `#1`, `#12`, `#1EX`. `sortByChapterNumber` ordena (sin número al final, en su orden).
- Regex del número ignora `1-4` (el `-` solo cuenta si no sigue a una palabra).
- Pastillas: nº solo dentro de carpetas (rosa; dorada si extra); idioma y TM **solo** en bibliotecas privadas.

## Agrupaciones (`data/chapter_groups.dart`)
Carpetas de capítulos dentro de un autor. Dentro de una carpeta: orden por número, extras mezclados entre capítulo
y capítulo, sin separar Extras/Capítulos. `_inGroup` en `series_screen.dart`.

## Modo gestión
Activable desde ajustes/barra; muestra un banner. En PC y en los demás dispositivos:
- Cada capítulo lleva una pestaña 2×3 bajo la portada: leído · no leído · favorito / lista · marcar · borrar (rojo).
- **Marcar** capítulos → botones flotantes «Agrupar (n)» (carpeta nueva; el nombre se sugiere del capítulo de
  menor número sin (TM), número ni idioma y se edita en un diálogo) y «Añadir (n)» (a una carpeta existente del
  autor, solo si hay otras). La X desmarca. Tras agrupar se limpian las marcas.
- **Marca de borrado** (`gone`): capítulos ya borrados del disco.
- **Autores revisados** (solo PC): botón «Revisado» por autor; **«Revisado y siguiente»** dentro del autor marca y
  abre el siguiente sin revisar (orden de título, carga la biblioteca con páginas de 500). Las marcas (borde teal +
  tira «REVISADO») solo se ven con el modo gestión activo. Ajustes → «Autores revisados» → «Quitar todas».
  Pref `reviewed:src:series`.

## Modo «Novedades» de la biblioteca (solo bibliotecas privadas)
En `library_screen.dart`, la pastilla **Novedades** (verde) sustituye a «Mis valoradas» en las bibliotecas marcadas
como privadas (`isLibraryPrivate`); en las demás sigue «Mis valoradas».
- Rejilla de **capítulos** (no de series): `KomgaClient.libraryBooks` (`/books`, orden `createdDate,desc`), con carga
  progresiva. Toca abre el capítulo (`openBook`).
- **1 de cada 10** es una cosa vieja al azar de la misma biblioteca (`_oldEvery`), aunque esté vista o empezada;
  se piden con `libraryBooks(page: índice aleatorio, size: 1)`. El azar cambia cada vez que se entra o se refresca.
- Las pastillas Sin leer / En curso / Leídos **se combinan** con Novedades (filtran los capítulos, también las viejas).
- Elegir una etiqueta sale del modo Novedades.

## Búsqueda por tags (`ui/tag_search_screen.dart`, `data/comic_tags.dart`)
Capítulos por tags de ComicInfo.xml vía KofuSync (`/comics/tags`).

## En PC
`CoverSliverGrid` hace rejillas por filas: los títulos salen completos. Móvil/tablet no cambian.
