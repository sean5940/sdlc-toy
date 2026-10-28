import 'dart:io';

import 'package:flutter_test/flutter_test.dart';

import 'seo_test_support.dart';

const _base = 'https://example.test';

void main() {
  final index = substitute(
    File('web_holiday_planner/index.html').readAsStringSync(),
    _base,
  );

  test('랜딩 HTML 에는 googletagmanager.com 을 부르는 script 가 하나도 없다', () {
    final scriptSrcs = RegExp(
      r'''<script\b[^>]*\bsrc\s*=\s*["']([^"']*)["']''',
      caseSensitive: false,
    ).allMatches(index).map((m) => m.group(1)!);

    expect(scriptSrcs, isNotEmpty);
    expect(
      scriptSrcs.where((s) => s.contains('googletagmanager.com')),
      isEmpty,
    );
    expect(index, isNot(contains('googletagmanager.com')));
  });

  test('동의 배너는 처음에 숨겨져 있고 본문 밖에서 동의·거절 버튼과 방침 링크를 가진다', () {
    final banner = RegExp(
      r'<aside id="analytics-consent-banner"([^>]*)>(.*?)</aside>',
      dotAll: true,
    ).firstMatch(index);
    final main = RegExp(
      r'<main id="seo-landing">.*?</main>',
      dotAll: true,
    ).firstMatch(index);

    expect(banner, isNotNull);
    expect(banner!.group(1), contains('hidden'));
    expect(banner.group(2), contains('id="analytics-consent-accept"'));
    expect(banner.group(2), contains('id="analytics-consent-decline"'));
    expect(banner.group(2), contains('href="/privacy"'));
    expect(main, isNotNull);
    expect(main!.group(0), isNot(contains('analytics-consent-banner')));
  });

  test('동의 버튼은 granted, 거절 버튼은 denied 를 analytics_consent 에 쓴다', () {
    expect(index, contains("'analytics_consent'"));
    expect(
      index,
      contains(
        "getElementById('analytics-consent-accept')\n"
        "        .addEventListener('click', function () { choose('granted'); });",
      ),
    );
    expect(
      index,
      contains(
        "getElementById('analytics-consent-decline')\n"
        "        .addEventListener('click', function () { choose('denied'); });",
      ),
    );
  });

  test('배너를 더한 정적 파일 여섯 개를 치환해 검사해도 지적 코드가 없다', () {
    final dir = Directory.systemTemp.createTempSync('seo_banner_');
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
