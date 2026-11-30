# Modo mando y modo tele

## Modo mando (v1.5)
El móvil controla el lector del PC a través de KofuSync (`/remote`, WebSocket, salas). Emparejamiento automático
(el móvil lista las pantallas con un lector abierto, sin códigos).
- Páginas: zonas grandes anterior/siguiente, franja con título/página, siguiente capítulo/salir, vibración.
- Manhwa vertical: solo **trackpad** (arrastrar el dedo desplaza el PC). Sin paso por botones de volumen.
- Código: `data/remote_hub.dart`, `data/remote_link.dart`, `ui/remote_screen.dart` (ganancia del trackpad 1.6).
- Probado por el usuario con manga: funciona perfecto.

## Modo tele (v1.6)
KofuSync sirve `/tv` (web ligera) con emparejamiento de 4 dígitos; el móvil elige qué abrir y `startReading()`
(en `navigation.dart`) lo manda a la tele. Las páginas pasan por un proxy de KofuSync.
- El Fire TV Stick 4K Select del usuario corre Vega OS (sin APK, sin Tailscale); Silk llega a
  `http://192.168.1.29:49200`. El usuario prefiere el modo móvil. Alternativas: Win+K (Miracast) o un dispositivo
  Android/Google TV. **Sin probar en una tele real** (pendiente de confirmación).
