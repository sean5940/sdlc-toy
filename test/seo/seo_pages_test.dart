import 'dart:io';

import 'package:flutter_test/flutter_test.dart';

import 'seo_test_support.dart';

const _base = 'https://example.test';

void main() {
  final rawIndex = File('web_holiday_planner/index.html').readAsStringSync();
  final rawFaq = File('web_holiday_planner/faq.html').readAsStringSync();
  final index = substitute(rawIndex, _base);
  final faq = substitute(rawFaq, _base);

  group('랜딩 index.html', () {
    test('원본에는 사이트 주소 자리표시가 들어 있다', () {
      expect(rawIndex, contains(placeholder));
      expect(rawFaq, contains(placeholder));
    });

    test('제목과 설명과 Open Graph 메타가 모두 채워져 있다', () {
      expect(titleText(index)?.trim(), isNotEmpty);
      for (final key in [
        'description',
        'og:title',
        'og:description',
        'og:url',
        'og:image',
      ]) {
        expect(metaContent(index, key)?.trim(), isNotEmpty, reason: key);
      }
      expect(index, contains('<link rel="canonical" href="$_base/">'));
    });

    test('WebApplication JSON-LD 가 있다', () {
      expect(
        jsonLdBlocks(index).any((b) => b['@type'] == 'WebApplication'),
        isTrue,
      );
    });

    test('검색 엔진이 읽는 본문 글자가 300자 이상이다', () {
      expect(visibleText(index).length, greaterThanOrEqualTo(300));
    });

    test('seo-landing 본문 안에 가족 연휴 계산기가 있다', () {
      final main = RegExp(
        r'<main id="seo-landing">(.*?)</main>',
        dotAll: true,
      ).firstMatch(index);
      expect(main, isNotNull);
      expect(main!.group(1), contains('가족 연휴 계산기'));
    });

    test('첫 프레임 뒤 seo-landing 을 숨기고 Flutter 부트스트랩을 불러온다', () {
      expect(index, contains('flutter-first-frame'));
      expect(index, contains("getElementById('seo-landing')"));
      expect(index, contains('el.hidden = true'));
      expect(index, contains('flutter_bootstrap.js'));
    });
  });

  group('FAQ faq.html', () {
    test('FAQPage 질문이 세 개 이상이다', () {
      final page = jsonLdBlocks(faq).firstWhere(
        (b) => b['@type'] == 'FAQPage',
        orElse: () => <String, Object?>{},
      );
      expect(page['mainEntity'] as List?, hasLength(greaterThanOrEqualTo(3)));
    });

    test('질문 하나가 재량휴업일을 묻는다', () {
      final page = jsonLdBlocks(faq).firstWhere((b) => b['@type'] == 'FAQPage');
      final names = (page['mainEntity'] as List)
          .cast<Map<String, Object?>>()
          .map((q) => q['name'] as String);
      expect(names.any((n) => n.contains('재량휴업일')), isTrue);
      expect(visibleText(faq), contains('재량휴업일'));
    });

    test('canonical 주소가 /faq 로 끝난다', () {
      expect(faq, contains('<link rel="canonical" href="$_base/faq">'));
    });
  });

  test('두 파일만 둔 폴더에서 페이지 관련 지적 코드가 없다', () {
    final dir = Directory.systemTemp.createTempSync('seo_pages_');
    addTearDown(() => dir.deleteSync(recursive: true));
    writeSubstituted(dir, ['index.html', 'faq.html'], _base);

    final codes = seoFindingCodes(dir, _base);

    for (final code in [
      'title_missing',
      'description_missing',
      'og_missing',
      'jsonld_missing',
      'static_text_empty',
      'faq_missing',
    ]) {
      expect(codes, isNot(contains(code)), reason: code);
    }
  });
}
