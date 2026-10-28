import 'dart:io';

import 'package:flutter_test/flutter_test.dart';

import 'seo_test_support.dart';

const _base = 'https://example.test';

void main() {
  final index = substitute(
    File('web_holiday_planner/index.html').readAsStringSync(),
    _base,
  );
  final faq = substitute(
    File('web_holiday_planner/faq.html').readAsStringSync(),
    _base,
  );

  test('랜딩 본문 안에 개인정보처리방침과 운영자 정보 링크가 있다', () {
    final main = RegExp(
      r'<main id="seo-landing">(.*?)</main>',
      dotAll: true,
    ).firstMatch(index);

    expect(main, isNotNull);
    expect(main!.group(1), contains('href="/privacy"'));
    expect(main.group(1), contains('href="/operator"'));
  });

  test('FAQ 본문 안에 개인정보처리방침과 운영자 정보 링크가 있다', () {
    final main = RegExp(r'<main>(.*?)</main>', dotAll: true).firstMatch(faq);

    expect(main, isNotNull);
    expect(main!.group(1), contains('href="/privacy"'));
    expect(main.group(1), contains('href="/operator"'));
  });

  test('랜딩을 읽는 사람에게 링크 글자 두 개가 보인다', () {
    final text = visibleText(index);

    expect(text, contains('개인정보처리방침'));
    expect(text, contains('운영자 정보'));
  });

  test('정적 파일 여섯 개를 치환해 검사하면 지적 코드가 하나도 없다', () {
    final dir = Directory.systemTemp.createTempSync('seo_legal_');
    addTearDown(() => dir.deleteSync(recursive: true));
    writeSubstituted(dir, [
      'index.html',
      'faq.html',
      'robots.txt',
      'llms.txt',
      'sitemap.xml',
      'sitemap-pages.xml',
    ], _base);

    expect(seoFindingCodes(dir, _base), isEmpty);
  });
}
