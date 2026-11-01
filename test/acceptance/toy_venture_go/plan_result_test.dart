@Tags(['acceptance'])
library;

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:sdlc_toy/holiday_planner/core/break_planner.dart';
import 'package:sdlc_toy/holiday_planner/core/calendar_date.dart';
import 'package:sdlc_toy/holiday_planner/core/planner_calendar.dart';
import 'package:sdlc_toy/holiday_planner/ui/ux_keys.dart';

import 'fakes.dart';
import 'harness.dart';

/// planBreak 결과가 null 이면 단언 실패로 끝내고, 아니면 null 이 아닌 값을 돌려준다.
BreakPlan expectPlan(BreakPlan? plan) {
  expect(plan, isNotNull, reason: '이 자료에서는 추천 구간이 나와야 한다');
  return plan!;
}

/// AC-006 자료로 순수 함수를 부른다.
BreakPlan? plan006(int leaveDays) => planBreak(
  today: today,
  scheduleEnd: d(5, 9),
  holidays: {d(5, 5)},
  schoolClosures: {d(5, 3), d(5, 4)},
  leaveDays: leaveDays,
);

bool isInside(Rect inner, Rect outer) =>
    inner.left >= outer.left &&
    inner.top >= outer.top &&
    inner.right <= outer.right &&
    inner.bottom <= outer.bottom;

void main() {
  testWidgets('TC-toy-venture-go-006 연차 2일로 휴업일 둘을 이어 5일 구간이 나온다', (
    tester,
  ) async {
    useTallView(tester);
    await openResult(tester, Rig(), 2);

    expect(
      textOf(tester, toyVentureGo02BreakRange),
      '2027-05-01 ~ 2027-05-05, 5일',
    );
    expect(textOf(tester, toyVentureGo02LeaveDates), '2027-05-03, 2027-05-04');

    final plan = expectPlan(plan006(2));
    expect(plan.start, d(5, 1));
    expect(plan.end, d(5, 5));
    expect(plan.days, 5);
    expect(plan.leaveDates, [d(5, 3), d(5, 4)]);
  });

  testWidgets('TC-toy-venture-go-007 연차 1일이면 그 안에서 가장 긴 3일 구간이 나온다', (
    tester,
  ) async {
    useTallView(tester);
    await openResult(tester, Rig(), 1);

    expect(
      textOf(tester, toyVentureGo02BreakRange),
      '2027-05-01 ~ 2027-05-03, 3일',
    );
    expect(textOf(tester, toyVentureGo02LeaveDates), '2027-05-03');

    final plan = expectPlan(plan006(1));
    expect(plan.start, d(5, 1));
    expect(plan.end, d(5, 3));
    expect(plan.leaveDates, [d(5, 3)]);
  });

  testWidgets('TC-toy-venture-go-008 연차 0일이면 길이가 같은 두 구간 가운데 이른 구간이 나온다', (
    tester,
  ) async {
    useTallView(tester);
    await openResult(tester, Rig(), 0);

    expect(
      textOf(tester, toyVentureGo02BreakRange),
      '2027-05-01 ~ 2027-05-02, 2일',
    );
    expect(textOf(tester, toyVentureGo02LeaveDates), '');
    expect(textOf(tester, toyVentureGo02LeaveUsed), '연차 0일 사용');

    final plan = expectPlan(plan006(0));
    expect(plan.start, d(5, 1));
    expect(plan.end, d(5, 2));
    expect(plan.leaveDates, isEmpty);
  });

  testWidgets('TC-toy-venture-go-009 연차가 남아도 수업일에는 연차를 쓰지 않는다', (tester) async {
    useTallView(tester);
    await openResult(tester, Rig(), 5);

    expect(
      textOf(tester, toyVentureGo02BreakRange),
      '2027-05-01 ~ 2027-05-05, 5일',
    );
    expect(textOf(tester, toyVentureGo02LeaveUsed), '연차 2일 사용');
    final leaveDates = textOf(tester, toyVentureGo02LeaveDates)!;
    expect(leaveDates, isNot(contains('2027-05-06')));
    expect(leaveDates, isNot(contains('2027-05-07')));

    expect(expectPlan(plan006(5)).leaveUsed, 2);
  });

  testWidgets('TC-toy-venture-go-010 결과 화면 첫 화면에 구간·연차 날짜·쓴 일수가 함께 보인다', (
    tester,
  ) async {
    useViewSize(tester, const Size(390, 844));
    await openResult(tester, Rig(), 2);

    expect(
      textOf(tester, toyVentureGo02BreakRange),
      '2027-05-01 ~ 2027-05-05, 5일',
    );
    expect(textOf(tester, toyVentureGo02LeaveDates), '2027-05-03, 2027-05-04');
    expect(textOf(tester, toyVentureGo02LeaveUsed), '연차 2일 사용');

    const firstScreen = Rect.fromLTWH(0, 0, 390, 844);
    for (final key in [
      toyVentureGo02BreakRange,
      toyVentureGo02LeaveDates,
      toyVentureGo02LeaveUsed,
    ]) {
      final rect = tester.getRect(find.byKey(key));
      expect(
        isInside(rect, firstScreen),
        isTrue,
        reason: '$key 가 첫 화면 밖($rect)에 있다',
      );
    }
  });

  testWidgets('TC-toy-venture-go-011 학사일정 자료 뒤 날짜는 미공개로 표시하고 계산에서 뺀다', (
    tester,
  ) async {
    useTallView(tester);
    final calendar = PlannerCalendar(
      scheduleEnd: d(5, 4),
      schoolClosures: {d(5, 3), d(5, 4)},
      holidays: {d(5, 5), d(5, 9)},
    );
    await openResult(tester, Rig(), 2, calendar: calendar);

    expect(find.text('2027-05-05 이후'), findsOneWidget);
    expect(textOf(tester, toyVentureGo02UnpublishedLabel), '학사일정 미공개');
    expect(
      textOf(tester, toyVentureGo02BreakRange),
      '2027-05-01 ~ 2027-05-04, 4일',
    );

    final plan = expectPlan(
      planBreak(
        today: today,
        scheduleEnd: d(5, 4),
        holidays: {d(5, 5), d(5, 9)},
        schoolClosures: {d(5, 3), d(5, 4)},
        leaveDays: 25,
      ),
    );
    expect(plan.end.compareTo(d(5, 4)), lessThanOrEqualTo(0));

    // 날짜 칸 띠도 계산 기간 뒤(05-05~)를 휴일이나 수업으로 그리지 않고 빈 칸으로 둔다.
    final shownPlan = expectPlan(
      planBreak(
        today: today,
        scheduleEnd: d(5, 4),
        holidays: {d(5, 5), d(5, 9)},
        schoolClosures: {d(5, 3), d(5, 4)},
        leaveDays: 2,
      ),
    );
    expect(stripDates(shownPlan, d(5, 4)), [
      d(5, 1),
      d(5, 2),
      d(5, 3),
      d(5, 4),
      null,
      null,
      null,
    ]);
    DayKind kindOf(CalendarDate date) => dayKind(
      date,
      holidays: {d(5, 5), d(5, 9)},
      schoolClosures: {d(5, 3), d(5, 4)},
    );
    expect(kindOf(d(5, 1)), DayKind.weekend);
    expect(kindOf(d(5, 2)), DayKind.weekend);
    expect(kindOf(d(5, 3)), DayKind.closure);
    expect(kindOf(d(5, 9)), DayKind.holiday, reason: '일요일 공휴일은 공휴일로 본다');
  });

  testWidgets('TC-toy-venture-go-012 계산할 학사일정이 없으면 빈 결과 안내만 보인다', (
    tester,
  ) async {
    useTallView(tester);
    final calendar = PlannerCalendar(
      scheduleEnd: null,
      schoolClosures: {},
      holidays: {d(5, 5)},
    );
    await openResult(tester, Rig(), 2, calendar: calendar);

    expect(
      textOf(tester, toyVentureGo02NoScheduleMessage),
      '이 학교의 다음 학사일정이 아직 공개되지 않았어요',
    );
    expect(find.byKey(toyVentureGo02BreakRange), findsNothing);
    expect(find.byKey(toyVentureGo02LeaveDates), findsNothing);
    expect(find.byKey(toyVentureGo02LeaveUsed), findsNothing);

    expect(
      planBreak(
        today: today,
        scheduleEnd: null,
        holidays: {d(5, 5)},
        schoolClosures: {},
        leaveDays: 2,
      ),
      isNull,
    );
    expect(
      planBreak(
        today: today,
        scheduleEnd: d(4, 30),
        holidays: {d(5, 5)},
        schoolClosures: {},
        leaveDays: 2,
      ),
      isNull,
    );
  });
}
