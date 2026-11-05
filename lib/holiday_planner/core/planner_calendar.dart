import 'calendar_date.dart';

List<String> _isoList(Set<CalendarDate> dates) =>
    (dates.toList()..sort()).map((d) => d.toIso()).toList();

Set<CalendarDate> _dateSet(Object? value, String key) {
  if (value is! List) {
    throw FormatException('$key 는 날짜 문자열 목록이어야 합니다', value);
  }
  return {
    for (final item in value)
      if (item is String)
        CalendarDate.parse(item)
      else
        throw FormatException('$key 의 항목이 문자열이 아닙니다', item),
  };
}

String? _nullableString(Object? value, String key) {
  if (value != null && value is! String) {
    throw FormatException('$key 는 문자열이나 null 이어야 합니다', value);
  }
  return value as String?;
}

List<ScheduleRow> _scheduleRows(Object? value) {
  if (value == null) return const [];
  if (value is! List) {
    throw FormatException('scheduleRows 는 목록이어야 합니다', value);
  }
  return [
    for (final item in value)
      if (item is Map<String, Object?>)
        ScheduleRow.fromJson(item)
      else
        throw FormatException('scheduleRows 의 항목이 객체가 아닙니다', item),
  ];
}

class ScheduleRow {
  const ScheduleRow({
    required this.date,
    required this.category,
    required this.eventName,
    required this.grades,
    required this.loadedAt,
  });

  /// `date` 는 문자열이어야 한다. `category`·`eventName`·`loadedAt` 은 키가 없거나 null 이면
  /// null 이다. `grades` 는 문자열 또는 null 의 목록이며 길이는 검사하지 않는다.
  /// 타입이 틀리면 [FormatException].
  factory ScheduleRow.fromJson(Map<String, Object?> json) {
    final date = json['date'];
    if (date is! String) {
      throw FormatException('date 는 문자열이어야 합니다', date);
    }
    final grades = json['grades'];
    if (grades is! List) {
      throw FormatException('grades 는 목록이어야 합니다', grades);
    }
    return ScheduleRow(
      date: CalendarDate.parse(date),
      category: _nullableString(json['category'], 'category'),
      eventName: _nullableString(json['eventName'], 'eventName'),
      grades: [for (final item in grades) _nullableString(item, 'grades 의 항목')],
      loadedAt: _nullableString(json['loadedAt'], 'loadedAt'),
    );
  }

  final CalendarDate date;
  final String? category;
  final String? eventName;
  final List<String?> grades;
  final String? loadedAt;

  Map<String, Object?> toJson() => {
    'date': date.toIso(),
    'category': category,
    'eventName': eventName,
    'grades': grades,
    'loadedAt': loadedAt,
  };
}

class PlannerCalendar {
  const PlannerCalendar({
    required this.scheduleEnd,
    required this.schoolClosures,
    required this.holidays,
    this.scheduleRows = const [],
  });

  /// 키가 없거나 타입이 틀리면 [FormatException].
  factory PlannerCalendar.fromJson(Map<String, Object?> json) {
    final end = json['scheduleEnd'];
    if (end != null && end is! String) {
      throw FormatException('scheduleEnd 는 문자열이나 null 이어야 합니다', end);
    }
    return PlannerCalendar(
      scheduleEnd: end == null ? null : CalendarDate.parse(end as String),
      schoolClosures: _dateSet(json['schoolClosures'], 'schoolClosures'),
      holidays: _dateSet(json['holidays'], 'holidays'),
      scheduleRows: _scheduleRows(json['scheduleRows']),
    );
  }

  final CalendarDate? scheduleEnd;
  final Set<CalendarDate> schoolClosures;
  final Set<CalendarDate> holidays;
  final List<ScheduleRow> scheduleRows;

  Map<String, Object?> toJson() => {
    'scheduleEnd': scheduleEnd?.toIso(),
    'schoolClosures': _isoList(schoolClosures),
    'holidays': _isoList(holidays),
    'scheduleRows': [for (final r in scheduleRows) r.toJson()],
  };
}

class ClosureOverrides {
  const ClosureOverrides({this.added = const {}, this.removed = const {}});

  /// `added`·`removed` 키가 없으면 빈 집합으로 읽는다. 타입이 틀리면 [FormatException].
  factory ClosureOverrides.fromJson(Map<String, Object?> json) =>
      ClosureOverrides(
        added: json.containsKey('added')
            ? _dateSet(json['added'], 'added')
            : const {},
        removed: json.containsKey('removed')
            ? _dateSet(json['removed'], 'removed')
            : const {},
      );

  final Set<CalendarDate> added;
  final Set<CalendarDate> removed;

  /// 사용자가 뺀 날이면 뺀 기록을 먼저 지우고, 아니면 더한 날에 넣는다.
  ClosureOverrides add(CalendarDate d) {
    if (removed.contains(d)) {
      return ClosureOverrides(added: added, removed: {...removed}..remove(d));
    }
    return ClosureOverrides(added: {...added, d}, removed: removed);
  }

  /// 사용자가 더한 날이면 더한 기록을 먼저 지우고, 아니면 뺀 날에 넣는다.
  ClosureOverrides remove(CalendarDate d) {
    if (added.contains(d)) {
      return ClosureOverrides(added: {...added}..remove(d), removed: removed);
    }
    return ClosureOverrides(added: added, removed: {...removed, d});
  }

  Set<CalendarDate> apply(Set<CalendarDate> neisClosures) => {
    ...neisClosures.where((d) => !removed.contains(d)),
    ...added,
  };

  Map<String, Object> toJson() => {
    'added': _isoList(added),
    'removed': _isoList(removed),
  };
}
