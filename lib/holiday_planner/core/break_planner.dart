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

  int get leaveUsed => 0;
}

BreakPlan? planBreak({
  required CalendarDate today,
  required CalendarDate? scheduleEnd,
  required Set<CalendarDate> holidays,
  required Set<CalendarDate> schoolClosures,
  required int leaveDays,
}) => null;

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
}

List<BreakHint> breakHints({
  required CalendarDate today,
  required CalendarDate? scheduleEnd,
  required Set<CalendarDate> holidays,
  required Set<CalendarDate> schoolClosures,
  int minDays = 3,
}) => const [];

List<CalendarDate> upcomingClosures({
  required CalendarDate today,
  required CalendarDate? scheduleEnd,
  required Set<CalendarDate> schoolClosures,
}) => const [];
