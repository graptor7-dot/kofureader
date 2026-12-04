part of 'server.dart';

// ---------------------------------------------------------------------------
// Versión web de KofuReader (para el iPad sin reinstalar cada semana).
//
// - GET /…          sirve la app Flutter compilada para web (carpeta KOFUSYNC_WEB,
//                   por defecto /web). Si no existe, se responde 404 como antes.
// - /komga?u=<url>  proxy hacia Komga. El navegador no puede hablar con Komga
//                   directamente (CORS, y http dentro de una página https), así
//                   que la app web pide todo a su mismo origen y KofuSync lo
//                   reenvía. Solo se permiten URLs de los servidores Komga dados
//                   de alta en la sincronización (no es un proxy abierto).
//
// Variables de entorno:
//   KOFUSYNC_WEB            carpeta con la web compilada (por defecto /web)
//   KOFUSYNC_KOMGA_REWRITE  opcional, "urlApp=urlInterna;…" si desde dentro del
//                           contenedor un Komga se alcanza por otra dirección,
//                           p. ej. "http://100.71.106.123:49158=http://172.17.0.1:49158"
// ---------------------------------------------------------------------------

Directory? _webDir;
final List<(String, String)> _komgaRewrites = [];

void _initWebApp() {
  final env = Platform.environment;
  final dir = Directory(env['KOFUSYNC_WEB'] ?? '/web');
  if (File('${dir.path}/index.html').existsSync()) {
    _webDir = dir;
    stdout.writeln('Versión web de KofuReader en ${dir.path}');
  }
  for (final pair in (env['KOFUSYNC_KOMGA_REWRITE'] ?? '').split(';')) {
    final i = pair.indexOf('=');
    if (i <= 0) continue;
    _komgaRewrites.add((_trimSlash(pair.substring(0, i).trim()), _trimSlash(pair.substring(i + 1).trim())));
  }
}

String _trimSlash(String s) => s.replaceAll(RegExp(r'/+$'), '');

/// URLs base de los Komga dados de alta (registros `source` sincronizados).
Iterable<String> get _komgaBases => _records.values
    .where((r) => r['type'] == 'source' && r['deleted'] != true)
    .map((r) => (r['data'] as Map?)?['baseUrl'])
    .whereType<String>()
    .map(_trimSlash);

bool _isWebAppRequest(HttpRequest req) =>
    _webDir != null && (req.method == 'GET' || req.method == 'HEAD');

const _mime = {
  'html': 'text/html; charset=utf-8',
  'js': 'text/javascript; charset=utf-8',
  'mjs': 'text/javascript; charset=utf-8',
  'json': 'application/json; charset=utf-8',
  'css': 'text/css; charset=utf-8',
  'wasm': 'application/wasm',
  'png': 'image/png',
  'jpg': 'image/jpeg',
  'svg': 'image/svg+xml',
  'ico': 'image/x-icon',
  'otf': 'font/otf',
  'ttf': 'font/ttf',
  'woff2': 'font/woff2',
  'frag': 'text/plain',
  'bin': 'application/octet-stream',
  'symbols': 'text/plain',
};

Future<void> _serveWebApp(HttpRequest req) async {
  final root = _webDir!;
  var rel = Uri.decodeComponent(req.uri.path);
  if (rel.isEmpty || rel == '/') rel = '/index.html';
  // Nada de salir de la carpeta.
  if (rel.contains('..') || rel.contains('\\')) return _json(req, 400, {'error': 'bad path'});
  var file = File('${root.path}$rel');
  if (!await file.exists()) {
    // Rutas desconocidas sin extensión: la app (una sola página).
    if (rel.split('/').last.contains('.')) return _json(req, 404, {'error': 'not found'});
    file = File('${root.path}/index.html');
  }
  final stat = await file.stat();
  final ext = file.path.split('.').last.toLowerCase();
  final res = req.response;
  // Revalidar siempre: tras actualizar la imagen, el iPad recibe la versión nueva al abrir.
  final etag = '"${stat.size.toRadixString(16)}-${stat.modified.millisecondsSinceEpoch.toRadixString(16)}"';
  res.headers
    ..set('Cache-Control', 'no-cache')
    ..set('ETag', etag)
    ..set('X-Content-Type-Options', 'nosniff');
  if (req.headers.value('if-none-match') == etag) {
    res.statusCode = 304;
    return res.close();
  }
  res.headers.set('Content-Type', _mime[ext] ?? 'application/octet-stream');
  res.contentLength = stat.size;
  if (req.method == 'HEAD') return res.close();
  await res.addStream(file.openRead());
  await res.close();
}

const _forwardRequestHeaders = ['authorization', 'x-api-key', 'content-type', 'accept', 'range'];
const _forwardResponseHeaders = ['content-type', 'last-modified', 'etag', 'content-range', 'accept-ranges'];

/// /komga?u=<url de Komga>
Future<void> _komgaProxy(HttpRequest req) async {
  final raw = req.uri.queryParameters['u'];
  final target = raw == null ? null : Uri.tryParse(raw);
  if (target == null || !(target.scheme == 'http' || target.scheme == 'https')) {
    return _json(req, 400, {'error': 'bad url'});
  }
  final url = target.toString();
  final base = _komgaBases.where((b) => url == b || url.startsWith('$b/')).firstOrNull;
  if (base == null) return _json(req, 403, {'error': 'komga no permitido'});
  var upstreamUrl = url;
  for (final (from, to) in _komgaRewrites) {
    if (base == from) upstreamUrl = '$to${url.substring(from.length)}';
  }
  try {
    final upstream = await _http.openUrl(req.method, Uri.parse(upstreamUrl));
    upstream.followRedirects = false;
    for (final h in _forwardRequestHeaders) {
      final v = req.headers.value(h);
      if (v != null) upstream.headers.set(h, v);
    }
    if (req.method != 'GET' && req.method != 'HEAD') await upstream.addStream(req);
    final res = await upstream.close().timeout(const Duration(seconds: 60));
    final out = req.response..statusCode = res.statusCode;
    for (final h in _forwardResponseHeaders) {
      final v = res.headers.value(h);
      if (v != null) out.headers.set(h, v);
    }
    // Nunca reenviar WWW-Authenticate (Safari abriría su ventana de usuario/contraseña)
    // ni cookies de sesión de Komga.
    final isImage = target.path.endsWith('/thumbnail') || target.path.contains('/pages/');
    out.headers.set('Cache-Control', isImage && res.statusCode == 200 ? 'private, max-age=86400' : 'no-store');
    await res.pipe(out);
  } catch (e) {
    stderr.writeln('Proxy Komga ${req.method} $url: $e');
    try {
      _json(req, 502, {'error': 'No se puede conectar con Komga desde KofuSync'});
    } catch (_) {}
  }
}
