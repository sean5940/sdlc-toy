import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:sdlc_toy/holiday_planner/api/planner_api.dart';
import 'package:sdlc_toy/holiday_planner/core/planner_calendar.dart';
import 'package:sdlc_toy/holiday_planner/storage/planner_store.dart';
import 'package:sdlc_toy/holiday_planner/ui/plan_result_page.dart';
import 'package:sdlc_toy/holiday_planner/ui/ux_keys.dart';

import 'home_page_fakes.dart';

const Duration _slow = Duration(seconds: 2);

Future<void> enterLeaveDays(WidgetTester tester, String text) async {
  await tester.enterText(find.byKey(toyVentureGo01LeaveDaysInput), text);
  await tester.pump();
}

Future<void> tapCalculate(WidgetTester tester) async {
  await tester.tap(find.byKey(toyVentureGo01CalculateButton));
  await tester.pumpAndSettle();
}

String leaveDaysText(WidgetTester tester) {
  final editable = find.descendant(
    of: find.byKey(toyVentureGo01LeaveDaysInput),
    matching: find.byType(EditableText),
  );
  return tester.widget<EditableText>(editable).controller.text;
}

/// 버튼을 누르고 1초 뒤 비활성·진행 표시·안내 글자를 확인한 다음, 다시 눌러도 요청이 늘지 않는지 본다.
Future<void> expectBusyThenSingleCall(
  WidgetTester tester,
  Key button,
  String busyLabel,
  int Function() calls,
) async {
  await tester.tap(find.byKey(button));
  await tester.pump(const Duration(seconds: 1));

  expect(
    tester.widget<ButtonStyleButton>(find.byKey(button)).onPressed,
    isNull,
  );
  expect(
    find.descendant(
      of: find.byKey(button),
      matching: find.byType(CircularProgressIndicator),
    ),
    findsOneWidget,
  );
  expect(
    find.descendant(of: find.byKey(button), matching: find.text(busyLabel)),
    findsOneWidget,
  );

  await tester.tap(find.byKey(button), warnIfMissed: false);
  await tester.pumpAndSettle();

  expect(calls(), 1);
  expect(find.byType(CircularProgressIndicator), findsNothing);
}

void main() {
  late FakePlannerApi api;
  late InMemoryPlannerStore store;

  setUp(() async {
    api = FakePlannerApi()
      ..calendar = const PlannerCalendar(
        scheduleEnd: null,
        schoolClosures: {},
        holidays: {},
      );
    store = InMemoryPlannerStore();
    await store.saveSchool(school);
  });

  testWidgets('범위 밖이거나 정수가 아닌 연차로 계산하면 요청을 보내지 않고 안내가 오류 색으로 바뀐다', (
    tester,
  ) async {
    await pumpHome(tester, api: api, store: store);

    for (final input in ['-1', '26', '2.5']) {
      await enterLeaveDays(tester, input);
      await tapCalculate(tester);

      expect(api.calendarCalls, isEmpty);
      expect(find.byType(PlanResultPage), findsNothing);
      final hint = tester.widget<Text>(find.byKey(toyVentureGo01LeaveDaysHint));
      expect(hint.data, '0~25 사이 정수로 넣어 주세요');
      final context = tester.element(find.byKey(toyVentureGo01LeaveDaysHint));
      expect(hint.style?.color, Theme.of(context).colorScheme.error);
    }
  });

  testWidgets('연차 2일로 계산하면 고른 학교와 오늘 날짜로 달력을 한 번 받고 결과 화면이 열린다', (
    tester,
  ) async {
    await pumpHome(tester, api: api, store: store);

    await enterLeaveDays(tester, '2');
    await tapCalculate(tester);

    expect(api.calendarCalls, hasLength(1));
    expect(api.calendarCalls.single.school.schoolCode, '7010001');
    expect(api.calendarCalls.single.from, today);
    expect(find.byType(PlanResultPage), findsOneWidget);
  });

  testWidgets('검색 중에는 검색 버튼이 비활성이 되고 진행 표시와 안내가 보이며 다시 눌러도 요청은 한 번이다', (
    tester,
  ) async {
    store = InMemoryPlannerStore();
    api.delay = _slow;
    await pumpHome(tester, api: api, store: store);
    await tester.enterText(find.byKey(toyVentureGo01SchoolSearchInput), '예시');
    await tester.pump();

    await expectBusyThenSingleCall(
      tester,
      toyVentureGo01SchoolSearchButton,
      '찾는 중',
      () => api.searchCalls.length,
    );
  });

  testWidgets('계산 중에는 계산 버튼이 비활성이 되고 진행 표시와 안내가 보이며 다시 눌러도 요청은 한 번이다', (
    tester,
  ) async {
    api.delay = _slow;
    await pumpHome(tester, api: api, store: store);
    await enterLeaveDays(tester, '2');

    await expectBusyThenSingleCall(
      tester,
      toyVentureGo01CalculateButton,
      '계산하는 중',
      () => api.calendarCalls.length,
    );
  });

  testWidgets('계산을 누르고 응답을 기다리는 동안 다른 학교의 고르기 버튼과 검색 버튼을 누를 수 없다', (
    tester,
  ) async {
    await pumpHome(tester, api: api, store: store);
    await tester.enterText(find.byKey(toyVentureGo01SchoolSearchInput), '예시');
    await tester.pump();
    await tester.tap(find.byKey(toyVentureGo01SchoolSearchButton));
    await tester.pumpAndSettle();
    await enterLeaveDays(tester, '2');

    api.delay = _slow;
    await tester.tap(find.byKey(toyVentureGo01CalculateButton));
    await tester.pump(const Duration(seconds: 1));

    final pickButtons = find.byKey(toyVentureGo01SchoolPickButton);
    expect(pickButtons, findsNWidgets(2));
    for (final element in pickButtons.evaluate()) {
      expect((element.widget as ButtonStyleButton).onPressed, isNull);
    }
    expect(
      tester
          .widget<ButtonStyleButton>(
            find.byKey(toyVentureGo01SchoolSearchButton),
          )
          .onPressed,
      isNull,
    );

    await tester.pumpAndSettle();
  });

  testWidgets('계산이 실패하면 안내와 다시 시도가 나오고 입력은 남으며 다시 시도하면 같은 학교와 날짜로 결과가 열린다', (
    tester,
  ) async {
    api.calendarError = const PlannerServerError(statusCode: 502);
    await pumpHome(tester, api: api, store: store);
    await enterLeaveDays(tester, '2');

    await tapCalculate(tester);

    expect(
      tester.widget<Text>(find.byKey(toyVentureGo01RequestError)).data,
      '잠시 후 다시 시도해 주세요',
    );
    expect(
      find.descendant(
        of: find.byKey(toyVentureGo01RetryButton),
        matching: find.text('다시 시도'),
      ),
      findsOneWidget,
    );
    expect(find.byKey(toyVentureGo01SelectedSchoolBadge), findsOneWidget);
    expect(leaveDaysText(tester), '2');

    api.calendarError = null;
    await tester.tap(find.byKey(toyVentureGo01RetryButton));
    await tester.pumpAndSettle();

    expect(find.byType(PlanResultPage), findsOneWidget);
    expect(api.calendarCalls, hasLength(2));
    expect(
      api.calendarCalls[1].school.schoolCode,
      api.calendarCalls[0].school.schoolCode,
    );
    expect(api.calendarCalls[1].from, api.calendarCalls[0].from);
  });

  testWidgets('검색 중 연결이 끊기면 끊김 안내와 다시 시도가 나오고 검색어는 남는다', (tester) async {
    store = InMemoryPlannerStore();
    api.searchError = const PlannerOffline();
    await pumpHome(tester, api: api, store: store);
    await tester.enterText(find.byKey(toyVentureGo01SchoolSearchInput), '예시');
    await tester.pump();

    await tester.tap(find.byKey(toyVentureGo01SchoolSearchButton));
    await tester.pumpAndSettle();

    expect(
      tester.widget<Text>(find.byKey(toyVentureGo01RequestError)).data,
      '연결이 끊겼어요',
    );
    expect(find.byKey(toyVentureGo01RetryButton), findsOneWidget);
    final editable = find.descendant(
      of: find.byKey(toyVentureGo01SchoolSearchInput),
      matching: find.byType(EditableText),
    );
    expect(tester.widget<EditableText>(editable).controller.text, '예시');
  });

  testWidgets('검색이 실패한 뒤 검색어를 고쳐도 다시 시도는 실패했던 검색어로 한 번 더 부른다', (tester) async {
    store = InMemoryPlannerStore();
    api.searchError = const PlannerServerError(statusCode: 502);
    await pumpHome(tester, api: api, store: store);
    await tester.enterText(find.byKey(toyVentureGo01SchoolSearchInput), '예시');
    await tester.pump();
    await tester.tap(find.byKey(toyVentureGo01SchoolSearchButton));
    await tester.pumpAndSettle();

    await tester.enterText(find.byKey(toyVentureGo01SchoolSearchInput), '다른학교');
    await tester.pump();
    api.searchError = null;
    await tester.tap(find.byKey(toyVentureGo01RetryButton));
    await tester.pumpAndSettle();

    expect(api.searchCalls, ['예시', '예시']);
    expect(find.byKey(toyVentureGo01RequestError), findsNothing);
  });

  testWidgets('연차 칸과 계산 버튼과 실패 안내와 다시 시도가 시맨틱 식별자로 하나씩 찾아진다', (tester) async {
    final handle = tester.ensureSemantics();
    api.calendarError = const PlannerOffline();
    await pumpHome(tester, api: api, store: store);
    await enterLeaveDays(tester, '2');
    await tapCalculate(tester);

    for (final key in [
      toyVentureGo01LeaveDaysInput,
      toyVentureGo01LeaveDaysHint,
      toyVentureGo01CalculateButton,
      toyVentureGo01RequestError,
      toyVentureGo01RetryButton,
    ]) {
      expect(find.bySemanticsIdentifier(uxKeyValue(key)), findsOneWidget);
    }
    handle.dispose();
  });
}
