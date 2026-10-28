import 'dart:convert';
import 'dart:io';

/// 정적 파일에 들어 있는 사이트 주소 자리표시.
const placeholder = '__SITE_BASE_URL__';

/// 빌드 스크립트가 하는 것과 같이 자리표시를 [base] 로 바꾼다.
String substitute(String raw, String base) => raw.replaceAll(placeholder, base);

/// HTML 안의 JSON-LD 블록을 읽어 `@graph` 를 펼친 객체 목록으로 돌려준다.
List<Map<String, Object?>> jsonLdBlocks(String html) {
  final pattern = RegExp(
    r'<script[^>]*type="application/ld\+json"[^>]*>(.*?)</script>',
    dotAll: true,
    caseSensitive: false,
  );
  final blocks = <Map<String, Object?>>[];
  for (final match in pattern.allMatches(html)) {
    Object? decoded;
    try {
      decoded = jsonDecode(match.group(1)!);
    } on FormatException {
      continue;
    }
    final items = decoded is List ? decoded : [decoded];
    for (final item in items) {
      if (item is! Map<String, Object?>) continue;
      final graph = item['@graph'];
      if (graph is List) {
        blocks.addAll(graph.whereType<Map<String, Object?>>());
      }
      blocks.add(item);
    }
  }
  return blocks;
}

/// 검색 엔진이 읽는 본문 글자. head·script·style·noscript·template 블록은 뺀다.
String visibleText(String html) {
  var text = html;
  for (final tag in ['head', 'script', 'style', 'noscript', 'template']) {
    text = text.replaceAll(
      RegExp('<$tag\\b[^>]*>.*?</$tag>', dotAll: true, caseSensitive: false),
      ' ',
    );
  }
  text = text.replaceAll(RegExp(r'<[^>]*>', dotAll: true), ' ');
  return text.replaceAll(RegExp(r'\s+'), ' ').trim();
}

/// `<meta>` 태그에서 [key] 속성(`name` 또는 `property`)이 [value] 인 것의 content.
String? metaContent(String html, String value) {
  for (final tag in RegExp(
    r'<meta\b[^>]*>',
    caseSensitive: false,
  ).allMatches(html).map((m) => m.group(0)!)) {
    final key = RegExp(r'''(?:name|property)\s*=\s*["']([^"']*)["']''')
        .firstMatch(tag)
        ?.group(1);
    if (key != value) continue;
    final content = RegExp(r'''content\s*=\s*["']([^"']*)["']''')
        .firstMatch(tag)
        ?.group(1);
    return content;
  }
  return null;
}

/// `<title>` 안 글자.
String? titleText(String html) => RegExp(
  r'<title[^>]*>(.*?)</title>',
  dotAll: true,
  caseSensitive: false,
).firstMatch(html)?.group(1);

/// 사이트맵 파일에서 `<loc>` 값을 모은다(네임스페이스 무시).
List<String> sitemapLocs(String xml) =>
    RegExp(r'<loc>\s*(.*?)\s*</loc>')
        .allMatches(xml)
        .map((m) => m.group(1)!)
        .toList();

bool _blank(String? value) => value == null || value.trim().isEmpty;

/// `seo_static.py` 의 판정을 옮긴 것. [buildDir] 에서 지적 코드 집합을 돌려준다.
Set<String> seoFindingCodes(Directory buildDir, String base) {
  final codes = <String>{};
  String? read(String name) {
    final file = File('${buildDir.path}/$name');
    return file.existsSync() ? file.readAsStringSync() : null;
  }

  final sitemap = read('sitemap.xml');
  final locs = sitemap == null ? <String>[] : sitemapLocs(sitemap);
  if (locs.isEmpty) {
    codes.add('sitemap_missing');
  } else if (locs.any((loc) => loc != base && !loc.startsWith('$base/'))) {
    codes.add('sitemap_base_mismatch');
  }

  final robots = read('robots.txt');
  if (robots == null) {
    codes.add('robots_missing');
  } else if (!robots
      .split('\n')
      .any((line) => line.trim().toLowerCase().startsWith('sitemap:'))) {
    codes.add('robots_no_sitemap');
  }

  if (_blank(read('llms.txt'))) codes.add('llms_missing');

  final index = read('index.html') ?? '';
  if (_blank(titleText(index))) codes.add('title_missing');
  if (_blank(metaContent(index, 'description'))) {
    codes.add('description_missing');
  }
  if ([
    'og:title',
    'og:description',
    'og:image',
  ].any((key) => _blank(metaContent(index, key)))) {
    codes.add('og_missing');
  }
  if (!jsonLdBlocks(index).any((b) => b['@type'] != null)) {
    codes.add('jsonld_missing');
  }
  if (visibleText(index).length < 200) codes.add('static_text_empty');

  final hrefs = RegExp(
    r'''<a\b[^>]*href\s*=\s*["']([^"']*)["']''',
    caseSensitive: false,
  ).allMatches(index).map((m) => m.group(1)!).toList();
  if (!hrefs.any((h) => h.endsWith('/privacy')) ||
      !hrefs.any((h) => h.endsWith('/operator'))) {
    codes.add('legal_link_missing');
  }

  final hasFaq =
      buildDir.existsSync() &&
      buildDir
          .listSync(recursive: true)
          .whereType<File>()
          .where((f) => f.path.endsWith('.html'))
          .any(
            (f) =>
                jsonLdBlocks(f.readAsStringSync())
                    .any((b) => b['@type'] == 'FAQPage'),
          );
  if (!hasFaq) codes.add('faq_missing');

  return codes;
}

/// 정적 원본 [names] 를 자리표시를 바꿔 [target] 폴더에 쓴다.
void writeSubstituted(Directory target, List<String> names, String base) {
  for (final name in names) {
    final raw = File('web_holiday_planner/$name').readAsStringSync();
    File('${target.path}/$name').writeAsStringSync(substitute(raw, base));
  }
}
