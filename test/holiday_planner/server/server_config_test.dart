import 'package:flutter_test/flutter_test.dart';
import 'package:sdlc_toy/holiday_planner/server/server_config.dart';

const _neisKey = 'NEIS-TEST-KEY-1234';
const _kasiKey = 'KASI-TEST-KEY-5678';

Map<String, String> _env({Map<String, String?> override = const {}}) {
  final env = <String, String>{
    'PORT': '9090',
    'NEIS_API_KEY': _neisKey,
    'KASI_SERVICE_KEY': _kasiKey,
    'SITE_BASE_URL': 'https://example.test',
    'GOOGLE_CLOUD_PROJECT': 'toy-project',
  };
  override.forEach((name, value) {
    if (value == null) {
      env.remove(name);
    } else {
      env[name] = value;
    }
  });
  return env;
}

FormatException _failure(Map<String, String> env) {
  try {
    ServerConfig.fromEnvironment(env);
  } on FormatException catch (e) {
    return e;
  }
  fail('FormatException 이 던져지지 않았다');
}

void main() {
  test('변수 다섯이 모두 있으면 읽은 값 그대로 설정이 만들어진다', () {
    final config = ServerConfig.fromEnvironment(_env());

    expect(config.port, 9090);
    expect(config.neisApiKey, _neisKey);
    expect(config.kasiServiceKey, _kasiKey);
    expect(config.siteBaseUrl, Uri.parse('https://example.test'));
    expect(config.projectId, 'toy-project');
  });

  test('PORT 가 없으면 8080 으로 읽는다', () {
    final config = ServerConfig.fromEnvironment(_env(override: {'PORT': null}));

    expect(config.port, 8080);
  });

  test('PORT 가 65535 이면 받고 65536 이면 PORT 이름이 든 오류를 낸다', () {
    final ok = ServerConfig.fromEnvironment(_env(override: {'PORT': '65535'}));
    final error = _failure(_env(override: {'PORT': '65536'}));

    expect(ok.port, 65535);
    expect(error.message, contains('PORT'));
  });

  test('KASI_SERVICE_KEY 가 없으면 그 변수 이름이 든 오류를 낸다', () {
    final error = _failure(_env(override: {'KASI_SERVICE_KEY': null}));

    expect(error.message, contains('KASI_SERVICE_KEY'));
  });

  test('NEIS_API_KEY 가 공백뿐이면 비었다고 보고 오류를 낸다', () {
    final error = _failure(_env(override: {'NEIS_API_KEY': '   '}));

    expect(error.message, contains('NEIS_API_KEY'));
  });

  test('SITE_BASE_URL 이 상대 경로이면 SITE_BASE_URL 이름이 든 오류를 낸다', () {
    final error = _failure(_env(override: {'SITE_BASE_URL': '/schools'}));

    expect(error.message, contains('SITE_BASE_URL'));
  });

  test('값이 틀려 낸 오류 메시지에는 인증키 값이 들어 있지 않다', () {
    final error = _failure(_env(override: {'SITE_BASE_URL': 'not a url'}));

    expect(error.message, isNot(contains(_neisKey)));
    expect(error.message, isNot(contains(_kasiKey)));
  });
}
