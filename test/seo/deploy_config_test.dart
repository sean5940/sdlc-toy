import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';

void main() {
  final firebase = jsonDecode(
    File('firebase.json').readAsStringSync(),
  ) as Map<String, Object?>;
  final hosting = firebase['hosting']! as Map<String, Object?>;
  final dockerfile = File('Dockerfile.holiday_planner_server')
      .readAsStringSync();
  final buildScript = File('tool/build_holiday_planner_web.sh')
      .readAsStringSync();

  group('firebase.json', () {
    test('웹 앱 정적 내보내기를 끝 빗금 없는 깔끔한 주소로 서비스한다', () {
      expect(hosting['public'], 'apps/holiday-planner-web/out');
      expect(hosting['cleanUrls'], isTrue);
      expect(hosting['trailingSlash'], isFalse);
    });

    test('API 주소 하나만 Cloud Run 으로 보낸다', () {
      final rewrites = (hosting['rewrites']! as List)
          .cast<Map<String, Object?>>();

      expect(rewrites.map((r) => r['source']).toList(), ['/api/**']);
      for (final r in rewrites) {
        expect(r['run'], {
          'serviceId': 'holiday-planner-api',
          'region': 'asia-northeast3',
        });
      }
    });
  });

  group('Dockerfile.holiday_planner_server', () {
    test('빌드 단계와 실행 단계 둘이고 pub get 이 컴파일보다 먼저다', () {
      final froms = RegExp(
        r'^FROM ',
        multiLine: true,
      ).allMatches(dockerfile).length;

      expect(froms, 2);
      expect(
        dockerfile.indexOf('flutter pub get'),
        lessThan(
          dockerfile.indexOf(
            'dart compile exe bin/holiday_planner_server.dart',
          ),
        ),
      );
      expect(dockerfile.indexOf('flutter pub get'), isNonNegative);
    });

    test('실행 이미지는 debian slim 에 인증서를 깔고 서버 전용 키를 담지 않는다', () {
      expect(dockerfile, contains('debian:stable-slim'));
      expect(dockerfile, contains('ca-certificates'));
      expect(dockerfile, isNot(contains('NEIS_API_KEY')));
      expect(dockerfile, isNot(contains('KASI_SERVICE_KEY')));
    });
  });

  test('빌드 스크립트와 Dockerfile 과 firebase.json 이 web/index.html 을 쓰지 않는다', () {
    for (final text in [buildScript, dockerfile]) {
      expect(text, isNot(contains('> web/')));
      expect(text, isNot(matches(RegExp(r'\bcp\b[^\n]*\bweb/'))));
    }
    expect(hosting['public'], isNot('web'));
  });
}
