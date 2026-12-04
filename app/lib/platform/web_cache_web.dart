import 'dart:convert';
import 'dart:js_interop';

@JS('kofuCache.available')
external JSBoolean? _available();

@JS('kofuCache.put')
external JSPromise<JSNumber> _put(JSString url, JSString headersJson);

@JS('kofuCache.remove')
external JSPromise<JSAny?> _remove(JSString urlsJson);

@JS('kofuCache.clear')
external JSPromise<JSAny?> _clear();

@JS('kofuCache.estimate')
external JSPromise<JSString> _estimate();

@JS('kofuCache.persist')
external JSPromise<JSBoolean> _persist();

/// Caché de descargas del navegador; la implementa `web/kofu_cache.js`.
abstract final class WebCache {
  /// Hace falta HTTPS (la caché del navegador no existe en http).
  static bool get available {
    try {
      return _available()?.toDart ?? false;
    } catch (_) {
      return false;
    }
  }

  /// Descarga [url] y la guarda; devuelve los bytes.
  static Future<int> put(String url, Map<String, String> headers) async =>
      (await _put(url.toJS, jsonEncode(headers).toJS).toDart).toDartInt;

  static Future<void> remove(Iterable<String> urls) async {
    if (urls.isEmpty) return;
    await _remove(jsonEncode(urls.toList()).toJS).toDart;
  }

  static Future<void> clear() async => await _clear().toDart;

  /// Espacio usado por la app y el que el navegador le deja usar.
  static Future<({int usage, int quota})?> estimate() async {
    try {
      final j = jsonDecode((await _estimate().toDart).toDart) as Map<String, dynamic>;
      if (j['quota'] == null) return null;
      return (usage: (j['usage'] as num).toInt(), quota: (j['quota'] as num).toInt());
    } catch (_) {
      return null;
    }
  }

  static Future<bool> persist() async {
    try {
      return (await _persist().toDart).toDart;
    } catch (_) {
      return false;
    }
  }
}
