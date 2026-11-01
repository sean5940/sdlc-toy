import 'calendar_date.dart';

class BreakPlan {
  const BreakPlan({
    required this.start,
    required this.end,
    required this.days,
    required this.leaveDates,
  });

  final CalendarDate start;
  final CalendarDate end;
  final int days;
  final List<CalendarDate> leaveDates;

  int get leaveUsed => leaveDates.length;

  @override
  bool operator ==(Object other) =>
      other is BreakPlan &&
      other.start == start &&
      other.end == end &&
      other.days == days &&
      _sameDates(other.leaveDates, leaveDates);

  @override
  int get hashCode => Object.hash(start, end, days, Object.hashAll(leaveDates));

  @override
  String toString() => 'BreakPlan($start~$end, $days일, 연차 $leaveDates)';
}

bool _sameDates(List<CalendarDate> a, List<CalendarDate> b) {
  if (a.length != b.length) return false;
  for (var i = 0; i < a.length; i++) {
    if (a[i] != b[i]) return false;
  }
  return true;
}

/// `[today, scheduleEnd]` 안의 날짜를 오름차순으로 낸다.
/// `scheduleEnd` 가 null 이거나 `today` 보다 이르면 빈 목록이다.
List<CalendarDate> _period(CalendarDate today, CalendarDate? scheduleEnd) {
  if (scheduleEnd == null) return const [];
  final length = today.daysUntil(scheduleEnd);
  if (length < 0) return const [];
  return [for (var i = 0; i <= length; i++) today.addDays(i)];
}

/// 기간 안에서 아이 휴일(주말, 공휴일, 학교 휴업일)만 이어진 날짜 묶음을 낸다.
/// 수업일 평일을 만나면 묶음이 끊긴다.
List<List<CalendarDate>> _childHolidayRuns(
  List<CalendarDate> period,
  Set<CalendarDate> holidays,
  Set<CalendarDate> schoolClosures,
) {
  final runs = <List<CalendarDate>>[];
  var current = <CalendarDate>[];
  for (final day in period) {
    final childOff =
        day.isWeekend || holidays.contains(day) || schoolClosures.contains(day);
    if (childOff) {
      current.add(day);
    } else if (current.isNotEmpty) {
      runs.add(current);
      current = <CalendarDate>[];
    }
  }
  if (current.isNotEmpty) runs.add(current);
  return runs;
}

/// 부모는 쉬지 않는데 아이만 쉬는 날이라 연차가 필요한 날이다.
bool _needsLeave(CalendarDate day, Set<CalendarDate> holidays) =>
    !day.isWeekend && !holidays.contains(day);

BreakPlan? planBreak({
  required CalendarDate today,
  required CalendarDate? scheduleEnd,
  required Set<CalendarDate> holidays,
  required Set<CalendarDate> schoolClosures,
  required int leaveDays,
}) {
  final budget = leaveDays < 0 ? 0 : leaveDays;
  final runs = _childHolidayRuns(
    _period(today, scheduleEnd),
    holidays,
    schoolClosures,
  );
  List<CalendarDate>? best;
  var bestLeave = <CalendarDate>[];
  for (final run in runs) {
    var left = 0;
    final leave = <CalendarDate>[];
    for (var right = 0; right < run.length; right++) {
      if (_needsLeave(run[right], holidays)) leave.add(run[right]);
      while (leave.length > budget) {
        if (leave.first == run[left]) leave.removeAt(0);
        left++;
      }
      final length = right - left + 1;
      if (length > (best?.length ?? 0)) {
        best = run.sublist(left, right + 1);
        bestLeave = List.of(leave);
      }
    }
  }
  if (best == null) return null;
  return BreakPlan(
    start: best.first,
    end: best.last,
    days: best.length,
    leaveDates: bestLeave,
  );
}

class BreakHint {
  const BreakHint({
    required this.start,
    required this.end,
    required this.days,
    required this.leaveNeeded,
  });

  final CalendarDate start;
  final CalendarDate end;
  final int days;
  final int leaveNeeded;

  @override
  bool operator ==(Object other) =>
      other is BreakHint &&
      other.start == start &&
      other.end == end &&
      other.days == days &&
      other.leaveNeeded == leaveNeeded;

  @override
  int get hashCode => Object.hash(start, end, days, leaveNeeded);

  @override
  String toString() => 'BreakHint($start~$end, $days일, 연차 $leaveNeeded일)';
}

List<BreakHint> breakHints({
  required CalendarDate today,
  required CalendarDate? scheduleEnd,
  required Set<CalendarDate> holidays,
  required Set<CalendarDate> schoolClosures,
  int minDays = 3,
}) {
  final runs = _childHolidayRuns(
    _period(today, scheduleEnd),
    holidays,
    schoolClosures,
  );
  return [
    for (final run in runs)
      if (run.length >= minDays)
        BreakHint(
          start: run.first,
          end: run.last,
          days: run.length,
          leaveNeeded: run.where((day) => _needsLeave(day, holidays)).length,
        ),
  ];
}

/// 날짜 칸 띠의 종류 글자. 순서대로 '주말'·'공휴일'·'휴업'·'수업'.
enum DayKind { weekend, holiday, closure, school }

/// 날짜 칸에 붙일 종류를 정한다.
/// 스텁: 규칙은 TASK-14 가 채우고 지금은 늘 [DayKind.school] 이다.
DayKind dayKind(
  CalendarDate date, {
  required Set<CalendarDate> holidays,
  required Set<CalendarDate> schoolClosures,
}) {
  return DayKind.school;
}

/// 날짜 칸 띠의 칸 목록. `scheduleEnd` 뒤 날짜 자리는 null 이다.
/// 스텁: 규칙은 TASK-14 가 채우고 지금은 늘 빈 목록이다.
List<CalendarDate?> stripDates(BreakPlan plan, CalendarDate? scheduleEnd) {
  return const [];
}

List<CalendarDate> upcomingClosures({
  required CalendarDate today,
  required CalendarDate? scheduleEnd,
  required Set<CalendarDate> schoolClosures,
}) {
  final closures = [
    for (final day in _period(today, scheduleEnd))
      if (schoolClosures.contains(day) && !day.isWeekend) day,
  ];
  return closures;
}
