import 'package:flutter_test/flutter_test.dart';
import 'package:sdlc_toy/closure_calendar/closure_dates.dart';
import 'package:sdlc_toy/closure_calendar/holidays.dart';
import 'package:sdlc_toy/closure_calendar/library.dart';

Library _byId(String id) => geumcheonLibraries.firstWhere((l) => l.id == id);

void main() {
  final doksan = _byId('doksan');
  final gasan = _byId('gasan');
  final geumnarae = _byId('geumnarae');
  final siheung = _byId('siheung');

  group('2026년 11월 정기 휴관', () {
    test('독산은 첫째·셋째 월요일 2일·16일에 쉰다', () {
      expect(closureDaysInMonth(doksan, 2026, 11), {2, 16});
    });

    test('가산은 둘째·넷째 월요일 9일·23일에 쉰다', () {
      expect(closureDaysInMonth(gasan, 2026, 11), {9, 23});
    });

    test('금나래는 마지막 일요일 29일에 쉰다', () {
      expect(closureDaysInMonth(geumnarae, 2026, 11), {29});
    });

    test('시흥은 1일 이후 처음 오는 금요일 6일을 첫째로 세어 6일·20일에 쉰다', () {
      expect(closureDaysInMonth(siheung, 2026, 11), {6, 20});
    });
  });

  group('번들 공휴일 목록', () {
    test('2026-12-25 를 담고 모든 값이 YYYY-MM-DD 꼴의 2026·2027 날짜다', () {
      expect(bundledHolidayIsoDates, contains('2026-12-25'));
      final pattern = RegExp(r'^(\d{4})-(\d{2})-(\d{2})$');
      for (final iso in bundledHolidayIsoDates) {
        final match = pattern.firstMatch(iso);
        expect(match, isNotNull, reason: iso);
        expect(
          bundledHolidayYears,
          contains(int.parse(match!.group(1)!)),
          reason: iso,
        );
        final parsed = DateTime.parse(iso);
        expect(parsed.month, int.parse(match.group(2)!), reason: iso);
        expect(parsed.day, int.parse(match.group(3)!), reason: iso);
      }
    });

    test('2026년 12월 독산은 정기 휴관 7일·21일에 성탄절 25일이 더해진다', () {
      expect(closureDaysInMonth(doksan, 2026, 12), {7, 21, 25});
    });

    test('2026년 12월 가산은 정기 휴관 14일·28일에 성탄절 25일이 더해진다', () {
      expect(closureDaysInMonth(gasan, 2026, 12), {14, 25, 28});
    });
  });

  group('목록 밖 해와 경계', () {
    test('2028년 1월 독산은 공휴일 휴관 없이 정기 휴관 3일·17일만 돌려준다', () {
      expect(closureDaysInMonth(doksan, 2028, 1), {3, 17});
    });

    test('말일이 일요일인 2026년 5월 금나래는 31일을 마지막 일요일로 돌려준다', () {
      expect(closureDaysInMonth(geumnarae, 2026, 5, holidays: <String>{}), {
        31,
      });
    });

    test('1..12 밖의 달을 주면 예외 없이 빈 집합을 돌려준다', () {
      expect(closureDaysInMonth(doksan, 2026, 13), isEmpty);
      expect(closureDaysInMonth(doksan, 2026, 0), isEmpty);
    });

    test('closesOnHolidays 가 false 면 공휴일을 넣지 않는다', () {
      const noHolidayDoksan = Library(
        id: 'doksan',
        listLabel: '독산도서관',
        calendarLabel: '독산',
        officialUrl: 'https://www.geumcheon.go.kr/edu/contents.do?key=1809',
        rule: NthWeekdayRule(weekday: DateTime.monday, nths: [1, 3]),
        closesOnHolidays: false,
      );
      expect(closureDaysInMonth(noHolidayDoksan, 2026, 12), {7, 21});
      expect(
        closureDaysInMonth(noHolidayDoksan, 2026, 12, holidays: {'2026-12-10'}),
        {7, 21},
      );
    });

    test('주입한 holidays 집합이 기본 목록 대신 쓰인다', () {
      expect(closureDaysInMonth(doksan, 2026, 12, holidays: {'2026-12-10'}), {
        7,
        10,
        21,
      });
      expect(closureDaysInMonth(doksan, 2026, 12, holidays: <String>{}), {
        7,
        21,
      });
    });

    test('2026·2027 의 모든 달·모든 도서관 호출이 1..말일 안의 값만 돌려준다', () {
      for (final year in [2026, 2027]) {
        for (var month = 1; month <= 12; month++) {
          final lastDay = DateTime(year, month + 1, 0).day;
          for (final library in geumcheonLibraries) {
            final days = closureDaysInMonth(library, year, month);
            expect(days, isNotEmpty, reason: '${library.id} $year-$month');
            for (final d in days) {
              expect(
                d,
                inInclusiveRange(1, lastDay),
                reason: '${library.id} $year-$month',
              );
            }
          }
        }
      }
    });
  });
}
