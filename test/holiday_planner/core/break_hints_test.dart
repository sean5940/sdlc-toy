import 'package:flutter_test/flutter_test.dart';
import 'package:sdlc_toy/holiday_planner/core/break_planner.dart';
import 'package:sdlc_toy/holiday_planner/core/calendar_date.dart';

CalendarDate d(int month, int day) => CalendarDate(2027, month, day);

/// AC-006 자료. 오늘은 05-01 토요일이고 05-03, 05-04 가 학교 휴업일, 05-05 가 공휴일이다.
List<BreakHint> hints006({int minDays = 3, CalendarDate? scheduleEnd}) =>
    breakHints(
      today: d(5, 1),
      scheduleEnd: scheduleEnd ?? d(5, 9),
      holidays: {d(5, 5)},
      schoolClosures: {d(5, 3), d(5, 4)},
      minDays: minDays,
    );

void main() {
  group('breakHints', () {
    test('AC-006 자료에서는 05-01 부터 05-05 까지 5일, 연차 2일인 힌트 하나만 나온다', () {
      expect(hints006(), [
        BreakHint(start: d(5, 1), end: d(5, 5), days: 5, leaveNeeded: 2),
      ]);
    });

    test('최소 일수를 2로 낮추면 05-08 부터 05-09 까지 주말 힌트가 더해진다', () {
      expect(hints006(minDays: 2), [
        BreakHint(start: d(5, 1), end: d(5, 5), days: 5, leaveNeeded: 2),
        BreakHint(start: d(5, 8), end: d(5, 9), days: 2, leaveNeeded: 0),
      ]);
    });

    test('학사일정 마지막 날이 05-03 이면 구간이 05-03 에서 잘려 3일, 연차 1일이다', () {
      expect(hints006(scheduleEnd: d(5, 3)), [
        BreakHint(start: d(5, 1), end: d(5, 3), days: 3, leaveNeeded: 1),
      ]);
    });

    test('학사일정 마지막 날이 null 이면 힌트가 없다', () {
      final hints = breakHints(
        today: d(5, 1),
        scheduleEnd: null,
        holidays: {d(5, 5)},
        schoolClosures: {d(5, 3), d(5, 4)},
      );
      expect(hints, isEmpty);
    });
  });

  group('upcomingClosures', () {
    test('주말 휴업일은 빠지고 평일 휴업일만 오름차순으로 나온다', () {
      final closures = upcomingClosures(
        today: d(5, 1),
        scheduleEnd: d(5, 9),
        schoolClosures: {d(5, 4), d(5, 8), d(5, 3), d(5, 2)},
      );
      expect(closures, [d(5, 3), d(5, 4)]);
    });

    test('오늘 이전과 학사일정 마지막 날 이후의 휴업일은 빠진다', () {
      final closures = upcomingClosures(
        today: d(5, 3),
        scheduleEnd: d(5, 4),
        schoolClosures: {d(4, 30), d(5, 3), d(5, 4), d(5, 7)},
      );
      expect(closures, [d(5, 3), d(5, 4)]);
    });

    test('학사일정 마지막 날이 null 이면 휴업일이 없다', () {
      final closures = upcomingClosures(
        today: d(5, 1),
        scheduleEnd: null,
        schoolClosures: {d(5, 3)},
      );
      expect(closures, isEmpty);
    });
  });
}
