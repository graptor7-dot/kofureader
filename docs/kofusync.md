# KofuSync (servidor Dart en Docker)

Código en `kofusync/bin/`. Imagen `ghcr.io/graptor7-dot/kofusync` (workflow `kofusync.yml`). Corre en el NAS
(host «lastres» 100.71.106.123), puerto **49200**, solo por Tailscale/LAN. Datos en `data/kofusync.json`.
Instalación: `kofusync/README.md`. Token en `kofusync/.env` (no se sube).

## Endpoints (`server.dart`)
| Ruta | Para qué |
|---|---|
| `GET /health` | comprobación |
| `POST /sync` | sincroniza listas/prefs/servidores |
| `/novels`, `/novels/*` | novelas desde `N:\Novelas` (montado en `/novels:ro`) |
| `GET /comics/tags` | tags de capítulos leyendo `ComicInfo.xml` (`comics.dart`, KofuSync v6) |
| `/remote` (WebSocket) | modo mando |
| `/tv`, `/tv/page`, `/tvws` | modo tele |
| `/komga?u=<url>` | proxy hacia los Komga dados de alta (para la app web) |
| `GET /…` (resto) | la app web de KofuReader (`/web` en la imagen) |

## Módulos
- `novels.dart` — novelas: subcarpetas = bibliotecas («Novelas Web»/«Novelas Ligeras»); carpeta de obra = título,
  `cover.*`, un `.txt/.md` por capítulo, subcarpetas de volumen opcionales. Búsqueda de texto (v4 `/novels/search`).
- `novels_volumes.dart` — ligeras: un EPUB por tomo (bibliotecas con «ligera/light» en el nombre); capítulos
  con id `'<tomo>.epub#<n>'`.
- `comics.dart` — lee ComicInfo.xml de los CBZ para la búsqueda por tags.
- `webapp.dart` — sirve la app web y el proxy de Komga (ver `docs/web-ipad.md`). Variables `KOFUSYNC_WEB` y
  `KOFUSYNC_KOMGA_REWRITE`. `/health` versión 7 con `web` y `komgaProxy`.
- `tv.dart`, `tv_page.dart` — web ligera de la tele, emparejamiento de 4 dígitos, proxy de páginas a Komga
  (credenciales solo en memoria).

## Versiones y despliegue
Cada cambio de servidor requiere reconstruir la imagen (workflow) y en el NAS:
`docker compose pull && docker compose up -d`. Ruta del compose en Linux: se puede averiguar con
`docker inspect kofusync --format '{{ index .Config.Labels "com.docker.compose.project.working_dir" }}'`.
El compose actual en el NAS está en `N:\Docker\kofusync\docker-compose.yml` y monta `../../Novelas:/novels:ro`.
