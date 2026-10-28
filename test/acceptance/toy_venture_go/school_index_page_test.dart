@Tags(['acceptance'])
library;

import 'package:flutter_test/flutter_test.dart';
import 'package:sdlc_toy/holiday_planner/core/break_planner.dart';
import 'package:sdlc_toy/holiday_planner/server/school_pages.dart';
import 'package:sdlc_toy/holiday_planner/ui/ux_keys.dart';

import 'fakes.dart';
import 'harness.dart';

const String _pageTitleKey = 'ux.toy_venture_go.05.page_title';
const String _closureItemKey = 'ux.toy_venture_go.05.closure_item';
const String _breakHintKey = 'ux.toy_venture_go.05.break_hint';
const String _calculateLinkKey = 'ux.toy_venture_go.05.calculate_link';

final Uri _siteBase = Uri.parse('https://example.test');

void main() {
  test('TC-toy-venture-go-017 학교별 색인 페이지가 고유 주소로 열리고 사이트맵에 있다', () async {
    final server = ServerRig();

    final page = await getPath(server.handler, '/schools/7010001');
    final pageBody = await page.readAsString();
    final sitemap = await getPath(server.handler, '/sitemap-schools.xml');
    final sitemapBody = await sitemap.readAsString();

    expect(page.statusCode, 200);
    expect(page.headers['content-type'], startsWith('text/html'));
    expect(pageBody, contains('<title>예시초등학교 재량휴업일</title>'));
    expect(textsOfUxKey(pageBody, _pageTitleKey), ['예시초등학교 재량휴업일']);
    expect(textsOfUxKey(pageBody, _closureItemKey), [
      '2027-05-03 (월)',
      '2027-05-04 (화)',
    ]);
    expect(sitemap.statusCode, 200);
    expect(
      sitemapBody,
      contains('<loc>https://example.test/schools/7010001</loc>'),
    );

    // 렌더 함수를 바로 불러도 같은 값이 나온다.
    final direct = renderSchoolIndexPage(
      school: school,
      upcomingClosures: [d(5, 3), d(5, 4)],
      hints: const [],
      siteBaseUrl: _siteBase,
    );
    expect(direct, contains('<title>예시초등학교 재량휴업일</title>'));
    expect(textsOfUxKey(direct, _closureItemKey), [
      '2027-05-03 (월)',
      '2027-05-04 (화)',
    ]);
    expect(
      renderSchoolSitemap(schools: [school], siteBaseUrl: _siteBase),
      contains('<loc>https://example.test/schools/7010001</loc>'),
    );
  });

  test('TC-toy-venture-go-018 색인 페이지에 3일 이상 구간과 필요한 연차 일수만 보인다', () async {
    final server = ServerRig();

    final page = await getPath(server.handler, '/schools/7010001');
    final body = await page.readAsString();

    expect(textsOfUxKey(body, _breakHintKey), [
      '2027-05-01 ~ 2027-05-05, 연차 2일이면 함께 쉬어요',
    ]);
    expect(body, isNot(contains('2027-05-08')));

    final hints = breakHints(
      today: today,
      scheduleEnd: d(5, 9),
      holidays: {d(5, 5)},
      schoolClosures: {d(5, 3), d(5, 4)},
    );
    expect(hints, hasLength(1));
    expect(hints.first.start, d(5, 1));
    expect(hints.first.end, d(5, 5));
    expect(hints.first.days, 5);
    expect(hints.first.leaveNeeded, 2);
  });

  testWidgets('TC-toy-venture-go-019 색인 페이지 버튼이 학교가 골라진 계산기를 연다', (
    tester,
  ) async {
    useTallView(tester);
    final html = renderSchoolIndexPage(
      school: school,
      upcomingClosures: [d(5, 3), d(5, 4)],
      hints: const [],
      siteBaseUrl: _siteBase,
    );
    final anchor = RegExp(
      '<a\\b[^>]*data-ux-key="${RegExp.escape(_calculateLinkKey)}"[^>]*>',
    ).firstMatch(html);
    expect(anchor, isNotNull, reason: '계산하기 링크가 색인 페이지에 있어야 한다');
    final href = RegExp('href="([^"]*)"').firstMatch(anchor!.group(0)!);
    expect(href?.group(1), '/?school=7010001');
    expect(textsOfUxKey(html, _calculateLinkKey), ['내 연차로 계산하기']);

    final rig = Rig();
    rig.api.lookupResult = school;
    await pumpApp(tester, rig, initialSchoolCode: '7010001');

    expect(rig.api.lookupCalls, ['7010001']);
    expect(find.byKey(toyVentureGo01SelectedSchoolBadge), findsOneWidget);
    expect(find.text('예시초등학교'), findsWidgets);
    expect(find.byKey(toyVentureGo01LeaveDaysInput), findsOneWidget);
    final saved = await rig.store.loadSchool();
    expect(saved?.schoolCode, '7010001');
  });
}
