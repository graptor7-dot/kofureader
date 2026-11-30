# Inicio y funciones extra

## Inicio (`ui/home_screen.dart`)
Secciones personalizables (orden y visibilidad en Ajustes → Inicio): Seguir leyendo (con botón de marcar leído y
etiqueta de biblioteca/fuente), Te toca (siguiente capítulo de series en curso; usa `/api/v1/books/ondeck`),
atajos. Novedades es pantalla aparte (sin notificaciones, por deseo del usuario).

## Extras (`data/extras.dart`, `ui/extras_screens.dart`)
- Top 10 por biblioteca (ordenable, máx. 10, pregunta cuál quitar; sincronizado).
- Valoraciones 1–5 (independientes del Top 10).
- Tags propios (obra y capítulo) con filtro.
- Marcadores (lista separada por biblioteca).
- Historial (`ui/history_screen.dart`), estadísticas (`ui/stats_screen.dart`).

## Otros
- Búsqueda global (`ui/search_screen.dart`), modo privado con bloqueo, fuentes (`ui/sources_screen.dart`:
  servidores, sync, autores revisados en PC, ajustes).
- Listas (`ui/list_screen.dart`, `ui/widgets/list_sheets.dart`: `askListName` con `action` y `message`).
