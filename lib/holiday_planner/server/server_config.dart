const int _defaultPort = 8080;

class ServerConfig {
  const ServerConfig({
    required this.port,
    required this.neisApiKey,
    required this.kasiServiceKey,
    required this.siteBaseUrl,
    required this.projectId,
  });

  /// 환경 변수에서 설정을 읽는다. 틀린 변수는 이름만 담은 [FormatException] 으로 알린다.
  /// 값은 인증키일 수 있어 예외 메시지에 넣지 않는다.
  factory ServerConfig.fromEnvironment(Map<String, String> env) {
    return ServerConfig(
      port: _port(env['PORT']),
      neisApiKey: _required(env, 'NEIS_API_KEY'),
      kasiServiceKey: _required(env, 'KASI_SERVICE_KEY'),
      siteBaseUrl: _siteBaseUrl(_required(env, 'SITE_BASE_URL')),
      projectId: _required(env, 'GOOGLE_CLOUD_PROJECT'),
    );
  }

  final int port;
  final String neisApiKey;
  final String kasiServiceKey;
  final Uri siteBaseUrl;
  final String projectId;
}

int _port(String? raw) {
  if (raw == null) return _defaultPort;
  final port = int.tryParse(raw.trim());
  if (port == null || port < 1 || port > 65535) {
    throw const FormatException('환경 변수 PORT 가 1~65535 사이 정수가 아닙니다.');
  }
  return port;
}

String _required(Map<String, String> env, String name) {
  final value = env[name]?.trim();
  if (value == null || value.isEmpty) {
    throw FormatException('환경 변수 $name 이(가) 비어 있습니다.');
  }
  return value;
}

Uri _siteBaseUrl(String raw) {
  final uri = Uri.tryParse(raw);
  final absolute =
      uri != null &&
      (uri.scheme == 'http' || uri.scheme == 'https') &&
      uri.host.isNotEmpty;
  if (!absolute) {
    throw const FormatException(
      '환경 변수 SITE_BASE_URL 이 호스트가 있는 http(s) 절대 주소가 아닙니다.',
    );
  }
  return uri;
}
