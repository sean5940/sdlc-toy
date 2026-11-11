import 'dart:io';

import 'package:flutter_test/flutter_test.dart';

void main() {
  late String html;

  setUpAll(() {
    html = File('web/index.html').readAsStringSync();
  });

  test('title 에 금천구 구립도서관 휴관일 달력이 들어 있다', () {
    final title = RegExp(r'<title>([^<]*)</title>').firstMatch(html)?.group(1);

    expect(title, contains('금천구 구립도서관 휴관일 달력'));
  });

  test('description 에 서비스 이름과 도서관 네 곳의 이름이 들어 있다', () {
    final description = RegExp(r'<meta name="description" content="([^"]*)"')
        .firstMatch(html)
        ?.group(1);

    expect(description, contains('금천구 구립도서관 휴관일 달력'));
    expect(description, allOf(contains('독산'), contains('가산')));
    expect(description, allOf(contains('금나래'), contains('시흥')));
  });

  test('GA4 스니펫이 측정 ID 자리표시값과 gtag 호출을 가진다', () {
    expect(html, contains('G-XXXXXXXXXX'));
    expect(html, contains('gtag('));
  });

  test('Flutter 부트스트랩 스크립트와 base href 자리표시값이 들어 있다', () {
    expect(html, contains('flutter_bootstrap.js'));
    expect(html, contains(r'<base href="$FLUTTER_BASE_HREF">'));
  });
}
