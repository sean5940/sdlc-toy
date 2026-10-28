import 'dart:io';

import 'package:flutter_test/flutter_test.dart';

import 'seo_test_support.dart';

const _staticFiles = [
  'index.html',
  'faq.html',
  'robots.txt',
  'llms.txt',
  'sitemap.xml',
  'sitemap-pages.xml',
];

const _fakeFlutter = r'''#!/bin/sh
echo "$@" >> "$FAKE_FLUTTER_LOG"
mkdir -p build/web
echo "// bootstrap" > build/web/flutter_bootstrap.js
echo "<html>__SITE_BASE_URL__</html>" > build/web/index.html
''';

late Directory _tmp;

File get _flutterLog => File('${_tmp.path}/flutter.log');

Future<ProcessResult> _runBuild(Map<String, String> env) {
  return Process.run(
    'sh',
    ['tool/build_holiday_planner_web.sh'],
    workingDirectory: _tmp.path,
    environment: {
      'PATH': '${_tmp.path}/bin:${Platform.environment['PATH']}',
      'FAKE_FLUTTER_LOG': _flutterLog.path,
      ...env,
    },
    includeParentEnvironment: false,
  );
}

void main() {
  setUp(() {
    _tmp = Directory.systemTemp.createTempSync('build_script_');
    Directory('${_tmp.path}/tool').createSync();
    Directory('${_tmp.path}/bin').createSync();
    Directory('${_tmp.path}/web_holiday_planner').createSync();
    File('tool/build_holiday_planner_web.sh')
        .copySync('${_tmp.path}/tool/build_holiday_planner_web.sh');
    for (final f in _staticFiles) {
      File('web_holiday_planner/$f')
          .copySync('${_tmp.path}/web_holiday_planner/$f');
    }
    final fake = File('${_tmp.path}/bin/flutter')
      ..writeAsStringSync(_fakeFlutter);
    Process.runSync('chmod', ['+x', fake.path]);
  });

  tearDown(() => _tmp.deleteSync(recursive: true));

  test('SITE_BASE_URL 이 없으면 flutter 를 부르기 전에 실패한다', () async {
    final result = await _runBuild({});

    expect(result.exitCode, isNot(0));
    expect(_flutterLog.existsSync(), isFalse);
  });

  test('http 나 https 로 시작하지 않거나 | 를 품은 주소면 실패한다', () async {
    for (final bad in ['ftp://x', 'https://a|b']) {
      final result = await _runBuild({'SITE_BASE_URL': bad});

      expect(result.exitCode, isNot(0), reason: bad);
    }
    expect(_flutterLog.existsSync(), isFalse);
  });

  test('끝에 슬래시가 붙은 주소로 빌드하면 정적 파일 여섯이 자리표시 없이 build/web 에 놓인다', () async {
    final result = await _runBuild({'SITE_BASE_URL': 'https://example.test/'});

    expect(result.exitCode, 0, reason: '${result.stderr}');
    final out = '${_tmp.path}/build/web';
    for (final f in _staticFiles) {
      final file = File('$out/$f');
      expect(file.existsSync(), isTrue, reason: f);
      expect(file.readAsStringSync(), isNot(contains(placeholder)), reason: f);
    }
    final index = File('$out/index.html').readAsStringSync();
    expect(
      index,
      contains('<link rel="canonical" href="https://example.test/">'),
    );
    expect(index, isNot(contains('example.test//')));
    final args = _flutterLog.readAsStringSync();
    expect(
      args,
      contains('build web --release -t lib/main_holiday_planner.dart'),
    );
    expect(args, contains('--dart-define=GA4_MEASUREMENT_ID='));
  });

  test('빌드 산출물이 법적 링크를 뺀 지적 코드 없이 검사를 통과한다', () async {
    await _runBuild({'SITE_BASE_URL': 'https://example.test/'});

    final codes = seoFindingCodes(
      Directory('${_tmp.path}/build/web'),
      'https://example.test',
    )..remove('legal_link_missing');

    expect(codes, isEmpty);
  });

  test('빌드 환경에 서버 전용 키가 있어도 산출물과 flutter 인자에 나오지 않는다', () async {
    await _runBuild({
      'SITE_BASE_URL': 'https://example.test',
      'NEIS_API_KEY': 'neis-dummy',
      'KASI_SERVICE_KEY': 'kasi-dummy',
    });

    final texts = [
      _flutterLog.readAsStringSync(),
      ...Directory('${_tmp.path}/build/web')
          .listSync(recursive: true)
          .whereType<File>()
          .map((f) => f.readAsStringSync()),
    ];
    for (final text in texts) {
      expect(text, isNot(contains('neis-dummy')));
      expect(text, isNot(contains('kasi-dummy')));
    }
  });
}
