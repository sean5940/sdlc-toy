import 'package:flutter_test/flutter_test.dart';
import 'package:sdlc_toy/holiday_planner/core/break_planner.dart';
import 'package:sdlc_toy/holiday_planner/core/calendar_date.dart';

CalendarDate d(int month, int day) => CalendarDate(2027, month, day);

/// AC-006 자료. 오늘은 05-01 토요일이고 05-03, 05-04 가 학교 휴업일, 05-05 가 공휴일이다.
BreakPlan? plan006(int leaveDays, {CalendarDate? today}) => planBreak(
  today: today ?? d(5, 1),
  scheduleEnd: d(5, 9),
  holidays: {d(5, 5)},
  schoolClosures: {d(5, 3), d(5, 4)},
  leaveDays: leaveDays,
);

void main() {
  group('AC-006 자료의 연차별 구간', () {
    test('연차 2일이면 05-01 부터 05-05 까지 5일이고 연차는 05-03, 05-04 에 쓴다', () {
      final plan = plan006(2)!;
      expect([plan.start, plan.end, plan.days], [d(5, 1), d(5, 5), 5]);
      expect(plan.leaveDates, [d(5, 3), d(5, 4)]);
    });

    test('연차 1일이면 05-01 부터 05-03 까지이고 연차는 05-03 에 쓴다', () {
      final plan = plan006(1)!;
      expect([plan.start, plan.end], [d(5, 1), d(5, 3)]);
      expect(plan.leaveDates, [d(5, 3)]);
    });

    test('연차 0일이면 길이가 같은 두 주말 중 이른 05-01 부터 05-02 까지가 나온다', () {
      final plan = plan006(0)!;
      expect([plan.start, plan.end], [d(5, 1), d(5, 2)]);
      expect(plan.leaveDates, isEmpty);
    });

    test('연차 5일을 넣어도 수업일이 구간을 끊어 연차 2일만 쓴다', () {
      final plan = plan006(5)!;
      expect([plan.start, plan.end, plan.leaveUsed], [d(5, 1), d(5, 5), 2]);
    });

    test('연차가 음수여도 예외 없이 연차 0일과 같은 구간이 나온다', () {
      expect(plan006(-1), plan006(0));
    });
  });

  group('계산 기간', () {
    test('학사일정 마지막 날이 05-04 면 연차가 넉넉해도 구간이 05-04 에서 끝난다', () {
      final plan = planBreak(
        today: d(5, 1),
        scheduleEnd: d(5, 4),
        holidays: {d(5, 5), d(5, 9)},
        schoolClosures: {d(5, 3), d(5, 4)},
        leaveDays: 25,
      )!;
      expect([plan.end, plan.days], [d(5, 4), 4]);
    });

    test('학사일정 마지막 날이 null 이면 구간이 없다', () {
      final plan = planBreak(
        today: d(5, 1),
        scheduleEnd: null,
        holidays: {d(5, 5)},
        schoolClosures: const {},
        leaveDays: 2,
      );
      expect(plan, isNull);
    });

    test('학사일정 마지막 날이 오늘보다 이르면 구간이 없다', () {
      final plan = planBreak(
        today: d(5, 1),
        scheduleEnd: d(4, 30),
        holidays: {d(5, 5)},
        schoolClosures: const {},
        leaveDays: 2,
      );
      expect(plan, isNull);
    });

    test('오늘이 05-02 면 05-01 은 빠지고 05-02 부터 05-05 까지 4일이 나온다', () {
      final plan = plan006(2, today: d(5, 2))!;
      expect([plan.start, plan.end, plan.days], [d(5, 2), d(5, 5), 4]);
    });

    test('기간이 평일 수업일뿐이라 쉬는 날이 없으면 구간이 없다', () {
      final plan = planBreak(
        today: d(5, 3),
        scheduleEnd: d(5, 7),
        holidays: const {},
        schoolClosures: const {},
        leaveDays: 25,
      );
      expect(plan, isNull);
    });
  });
}
