import 'calendar_date.dart';

class PlannerCalendar {
  const PlannerCalendar({
    required this.scheduleEnd,
    required this.schoolClosures,
    required this.holidays,
  });

  factory PlannerCalendar.fromJson(Map<String, Object?> json) =>
      const PlannerCalendar(
        scheduleEnd: null,
        schoolClosures: {},
        holidays: {},
      );

  final CalendarDate? scheduleEnd;
  final Set<CalendarDate> schoolClosures;
  final Set<CalendarDate> holidays;

  Map<String, Object?> toJson() => const {};
}

class ClosureOverrides {
  const ClosureOverrides({this.added = const {}, this.removed = const {}});

  factory ClosureOverrides.fromJson(Map<String, Object?> json) =>
      const ClosureOverrides();

  final Set<CalendarDate> added;
  final Set<CalendarDate> removed;

  ClosureOverrides add(CalendarDate d) => const ClosureOverrides();

  ClosureOverrides remove(CalendarDate d) => const ClosureOverrides();

  Set<CalendarDate> apply(Set<CalendarDate> neisClosures) => const {};

  Map<String, Object> toJson() => const {};
}
