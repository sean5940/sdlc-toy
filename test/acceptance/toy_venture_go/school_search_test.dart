@Tags(['acceptance'])
library;

import 'package:flutter_test/flutter_test.dart';
import 'package:sdlc_toy/holiday_planner/core/validation.dart';
import 'package:sdlc_toy/holiday_planner/ui/ux_keys.dart';

import 'harness.dart';

void main() {
  testWidgets('TC-toy-venture-go-001 두 글자 검색이면 학교마다 이름·교육청·학교급이 한 줄씩 보인다', (
    tester,
  ) async {
    useTallView(tester);
    final rig = Rig();
    await pumpApp(tester, rig);

    await searchSchoolsFor(tester, '예시');

    expect(rig.api.searchCalls, ['예시']);
    final list = find.byKey(toyVentureGo01SchoolResultList);
    expect(list, findsOneWidget);
    for (final name in ['예시초등학교', '예시중학교', '예시고등학교']) {
      expect(
        find.descendant(of: list, matching: find.text(name)),
        findsOneWidget,
        reason: '$name 줄이 하나 있어야 한다',
      );
    }
    expect(
      find.descendant(of: list, matching: find.text('서울특별시교육청')),
      findsNWidgets(3),
    );
    for (final label in ['초등학교', '중학교', '고등학교']) {
      expect(
        find.descendant(of: list, matching: find.text(label)),
        findsOneWidget,
        reason: '$label 표시가 하나 있어야 한다',
      );
    }
    expect(find.byKey(toyVentureGo01SchoolPickButton), findsNWidgets(3));
  });

  testWidgets('TC-toy-venture-go-002 한 글자로는 검색 요청이 가지 않고 두 글자 안내가 보인다', (
    tester,
  ) async {
    useTallView(tester);
    final rig = Rig();
    await pumpApp(tester, rig);

    await searchSchoolsFor(tester, '예');

    expect(rig.api.searchCalls, isEmpty);
    expect(textOf(tester, toyVentureGo01SearchHint), '두 글자 이상 넣어 주세요');
    expect(find.byKey(toyVentureGo01SchoolResultList), findsNothing);

    expect(isSearchableQuery('예'), isFalse);
    expect(isSearchableQuery(' 예시 '), isTrue);

    final server = ServerRig();
    final body = await tester.runAsync(() async {
      final response = await postJson(server.handler, '/api/schools/search', {
        'query': '예',
      });
      return (response.statusCode, decodeBody(await response.readAsString()));
    });
    expect(body!.$1, 400);
    expect(body.$2, {'error': 'query_too_short'});
    expect(server.neis.searchCalls, isEmpty);
  });

  testWidgets('TC-toy-venture-go-003 검색 결과가 0건이면 빈 결과 안내가 보인다', (tester) async {
    useTallView(tester);
    final rig = Rig();
    rig.api.searchResult = [];
    await pumpApp(tester, rig);

    await searchSchoolsFor(tester, '없는학교');

    expect(
      textIn(toyVentureGo01SearchEmpty, '찾는 학교가 없어요. 학교 이름을 다시 확인해 주세요'),
      findsOneWidget,
    );
    expect(find.byKey(toyVentureGo01SchoolPickButton), findsNothing);
  });

  testWidgets(
    'TC-toy-venture-go-004 고른 학교가 다시 들어와도 골라져 있고 그사이 학교 정보가 밖으로 나가지 않는다',
    (tester) async {
      useTallView(tester);
      final rig = Rig();
      await pumpApp(tester, rig);
      await searchSchoolsFor(tester, '예시');

      await tapInRow(tester, '예시초등학교', toyVentureGo01SchoolPickButton);

      expect(find.byKey(toyVentureGo01SelectedSchoolBadge), findsOneWidget);
      expect((await rig.store.loadSchool())?.schoolCode, '7010001');

      final again = await reenter(tester, rig);

      expect(find.byKey(toyVentureGo01SelectedSchoolBadge), findsOneWidget);
      expect(find.text('예시초등학교'), findsWidgets);
      expect(find.byKey(toyVentureGo01LeaveDaysInput), findsOneWidget);
      expect(again.api.totalCalls, 0);
      expect(again.recorder.flattenedText, isNot(contains('7010001')));
      expect(again.recorder.flattenedText, isNot(contains('예시초등학교')));
    },
  );
}
