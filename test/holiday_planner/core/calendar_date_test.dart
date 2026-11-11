import 'package:flutter_test/flutter_test.dart';
import 'package:sdlc_toy/holiday_planner/core/calendar_date.dart';

void main() {
  group('CalendarDate.parse', () {
    test('YYYY-MM-DD 문자열을 넣으면 같은 연월일의 날짜가 나온다', () {
      expect(CalendarDate.parse('2027-05-01'), const CalendarDate(2027, 5, 1));
    });

    test('월이나 일이 한 자리인 문자열을 넣으면 FormatException 이 난다', () {
      expect(
        () => CalendarDate.parse('2027-5-1'),
        throwsA(isA<FormatException>()),
      );
    });

    test('달력에 없는 2월 30일을 넣으면 FormatException 이 난다', () {
      expect(
        () => CalendarDate.parse('2027-02-30'),
        throwsA(isA<FormatException>()),
      );
    });

    test('빈 문자열을 넣으면 FormatException 이 난다', () {
      expect(() => CalendarDate.parse(''), throwsA(isA<FormatException>()));
    });

    test('윤년의 2월 29일을 넣으면 그 날짜가 나온다', () {
      expect(CalendarDate.parse('2028-02-29'), const CalendarDate(2028, 2, 29));
    });
  });

  group('CalendarDate.toIso', () {
    test('한 자리 월과 일은 앞에 0을 붙여 적는다', () {
      expect(const CalendarDate(2027, 5, 1).toIso(), '2027-05-01');
    });
  });

  group('CalendarDate.addDays', () {
    test('월말에 하루를 더하면 다음 달 1일이 된다', () {
      expect(
        const CalendarDate(2027, 4, 30).addDays(1),
        const CalendarDate(2027, 5, 1),
      );
    });

    test('연말에 하루를 더하면 다음 해 1월 1일이 된다', () {
      expect(
        const CalendarDate(2027, 12, 31).addDays(1),
        const CalendarDate(2028, 1, 1),
      );
    });

    test('윤년 2월 28일에 하루를 더하면 2월 29일이 된다', () {
      expect(
        const CalendarDate(2028, 2, 28).addDays(1),
        const CalendarDate(2028, 2, 29),
      );
    });

    test('음수를 더하면 이전 달 말일로 돌아간다', () {
      expect(
        const CalendarDate(2027, 5, 1).addDays(-1),
        const CalendarDate(2027, 4, 30),
      );
    });
  });

  group('CalendarDate.daysUntil', () {
    test('더 늦은 날짜까지는 양수, 더 이른 날짜까지는 음수가 나온다', () {
      const day = CalendarDate(2027, 5, 1);
      const later = CalendarDate(2027, 5, 5);
      expect([day.daysUntil(later), later.daysUntil(day)], [4, -4]);
    });

    test('윤년 2월을 건너는 두 날짜 사이는 29일을 센다', () {
      const start = CalendarDate(2028, 2, 1);
      const end = CalendarDate(2028, 3, 1);
      expect(start.daysUntil(end), 29);
    });
  });

  group('CalendarDate 요일', () {
    test('2027-05-01 은 토요일이라 weekday 가 6 이고 주말이다', () {
      const day = CalendarDate(2027, 5, 1);
      expect([day.weekday, day.isWeekend], [6, true]);
    });

    test('2027-05-03 은 월요일이라 weekday 가 1 이고 주말이 아니다', () {
      const day = CalendarDate(2027, 5, 3);
      expect([day.weekday, day.isWeekend], [1, false]);
    });

    test('2027-05-02 부터 한 주를 순서대로 넣으면 일월화수목금토 라벨이 나온다', () {
      final labels = [
        for (var i = 0; i < 7; i++)
          koreanWeekdayLabel(const CalendarDate(2027, 5, 2).addDays(i)),
      ];
      expect(labels, ['일', '월', '화', '수', '목', '금', '토']);
    });
  });

  group('CalendarDate 동등과 정렬', () {
    test('같은 연월일을 두 번 Set 에 넣으면 하나만 남는다', () {
      final set = {
        const CalendarDate(2027, 5, 1),
        CalendarDate.parse('2027-05-01'),
      };
      expect(set.length, 1);
    });

    test('날짜를 섞어 정렬하면 연, 월, 일 순으로 이른 날짜부터 나온다', () {
      final dates = [
        const CalendarDate(2028, 1, 1),
        const CalendarDate(2027, 5, 2),
        const CalendarDate(2027, 5, 1),
        const CalendarDate(2027, 4, 30),
      ]..sort();
      expect(dates.map((d) => d.toIso()), [
        '2027-04-30',
        '2027-05-01',
        '2027-05-02',
        '2028-01-01',
      ]);
    });
  });

  test('fromDateTime 은 시각을 버리고 연월일만 가져온다', () {
    expect(
      CalendarDate.fromDateTime(DateTime(2027, 5, 1, 23, 59)),
      const CalendarDate(2027, 5, 1),
    );
  });
}
