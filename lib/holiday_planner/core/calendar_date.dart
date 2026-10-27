/// 시간대 없는 날짜. 스텁이라 비교·변환은 동작하지 않고 타입 기본값만 돌려준다.
class CalendarDate implements Comparable<CalendarDate> {
  const CalendarDate(this.year, this.month, this.day);

  factory CalendarDate.parse(String iso) => const CalendarDate(0, 0, 0);

  factory CalendarDate.fromDateTime(DateTime d) => const CalendarDate(0, 0, 0);

  final int year;
  final int month;
  final int day;

  String toIso() => '';

  int get weekday => 0;

  bool get isWeekend => false;

  CalendarDate addDays(int n) => const CalendarDate(0, 0, 0);

  int daysUntil(CalendarDate other) => 0;

  @override
  int compareTo(CalendarDate other) => 0;
}

String koreanWeekdayLabel(CalendarDate d) => '';
