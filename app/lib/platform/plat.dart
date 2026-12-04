import 'dart:io' show Platform;

import 'package:flutter/foundation.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Plataforma actual sin tocar `dart:io` en la web (allí `Platform` lanza una excepción).
bool get isWeb => kIsWeb;
bool get isWindows => !kIsWeb && Platform.isWindows;
bool get isAndroid => !kIsWeb && Platform.isAndroid;
bool get isIOS => !kIsWeb && Platform.isIOS;

/// En la web la app la sirve KofuSync: su origen es a la vez el servidor de
/// sincronización y el proxy hacia Komga (evita CORS y contenido mixto http/https).
String get webOrigin => Uri.base.origin;

/// Envuelve una URL de Komga para pasar por el proxy de KofuSync (solo en la web).
Uri viaProxy(Uri target) {
  if (!kIsWeb) return target;
  return Uri.parse('$webOrigin/komga').replace(queryParameters: {'u': target.toString()});
}

/// Almacén de secretos (API keys, token de KofuSync). En la web se guarda en el
/// almacenamiento del navegador: el cifrado de flutter_secure_storage necesita
/// HTTPS y la app puede servirse por http dentro de Tailscale.
class SecretStore {
  const SecretStore();

  static const _secure = FlutterSecureStorage();
  static const _webPrefix = 'secret:';

  Future<String?> read(String key) async {
    if (!kIsWeb) return _secure.read(key: key);
    return (await SharedPreferences.getInstance()).getString('$_webPrefix$key');
  }

  Future<void> write(String key, String value) async {
    if (!kIsWeb) return _secure.write(key: key, value: value);
    await (await SharedPreferences.getInstance()).setString('$_webPrefix$key', value);
  }

  Future<void> delete(String key) async {
    if (!kIsWeb) return _secure.delete(key: key);
    await (await SharedPreferences.getInstance()).remove('$_webPrefix$key');
  }
}
