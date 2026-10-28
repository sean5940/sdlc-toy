/// 시간대 없는 날짜. 날짜 산술은 `DateTime.utc` 로만 해서 서머타임 영향을 받지 않는다.
class CalendarDate implements Comparable<CalendarDate> {
  const CalendarDate(this.year, this.month, this.day);

  /// `YYYY-MM-DD` 꼴이면서 실재하는 날짜만 받는다. 아니면 [FormatException].
  factory CalendarDate.parse(String iso) {
    final match = _isoPattern.firstMatch(iso);
    if (match == null) {
      throw FormatException('YYYY-MM-DD 꼴이 아닙니다', iso);
    }
    final year = int.parse(match.group(1)!);
    final month = int.parse(match.group(2)!);
    final day = int.parse(match.group(3)!);
    final check = DateTime.utc(year, month, day);
    if (check.year != year || check.month != month || check.day != day) {
      throw FormatException('실재하지 않는 날짜입니다', iso);
    }
    return CalendarDate(year, month, day);
  }

  /// 시간대 변환 없이 연·월·일 필드를 그대로 쓴다.
  factory CalendarDate.fromDateTime(DateTime d) =>
      CalendarDate(d.year, d.month, d.day);

  static final RegExp _isoPattern = RegExp(r'^(\d{4})-(\d{2})-(\d{2})$');

  final int year;
  final int month;
  final int day;

  DateTime get _utc => DateTime.utc(year, month, day);

  String toIso() =>
      '${year.toString().padLeft(4, '0')}-'
      '${month.toString().padLeft(2, '0')}-'
      '${day.toString().padLeft(2, '0')}';

  /// 월요일 1 ... 일요일 7.
  int get weekday => _utc.weekday;

  bool get isWeekend =>
      weekday == DateTime.saturday || weekday == DateTime.sunday;

  CalendarDate addDays(int n) =>
      CalendarDate.fromDateTime(_utc.add(Duration(days: n)));

  /// [other] 가 더 늦으면 양수.
  int daysUntil(CalendarDate other) => other._utc.difference(_utc).inDays;

  @override
  int compareTo(CalendarDate other) {
    if (year != other.year) return year.compareTo(other.year);
    if (month != other.month) return month.compareTo(other.month);
    return day.compareTo(other.day);
  }

  @override
  bool operator ==(Object other) =>
      other is CalendarDate &&
      other.year == year &&
      other.month == month &&
      other.day == day;

  @override
  int get hashCode => Object.hash(year, month, day);

  @override
  String toString() => toIso();
}

const List<String> _weekdayLabels = ['월', '화', '수', '목', '금', '토', '일'];

String koreanWeekdayLabel(CalendarDate d) => _weekdayLabels[d.weekday - 1];
