import 'dart:convert';

import '../core/break_planner.dart';
import '../core/calendar_date.dart';
import '../core/school.dart';

const String uxKeyAttribute = 'data-ux-key';

const String _keyPageTitle = 'ux.toy_venture_go.05.page_title';
const String _keyClosureItem = 'ux.toy_venture_go.05.closure_item';
const String _keyBreakHint = 'ux.toy_venture_go.05.break_hint';
const String _keyCalculateLink = 'ux.toy_venture_go.05.calculate_link';
const String _keyNoClosureMessage = 'ux.toy_venture_go.05.no_closure_message';
const String _keyNoBreakMessage = 'ux.toy_venture_go.05.no_break_message';

const HtmlEscape _htmlEscape = HtmlEscape(HtmlEscapeMode.attribute);

String _h(String value) => _htmlEscape.convert(value);

String _attr(String key) => '$uxKeyAttribute="$key"';

String renderSchoolIndexPage({
  required School school,
  required List<CalendarDate> upcomingClosures,
  required List<BreakHint> hints,
  required Uri siteBaseUrl,
}) {
  final title = '${school.name} 재량휴업일';
  final pageUrl = schoolPageUri(siteBaseUrl, school.schoolCode).toString();
  final levelLine = '${school.officeName} · ${schoolLevelLabel(school.level)}';

  final closureList = upcomingClosures.isEmpty
      ? '<p ${_attr(_keyNoClosureMessage)}>다가오는 학교 휴업일이 아직 없어요</p>'
      : '<ul>\n${[for (final d in upcomingClosures) '<li ${_attr(_keyClosureItem)}>${d.toIso()} (${koreanWeekdayLabel(d)})</li>'].join('\n')}\n</ul>';

  final hintList = hints.isEmpty
      ? '<p ${_attr(_keyNoBreakMessage)}>3일 이상 이어서 쉬는 날이 아직 없어요</p>'
      : '<ul>\n${[for (final h in hints) '<li ${_attr(_keyBreakHint)}>${h.start.toIso()} ~ ${h.end.toIso()}, 연차 ${h.leaveNeeded}일이면 함께 쉬어요</li>'].join('\n')}\n</ul>';

  // JSON 안의 '<' 를 이스케이프해 문자열 값이 script 태그를 끊지 못하게 한다.
  final jsonLd = jsonEncode({
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    'name': title,
    'url': pageUrl,
  }).replaceAll('<', '${String.fromCharCode(0x5c)}u003c');

  return '''<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${_h(title)}</title>
<link rel="canonical" href="${_h(pageUrl)}">
<meta property="og:title" content="${_h(title)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${_h(pageUrl)}">
<meta property="og:locale" content="ko_KR">
<script type="application/ld+json">$jsonLd</script>
<style>
*{box-sizing:border-box}
body{margin:0;padding:1rem;max-width:40rem;font-family:sans-serif;overflow-wrap:anywhere}
a.button{display:inline-block;padding:.75rem 1.25rem;border-radius:.5rem;background:#1a73e8;color:#fff;text-decoration:none}
</style>
</head>
<body>
<h1 ${_attr(_keyPageTitle)}>${_h(title)}</h1>
<p>${_h(levelLine)}</p>
<h2>다가오는 학교 휴업일</h2>
$closureList
<h2>함께 쉬려면 쓸 연차</h2>
$hintList
<a class="button" href="${_h('/?school=${Uri.encodeQueryComponent(school.schoolCode)}')}" ${_attr(_keyCalculateLink)}>내 연차로 계산하기</a>
</body>
</html>
''';
}

String renderSchoolSitemap({
  required List<School> schools,
  required Uri siteBaseUrl,
}) {
  final urls = [
    for (final school in schools)
      '<url><loc>${_h(schoolPageUri(siteBaseUrl, school.schoolCode).toString())}</loc></url>',
  ];
  return '<?xml version="1.0" encoding="UTF-8"?>\n'
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
      '${urls.join('\n')}\n'
      '</urlset>\n';
}

Uri schoolPageUri(Uri siteBaseUrl, String schoolCode) {
  final path = siteBaseUrl.path.endsWith('/')
      ? siteBaseUrl.path.substring(0, siteBaseUrl.path.length - 1)
      : siteBaseUrl.path;
  return siteBaseUrl.replace(
    path: '$path/schools/${Uri.encodeComponent(schoolCode)}',
  );
}
