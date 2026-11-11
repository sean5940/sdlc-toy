import 'holidays.dart';
import 'library.dart';

/// 그 달의 정기 휴관일과 (closesOnHolidays 이면) holidays 가운데 그 달 날짜를 합친 일(1..31) 집합.
///
/// 예외를 던지지 않는다. 형식이 맞지 않는 holidays 값은 건너뛴다.
Set<int> closureDaysInMonth(
  Library library,
  int year,
  int month, {
  Set<String> holidays = bundledHolidayIsoDates,
}) {
  if (month < 1 || month > 12) return <int>{};
  final lastDay = DateTime(year, month + 1, 0).day;
  final days = <int>{
    ..._regularClosureDays(library.rule, year, month, lastDay),
  };

  if (library.closesOnHolidays) {
    final prefix =
        '${year.toString().padLeft(4, '0')}-${month.toString().padLeft(2, '0')}-';
    for (final iso in holidays) {
      if (!iso.startsWith(prefix)) continue;
      final day = int.tryParse(iso.substring(prefix.length));
      if (day != null && day >= 1 && day <= lastDay) days.add(day);
    }
  }
  return days;
}

Iterable<int> _regularClosureDays(
  RegularClosureRule rule,
  int year,
  int month,
  int lastDay,
) {
  switch (rule) {
    case NthWeekdayRule(:final weekday, :final nths):
      // 그 달 1일 이후 처음 오는 그 요일이 첫째다.
      final firstWeekday = DateTime(year, month, 1).weekday;
      final firstDay = 1 + (weekday - firstWeekday + 7) % 7;
      return nths
          .where((n) => n >= 1)
          .map((n) => firstDay + (n - 1) * 7)
          .where((d) => d <= lastDay);
    case LastWeekdayRule(:final weekday):
      final lastWeekday = DateTime(year, month, lastDay).weekday;
      return [lastDay - (lastWeekday - weekday + 7) % 7];
  }
}
