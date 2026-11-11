import 'package:flutter_test/flutter_test.dart';
import 'package:sdlc_toy/holiday_planner/core/calendar_date.dart';
import 'package:sdlc_toy/holiday_planner/core/planner_calendar.dart';
import 'package:sdlc_toy/holiday_planner/core/school.dart';

CalendarDate d(int month, int day) => CalendarDate(2027, month, day);

void main() {
  group('School', () {
    const school = School(
      schoolCode: '7010001',
      officeCode: 'B10',
      officeName: '서울특별시교육청',
      name: '예시초등학교',
      level: SchoolLevel.elementary,
    );

    test('학교급이 알 수 없는 이름이면 FormatException 이 난다', () {
      final json = {...school.toJson(), 'level': 'university'};
      expect(() => School.fromJson(json), throwsA(isA<FormatException>()));
    });

    test('학교 이름 키가 없으면 FormatException 이 난다', () {
      final json = {...school.toJson()}..remove('name');
      expect(() => School.fromJson(json), throwsA(isA<FormatException>()));
    });
  });

  group('PlannerCalendar', () {
    test('학사일정 마지막 날이 null 인 자료를 toJson 후 fromJson 해도 null 로 남는다', () {
      const calendar = PlannerCalendar(
        scheduleEnd: null,
        schoolClosures: {},
        holidays: {},
      );
      expect(PlannerCalendar.fromJson(calendar.toJson()).scheduleEnd, isNull);
    });

    test('날짜 집합을 JSON 으로 내면 이른 날짜부터 ISO 문자열로 나온다', () {
      final calendar = PlannerCalendar(
        scheduleEnd: null,
        schoolClosures: {d(5, 4), d(5, 3)},
        holidays: const {},
      );
      expect(calendar.toJson()['schoolClosures'], ['2027-05-03', '2027-05-04']);
    });

    test('날짜 목록 자리에 문자열이 들어 있으면 FormatException 이 난다', () {
      final json = {
        'scheduleEnd': null,
        'schoolClosures': '2027-05-03',
        'holidays': <String>[],
      };
      expect(
        () => PlannerCalendar.fromJson(json),
        throwsA(isA<FormatException>()),
      );
    });
  });

  group('ClosureOverrides', () {
    test('뺀 날 05-04 를 적용하면 학교 휴업일 05-03 과 05-04 중 05-03 만 남는다', () {
      final result = const ClosureOverrides().remove(d(5, 4)).apply({
        d(5, 3),
        d(5, 4),
      });
      expect(result, {d(5, 3)});
    });

    test('더한 날 05-06 을 적용하면 기존 휴업일에 05-06 이 합쳐진다', () {
      final result = const ClosureOverrides().add(d(5, 6)).apply({d(5, 3)});
      expect(result, {d(5, 3), d(5, 6)});
    });

    test('뺀 날을 다시 더하면 뺀 기록이 지워져 원래 휴업일이 그대로 남는다', () {
      final overrides = const ClosureOverrides().remove(d(5, 4)).add(d(5, 4));
      expect(overrides.removed, isEmpty);
      expect(overrides.added, isEmpty);
    });

    test('더한 날을 다시 빼면 더한 기록이 지워져 아무 보정도 남지 않는다', () {
      final overrides = const ClosureOverrides().add(d(5, 6)).remove(d(5, 6));
      expect(overrides.added, isEmpty);
      expect(overrides.removed, isEmpty);
    });

    test('added 와 removed 를 JSON 으로 내고 다시 읽으면 같은 날짜들이 복원된다', () {
      final overrides = const ClosureOverrides().add(d(5, 6)).remove(d(5, 4));
      final restored = ClosureOverrides.fromJson(overrides.toJson());
      expect(restored.added, {d(5, 6)});
      expect(restored.removed, {d(5, 4)});
    });

    test('added 와 removed 키가 없는 오래된 값을 읽으면 빈 보정이 된다', () {
      final restored = ClosureOverrides.fromJson(const {});
      expect(restored.added, isEmpty);
      expect(restored.removed, isEmpty);
    });
  });
}
