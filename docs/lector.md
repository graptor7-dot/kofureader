# Lector de manga / manhwa

Archivo principal: `ui/reader/reader_screen.dart` (~1300 líneas). Selector de modo: `ui/widgets/reading_mode_picker.dart`.
Apertura de libros: `ui/navigation.dart` (`openBook`, `startReading`).

## Modos
- Páginas derecha→izquierda (manga) o izquierda→derecha; vertical continuo (manhwa, encadena capítulos con
  segmentos `_Segment`). Modo por biblioteca con excepción por serie.
- Doble página (spreads, test `spreads_test.dart`), pantalla completa (F11/Esc, teclado en PC), filtro nocturno,
  pantalla encendida (`wakelock_plus`), página final de capítulo, título que enlaza a la serie/obra.
- Progreso en Komga; sin conexión se encola y se envía luego.

## Qué libros se leen seguidos (`openBook`)
- Libro **agrupado** → se lee a través de su carpeta, ordenado por número de capítulo, sin filtro de extras.
- Libro suelto → se aplica el filtro de extras (solo normales o solo extras) y se excluyen los agrupados.
- Un capítulo que llega tarde (número menor que lo ya leído) nunca sale como «siguiente».

## NO quiere el usuario
Zonas táctiles, filtro nocturno automático, zoom de TV, TTS.
