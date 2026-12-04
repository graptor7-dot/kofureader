/// Versión nativa: no hay caché del navegador (las descargas van a disco).
abstract final class WebCache {
  static bool get available => false;

  static Future<int> put(String url, Map<String, String> headers) => throw UnsupportedError('Solo en la web');

  static Future<void> remove(Iterable<String> urls) async {}

  static Future<void> clear() async {}

  static Future<({int usage, int quota})?> estimate() async => null;

  static Future<bool> persist() async => false;
}
