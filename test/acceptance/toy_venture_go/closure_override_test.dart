@Tags(['acceptance'])
library;

import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:sdlc_toy/holiday_planner/core/break_planner.dart';
import 'package:sdlc_toy/holiday_planner/core/planner_calendar.dart';
import 'package:sdlc_toy/holiday_planner/ui/ux_keys.dart';

import 'fakes.dart';
import 'harness.dart';

void main() {
  testWidgets('TC-toy-venture-go-013 휴업일 둘을 더하면 9일 구간으로 바뀌고 다시 들어와도 남는다', (
    tester,
  ) async {
    useTallView(tester);
    final rig = Rig();
    await openResult(tester, rig, 4);
    expect(
      textOf(tester, toyVentureGo02BreakRange),
      '2027-05-01 ~ 2027-05-05, 5일',
    );
    final callsBefore = rig.api.calendarCalls.length;

    await tapClosureButton(
      tester,
      '2027-05-06',
      toyVentureGo02ClosureAddButton,
    );
    await tapClosureButton(
      tester,
      '2027-05-07',
      toyVentureGo02ClosureAddButton,
    );

    expect(
      textOf(tester, toyVentureGo02BreakRange),
      '2027-05-01 ~ 2027-05-09, 9일',
    );
    expect(
      textOf(tester, toyVentureGo02LeaveDates),
      '2027-05-03, 2027-05-04, 2027-05-06, 2027-05-07',
    );
    expect(rig.api.calendarCalls.length, callsBefore);
    final overrides = await rig.store.loadOverrides('7010001');
    expect(overrides.added, {d(5, 6), d(5, 7)});

    // 7일 넘는 구간의 띠는 칸을 숨기지 않고 두 줄(열네 칸)로 쌓는다.
    expect(find.text('함께 쉬는 9일'), findsOneWidget);
    final plan = planBreak(
      today: today,
      scheduleEnd: cal006.scheduleEnd,
      holidays: cal006.holidays,
      schoolClosures: {...cal006.schoolClosures, d(5, 6), d(5, 7)},
      leaveDays: 4,
    );
    expect(plan, isNotNull, reason: '보정 뒤 자료에서는 추천 구간이 나와야 한다');
    expect(stripDates(plan!, d(5, 9)), [
      for (var day = 1; day <= 9; day++) d(5, day),
      for (var i = 0; i < 5; i++) null,
    ]);

    await tester.pumpWidget(const SizedBox());
    await openResult(tester, Rig(store: rig.store), 4);
    expect(
      textOf(tester, toyVentureGo02BreakRange),
      '2027-05-01 ~ 2027-05-09, 9일',
    );
  });

  testWidgets('TC-toy-venture-go-014 휴업일 하나를 빼면 그날을 아이 휴일로 보지 않는다', (
    tester,
  ) async {
    useTallView(tester);
    final rig = Rig();
    await openResult(tester, rig, 2);

    await tapClosureButton(
      tester,
      '2027-05-04',
      toyVentureGo02ClosureRemoveButton,
    );

    expect(
      textOf(tester, toyVentureGo02BreakRange),
      '2027-05-01 ~ 2027-05-03, 3일',
    );
    expect(textOf(tester, toyVentureGo02LeaveDates), '2027-05-03');
    final overrides = await rig.store.loadOverrides('7010001');
    expect(overrides.removed, {d(5, 4)});
    expect(const ClosureOverrides().remove(d(5, 4)).apply({d(5, 3), d(5, 4)}), {
      d(5, 3),
    });
  });
}
