import 'package:flutter_test/flutter_test.dart';
import 'package:sdlc_toy/holiday_planner/core/break_planner.dart';
import 'package:sdlc_toy/holiday_planner/core/calendar_date.dart';
import 'package:sdlc_toy/holiday_planner/core/school.dart';
import 'package:sdlc_toy/holiday_planner/server/school_pages.dart';

const School _school = School(
  schoolCode: '7010001',
  officeCode: 'B10',
  officeName: '서울특별시교육청',
  name: '예시초등학교',
  level: SchoolLevel.elementary,
);

const String _pageTitleKey = 'ux.toy_venture_go.05.page_title';
const String _closureItemKey = 'ux.toy_venture_go.05.closure_item';
const String _breakHintKey = 'ux.toy_venture_go.05.break_hint';
const String _calculateLinkKey = 'ux.toy_venture_go.05.calculate_link';
const String _noClosureKey = 'ux.toy_venture_go.05.no_closure_message';
const String _noBreakKey = 'ux.toy_venture_go.05.no_break_message';

final Uri _siteBase = Uri.parse('https://example.test');

const List<CalendarDate> _closures = [
  CalendarDate(2027, 5, 3),
  CalendarDate(2027, 5, 4),
];

const List<BreakHint> _hints = [
  BreakHint(
    start: CalendarDate(2027, 5, 1),
    end: CalendarDate(2027, 5, 5),
    days: 5,
    leaveNeeded: 2,
  ),
];

String _render({
  School school = _school,
  List<CalendarDate> closures = _closures,
  List<BreakHint> hints = _hints,
}) => renderSchoolIndexPage(
  school: school,
  upcomingClosures: closures,
  hints: hints,
  siteBaseUrl: _siteBase,
);

/// 인수 테스트의 textsOfUxKey 와 같은 방식으로 Key 가 달린 요소의 글자를 읽는다.
List<String> _textsOf(String html, String key) {
  final pattern = RegExp(
    '<([a-zA-Z0-9]+)[^>]*data-ux-key="${RegExp.escape(key)}"[^>]*>(.*?)</\\1>',
    dotAll: true,
  );
  return [
    for (final m in pattern.allMatches(html))
      m.group(2)!.replaceAll(RegExp('<[^>]*>'), '').trim(),
  ];
}

void main() {
  test('TC-017 휴업일이 있으면 제목과 학교 줄과 휴업일 줄이 요일과 함께 나온다', () {
    final html = _render();

    expect(html, contains('<title>예시초등학교 재량휴업일</title>'));
    expect(_textsOf(html, _pageTitleKey), ['예시초등학교 재량휴업일']);
    expect(html, contains('<p>서울특별시교육청 · 초등학교</p>'));
    expect(_textsOf(html, _closureItemKey), [
      '2027-05-03 (월)',
      '2027-05-04 (화)',
    ]);
  });

  test('TC-018 3일 이상 구간이 있으면 구간과 필요한 연차 일수가 한 줄로 나온다', () {
    final html = _render();

    expect(_textsOf(html, _breakHintKey), [
      '2027-05-01 ~ 2027-05-05, 연차 2일이면 함께 쉬어요',
    ]);
  });

  test('휴업일과 구간이 모두 없으면 두 안내 문구가 나오고 목록은 만들지 않는다', () {
    final html = _render(closures: const [], hints: const []);

    expect(_textsOf(html, _noClosureKey), ['다가오는 학교 휴업일이 아직 없어요']);
    expect(_textsOf(html, _noBreakKey), ['3일 이상 이어서 쉬는 날이 아직 없어요']);
    expect(_textsOf(html, _closureItemKey), isEmpty);
    expect(_textsOf(html, _breakHintKey), isEmpty);
    expect(html, isNot(contains('<ul>')));
    expect(_textsOf(html, _pageTitleKey), ['예시초등학교 재량휴업일']);
    expect(_textsOf(html, _calculateLinkKey), ['내 연차로 계산하기']);
  });

  test('TC-019 계산하기 링크는 학교 코드가 담긴 계산기 주소를 가리킨다', () {
    final html = _render();

    final anchor = RegExp(
      '<a\\b[^>]*data-ux-key="${RegExp.escape(_calculateLinkKey)}"[^>]*>',
    ).firstMatch(html);
    expect(anchor, isNotNull);
    final href = RegExp('href="([^"]*)"').firstMatch(anchor!.group(0)!);
    expect(href?.group(1), '/?school=7010001');
    expect(_textsOf(html, _calculateLinkKey), ['내 연차로 계산하기']);
  });

  test('학교 이름에 꺾쇠와 앰퍼샌드가 있으면 본문과 제목에서 이스케이프된다', () {
    const risky = School(
      schoolCode: '7010001',
      officeCode: 'B10',
      officeName: '서울특별시교육청',
      name: '<b>가&나</b>',
      level: SchoolLevel.elementary,
    );

    final html = _render(school: risky);

    expect(html, isNot(contains('<b>')));
    expect(html, contains('<title>&lt;b&gt;가&amp;나&lt;/b&gt; 재량휴업일</title>'));
    expect(_textsOf(html, _pageTitleKey), ['&lt;b&gt;가&amp;나&lt;/b&gt; 재량휴업일']);
  });

  test('학교 이름에 script 닫는 태그가 있어도 script 요소는 구조화 데이터 하나뿐이다', () {
    const risky = School(
      schoolCode: '7010001',
      officeCode: 'B10',
      officeName: '서울특별시교육청',
      name: '</script><script>x()</script>',
      level: SchoolLevel.elementary,
    );

    final html = _render(school: risky);

    expect(RegExp('<script').allMatches(html), hasLength(1));
    expect(RegExp('</script>').allMatches(html), hasLength(1));
  });

  test('학교가 여럿이면 사이트맵에 학교마다 주소가 한 줄씩 나온다', () {
    const other = School(
      schoolCode: '7010002',
      officeCode: 'B10',
      officeName: '서울특별시교육청',
      name: '다른중학교',
      level: SchoolLevel.middle,
    );

    final xml = renderSchoolSitemap(
      schools: const [_school, other],
      siteBaseUrl: _siteBase,
    );

    expect(xml, contains('<loc>https://example.test/schools/7010001</loc>'));
    expect(xml, contains('<loc>https://example.test/schools/7010002</loc>'));
    expect(
      xml,
      contains('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'),
    );
  });

  test('사이트 주소 끝에 슬래시가 있어도 학교 주소에 슬래시가 겹치지 않는다', () {
    expect(
      schoolPageUri(Uri.parse('https://example.test/'), '7010001').toString(),
      'https://example.test/schools/7010001',
    );
    expect(
      schoolPageUri(Uri.parse('https://example.test'), '7010001').toString(),
      'https://example.test/schools/7010001',
    );
  });
}
