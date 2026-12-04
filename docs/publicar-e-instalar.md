# Publicar e instalar

Repo público: `github.com/graptor7-dot/kofureader`. Versión actual: **2.4.0** (tag `v2.4.0`).

## Publicar (resumen; pasos en CLAUDE.md)
Tag `vX.Y.Z` → `release.yml` compila Android (APK firmado), iOS (IPA sin firmar) y Windows (ZIP) y los adjunta a la
Release. Enlaces directos: `.../releases/download/vX.Y.Z/KofuReader-android.apk`, `KofuReader-ios.ipa`,
`KofuReader-windows.zip`. Siempre con OK explícito del usuario. Hay un fallback: se publica aunque no haya Mac libre.

## Windows
`scripts/instalar-windows.ps1` (instala en `%LOCALAPPDATA%\Programs\KofuReader` y crea acceso en Inicio). Datos en
`%APPDATA%\com.kofu\KofuReader` — no cambiar `ProductName` en `Runner.rc`. Requiere Developer Mode y VS Build Tools
con ATL (ya instalados).

## Android
Ver `ANDROID.md`. Firma con `android-firma/` (copia en `N:\Backups\KofuReader`); secretos de GitHub
`ANDROID_KEYSTORE_BASE64` y `ANDROID_KEYSTORE_PASSWORD`.

## iPad mini (sin Mac)
Ver `IPAD.md`. **Realidad actual:** SideStore falla con el error de Apple **-80045** (desde ~12 oct 2026), así que
se instala con **iloader → Import IPA** por cable y la firma gratuita dura **7 días** (hay un recordatorio semanal).
Si falla «desarrollador»: Ajustes → General → VPN y gestión de dispositivos → Confiar; Ajustes → Privacidad y
seguridad → Modo de desarrollador (reinicia); si la app se cierra al abrir, firma caducada → reinstalar con iloader.
Los datos no se pierden (están en KofuSync).

## iPad por web (sin caducidad)
Alternativa a iloader: la app web servida por KofuSync, añadida a la pantalla de inicio. Ver `web-ipad.md`.

## Primer arranque en un dispositivo
Tailscale conectado → «Ya uso KofuReader en otro dispositivo» → URL y token de KofuSync → añadir la API key de cada
servidor.
