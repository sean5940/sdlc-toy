import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:sdlc_toy/holiday_planner/core/school.dart';
import 'package:sdlc_toy/holiday_planner/storage/planner_store.dart';
import 'package:sdlc_toy/holiday_planner/ui/ux_keys.dart';

import 'home_page_fakes.dart';

Future<void> searchFor(WidgetTester tester, String query) async {
  await tester.enterText(find.byKey(toyVentureGo01SchoolSearchInput), query);
  await tester.pump();
  await tester.tap(find.byKey(toyVentureGo01SchoolSearchButton));
  await tester.pumpAndSettle();
}

/// 학교 코드 조회만 5초 늦게 끝낸다. 조회를 기다리는 사이 사용자가 학교를 고를 틈이 생긴다.
class _SlowLookupApi extends FakePlannerApi {
  @override
  Future<School?> lookupSchool(String schoolCode) async {
    await Future<void>.delayed(const Duration(seconds: 5));
    return super.lookupSchool(schoolCode);
  }
}

void main() {
  late FakePlannerApi api;
  late InMemoryPlannerStore store;

  setUp(() {
    api = FakePlannerApi();
    store = InMemoryPlannerStore();
  });

  testWidgets('두 글자를 넣고 검색하면 학교마다 이름·교육청·학교급이 한 줄씩 나온다', (tester) async {
    await pumpHome(tester, api: api, store: store);

    await searchFor(tester, '예시');

    expect(api.searchCalls, ['예시']);
    final list = find.byKey(toyVentureGo01SchoolResultList);
    for (final name in ['예시초등학교', '예시중학교', '예시고등학교']) {
      expect(
        find.descendant(of: list, matching: find.text(name)),
        findsOneWidget,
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
      );
    }
    expect(find.byKey(toyVentureGo01SchoolPickButton), findsNWidgets(3));
  });

  testWidgets('한 글자로 검색하면 요청을 보내지 않고 안내 문구가 오류 색으로 바뀐다', (tester) async {
    await pumpHome(tester, api: api, store: store);

    await searchFor(tester, '예');

    expect(api.searchCalls, isEmpty);
    final hint = tester.widget<Text>(find.byKey(toyVentureGo01SearchHint));
    expect(hint.data, '두 글자 이상 넣어 주세요');
    final context = tester.element(find.byKey(toyVentureGo01SearchHint));
    expect(hint.style?.color, Theme.of(context).colorScheme.error);
    expect(find.byKey(toyVentureGo01SchoolResultList), findsNothing);
  });

  testWidgets('검색 결과가 0건이면 빈 결과 안내가 나오고 연차 칸은 없다', (tester) async {
    api.searchResult = [];
    await pumpHome(tester, api: api, store: store);

    await searchFor(tester, '없는학교');

    expect(
      find.descendant(
        of: find.byKey(toyVentureGo01SearchEmpty),
        matching: find.text('찾는 학교가 없어요. 학교 이름을 다시 확인해 주세요'),
      ),
      findsOneWidget,
    );
    expect(find.byKey(toyVentureGo01SchoolPickButton), findsNothing);
    expect(find.byKey(toyVentureGo01LeaveDaysInput), findsNothing);
  });

  testWidgets('목록에서 학교를 고르면 배지가 하나 나오고 그 학교가 저장소에 담긴다', (tester) async {
    await pumpHome(tester, api: api, store: store);
    await searchFor(tester, '예시');

    await tester.tap(find.byKey(toyVentureGo01SchoolPickButton).first);
    await tester.pumpAndSettle();

    expect(find.byKey(toyVentureGo01SelectedSchoolBadge), findsOneWidget);
    expect(find.byKey(toyVentureGo01LeaveDaysInput), findsOneWidget);
    expect((await store.loadSchool())?.schoolCode, '7010001');
  });

  testWidgets('고른 학교가 저장된 채 다시 들어오면 배지가 남고 서버 호출과 학교 정보 전송이 없다', (
    tester,
  ) async {
    await store.saveSchool(school);
    final recorder = RecordingAnalytics();

    await pumpHome(tester, api: api, store: store, analytics: recorder);

    expect(find.byKey(toyVentureGo01SelectedSchoolBadge), findsOneWidget);
    expect(find.byKey(toyVentureGo01LeaveDaysInput), findsOneWidget);
    expect(api.totalCalls, 0);
    expect(recorder.flattenedText, isNot(contains('7010001')));
    expect(recorder.flattenedText, isNot(contains('예시초등학교')));
  });

  testWidgets('학교 코드를 들고 들어오면 그 학교를 한 번 조회해 골라 두고 저장한다', (tester) async {
    await pumpHome(
      tester,
      api: api,
      store: store,
      initialSchoolCode: '7010001',
    );

    expect(api.lookupCalls, ['7010001']);
    expect(find.byKey(toyVentureGo01SelectedSchoolBadge), findsOneWidget);
    expect(find.byKey(toyVentureGo01LeaveDaysInput), findsOneWidget);
    expect((await store.loadSchool())?.schoolCode, '7010001');
  });

  testWidgets('학교 코드 조회를 기다리는 사이 다른 학교를 고르면 늦게 온 조회 결과가 그 선택을 덮지 않는다', (
    tester,
  ) async {
    api = _SlowLookupApi();
    await pumpHome(
      tester,
      api: api,
      store: store,
      initialSchoolCode: '7010001',
    );
    await searchFor(tester, '예시');

    await tester.tap(find.byKey(toyVentureGo01SchoolPickButton).at(1));
    await tester.pumpAndSettle();
    await tester.pump(const Duration(seconds: 5));
    await tester.pumpAndSettle();

    expect(api.lookupCalls, ['7010001']);
    expect((await store.loadSchool())?.schoolCode, '7010002');
    expect(find.byKey(toyVentureGo01SelectedSchoolBadge), findsOneWidget);
    expect(find.byKey(toyVentureGo01SchoolPickButton), findsNWidgets(2));
  });

  testWidgets('검색 결과와 고른 학교 배지와 연차 칸이 시맨틱 식별자로 하나씩 찾아진다', (tester) async {
    final handle = tester.ensureSemantics();
    await pumpHome(tester, api: api, store: store);
    await searchFor(tester, '예시');

    for (final key in [
      toyVentureGo01SchoolSearchInput,
      toyVentureGo01SchoolSearchButton,
      toyVentureGo01SearchHint,
      toyVentureGo01SchoolResultList,
    ]) {
      expect(find.bySemanticsIdentifier(uxKeyValue(key)), findsOneWidget);
    }
    expect(
      find.bySemanticsIdentifier(uxKeyValue(toyVentureGo01SchoolPickButton)),
      findsNWidgets(3),
    );

    await tester.tap(find.byKey(toyVentureGo01SchoolPickButton).first);
    await tester.pumpAndSettle();

    for (final key in [
      toyVentureGo01SelectedSchoolBadge,
      toyVentureGo01LeaveDaysInput,
    ]) {
      expect(find.bySemanticsIdentifier(uxKeyValue(key)), findsOneWidget);
    }
    handle.dispose();
  });

  testWidgets('검색 결과가 0건이면 빈 결과 안내가 시맨틱 식별자로 찾아진다', (tester) async {
    final handle = tester.ensureSemantics();
    api.searchResult = [];
    await pumpHome(tester, api: api, store: store);

    await searchFor(tester, '없는학교');

    expect(
      find.bySemanticsIdentifier(uxKeyValue(toyVentureGo01SearchEmpty)),
      findsOneWidget,
    );
    handle.dispose();
  });
}
