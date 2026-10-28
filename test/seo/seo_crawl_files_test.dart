import 'dart:io';

import 'package:flutter_test/flutter_test.dart';

import 'seo_test_support.dart';

const _base = 'https://example.test';

String _read(String name) =>
    substitute(File('web_holiday_planner/$name').readAsStringSync(), _base);

void main() {
  group('robots.txt', () {
    test('/api/ 만 막고 사이트 전체는 막지 않는다', () {
      final lines = _read('robots.txt').split('\n').map((l) => l.trim());
      expect(lines, contains('Disallow: /api/'));
      expect(lines, isNot(contains('Disallow: /')));
    });

    test('주소를 바꾸면 Sitemap 줄이 사이트맵 주소를 가리킨다', () {
      expect(
        _read('robots.txt').split('\n'),
        contains('Sitemap: $_base/sitemap.xml'),
      );
    });
  });

  test('llms.txt 는 비어 있지 않고 제목 줄이 있다', () {
    final lines = _read('llms.txt').split('\n');
    expect(lines.join().trim(), isNotEmpty);
    expect(lines.any((l) => l.startsWith('# ')), isTrue);
  });

  group('사이트맵', () {
    test('sitemap.xml 은 페이지 사이트맵과 학교 사이트맵을 가리키는 색인이다', () {
      final xml = _read('sitemap.xml');
      expect(xml, contains('<sitemapindex'));
      final locs = sitemapLocs(xml);
      expect(locs, hasLength(2));
      expect(locs[0], endsWith('sitemap-pages.xml'));
      expect(locs[1], endsWith('sitemap-schools.xml'));
      expect(locs.every((l) => l.startsWith('$_base/')), isTrue);
    });

    test('sitemap-pages.xml 은 첫 화면과 FAQ 주소를 담는다', () {
      final xml = _read('sitemap-pages.xml');
      expect(xml, contains('<urlset'));
      expect(sitemapLocs(xml), ['$_base/', '$_base/faq']);
    });
  });

  test('여섯 파일을 합치면 법적 링크를 뺀 지적 코드가 없다', () {
    final dir = Directory.systemTemp.createTempSync('seo_crawl_');
    addTearDown(() => dir.deleteSync(recursive: true));
    writeSubstituted(dir, [
      'index.html',
      'faq.html',
      'robots.txt',
      'llms.txt',
      'sitemap.xml',
      'sitemap-pages.xml',
    ], _base);

    final codes = seoFindingCodes(dir, _base)..remove('legal_link_missing');

    expect(codes, isEmpty);
  });
}
